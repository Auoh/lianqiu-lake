precision highp float;
precision highp int;
in float occlusion;
in vec3 P;
in vec3 N;
out vec4 frag;
uniform int layer;
uniform vec3 eye;
uniform vec3 worldCar;
uniform float lqNight,lqWet,lqTime;
uniform highp samplerCube campusMap;
uniform mat4 invVP;
uniform vec4 props; // metal rough emit interior
uniform vec4 tint; // base and shader ID
uniform vec3 lacquer;
uniform float touring;
uniform vec4 setup; // environment, yaw, lamps, trim
uniform float exposure;
uniform sampler2D reflected;
uniform bool withMirror;
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float pow5(float v){return sq(sq(v))*v;}
float hash(vec3 p){p=fract(p*vec3(.1031,.1099,.0973));p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);}
float box(float d,float w,float s){return 1.-smoothstep(w,w+s,abs(d));}
vec3 finish(vec3 c){
 c=max(vec3(0),c)*exposure;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 return pow(clamp(c,0.,1.),vec3(.454545));
}
vec3 env(vec3 r,float rough){
 float a=setup.y, cs=cos(a),sn=sin(a);
 r.xz=mat2(cs,sn,-sn,cs)*r.xz;
 float x=r.x,y=r.y,z=r.z;
 float b=.068+rough*rough*.93;
 float warm=step(1.5,setup.x),day=step(.5,setup.x)-warm;
 float sky=smoothstep(-.1,.61,y);
 vec3 c=mix(vec3(.087,.105,.121),vec3(.13,.148,.184),sky)*(.44+day*1.65);
 c+=vec3(.48,.58,.75)*(1.-smoothstep(.03,.44,abs(y-.15)))*(.2+.8*sq(sin(4.*x+2.*z)));
 c+=vec3(.32,.4,.53)*smoothstep(.25,.87,y);
 c*=1.-.81*box(y+.075,.054,b+.05)*box(x,.79,.1);
 // Rectangular fixtures reflected at infinity, with a diffuse skirt and tight strip core
 float panels=box(y-.533-.106*z,.034,b)*box(x-.02,.807,b)*2.8;
 panels+=box(y-.849,.069,b)*box(z,.47,b)*3.4;
 panels+=box(y-.175+.023*x,.013,b)*box(z+.12,.68,b)*1.7;
 panels+=box(x-.91,.025,b)*box(y-.1,.293,b)*.86;
 panels+=box(z+.84,.009,b)*box(y-.24,.166,b)*2.4;
 float border=box(x+.74,.028,b)*box(z-.012,.56,b);
 c+=vec3(.9,.959,1.)*(panels+.9*border)*(setup.x<.5?.68:.036);
 c+=vec3(1.,.9,.72)*box(z-.6,.085,b+.085)*box(y-.55,.258,b)*(setup.x<.5?1.12:.084);
 if(warm>.5){
  float sun=max(0.,dot(r,normalize(vec3(-.75,.16,-.67))));
  vec3 high=mix(vec3(1.2,.58,.319),vec3(.205,.367,.675),smoothstep(.0,.53,y));
  float band=1.-smoothstep(.026,.061+b,abs(y-.036-.024*sin(31.*z)-.023*cos(22.*x)));
  vec3 sunset=mix(vec3(.12,.092,.09),high,smoothstep(-.27,.055,y));
  sunset*=1.-.82*band;
  sunset+=vec3(1.,.53,.27)*(pow(sun,12.)*2.1+pow(sun,520./(1.+rough*rough*44.))*21.);
  c=mix(c,sunset,.84);
 }
 if(setup.x>.5 && setup.w>-.5){
  vec3 w=r;w.xz=mat2(cs,-sn,sn,cs)*(mat2(cs,-sn,sn,cs)*w.xz);
  vec3 observed=textureLod(campusMap,w,rough*3.1).rgb;
  c=mix(c,observed*(1.18-.21*rough)+.025,(.49+.23*(1.-rough))*smoothstep(.0004,.014,dot(observed,observed)));
 }
 if(setup.x>.5){
  vec3 ray=r,origin=worldCar+P;
  ray.xz=mat2(cs,-sn,sn,cs)*(mat2(cs,-sn,sn,cs)*ray.xz);
  origin.xz=worldCar.xz+mat2(cs,-sn,sn,cs)*P.xz;
  float lights=0.;
  if(abs(origin.z)<10. && abs(origin.x)<38. && rough<.55){
   float span=(sign(ray.z)*6.2-origin.z)/(abs(ray.z)>.0001?ray.z:.0001);
   vec3 hit=origin+span*ray;
   if(span>.0&&abs(hit.x)<24.){
    float height=13.12-12.36*sq(hit.x/24.4);
    float blur=min(1.2,.04+rough*rough*span*1.8);
    float arch=box(hit.y-height,.55,blur);
    float wire=box(fract(hit.x/3.+.5)-.5,.015,blur*.21)*step(hit.y,height)*step(1.7,hit.y);
    c=mix(c,vec3(.09,.086,.078),wire*.71);
    c=mix(c,vec3(1.42,1.23,.92),arch*.86);
    lights+=arch*.31+box(hit.y-2.25,.07,.19)*.28;
   }
  }
  float lineLights=pow(max(0.,cos(atan(ray.x,ray.z)*13.+.08*worldCar.x+.27*sin(6.*ray.x))),22.)*exp(-abs(ray.y-.16)*13.);
  lights+=lineLights*.47;
  vec3 after=mix(vec3(.011,.019,.037),vec3(.077,.133,.218),sky);
  c=mix(c,c*.125+after+vec3(1.83,.97,.38)*lights,lqNight);
  c*=mix(vec3(1.),vec3(.81,.89,.98),lqWet);
 }
 return c;
}
vec3 background(){
 vec4 farPt=invVP*vec4(P.xy,1.,1.);
 vec3 v=normalize(farPt.xyz/farPt.w-eye);
 vec2 uv=.5*P.xy+.5;
 float bright=1.-smoothstep(.0,1.4,length(P.xy*vec2(.84,1.13)+vec2(.0,-.18)));
 float day=setup.x==1.?1.:0.;
 bool dusk=setup.x>1.5;
 vec3 bg=mix(vec3(.023,.032,.051),vec3(.31,.384,.468),bright)*(.82+day*2.2);
 if(dusk){
  float halo=exp(-sq((P.x-.52)/.66)-sq((P.y-.34)/.37));
  bg=mix(vec3(.37,.22,.227),vec3(.048,.101,.217),smoothstep(-.18,.94,P.y))+.61*halo*vec3(1.,.526,.276);
 }
 if(v.y<0.){
  vec3 q=eye-eye.y/v.y*v;
  float distf=length(q.xz);
  float fade=1.-smoothstep(3.8,12.,distf);
  float d=length(q.xz*vec2(.41,.245));
  float pool=.04+.196*exp(-d*d*.51);
  vec3 floorC=mix(vec3(.68,.79,.94),vec3(.85,.895,.982),day)*pool*(.89+2.28*day);
  if(dusk)floorC=vec3(.146,.112,.131)+vec3(.44,.154,.045)*exp(-sq((P.x-.52)/.27))*.56;
  float contact=exp(-(pow(abs(q.x)/1.09,4.)+pow(abs(q.z)/2.63,6.)));
  float tire=exp(-sq((abs(q.x)-.854)/.19)-sq((abs(q.z-.03)-1.525)/.245));
  float shade=(1.-.96*contact)*(1.-.98*tire)*(1.-.51*exp(-d*d));
  floorC*=shade;
  if(withMirror){
   float blur=2.1+1.55*sat(-P.y);
   vec4 ref=textureLod(reflected,uv,blur);
   float reflection=(dusk?.275:.138)*mix(.25,1.,shade);
   floorC=mix(floorC,pow(max(ref.rgb,vec3(.0)),vec3(2.2))*.55,ref.a*reflection);
  }
  bg=mix(bg,floorC,fade);
 }
 return finish(bg*(1.-.19*dot(P.xy,P.xy)))+(hash(vec3(gl_FragCoord.xy,0.))-.5)*.004;
}
float line2(vec2 q,vec2 a,vec2 b,float w){
 vec2 ab=b-a;
 return 1.-smoothstep(w,w+.004,length(q-a-ab*clamp(dot(q-a,ab)/dot(ab,ab),0.,1.)));
}
float frame(vec2 d,vec2 s,float r){
 vec2 p=abs(d)-s+r;
 return 1.-smoothstep(-.0015,.0015,min(max(p.x,p.y),0.)+length(max(p,vec2(0.)))-r);
}
vec3 panelDisplay(){
 if(P.z<.8){
  vec2 p=vec2(-P.x/.38,(P.y-.823)/.206)+.5;
  vec3 c=vec3(.012,.022,.044);
  vec3 cyan=vec3(.062,.749,.89);
  if(p.y<.134){
   vec2 cell=vec2(fract(p.x*10.)-.5,(p.y-.066)*5.6);
   c+=vec3(.37,.488,.55)*frame(cell,vec2(.15,.13),.05);
  }else if(p.x<.645){
   vec2 a=mat2(.91,-.43,.43,.91)*(p-.44);
   vec2 z=vec2(a.x*10.,a.y*8.);
   vec2 grid=abs(fract(z)-.5);
   float tile=hash(vec3(floor(z),.1));
   c+=vec3(.014,.047,.066)*(.34+tile);
   c+=vec3(.028,.038,.047)*smoothstep(.445,.485,max(grid.x,grid.y));
   c+=vec3(.02,.106,.172)*box(p.x-.45-.084*sin(p.y*6.),.061,.011);
   float path=line2(p,vec2(.225,.26),vec2(.303,.49),.006)+line2(p,vec2(.303,.49),vec2(.256,.574),.006)+line2(p,vec2(.256,.574),vec2(.425,.782),.006);
   c+=cyan*min(path,1.);
   c+=vec3(.86,.41,.19)*frame(p-vec2(.425,.782),vec2(.019,.035),.019);
   c=mix(c,vec3(.023,.216,.239),frame(p-vec2(.13,.87),vec2(.098,.084),.023));
   c+=vec3(.71,.82,.82)*frame(p-vec2(.116,.875),vec2(.053,.014),.009);
  }else{
   vec2 a=p-vec2(.816,.724);
   c+=vec3(.097,.13,.179)*frame(a,vec2(.143,.196),.026);
   c+=vec3(.386,.147,.074)*frame(a-vec2(-.072,.055),vec2(.048,.083),.009);
   c+=vec3(.515,.628,.724)*frame(a-vec2(.057,.084),vec2(.052,.012),.006);
   c+=vec3(.28,.381,.451)*frame(a-vec2(.043,.027),vec2(.037,.008),.004);
   c+=vec3(.051,.152,.189)*frame(p-vec2(.816,.332),vec2(.143,.152),.023);
   c+=cyan*(line2(a,vec2(-.094,-.113),vec2(.089,-.113),.003)+frame(a-vec2(.016,-.113),vec2(.013,.023),.013));
   c+=vec3(.64,.801,.85)*frame(p-vec2(.79,.344),vec2(.074,.012),.007);
  }
  return c;
 }
 vec2 v=vec2((P.x-.402)*13.,(P.y-.96)*13.);
 float shape=frame(v,vec2(.144,.255),.126)-frame(v,vec2(.092,.203),.089);
 vec3 c=vec3(.005,.013,.029)+vec3(.825,.932,1.)*shape;
 c+=vec3(.071,.339,.433)*frame(v-vec2(.611,0.),vec2(.188,.13),.044);
 c+=vec3(.077,.622,.677)*frame(v+vec2(.987,.338),vec2(.704,.018),.01);
 c+=vec3(.077,.622,.677)*frame(v+vec2(1.681,.338),vec2(.024,.042),.01);
 c+=vec3(.427,.473,.527)*frame(v-vec2(-.97,.062),vec2(.392,.027),.017);
 float wave=abs(P.y-.958-.013*sin(P.x*31.)-.004*sin(P.x*56.));
 if(P.x<.12)c+=vec3(.038,.326,.42)*exp(-wave*151.)*(.45+.37*cos(P.x*13.));
 return c;
}

