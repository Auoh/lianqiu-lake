'use strict';
const T=THREE,$=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x),pi=Math.PI,{sin,cos,abs,min,max}=Math,clamp=(x,l,h)=>max(l,min(x,h));
const canvas=$('world'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.055,800),mirror=cam.clone(),sun=new T.DirectionalLight(0xffebce,2.06),hemi=new T.HemisphereLight(0xe0edff,0xcdb99d,1.73);
scene.add(sun,hemi,sun.target);sun.position.set(-54,80,45);sun.target.position.set(0,0,-18);sun.castShadow=true;
Object.assign(sun.shadow.camera,{near:1,far:260,left:-89,right:89,bottom:-89,top:89});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.055;sun.shadow.bias=-.00015;
scene.fog=new T.FogExp2(0xb7dbea,.0053);
let seed=1652;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)],cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,18,12),leaf=new T.DodecahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,10),unit=V(0,1,0);
const stone=new T.MeshLambertMaterial(),foliage=new T.MeshLambertMaterial({flatShading:true}),glass=new T.MeshPhongMaterial({shininess:38,specular:0x485c72}),lit=new T.MeshBasicMaterial();
const groups=new Map(),mat4=new T.Matrix4(),quat=new T.Quaternion(),eul=new T.Euler();
let root=scene;
function draw(g,x,y,z,w,h,d,c,mat=stone,rot=null){
 let key=root.id+'-'+mat.id+'-'+g.id,b=groups.get(key);if(!b){b={g,mat,root,m:[],c:[]};groups.set(key,b)}
 if(rot?.isQuaternion)quat.copy(rot);else quat.setFromEuler(eul.set(0,rot||0,0));
 mat4.compose(V(x,y,z),quat,V(w,h,d));b.m.push(...mat4.elements);let col=C(c);b.c.push(col.r,col.g,col.b)
}
const box=(...a)=>draw(cube,...a),ball=(...a)=>draw(sphere,...a),pole=(x,y,z,r,h,c,mat)=>draw(cyl,x,y,z,r,h,r,c,mat);
function beam(a,b,w,d,c,mat=stone){let t=V(...b).sub(V(...a)),len=t.length(),p=V(...a).lerp(V(...b),.5);draw(cube,p.x,p.y,p.z,w,len+.01,d,c,mat,new T.Quaternion().setFromUnitVectors(unit,t.normalize()))}
function flush(){for(let b of groups.values()){let mesh=new T.InstancedMesh(b.g,b.mat,b.c.length/3);mesh.instanceMatrix.array.set(b.m);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.c),3);mesh.castShadow=b.mat!==lit&&b.mat!==glass;mesh.receiveShadow=true;b.root.add(mesh)}groups.clear()}
const white=0xf8efd8,trim=0xf4e4c4,steel=0x375562,iron=0x304451,ground=1.25;
let solids=[];
const tree=(...args)=>grove(...args);
const sunRay={value:V(-54,80,45).normalize()};
const noise=`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
`;
const worldNight={value:0},worldRain={value:0};
let time={value:0},gold={value:0};
const sky=new T.Mesh(new T.SphereGeometry(680,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sunVector:sunRay,time,gold,worldNight,worldRain},vertexShader:`varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform vec3 sunVector;uniform float time,gold,worldNight,worldRain; varying vec3 dir;
${noise}
vec3 sunPath(float k){return normalize(sunVector);}
float weatherField(vec2 p){
 mat2 rot=mat2(.80,.60,-.60,.80);
 float v=.49*n(p);p=rot*p*2.09;v+=.261*n(p);p=rot*p*2.01;v+=.142*n(p);p=rot*p*2.12;v+=.071*n(p);
 return v+.036*n(rot*p*2.11);
}
void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y);
 vec3 sunD=sunPath(gold);
 float mu=max(0.,dot(d,sunD));
 float fall=exp(-h*3.72);
 vec3 clear=mix(vec3(.045,.185,.405),vec3(.685,.785,.805),fall);
 clear=mix(clear,mix(vec3(.139,.224,.399),vec3(.94,.531,.254),fall),gold);
 vec3 solar=mix(vec3(1.,.92,.76),vec3(1.,.54,.20),gold);
 clear+=solar*(.45*pow(mu,8.)+.67*pow(mu,80.))*(.51+.49*gold);
 vec2 uv=d.xz/(h+.063)*vec2(2.65,3.28)+time*vec2(.0035,.0007);
 float f=weatherField(uv+vec2(.11,.16)*n(uv*3.1));
 float cirrus=weatherField(uv*vec2(.38,1.45)+vec2(91.,-55.));
 float w=smoothstep(.491,.718,f+.22*cirrus-.086+.22*worldRain)*smoothstep(.01,.15,h);
 float scud=smoothstep(.465,.69,cirrus)*smoothstep(.04,.38,h);
 float litEdge=clamp(.57+2.85*(f-weatherField(uv+sunD.xz*.156)),0.,1.);
 float silver=pow(mu,5.)*smoothstep(.49,.70,f);
 vec3 cloud=mix(vec3(.329,.437,.525),vec3(.998,.982,.953),litEdge)+solar*.36*silver;
 float rim=pow(1.-abs(d.y),8.);
 clear+=solar*.21*rim*pow(mu,2.);
 cloud*=mix(vec3(1.),vec3(.94,.635,.452),gold);
 clear=mix(clear,solar,.26*scud);
 clear=mix(clear,cloud,w*.95);
 clear+=solar*(.52*pow(mu,350.)+.87*pow(mu,3400.)+smoothstep(.99993,.99998,mu)*4.)*(1.-.76*w);
 clear=mix(clear,mix(vec3(.12,.186,.222),vec3(.61,.68,.69),fall*.42+.70*f),worldRain*.92);
 float stars=step(.998,hash(floor(d.xz*470./(h+.26))))*smoothstep(.10,.45,h);
 vec3 night=mix(vec3(.002,.006,.021),vec3(.039,.074,.108),fall)+vec3(.026,.035,.04)*f;
 night+=(stars*.38+.085*pow(mu,54.)+smoothstep(.99991,.99996,mu)*.82)*(1.-worldRain)*(1.-.92*w);
 gl_FragColor=vec4(mix(clear,night,worldNight),1.);
 #include <colorspace_fragment>
}`}));
scene.add(sky);sky.renderOrder=9999;
const tex=new T.WebGLRenderTarget(800,480),refMatrix=new T.Matrix4();
const water=new T.Mesh(new T.PlaneGeometry(730,1190),new T.ShaderMaterial({uniforms:{sunVector:sunRay,time,gold,worldNight,worldRain,hazeRGB:{value:scene.fog.color},hazeLevel:{value:.0053},liveLake:{value:0},reflection:{value:tex.texture},refMatrix:{value:refMatrix}},vertexShader:`
varying vec3 wp;varying vec4 rp;uniform mat4 refMatrix;
void main(){vec4 pos=modelMatrix*vec4(position,1.);wp=pos.xyz;rp=refMatrix*pos;gl_Position=projectionMatrix*viewMatrix*pos;}`,fragmentShader:`
varying vec3 wp; varying vec4 rp; uniform sampler2D reflection;uniform highp sampler2D lakeHeight;uniform vec3 hazeRGB;uniform float hazeLevel,liveLake;uniform vec3 sunVector;uniform float time,gold,worldNight,worldRain;
${noise}
void main(){
 vec2 p=wp.xz;float t=time*.74;
 vec3 eye=normalize(cameraPosition-wp);
 float footprint=length(fwidth(p));float fade=1.-smoothstep(.035,.22,footprint);
 float gust=n(p*.182-t*.076);
 vec2 adv=p+vec2(.39,-.52)*gust+vec2(.14,.19)*n(p*vec2(.52,1.32)-t*.26);
 vec4 angle=vec4(dot(adv,vec2(2.12,5.07))-t*2.6,dot(p,vec2(-1.31,10.47))+t*3.68,dot(p,vec2(11.21,19.3))-t*4.27,dot(p,vec2(21.,-16.2))+t*3.12);
 vec4 wave=sin(angle+vec4(1.61,1.13,3.24,3.77)*n(adv*.88+t*.15));
 wave*=1.-smoothstep(vec4(.15,.06,.04,.03),vec4(.49,.27,.16,.12),fwidth(angle)*vec4(.121,.068,.041,.037));
 vec2 rip=vec2(n(adv*vec2(2.55,7.3)-t*.74),n(adv*vec2(5.7,16.4)+t*.43))-.5;
 vec2 grad=vec2(dot(wave,vec4(.027,-.012,.019*fade,.013*fade)),dot(wave,vec4(.042,.032,.026*fade,-.016*fade)))+rip*vec2(.067,.116)*fade;
 grad+=vec2(.043,.096)*(vec2(n(p*.93+t*.32),n(p*vec2(.754,2.32)-t*.41))-.5);
 if(worldRain>.08 && footprint<.106){
  vec2 cell=adv*4.8;
  vec2 uvRain=fract(cell)-.5;
  float age=fract(t*2.34+hash(floor(cell)));
  float rr=length(uvRain);
  grad+=uvRain/max(.01,rr)*sin(76.*(rr-.44*age))*.123*worldRain*fade*(1.-age)*(1.-smoothstep(.22,.47,rr))*smoothstep(.0,.12,age);
 }
 // Real deck outline from quays(). A softer wind shadow reaches past the piles.
 float river=abs(p.x)-(24.+clamp((abs(p.y)-72.)/44.,0.,1.)*(4.2*sin(p.y/34.+sign(p.x))+2.5*cos(p.y/13.+sign(p.x)*1.5)));
 float channel=abs(abs(p.x)-231.-sin(p.y*.029)*3.-cos(p.y*.071)*1.4)-9.;
 float bank=max(0.,min(abs(river)-.155,abs(channel)-.17));
 float deck=18.,pile=8.;
 if(abs(p.y)<51. && abs(p.x)<26.){
  bool hall=p.y>0.&&p.x>0.;
  float halfSpan=hall?19.:15.;
  float along=p.y-(p.y<0.?-28.:(hall?26.:25.));
  float lip=(hall?10.:16.)-3.*cos(3.14159*clamp(along/halfSpan,-.5,.5));
  vec2 edge=vec2(lip-abs(p.x),abs(along)-halfSpan);
  deck=max(edge.x,edge.y);
  pile=length(vec2(edge.x,fract(along)-.5))+.9*smoothstep(-.06,.21,edge.y);
  if(p.y<0.)deck=min(deck,max(abs(abs(p.x)-11.89)-.38,abs(along)-2.12));
 }
 float shore=min(bank,abs(deck));
 float closeWater=fade*(1.-smoothstep(8.,32.,length(wp-cameraPosition)));
 // Capillaries only resolve close to the eye. Vary direction, not just UV scale.
 if(liveLake>.5 && closeWater>.005){
  vec2 fine=mat2(.87,.49,-.49,.87)*adv;
  vec2 shortWave=vec2(n(fine*vec2(7.6,38.)+vec2(-1.3,2.)*t),n(fine*vec2(15.,49.)-t*1.32))-.5;
  grad+=shortWave*vec2(.036,.052)*closeWater*(1.-smoothstep(.008,.046,footprint));
 }
 grad*=(.51+.78*gust+.42*worldRain)*(1.-.89*smoothstep(.12,1.4,footprint))*(.61+.39*smoothstep(.0,3.8,min(deck,bank)));
 vec3 normalW=normalize(vec3(grad.x,1.,grad.y));
 vec3 refl=reflect(-eye,normalW);
 float fr=pow(1.-clamp(dot(eye,normalW),0.,1.),4.);
 vec2 uv=rp.xy/max(.01,rp.w)*.5+.5;
 vec2 distort=vec2(dot(grad,vec2(eye.z,-eye.x)),dot(grad,eye.xz));
 vec2 borderUV=smoothstep(vec2(.0),vec2(.039),min(uv,1.-uv));
 float borderWeight=smoothstep(-.08,0.,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 uv=clamp(uv+distort*borderUV*vec2(.114,.301)*(.34+.66*fade)*(.44+.56*smoothstep(.0,.71,shore)),.001,.999);
 vec3 col=mix(vec3(.143,.217,.238),vec3(.56,.67,.719),smoothstep(.022,.42,refl.y));
 col=mix(col,vec3(.72,.407,.228),gold*.69);
 col=mix(col,vec3(.03,.06,.10),worldNight);
 if(liveLake>.5&&rp.w>.0){
  vec2 spr=(.00078+.0032*worldRain+.0012*gust)*vec2(.44,1.0);
  vec3 reflected=texture2D(reflection,uv).rgb*.58+.21*(texture2D(reflection,uv+spr).rgb+texture2D(reflection,uv-spr).rgb);
  col=mix(col,reflected,borderWeight);
 }
 else if(refl.y<.77){
  for(int j=8;j>0;j--){
   vec3 aimLake=wp+refl*float(j)*11.;
   vec3 occupied=texture2D(lakeHeight,.5+aimLake.xz*vec2(.0013671875,.0009114583)).rgb;
   float covered=smoothstep(-.84,1.31,occupied.r*44.-aimLake.y)*smoothstep(.04,.095,occupied.r);
   vec3 concrete=mix(vec3(.134,.109,.075),vec3(.228,.25,.236),occupied.g);
   concrete*=.71+.46*smoothstep(.31,.40,abs(fract(aimLake.y/3.55)-.5));
   col=mix(col,mix(vec3(.053,.095,.05),concrete,occupied.b),covered*(1.-.77*worldNight));
  }
 }
 float shallows=exp(-bank*.72);
 float w=rip.y+wave.x*.24;
 vec3 lake=mix(vec3(.009,.064,.073),vec3(.096,.163,.111),shallows+gust*.17);
 lake*=1.+w*.12+.057*wave.y;
 float under=.37+.63*smoothstep(-1.2,1.52,deck);
 lake*=under*(1.-.29*worldRain);
 vec3 fin=mix(lake,col,clamp(.14+.81*fr+grad.y*.28,.066,.972));
 vec3 sunD=normalize(sunVector);
 float ray=clamp(dot(refl,sunD),0.,1.);
 vec3 sunshine=mix(vec3(1.,.93,.74),vec3(1.,.52,.17),gold);
 float visibleSun=smoothstep(.18,.69,dot(col,vec3(.24,.61,.15)));
 float spec=pow(ray,93.)*.19+pow(ray,840.)*.76+pow(ray,4200.)*3.3;
 fin+=sunshine*spec*(.096+.904*visibleSun)*(1.-worldRain);
 float streak=exp(-.17*abs(abs(p.y)-7.+w*4.))*(1.-smoothstep(18.,25.,abs(p.x)));
 vec3 nightLake=mix(vec3(.003,.013,.022),vec3(.021,.052,.083),fr)+col*(.27+.48*fr);
 nightLake+=vec3(.64,.33,.12)*(streak*.53+shallows*.42)*smoothstep(-.16,.58,w);
 fin=mix(fin,nightLake,worldNight);
 float shade=(.43+.57*smoothstep(.0,1.6,bank))*(.58+.42*smoothstep(-.38,.8,deck));
 float chop=.075*wave.y+.064*rip.x;
 float edgeLine=1.-smoothstep(.0,.056,abs(bank-.12-.21*gust-chop));
 float lapping=1.-smoothstep(.0,.021+.011*gust,abs(pile-.15-.038*wave.x-chop*.5));
 if(shore<2.5 && liveLake>.5 && closeWater>.01){
  float flicker=n(p*vec2(6.2,12.)+wave.x*.29+t*.37);
  fin+=vec3(.078,.113,.084)*(edgeLine+.72*lapping)*closeWater*(1.-worldNight)*smoothstep(.38,.77,flicker);
  shade*=.45+.55*smoothstep(.054,.32,pile);
 }
 float spanZ=abs(p.y);
 float bridge=min(min(spanZ,abs(spanZ-58.)),min(abs(spanZ-178.),min(abs(spanZ-300.),abs(spanZ-480.))));
 float bridgeShade=1.-smoothstep(4.7,8.9,bridge);
 shade*=1.-.25*bridgeShade;
 float distanceToLake=length(cameraPosition-wp);
 vec3 result=mix(fin*shade,hazeRGB,1.-exp(-hazeLevel*hazeLevel*distanceToLake*distanceToLake));
 gl_FragColor=vec4(result,1.);
 #include <colorspace_fragment>
}`}));
water.rotation.x=-pi/2;scene.add(water);
const mirrorLevel={value:0};
function reflect(){
 // Use the nearest pool plane for inland views; no second render target.
 const {x,z,y}=cam.position;
 const island=Math.hypot(x+264,z-443)<46,canal=Math.hypot(x+191,z-373)<42,falls=Math.hypot(x+192,z+356)<39;
 mirrorLevel.value=y<G+23&&(island||canal||falls)?G+(island?.1355:canal?.084:.3525):0;
 mirror.position.copy(cam.position);mirror.position.y=2*mirrorLevel.value-cam.position.y;let v=cam.getWorldDirection(V());v.y*=-1;
 mirror.up.set(0,-1,0);mirror.lookAt(v.add(mirror.position));mirror.updateMatrixWorld();refMatrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 sky.position.copy(mirror.position);water.visible=false;renderer.setRenderTarget(tex);renderer.render(scene,mirror);renderer.setRenderTarget(null);water.visible=true
}