void main(){
 if(layer==0){frag=vec4(background(),1.);return;}
 int id=int(tint.a+.1);
 vec3 V=normalize(vec3(eye.x,layer==2?-eye.y:eye.y,eye.z)-P);
 vec3 n=normalize(N);if(dot(V,n)<0.)n=-n;
 float nv=sat(dot(n,V));
 vec3 R=reflect(-V,n);
 float metal=props.x,rough=props.y;
 float day=setup.x==1.?1.:0.;
 bool dusk=setup.x>1.5;
 vec3 base=id==1?lacquer:tint.rgb;
 float grain=hash(floor(P*1060.))-.5;
 float detail=1.-smoothstep(.0002,.0023,length(fwidth(P)));
 if(id==1){
  rough+=grain*detail*.027;
  base*=1.+grain*.053*detail;
 }
 if(id==6||id==7){
  if(setup.w>.5)base=id==6?vec3(.319,.076,.033):vec3(.155,.035,.018);
  base*=1.+grain*.10*detail;
  if(id==7){
   vec2 uv=vec2(P.x+P.z*.38,P.y-P.z*.27)*274.;
   base*=1.-detail*.36*(1.-smoothstep(.08,.24,length(fract(uv)-.5)));
  }
 }
 if(id==8)base*=.8+.136*sin(P.y*2853.+sin(P.z*69.)*.6+P.x*69.)+.086*grain;
 vec3 map=env(R,rough);
 float fres=pow5(1.-nv);
 if(id>=2&&id<=4){
  float g=id==4?.17:id==3?.69:.507+.134*(1.-smoothstep(-.6,-.15,P.z));
  float density=g+.24*fres;
  if(id!=4&&setup.x>.5)density+=.127+.082*step(.7,abs(P.x));
  if(eye.y<1.47&&abs(eye.x)<.78&&abs(eye.z)<1.28)density*=.49;
  if(id!=4&&!(eye.y<1.47&&abs(eye.x)<.78&&abs(eye.z)<1.28)){
   density+=.186+.122*(1.-smoothstep(-.41,-.19,P.z));
  }
  vec3 t=vec3(.003,.009,.014);
  vec3 film=t+map*(.043+.39*fres)/(density+.06);
  if(id==4&&P.z>1.9&&setup.z>.5){
   float lens=length(vec2((fract((abs(P.x)-.421)/.097+.5)-.5)*.097,P.y-.603));
   film+=vec3(.091,.169,.23)*exp(-lens*31.)*(1.-smoothstep(.612,.663,abs(P.x)));
  }
  if(id!=4&&lqWet>.02&&setup.x>.5){
   vec2 uv=vec2(P.x+P.z*.61,P.y-.33*P.z);
   vec2 cell=uv*vec2(113.,87.);
   vec2 ip=floor(cell);
   float seed=hash(vec3(ip,.18));
   vec2 bead=fract(cell)-vec2(.13+.72*hash(vec3(ip,.82)),.17+.65*hash(vec3(ip,.54))+.053*sin(lqTime*.84+seed*61.));
   float rad=.026+.163*seed*seed;
   float cover=1.-smoothstep(.76*rad,rad,length(bead));
   vec2 arc=vec2(P.x-(P.x>0.?.34:-.33),(P.y-.918)*1.9);
   float limit=length(arc);
   float wipe=step(.31,P.z)*smoothstep(.926,.95,P.y)*(1.-smoothstep(.691,.729,limit));
   float pass=abs(cos(lqTime*5.4)*.96-.32+atan(arc.x,max(.001,arc.y)));
   wipe*=1.-.26*smoothstep(.13,1.3,pass);
   float hit=lqWet*cover*(1.-smoothstep(.004,.011,length(fwidth(uv))))*(1.-.93*wipe);
   film+=hit*vec3(.18,.27,.39)*smoothstep(-.03,.042,bead.y);
  }
  if(id==4 && P.z< -1.85){
   vec2 cell=vec2(fract(abs(P.x)*84.)-.5,P.y-.785);
   film+=vec3(.48,.007,.002)*exp(-abs(cell.y)*39.)*(.55+.45*cos(cell.x*6.283));
  }
  vec3 cf=finish(film);
  frag=vec4(cf,sat(density+.41*fres));
  return;
 }
 vec3 L=normalize(vec3(-.54,.91,.51));
 vec3 edge=normalize(vec3(.26,.43,-.74));
 vec3 light=vec3(1.0,.934,.852)*sat(dot(n,L))*.73+vec3(.72,.852,1.)*sat(dot(n,edge))*.42;
 light+=mix(vec3(.13,.154,.18),vec3(.53,.616,.723),.5+.5*n.y);
 if(dusk)light=light*vec3(.67,.59,.65)+vec3(.85,.322,.11)*sat(dot(n,normalize(vec3(-.75,.16,-.67))));
 light*=1.+day*.44;
 float ao=.195+.805*smoothstep(.0,.384,P.y);
 if(props.w>.5){
  float inner=smoothstep(.288,1.23,P.y);
  light*=.225+inner*.59;
  map*=.132;
  if(abs(eye.x)>.89||abs(eye.z)>1.7)light*=.71;
  ao*=.82+.18*smoothstep(.21,.48,abs(P.x));
 }
 vec3 f0=mix(vec3(.04),base,metal);
 vec3 fc=f0+(1.-f0)*fres;
 vec3 c=base*light*(1.-metal*.89)+map*fc*(1.-.82*rough);
 if(id==1&&P.y>.76&&P.z>1.17){
  float soft=smoothstep(.78,.97,P.y)*smoothstep(1.17,1.62,P.z);
  c=mix(c,c*.79+base*light*.094,soft);
 }
 if(id==1){
  c*=.78;
  float sweep=pow(max(0.,dot(R,normalize(vec3(-.46,.61,.68)))),18.);
  c+=vec3(.145,.121,.065)*sweep*max(0.,n.y)*.34;
  if(lacquer.g>lacquer.r*1.16 && lacquer.g>lacquer.b){
   c+=vec3(.046,.041,.013)*pow(max(0.,n.y),2.)*sat(.1+light.g*.45);
  }
  if(setup.x>.5){
   float glaze=pow5(1.-nv);
   c+=vec3(.096,.146,.186)*glaze*.54;
   c+=lqWet*(.065+.14*glaze)*map;
  }
  vec3 coat=env(R,.078)*(.032+.43*fres+.039*step(.5,setup.x)*smoothstep(.42,.99,n.y));
  c=(c*.848+coat)*(.87+.19*smoothstep(.22,.95,P.y));
  if(touring>.5){
   // Retain the tinted base coat under the large overhead softboxes.
   float hood=smoothstep(.34,.92,n.y)*smoothstep(1.12,1.67,P.z);
   float peak=max(max(c.r,c.g),c.b);
   c=mix(c,c/(1.+.52*peak)+base*light*.17,hood*(setup.x<.5?.88:.38));
   // Keep the green pigment visible under wet sky reflections, even at distant LODs.
   if(setup.x>.5 && lacquer.g>lacquer.r*1.16 && lacquer.g>lacquer.b){
    vec3 fill=base*vec3(.92,1.,.86)*(.25+.75*sat(.45+.55*n.y));
    c+=fill*lqWet*(.15+.30*lqNight);
   }
   if(setup.x>.5 && lqWet>.02 && setup.w>-.5){
    // Car-space beads stay on the hood and doors as the camera moves.
    // Fade out before the droplets become smaller than a screen pixel.
    vec2 uv=mix(P.zy,P.zx,smoothstep(.38,.75,abs(n.y)))*123.;
    vec2 grid=floor(uv);
    float r=hash(vec3(grid,1.));
    vec2 q=fract(uv)-vec2(.24+.52*hash(vec3(grid,.73)),.24+.52*hash(vec3(grid,.47)));
    float size=.036+.163*r*r;
    q/=size;
    float bead=(1.-smoothstep(.56,1.11,length(q)))*smoothstep(.05,.66,r)*lqWet;
    bead*=1.-smoothstep(.001,.004,length(fwidth(P)));
    c=mix(c,c*.53+.076*map+vec3(.74,.86,1.)*exp(-17.*dot(q-vec2(.24,.38),q-vec2(.24,.38))),bead);
   }
  }
 }
 if(id==5)c*=.67;
 if(id==1&&setup.z>.5){
  float q=abs(P.x);
  float front=smoothstep(2.08,2.43,P.z)*(1.-smoothstep(.661,.815,q));
  float tail=smoothstep(2.02,2.5,-P.z);
  float striplamp=exp(-abs(P.y-.663-.019*smoothstep(.3,.79,q))*46.);
  c+=vec3(.065,.113,.148)*front*striplamp;
  c+=vec3(.108,.004,.001)*tail*exp(-abs(P.y-.794-.01*smoothstep(.062,.68,q))*26.);
 }
 if(id==12)c+=vec3(.018,.034,.043)*pow(nv,3.);
 if(id==9)c=panelDisplay()+.021*map;else if(id==11)c+=base*props.z;
 else if(id==10||props.z>0.){
  c*=.19+setup.z*.81;
  c+=base*props.z*setup.z;
 }
 if(id==0&&metal>.74)c+=vec3(.018)*nv;
 if(props.z<.1&&id!=2&&id!=3)ao*=mix(.20,1.,smoothstep(.13,1.,occlusion));
 if(id==6||id==7){
  float head=abs(abs(P.x)-.405);
  float seat=exp(-sq(head/.153)-sq((P.y-1.048)/.054))*smoothstep(-.159,-.045,P.z)*(1.-smoothstep(.14,.34,P.z));
  ao*=1.-.35*seat;
  if(id==7&&P.y>.586&&abs(P.x)>.21&&abs(P.x)<.56){
   float k=(P.y+.085*abs(P.x)-.031*sin(P.x*9.))*16.;
   float rib=abs(fract(k)-.5);
   c*=1.-.28*exp(-rib*rib*220.)+.075*sin(6.28318*k);
   c+=.045*(1.-smoothstep(.01,.027,rib))*step(.28,fract(P.x*137.));
  }
 }
 frag=vec4(finish(c*ao)*mix(vec3(1.),vec3(.59,.68,.79),(setup.x>.5?lqNight:0.)*(id==10||id==9?0.:1.)),1.);
}
