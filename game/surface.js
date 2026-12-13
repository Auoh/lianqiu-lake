// World-space finish layers keep the stone and road grain continuous across meshes.
const materialCode={
 asphalt:`
 vec2 p=wp.xz;
 float az=abs(p.y);
 float m=min(min(az,abs(az-58.)),min(abs(az-178.),min(abs(az-300.),abs(az-480.))));
 float ax=abs(p.x),lane=min(abs(ax-40.),min(abs(ax-161.),abs(ax-288.)));
 float d=min(m,lane);
 float track=abs(abs(d-2.03)-.798);
 float grain=mix(hash(floor(p*43.)),texture2D(grainTile,p*.56).r,1.-smoothstep(.005,.04,length(fwidth(p))));
 float close=1.-smoothstep(.005,.034,length(fwidth(p)));
 float rough=n(p*.39)*.155+n(p*2.7)*.125+mix(n(p*22.)*.14,n(p*42.)*.24+grain*.43,close);
 float lines=1.-smoothstep(.04,.44,track+n(p*2.)*.075);
 float kerb=smoothstep(3.67,4.53,d);
 vec2 dirLane=m<lane?p.xy:p.yx;
 float tarMix=n(vec2(dirLane.x*.16,dirLane.y*.83));
 float seamLine=abs(fract((dirLane.x+tarMix*.43+.055*grain)/11.8)-.5);
 float repair=(1.-smoothstep(.001,.005+min(.068,length(fwidth(p))*.13),seamLine))*smoothstep(.31,.66,tarMix);
 float patchwork=smoothstep(.53,.62,tarMix+n(p*.07)*.19)*(.51+.49*grain);
 diffuseColor.rgb*=.61+rough-.173*lines-.255*kerb-.29*repair-.084*patchwork;
 diffuseColor.rgb+=vec3(.028,.021,.016)*smoothstep(.26,.81,n(p*vec2(.12,.08)))*(.45+.55*close);
 // Centimetre aggregate, longitudinal polish and feathered edge buildup.
 float footprintA=length(fwidth(p));
 float millimetres=1.-smoothstep(.004,.025,footprintA);
 vec2 quarry=p*58.37+vec2(3.1,-1.8)*n(p*9.);
 vec2 fragmentA=fract(quarry)-.5;
 float stoneID=hash(floor(quarry));
 float rockA=1.-smoothstep(.16,.49,length(fragmentA*vec2(1.08,.83)));
 float exposureA=.55+.6*n(p*7.13);
 float fleckA=millimetres*(rockA*(stoneID-.51)*1.17+.51*(grain-.5))*exposureA;
 float grooves=n(dirLane*vec2(.35,24.)+vec2(0.,2.9)*n(dirLane*.22));
 float sweptA=lines*(.65+.53*grooves);
 float vergeA=smoothstep(3.81,4.46,d+.17*(n(p*6.)-.5));
 float depositA=vergeA*smoothstep(.24,.83,n(p*5.)*.51+n(p*.8)*.6);
 float edgeWear=smoothstep(3.36,4.5,d)*(.23+.77*n(p*1.8));
 diffuseColor.rgb*=max(.36,.95+fleckA-.095*sweptA+.064*(grooves-.5)*(1.-smoothstep(.025,.1,footprintA))-.19*edgeWear);
 diffuseColor.rgb+=vec3(.055,.043,.026)*depositA;
 diffuseColor.rgb+=vec3(.012,.014,.016)*lines*(1.-smoothstep(.09,.46,normalize(cameraPosition-wp).y));
 float joint=abs(fract((p.x+.014*n(p*3.))/22.+.5)-.5)*22.;
 if(m<4.45 && abs(p.x)<24.)diffuseColor.rgb*=.6+.4*smoothstep(0.,.073,joint);
 diffuseColor.rgb+=vec3(.018,.023,.032)*(1.-smoothstep(.04,.45,normalize(cameraPosition-wp).y))*(n(p*.64)+.2);
 if(damp>.01){
   vec4 rpWet=wetVP*vec4(wp.x,0.,wp.z,1.);
   vec2 uvWet=clamp(.5+.5*rpWet.xy/max(.01,rpWet.w)+vec2(.0,(grain-.5)*.014+(n(p*vec2(.58,7.))-.5)*.026),.003,.997);
   vec3 lightWet=hasWater>.5?texture2D(wetView,uvWet).rgb:vec3(.23,.36,.49)*(1.-.75*dusk);
   float wetF=1.-abs(normalize(cameraPosition-wp).y);
   float ripple=n(p*vec2(4.,26.))-.5;
   float puddle=smoothstep(.31,.63,n(p*.46)+.15*n(p*vec2(.92,3.7))-.11*lines+.072*ripple);
   float streak=pow(max(0.,dot(normalize(cameraPosition-wp),normalize(vec3(.18,.11,1.)))),10.);
   lightWet+=vec3(.11,.16,.23)*(.65+.35*streak);
   lightWet*=.8+.4*grain+.34*ripple;
   vec2 dq=wp.xz-beamPose.xy;
   float advance=dot(dq,beamPose.zw);
   float across=abs(dot(dq,vec2(beamPose.w,-beamPose.z)));
   float red=exp(-abs(across-.71)*3.8)*smoothstep(2.23,2.84,-advance)*exp(-max(0.,-advance-2.84)*.59);
   diffuseColor.rgb+=damp*vec3(1.9,.012,.002)*red*(.55+beamPower.y)*beamPower.x*(.35+.82*puddle+.8*grain);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.47+lightWet*(.21+.79*wetF*wetF)*(.12+.88*puddle),damp);
 }
 vec2 delta=p-beamPose.xy;
 float fwd=dot(delta,beamPose.zw),lateral=abs(dot(delta,vec2(beamPose.w,-beamPose.z)));
 float softOcclusion=exp(-pow(lateral/.99,4.)-pow(abs(fwd)/2.48,6.));
 diffuseColor.rgb*=1.-.74*softOcclusion;
 if(beamPower.z>.02){
  float width=1.14+.212*max(0.,fwd);
  float pool=exp(-pow(abs(lateral-.72)/width,2.))*smoothstep(2.28,4.9,fwd)*(1.-smoothstep(9.,32.,fwd));
  float band=m<lane?abs(mod(p.x,30.)-15.):abs(mod(p.y,30.)-15.);
  float lamp=exp(-.029*band*band-.042*d*d);
  diffuseColor.rgb+=beamPower.z*(vec3(.88,1.,1.21)*beamPower.x*pool*(.78+.45*grain)+vec3(.41,.21,.087)*lamp*(.38+.38*grain+.21*damp));
 }
 `,
 pavers:`
 if(abs(wp.x+57.)<4.26&&abs(wp.z+35.)<8.&&wp.y>1.254){
  vec2 uv=vec2(wp.x+57.,abs(wp.z+35.));
  vec2 desk=max(abs(uv+vec2(1.89,0.))-vec2(.55,2.26),0.);
  vec2 seat=max(abs(vec2(abs(uv.x)-1.335,uv.y-5.47))-vec2(.53,1.48),0.);
  vec2 table=max(abs(uv-vec2(0.,5.47))-vec2(.56,.99),0.);
  float occ=min(min(length(desk),length(seat)),min(length(table),min(uv.x+3.8,7.75-uv.y)));
  diffuseColor.rgb*=.34+.66*smoothstep(-.065,.83,occ);
  float lineX=uv.x+(wp.x-cameraPosition.x)/max(.16,cameraPosition.y-wp.y)*3.35;
  float spec=abs(fract((lineX-2.2)/1.59+.5)-.5);
  diffuseColor.rgb+=vec3(.19,.144,.092)*exp(-spec*8.)*(1.-smoothstep(1.4,4.6,abs(lineX)));
 }

 if(abs(wp.x)<24.3&&abs(wp.z)>4.49&&abs(wp.z)<6.63){
   float along=abs(mod(wp.x,2.)-1.);
   float across=abs(wp.z)-6.215;
   float pool=exp(-7.5*along*along-2.96*across*across);
   diffuseColor.rgb=diffuseColor.rgb*(.89-.27*damp)+dusk*pool*vec3(1.94,1.003,.364);
  }
 vec2 q=wp.xz/vec2(1.2,.62);q.x+=.5*mod(floor(q.y),2.);
 float facadeNoise=n(wp.xz*vec2(1.4,.7));
 float dullPave=n(wp.xz*.47+.75*facadeNoise);
 float pavementClose=1.-smoothstep(.02,.135,length(fwidth(wp.xz)));
 float sandPave=hash(floor(wp.xz*119.))-.5;
 vec2 grout=abs(fract(q)-.5)*vec2(1.2,.62);
 float inset=min(.6-grout.x,.31-grout.y);
 float bevelPave=exp(-inset*102.)*pavementClose;
 diffuseColor.rgb*=.89+.157*dullPave+.108*facadeNoise-.25*damp-.24*bevelPave;
 diffuseColor.rgb*=1.+sandPave*.177*pavementClose;
 diffuseColor.rgb*=mix(vec3(.93,.94,.95),vec3(1.03,.994,.939),hash(floor(q)*7.127));
 vec2 edge=abs(fract(q)-.5);
 float seam=smoothstep(.478,.498,max(edge.x,edge.y));
 diffuseColor.rgb*=(.78+.16*hash(floor(q))+.14*n(wp.xz*24.)-.29*seam*(1.-smoothstep(.08,.2,fwidth(q.x))));
 `,
 fired:`
 vec2 b=vec2(wp.x+wp.z,wp.y)/vec2(.34,.115);b.x+=.5*mod(floor(b.y),2.);
 float mortar=max(smoothstep(.466,.49,abs(fract(b.x)-.5)),smoothstep(.415,.497,abs(fract(b.y)-.5)));
 float nearBrick=1.-smoothstep(.12,.65,max(fwidth(b.y),fwidth(b.x)));
 diffuseColor.rgb*=.94+.104*n(wp.xz*.9+wp.y)+nearBrick*(hash(floor(b))*.21-.155);
 diffuseColor.rgb+=vec3(.076,.055,.039)*mortar*nearBrick;
 vec2 fireP=vec2(wp.x+wp.z,wp.y);
 float faceR=hash(floor(b)+17.86);
 float bevelR=smoothstep(.013,.065,fract(b.y))*(1.-smoothstep(.882,.962,fract(b.y)));
 float stainR=n(fireP*vec2(6.45,.397));
 float streakR=n(fireP*vec2(29.,1.28));
 float pitR=1.-smoothstep(.005,.024,length(fwidth(fireP)));
 float scallopR=1.-smoothstep(.06,.54,abs(fract((wp.y-1.25)/3.55)-.82));
 diffuseColor.rgb*=mix(vec3(.8,.72,.66),vec3(1.19,1.12,1.02),faceR*nearBrick+.5*(1.-nearBrick));
 diffuseColor.rgb*=1.-.268*(1.-bevelR)*nearBrick-.21*stainR*scallopR-.09*streakR*(1.-scallopR)+.52*pitR*(n(fireP*112.)-.5);
 float staining=n(vec2((wp.x+wp.z)*2.2,wp.y*.28));
 diffuseColor.rgb*=1.-(.07+.18*staining)*(1.-smoothstep(1.25,2.83,wp.y))-.11*damp;
 `,
 glazed:`
 vec3 e=normalize(wp-cameraPosition);
 vec3 normG=normalize(wn);
 vec3 r=reflect(e,normG);
 float inc=clamp(abs(dot(normG,e)),0.,1.);
 float fresnel=pow(1.-inc,4.);
 vec2 q=vec2(wp.x+wp.z,wp.y-1.25);
 float floorY=fract(q.y/3.55);
 vec2 bayG=floor(q/vec2(2.42,3.55));
 float blind=hash(bayG);
 float warpG=(n(q*.54)-.5)*.012+.0037*sin(q.y*3.6+blind*6.28);
 r=normalize(r+vec3(warpG*.91,warpG+.004*(blind-.5),warpG*.64));
 float fine=1.-smoothstep(.035,.17,fwidth(q.x));
 float grid=(1.-smoothstep(.003,.018,abs(fract(q.x*.91)-.5)))*fine;
 float transom=(1.-smoothstep(.007,.015,abs(floorY-.77)))*(1.-smoothstep(.008,.05,fwidth(q.y)/3.55));
 // Ray sample the same building and tree heights used by the park. Reflection changes with head angle.
 vec3 skyPane=mix(vec3(.567,.685,.726),vec3(.088,.237,.399),smoothstep(.05,.64,r.y));
 vec2 haze=r.xz/(max(.09,r.y)+.14);
 float mist=.61*n(haze*2.1)+.28*n(haze*4.7)+.11*n(haze*11.4);
 skyPane+=smoothstep(.446,.681,mist)*vec3(.386,.347,.317)*smoothstep(.0,.25,r.y);
 skyPane=mix(skyPane,vec3(.511,.57,.614),damp*.75);
 skyPane=mix(skyPane,vec3(.69,.419,.25),parkSun*.53);
 vec3 refl=mix(vec3(.069,.083,.072),skyPane,smoothstep(-.048,.026,r.y));
 if(r.y<.86&&r.y>-.61){
  for(int si=10;si>=0;si--){
   float stepG=7.5+float(si)*(6.6+.64*float(si));
   vec3 testG=wp+r*stepG;
   vec2 coordG=.5+testG.xz*vec2(.0013671875,.0009114583);
   vec4 sampleG=texture2D(horizonTex,coordG);
   float highG=sampleG.r*44.;
   float maskG=smoothstep(-.59,.91,highG-testG.y)*smoothstep(1.,2.,testG.y)*smoothstep(2.,5.,highG);
   float groupG=step(.5,sampleG.b);
   float txG=testG.x+testG.z;
   float ribG=smoothstep(.39,.46,abs(fract(txG*.333)-.5));
   float lineG=smoothstep(.356,.432,abs(fract((testG.y-1.25)/3.55)-.5));
   vec3 cityG=mix(vec3(.049,.087,.122),mix(vec3(.39,.237,.155),vec3(.449,.443,.386),sampleG.g),max(ribG,lineG));
   vec3 leafG=mix(vec3(.026,.049,.031),vec3(.084,.134,.047),sampleG.g);
   vec3 mirrorG=mix(leafG,cityG,groupG)+stepG*.0006;
   refl=mix(refl,mirrorG,maskG*.82);
  }
 }
 // Recessed office floor, partition and ceiling panels in pane coordinates.
 float along=e.x*normG.z-e.z*normG.x;
 float depthG=min(5.4/max(.17,inc),abs((step(0.,e.y)-floorY)*3.55/max(abs(e.y),.01)));
 vec2 room=vec2(q.x+depthG*along,q.y+depthG*e.y);
 vec2 tileG=abs(fract(vec2(room.x*.55,depthG*inc*.48))-.5);
 float lightG=(1.-smoothstep(.081,.14,tileG.x))*(1.-smoothstep(.25,.32,tileG.y))*step(.04,e.y)*fine;
 float panelG=smoothstep(.441,.482,abs(fract(room.x/3.)-.5));
 float office=step(.63,blind)*smoothstep(.04,.09,floorY)*(1.-smoothstep(.88,.93,floorY));
 float rowG=hash(vec2(floor(q.y/3.55),floor((wp.x-wp.z)/14.)));
 float dropG=.30+.54*fract(blind*7.97+.24*rowG);
 float roller=step(.54,blind)*smoothstep(dropG,dropG+.011,floorY);
 float slats=(.5+.5*sin(q.y*87.+blind*12.))*(1.-smoothstep(.025,.065,fwidth(q.y)));
 float rakeG=fract((q.x+depthG*along*.36)*.412);
 float frameG=smoothstep(.456,.499,abs(rakeG-.5));
 float hoodG=smoothstep(.58,.618,floorY)*step(.35,rowG);
 float tintG=hash(vec2(bayG.x,floor(bayG.y*.45)));
 vec3 inner=diffuseColor.rgb*.29+(.017+.024*blind)*vec3(.82,.89,.96)*(1.-.77*panelG);
 inner+=vec3(.225,.206,.172)*lightG*(.14+blind)*smoothstep(.32,.73,rowG);
 inner+=vec3(.051,.042,.031)*hoodG*(1.-frameG)*(.32+.73*blind);
 inner*=1.-.43*frameG;
 inner=mix(inner,mix(vec3(.19,.178,.143),vec3(.14,.165,.168),rowG)*(.42+.69*blind)*(.78+.42*slats),roller*.91);
 vec3 pane=mix(inner,refl,.296+.095*rowG+.135*tintG+.35*fresnel);
 float dirtG=n(q*vec2(12.,.82))*(1.-smoothstep(.03,.33,floorY));
 float overG=1.-smoothstep(.53,.999,floorY);
 pane*=mix(vec3(.86,.937,1.),vec3(1.,.98,.91),tintG)*(.78+.2*overG-.17*dirtG);
 pane+=vec3(.038,.034,.024)*dirtG*fine;
 float abrasionG=n(q*vec2(.85,7.87))*.029;
 pane*=.62+.38*smoothstep(.03,.241,min(floorY,1.-floorY)+abrasionG);
 float upperShadeG=1.-smoothstep(.0,.137,abs(floorY-.827));
 pane*=1.-.166*upperShadeG;
 // Dappled canopy bounce and dark powder-coated seals at the base of the pane.
 float blindsG=step(.66,blind)*smoothstep(.087,.157,floorY)*smoothstep(.07,.13,1.-floorY);
 float clothG=(.65+.35*slats)*blindsG*roller;
 pane=mix(pane,vec3(.165,.174,.177)*(.51+.51*rowG),clothG*(1.-fresnel)*.48);
 pane=mix(pane,pane*vec3(.14,.20,.286),dusk);
 pane+=mix(vec3(1.,.61,.283),vec3(.66,.79,.94),step(.91,blind))*max(parkSun*.54,dusk*2.61)*office*(.245+.58*floorY)*(.91-.43*roller);
 diffuseColor.rgb=pane*(1.-.51*max(grid,transom));
 `,
 timber:`
 if(wp.x>=56.&&wp.x<=70.&&abs(wp.z)<8.75&&wp.y<1.28){
  vec2 uv=vec2(wp.x,abs(wp.z));
  vec2 chair=vec2(min(abs(uv.x-58.4),abs(uv.x-62.)),abs(uv.y-5.4));
  float border=min(min(abs(uv.x-65.)-.67+max(0.,uv.y-4.56),8.4-uv.y),min(length(vec2(chair.x,chair.y-1.35))-.13,length(chair)-.28));
  diffuseColor.rgb*=.36+.64*smoothstep(-.05,1.,border);
  vec2 b=vec2(wp.x/2.36,wp.z/.235);b.x+=hash(vec2(floor(b.y),0.));
  vec2 edge=abs(fract(b)-.5);
  diffuseColor.rgb*=.88+.2*hash(floor(b))-.36*smoothstep(.47,.5,max(edge.y,edge.x*1.017-.024));
 }
 vec2 grainAxis=vec2(wp.x+wp.y*.13,wp.z+wp.y);
 float pixels=length(fwidth(grainAxis));
 float micro=1.-smoothstep(.006,.052,pixels);
 float fascia=1.-smoothstep(.032,.19,pixels);
 float patchWood=n(grainAxis*vec2(1.04,3.73));
 float pores=n(grainAxis*vec2(4.71,72.)+patchWood*1.8);
 diffuseColor.rgb*=.84+.21*patchWood+.38*(pores-.5)*micro;
 if(wp.y<1.27&&wp.y>1.14&&abs(wp.x)<25.&&wn.y>.0){
  vec2 deck=wp.xz/vec2(3.78,.192);
  float row=floor(deck.y);
  deck.x+=hash(vec2(row,.82));
  vec2 ends=abs(fract(deck)-.5);
  float split=max(smoothstep(.492,.499,ends.x),smoothstep(.432,.491,ends.y));
  float ch=hash(floor(deck));
  vec2 rivet=vec2(abs(ends.x-.483)*3.78,abs(ends.y-.29)*.192);
  float stain=n(wp.xz*.74);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.34,.53,.13))),.18+.26*stain);
  diffuseColor.rgb*=.84+.21*ch+.13*stain-.52*split*fascia-.54*(1.-smoothstep(.007,.016,length(rivet)))*micro;
  float glint=pow(1.-clamp(normalize(cameraPosition-wp).y,0.,1.),3.);
  diffuseColor.rgb+=glint*vec3(.061,.063,.064)*(.29+.64*patchWood+.63*damp);
 }`
};
function surface(key){
 let m=new T.MeshLambertMaterial();m.name=key;
 m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=s=>{
  s.uniforms.parkSun=gold;s.uniforms.damp=worldRain;s.uniforms.dusk=worldNight;
  if(key==='asphalt'){s.uniforms.beamPose=beamPose;s.uniforms.beamPower=beamPower;s.uniforms.grainTile={value:gritMap};s.uniforms.wetView={value:tex.texture};s.uniforms.wetVP={value:refMatrix};s.uniforms.hasWater=water.material.uniforms.liveLake}
  s.vertexShader='varying vec3 wp,wn;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    #ifdef USE_INSTANCING
     mat4 worldBasis=modelMatrix*instanceMatrix;
    #else
     mat4 worldBasis=modelMatrix;
    #endif
    wp=(worldBasis*vec4(transformed,1.)).xyz;
    wn=mat3(worldBasis)*normal;
  `);
  s.fragmentShader='varying vec3 wp,wn;uniform float parkSun,damp,dusk;\n'+(key==='asphalt'?'uniform vec4 beamPose,beamPower;uniform sampler2D grainTile;uniform mat4 wetVP;uniform sampler2D wetView;uniform float hasWater;\n':'')+noise+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{'+materialCode[key]+'}\n');
 };return m
}
materialCode.laneEnamel=`
 vec2 markP=wp.xz;
 float pxM=length(fwidth(markP));
 float grainM=n(markP*71.);
 float peelM=n(markP*8.27)*.43+grainM*.57;
 float wearM=smoothstep(.621,.82,peelM)*(1.-smoothstep(.013,.041,pxM));
 diffuseColor.rgb*=.68+.19*n(markP*2.)+.13*(grainM-.5)*(1.-smoothstep(.012,.052,pxM));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.071,.067),wearM*.87);
 diffuseColor.rgb*=1.-.28*damp;
`;
const enamel=surface('laneEnamel');
const asphalt=surface('asphalt'),pavers=surface('pavers'),fired=surface('fired'),glazed=surface('glazed'),timber=surface('timber');
// A shared, lobed crown. Weld the normals and bake the darker lower leaves
// into its vertices so nearby trees retain their volume with shadows disabled.
const boughs=(()=>{
 // Four overlapping tufts with their own normals share the 80-triangle
 // budget of the former single geosphere.
 const src=new T.IcosahedronGeometry(1,0),p=src.attributes.position;
 const xyz=[],nr=[],tint=[],idx=[];
 let n=0;
 for(const [ox,oy,oz,rx,ry,rz] of [[0,.24,-.09,.84,.82,.79],[-.54,-.15,.04,.69,.66,.70],[.43,-.18,-.42,.68,.61,.68],[.26,-.14,.56,.73,.64,.67]]){
  let seen=new Map(),angle=1.42*n++,c=cos(angle),s=sin(angle);
  for(let i=0;i<p.count;i++){
   const x0=p.getX(i),y=p.getY(i),z0=p.getZ(i),x=c*x0+s*z0,z=c*z0-s*x0;
   const key=x0+','+y+','+z0;
   if(!seen.has(key)){
    let r=1+.125*sin(x*17+y*13+z*9+angle),X=x*r*rx+ox,Y=y*r*ry+oy,Z=z*r*rz+oz;
    let l=.84+.36*Y+.19*sin(x*7-z*9+y*13+angle);
    seen.set(key,xyz.length/3);xyz.push(X,Y,Z);nr.push(x+ox*.4,y+.18,z+oz*.4);
    tint.push(l*(1+.07*Y),l,l*(1-.13*Y));
   }
   idx.push(seen.get(key));
  }
 }
 const g=new T.BufferGeometry();
 for(let [name,data] of [['position',xyz],['normal',nr],['color',tint]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
 g.setIndex(idx);g.normalizeNormals();src.dispose();return g
})();
const leaves=new T.MeshLambertMaterial({vertexColors:true});leaves.name='crown';
// A volumetric noise field and a fine 3D cell break the long streaks on
// sloping surfaces. Small cutouts fade into larger clumps in the distance.
materialCode.crown=`
 vec3 crownN=normalize(wn),viewLeaf=normalize(cameraPosition-wp);
 float rim=abs(dot(viewLeaf,crownN));
 vec3 xyzLeaf=wp+wp.yzx*vec3(.31,-.39,.41);
 float nearLeaf=1.-smoothstep(.047,.19,length(fwidth(wp)));
 // Two octaves of trilinear noise anchored in world space keep the
 // underside of leaves as detailed as their edges when viewed obliquely.
 vec3 qLeaf=xyzLeaf*3.92;
 float fLeaf=fract(qLeaf.y);
 vec2 sideLeaf=qLeaf.xz+floor(qLeaf.y)*vec2(21.,37.);
 float mottled=mix(n(sideLeaf),n(sideLeaf+vec2(21.,37.)),smoothstep(0.,1.,fLeaf));
 qLeaf=(wp.zxy-wp.xyz*vec3(.22,.61,-.44))*vec3(15.,18.,14.)+mottled*1.12;
 fLeaf=fract(qLeaf.y);
 sideLeaf=qLeaf.xz+floor(qLeaf.y)*vec2(11.,23.);
 float chip=mix(n(sideLeaf),n(sideLeaf+vec2(11.,23.)),smoothstep(0.,1.,fLeaf));
 float leafTone=hash(floor(sideLeaf*vec2(1.96,1.33)+chip*.43));
 diffuseColor.rgb*=.65+.66*leafTone;
 vec3 cellLeaf=floor((wp+wp.yzx*vec3(.43,.56,-.57))*vec3(33.,41.,39.)+vec3(chip,mottled,-chip)*1.84);
 float seedLeaf=hash(cellLeaf.xz+cellLeaf.y*vec2(51.,9.));
 float branchL=n(xyzLeaf.xz*1.87+xyzLeaf.y*vec2(.76,-.98));
 float cut=.36*mottled+.28*chip+.16*seedLeaf+.20*branchL;
 float sunlitL=smoothstep(.2,.62,dot(crownN,normalize(vec3(-.56,.78,.32))));
 if(cut+rim*.226<.429+.141*nearLeaf+.058*(1.-rim))discard;
 diffuseColor.rgb*=.82+.24*sunlitL-.12*(1.-nearLeaf);
 float glint=smoothstep(.49,.81,cut);
 float scatter=max(0.,dot(viewLeaf,normalize(vec3(.54,-.80,-.45))));
 diffuseColor.rgb*=(.45+.63*mottled+.62*glint+nearLeaf*((seedLeaf-.5)*.39+1.14*(chip-.5)))*(1.-.16*damp);
 diffuseColor.rgb*=mix(vec3(.58,.69,.79),vec3(1.27,1.107,.824),smoothstep(.22,.82,branchL*.65+chip*.35));
 diffuseColor.rgb+=vec3(.087,.082,.012)*(glint*glint+.76*scatter*glint)*(.51+.57*nearLeaf)*(1.-.76*dusk);
`;
const crown=surface('crown');crown.vertexColors=true;
const trunkWood=(()=>{
 // An irregular root flare, slight crook in the trunk, and gradual taper.
 const p=[],ix=[],g=new T.BufferGeometry(),rings=[[0,1.57],[.061,1.03],[.54,.74],[1,.33]];
 for(let i=0;i<rings.length;i++){
  let [v,r]=rings[i];
  for(let j=0;j<8;j++){
   let a=j*pi*.25, t=r*(1+.084*cos(5*a+i)+(!i&&j%2?.38:0));
   p.push(t*cos(a)+.21*sin(5.7*v),v-.5,t*sin(a)+.24*sin(3.3*v));
   let k=i*8+j,l=i*8+(j+1)%8;
   if(i)ix.push(k-8,k,l,l,l-8,k-8)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g
})();
materialCode.barkFinish=`
 vec2 axis=vec2(wp.x+.73*wp.z,wp.y);
 float warpB=n(axis*vec2(3.4,1.8))*.092+n(axis*vec2(7.5,2.1))*.033;
 vec2 fibreB=axis+vec2(warpB,0.);
 float furrow=n(fibreB*vec2(56.,3.3))+n(vec2(wp.z-wp.x*.33+warpB,wp.y)*vec2(18.,1.7));
 float speckB=n(fibreB*vec2(94.,11.));
 float lichenB=n(vec2(wp.x-wp.z,wp.y)*7.5+.71*speckB);
 diffuseColor.rgb*=.56+.67*smoothstep(.12,.86,speckB);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.341,.343,.259),smoothstep(.696,.87,lichenB)*.49);
 diffuseColor.rgb*=(.42+.56*furrow)*(.44+.56*smoothstep(1.1,1.9,wp.y));
`;
const barkFinish=surface('barkFinish');
const leaflets=new T.MeshLambertMaterial({side:T.DoubleSide});leaflets.name='leaves';
const sprays=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});sprays.name='sprays';
function sprig(){
 let pts=[],norm=[],idx=[],tints=[];
 // Anchor every petiole to an outward facing triangle of the crown.
 const pos=boughs.attributes.position,ix=boughs.index,outer=[];
 for(let f=0;f<ix.count;f+=3){
  let a=V().fromBufferAttribute(pos,ix.getX(f)),b=V().fromBufferAttribute(pos,ix.getX(f+1)),c=V().fromBufferAttribute(pos,ix.getX(f+2));
  let center=a.clone().add(b).add(c).multiplyScalar(1/3);
  if(center.length()>.77&&center.dot(b.sub(a).cross(c.sub(a)).normalize())>.28)outer.push(center)
 }
 // A spray of small tapered leaves oriented around a shared twig base.
 // Exactly 64 layout RNG draws, as before, to keep all tree positions fixed.
 for(let i=0;i<32;i++){
  let c=outer[Math.floor(i*outer.length/32)].clone().multiplyScalar(.951+rand()*.091);
  let e=c.clone().normalize(),u=V(-e.z,0,e.x).normalize(),w=V().crossVectors(e,u),q=.051+rand()*.041;
  for(let j=0;j<6;j++){
   let angle=i*3.71+j*2.397+.34*cos(i*j),r=cos(angle),s=sin(angle),v=pts.length/3;
   for(let [x,Y,z] of [[0,-.04,0],[-.27,.55,.51],[.28,.52,.38],[.02,1.22,.58+.25*s]]){
    let p=c.clone().addScaledVector(e,(j-1.4)*q*.337).addScaledVector(u,(r*x+s*Y)*q).addScaledVector(w,(r*Y-s*x)*q).addScaledVector(e,z*q);
    pts.push(p.x,p.y,p.z);norm.push(e.x+.7*r,e.y+.39+.25*s,e.z+.66*s);
    let warm=.5+.5*sin(13*i+2.135*j),tone=(.55+.49*warm)*(.63+.56*Y);
    tints.push(tone*(.84+.32*warm),tone,tone*(1.07-.36*warm))
   }
   idx.push(v,v+1,v+2,v+1,v+3,v+2)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(idx);g.normalizeNormals();g.setAttribute('color',new T.Float32BufferAttribute(tints,3));return g
}
const twigs=sprig();
// Bent, layered rays around a pollen disc. One instanced flower head in
// local botanical coordinates, tinted per plant. No billboard or texture.
const flowerPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});flowerPaint.name='aster';
const aster=(()=>{
 const pos=[],idx=[],tint=[];
 function knot(r,a,y,v,w=.95,b=.85){
  let x=r*cos(a),z=r*sin(a);
  pos.push(x,y+x*.16+z*.1,z);
  tint.push(v,v*w,v*b);return pos.length/3-1
 }
 for(let j=0;j<18;j++){
  const inner=j>=11,a=j*2.4,k=(inner?.684:.98)*(.9+.126*sin(12.1*j));
  const bend=(inner?.53:.235)+.181*cos(j*4.17),u=.247+.043*cos(j*1.9);
  const n=knot(.093,a,-.08,.423,.69,.25);
  knot(.52*k,a-u,bend*.64,.72);
  knot(.54*k,a+u,bend*.56,.86);
  knot(.923*k,a-.69*u,bend*.87,1.208);
  knot(k,a,bend*.62,1.17);
  knot(.951*k,a+.63*u,bend,1.32);
  idx.push(n,n+2,n+1,n+1,n+2,n+4,n+1,n+4,n+3,n+2,n+5,n+4)
 }
 const heart=knot(0,0,.293,.94,.52,.07);
 for(let i=0;i<11;i++){
  const a=i*pi*2/11;
  knot(.244,a,.185+.04*sin(i*3.51),.84+.17*cos(i*2.41),.54,.095);
  idx.push(heart,heart+(i+1)%11+1,heart+i+1)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 g.setIndex(idx);g.computeVertexNormals();return g
})();
const fronds=(()=>{
 const pts=[],tint=[],idx=[];
 for(let j=0;j<21;j++){
  let a=j*2.4,r=.18+.82*(j/21),l=.66+.36*cos(j*4.2);
  const i=pts.length/3;
  for(const [dr,dw,h,t] of [[.56,0,0,.29],[.76,.086,.81,.91],[.76,-.086,.92,.77],[1,0,1.08,1.18]]){
   pts.push(r*dr*cos(a)+dw*sin(a),h*l,r*dr*sin(a)-dw*cos(a));
   tint.push(t*.85,t,t*.8)
  }
  idx.push(i,i+2,i+1,i+1,i+2,i+3)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(idx);g.computeVertexNormals();return g
})();
function flowerCluster(x,y,z,r,color,seed){
 for(let j=0;j<3;j++){
  const a=j*2.399+seed*8.13,h=r*(j===0?1.1:.72+.381*sin(seed+j)),w=r*(.21+.43*j),d=r*(.41+.166*cos(seed*3.43+j));
  let X=x+cos(a)*w,Z=z+sin(a)*w;
  const stem=V(X-x,h+.13,Z-z);
  draw(cyl,(x+X)*.5,y+(h-.13)*.5,(z+Z)*.5,.0037,stem.length(),.0037,0x586030,leaflets,new T.Quaternion().setFromUnitVectors(unit,stem.normalize()));
  const rot=new T.Quaternion().setFromUnitVectors(unit,V(.68*cos(a),.686+.36*cos(a*2.4),.68*sin(a)).normalize());
  draw(aster,X,y+h,Z,d,d,d,color,flowerPaint,rot)
 }
 draw(fronds,x,y-.22,z,r*1.6,.23,r*1.6,0x63742d,sprays,seed)
}
// One low-poly tapered limb and two side shoots form a fork. Local +Y
// points outwards; branch starts are embedded in the tapered trunk.
const treeFork=(()=>{
 const g=new T.BufferGeometry(),p=[],ix=[];
 function rod(x0,y0,z0,x1,y1,z1,r,q,sides){
  let start=p.length/3;
  for(let k=0;k<sides;k++){
   let a=k*2*pi/sides,u=cos(a),v=sin(a);
   p.push(x0+r*u,y0,z0+r*v,x1+q*u,y1,z1+q*v);
   const i=start+k*2,j=start+((k+1)%sides)*2;
   ix.push(i,i+1,j+1,j+1,j,i)
  }
 }
 rod(0,0,0,0,.94,0,1,.18,5);
 rod(0,.42,0,6.8,.83,2.6,.55,.09,3);
 rod(0,.59,0,-4.3,.91,5.1,.44,.06,3);
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g
})();
const plantedTrees=[];
function grove(x,z,h,autumn=false){
 const railGap=abs(Math.hypot(x,max(0,abs(z)-375))-113);
 if(railGap<2.18+h*.45)h=min(h,3.65);
 if(abs(abs(x)-104)<4.72&&abs(z)<405&&abs(abs(x)-101.1)<.1)x=Math.sign(x)*98.43;
 plantedTrees.push([x,z,h]);
 const character=sin(x*.294-z*.779),column=character>.52,spreading=character<-.5;
 const bark=column?0x625846:spreading?0x594735:0x504739;
 const base=C(pick(autumn?[0xc7812f,0xa9512a,0xc99a37,0xb17e3d]:column?[0x596e3e,0x61782f,0x798642,0x556d42]:spreading?[0x526c36,0x78843a,0x4c6d47,0x527143]:[0x4c6836,0x587141,0x446641,0x394f31]));
 // Keep previous RNG sequence. A stable habit and irregular growth by
 // level determine the broad spreading, loose upright and columnar forms.
 const levels=abs(z)<76&&abs(x)<70?13:7;
 const reach=h*(.216+.083*rand())*(column?.57:spreading?1.31:1.08),turn=rand()*6,slant=(rand()-.5)*.64;
 const lean=.21*cos(turn),rise=h*(column?.71:.615),up=V(slant,rise,lean);
 draw(trunkWood,x+slant*.5,1.07+rise*.5,z+lean*.5,.020*h,up.length(),.019*h,bark,barkFinish,new T.Quaternion().setFromUnitVectors(unit,up.normalize()));
 for(let i=0;i<levels;i++){
  const a=turn+i*2.39996+.28*sin(i*2+turn),k=i/(levels-1);
  const r=reach*(.86-(spreading?.62:.79)*k)*(.79+.53*rand());
  const dx=x+cos(a)*r+slant,dz=z+sin(a)*r+lean;
  const y=1.25+h*((column?.411:spreading?.55:.46)+(column?.433:spreading?.226:.363)*k+rand()*.086);
  const size=h*(.117+rand()*.058)*(levels===7?1.14:1);
  const tone=base.clone().multiplyScalar(.68+k*.51+rand()*.31);
  if(i<9){
   const t=.44+.49*k,bx=x+slant*t,bz=z+lean*t,by=1.07+t*rise;
   const axis=V(dx-bx,y-by,dz-bz),thick=(.0093-.0041*k)*h;
   draw(treeFork,bx,by,bz,thick,axis.length(),thick,bark,barkFinish,new T.Quaternion().setFromUnitVectors(unit,axis.normalize()))
  }
  const w=size*(column?.77:spreading?1.21:1.04),l=size*(column?1.31:spreading?.79:.982);
  draw(boughs,dx,y,dz,w,l,w*.912,tone,crown,a);
  draw(twigs,dx,y,dz,w,l,w*.912,tone.clone().multiplyScalar(1.31),sprays,a)
 }
 if(h>3.7&&abs(x)>29&&abs(z)>68){
  const inWalk=abs(abs(x)-104)<4.2||abs(abs(x)-119)<1.34||
    halls.some(v=>abs(v.a.z-z)<1.84&&abs(v.face-x)<11.8&&(x-v.face)*v.dir>0);
  if(inWalk){
   // Cast-iron grilles only where paving already reaches the tree.
   box(x,1.201,z,1.36,.079,1.36,0x413c32);
   for(let t of [-1,1]){
    box(x+t*.655,1.243,z,.052,.025,1.36,0x746b5b);
    box(x,1.243,z+t*.655,1.32,.025,.052,0x746b5b)
   }
   for(let j=-6;j<=6;j++)box(x+j*.094,1.243,z,.054,.024,1.25,0x595947);
   return
  }
  let dist=abs(x),margin=min(abs(dist-40),abs(dist-161),abs(dist-288));
  if(margin>8.95&&!onSpan(z,-2)){
   let r=min(1.11,h*.13);
   draw(treeFloor,x,1.147,z,r,.65+.16*sin(turn),r,autumn?0x988047:0x778442,leaflets,turn);
   if(dist>34&&abs(dist-231)>15&&margin>9.24&&margin<14.3&&abs(z)<510){
    // A loose perennial strip below the canopy with two drifts of sedge.
    const light=sin(x*2.1+z*.32),dir=light>0?1:-1;
    const count=light>-.5?5:3;
    for(let j=0;j<count;j++){
     let ax=turn+j*2.4,off=cos(ax)*.48;
     let size=.24+.32*(.5+.5*cos(turn+j*1.4)),X=x+off,Z=z+dir*(.62+.66*j);
     draw(boughs,X,1.16+size*.49,Z,.77*r,size,.77*r,j===1?0x78903c:light>.41?0x3d6437:0x58702a,crown,ax);
     if(j===1||j===count-1)draw(treeFloor,X,1.139,Z,.92,.86,.88,0x839845,leaflets,ax)
    }
   }
  }
 }
}
function facade(x,z,w,d,f,col,type){
 const b=ground,h=f*3.55,roof=b+h,isNear=abs(x)<74&&abs(z)<69,red=type===2&&col!==0xf2dda5;
 const address=allBuildings.at(-1).id,zone=address[0],number=Number(address.slice(1));
 // Select by address. Independent of the seeded world generator and stable between detail levels.
 const variant=number%3,brick=red&&zone!=='G'||zone==='G'&&variant!==2;
 const limestone=zone==='A'||zone==='F',gabled=zone==='B'||zone==='E';
 const curtain=zone==='H'||zone==='C',cornice=zone==='F'||zone==='D';
 const wallMat=brick?fired:stone,stoneCol=brick?0xd2b99c:0xdcd7ca;
 const arcade=limestone&&variant===0;
 const crownRoom=!gabled&&!(x===-89&&z===-28)&&!(zone==='G'&&x>=100&&number%6===5)
  &&(variant===1||zone==='H'&&variant===0||zone==='G'&&number%6===0);
 const skin=({A:[0xddcead,0xcaba94,0xe5d6c0],B:[0xf0ebe0,0xd2d0c6,0xe4dbc8],C:[0xb1b9bf,0xe5e1d4,0xa1acaf],
  D:[0x9a533f,0x853e2f,0xb7775c],E:[0x775342,0x785141,0x89624b],F:[0xba986b,0xdac4a8,0xd7c9b7],
  G:[0x984931,0xb05e41,0xd8bd98],H:[0x96a5a7,0xddd9d3,0xc7c9c0]})[zone][variant];
 const lobbyBay=x===-62&&z===-35;
 const access=(abs(x)===136?1:-1)*Math.sign(x);
 if(lobbyBay){
  solids.push([-66.2,z,5.4,8.6,h+.85]);
  box(-65.85,b+1.725,z,9.79,3.45,d-.51,col,wallMat);
  box(x,b+1.725+h/2,z,w-.51,h-3.45,d-.51,col,wallMat)
 }else{
 solids.push([x,z,w/2+.6,d/2+.6,h+.85]);
 halls.push({a:allBuildings.at(-1),dir:access,face:x+access*w/2,solid:solids.at(-1)});
 box(x,b+(h+3.32)/2,z,w-.51,h-3.32,d-.51,col,wallMat);
 box(x-access*3.7,b+1.66,z,w-7.91,3.32,d-.51,col,wallMat)
 }
 box(x,roof-.06,z,w+1.072,.39,d+1.072,stoneCol);
 box(x,roof-.28,z,w+.951,.094,d+.951,brick?0x4a3c36:0x686763);
 box(x,roof+.17,z,w-.23,.14,d-.23,0x55636a);
 if(crownRoom){
  // LQ-025: a recessed glazed storey, white cap, projecting fins and a service core.
  // All lie within the existing footprint. The upper parapet hides the roof membrane.
  const W=w*(curtain?.78:.73),D=d*(number%2?.64:.77),height=3.55;
  const tx=x+w*(number%2?.047:-.071),tz=z+d*(number%4<2?.072:-.045);
  const cap=brick?0xd5c4ac:stoneCol,top=roof+height;
  box(tx,roof+.16+height*.5,tz,W,height,D,0x466274,glazed);
  box(tx,top+.194,tz,W+.88,.463,D+.88,cap);
  box(tx,top+.458,tz,W+.032,.106,D+.032,number%2?0x646760:0x545759);
  const signX=number%2?1:-1,core=tx+signX*.213*W;
  box(core,top+1.062,tz,W*.391,1.11,D*.49,0x676f6e);
  box(core,top+1.703,tz,W*.42,.22,D*.51,0x9f9f96);
  const count=W>14?3:2;
  for(let j=0;j<count;j++){
   const px=tx-signX*.256*W,pz=tz+(j-(count-1)*.5)*2.012;
   box(px,top+.911,pz,2.14,.83,1.658,0xadb1ac);
   pole(px,top+1.36,pz,.622,.112,0x334048);
   pole(px,top+1.428,pz,.176,.072,0x969994)
  }
  box(tx-signX*.247*W,top+.731,tz+D*.346,W*.37,.328,.383,0x939492);
  for(let sign of [-1,1]){
   for(let j=-1;j<=1;j++)box(core,top+1.084+j*.242,tz+sign*D*.244,W*.357,.108,.092,0x404648);
   for(let j=0;j<=10;j++){
    let q=j*.1-.5,th=j%2?.097:.338;
    box(tx+q*W,roof+1.973,tz+sign*(D*.5+.075),th,3.496,.27,j%2?iron:cap);
    box(tx+sign*(W*.5+.075),roof+1.973,tz+q*D,.27,3.496,th,j%2?iron:cap)
   }
   box(x,roof+.627,z+sign*(d*.5-.24),w,.81,.285,skin,wallMat);
   box(x+sign*(w*.5-.24),roof+.627,z,.283,.81,d-.54,skin,wallMat);
   box(x,roof+1.071,z+sign*(d*.5-.24),w+.09,.092,.388,stoneCol);
   box(x+sign*(w*.5-.24),roof+1.071,z,.39,.092,d-.53,stoneCol)
  }
 }else if(!gabled&&!(x===-89&&z===-28)&&!(zone==='G'&&x>=100&&number%6===5)){
  const hand=number%2?1:-1;
  const coreX=x-hand*w*.146,coreZ=z+hand*d*.092;
  box(x,roof+.28,z,w*.8,.11,d*.79,variant===2?0x778452:0x8e918c);
  const coreHeight=variant===0?1.85:1.52;
  box(coreX,roof+.3+coreHeight/2,coreZ,w*.43,coreHeight,d*.37,variant===0?0x626863:0x8f918b);
  box(coreX,roof+.38+coreHeight,coreZ,w*.47,.16,d*.4,stoneCol);
  for(let j=-1;j<=1;j++){
   let px=x+hand*w*.29,pz=z+j*2.2;
   box(px,roof+.84,pz,2.4,1.2,1.81,0xb6bcb5);
   pole(px,roof+1.469,pz,.63,.082,0x3d494e)
  }
  // Gravel strip and raised coping keep roof equipment behind a shallow parapet.
  for(let t of [-1,1]){
   box(x,roof+.443,z+t*(d*.5-.24),w,.49,.285,skin);
   box(x+t*(w*.5-.24),roof+.443,z,.283,.49,d-.54,skin);
   box(x,roof+.724,z+t*(d*.5-.24),w+.09,.092,.388,stoneCol);
   box(x+t*(w*.5-.24),roof+.724,z,.39,.092,d-.53,stoneCol);
  }
  if(variant===2||zone==='C'){
   const pz=z-hand*d*.336,px=x-hand*w*.085;
   box(px,roof+.407,pz,w*.61,.164,3.74,0x987357,timber);
   for(let t of [-1,1]){
    box(px,roof+2.862,pz+t*1.32,w*.52,.205,.193,0x4d4a43);
    for(let u of [-1,0,1])box(px+u*w*.245,roof+1.63,pz+t*1.32,.186,2.59,.186,0x524338)
   }
   for(let k=-7;k<=7;k++)box(px+k*w*.036,roof+3.055,pz,.305,.186,3.53,0xc49564,timber);
   for(let t of [-1,1]){
    let lz=z+t*(d*.5-1.25);
    box(x,roof+.539,lz,w*.74,.56,.92,0x9c8e76);
    for(let u=-6;u<=6;u++)draw(boughs,x+u*w*.056,roof+.919,lz,w*.039,.43+.19*cos(u*5+x),.5,u%2?0x648449:0x476843,crown,u)
   }
  }
  if(variant===0)for(let t of [-1,1])for(let j=-2;j<=2;j++)
   box(coreX,roof+1.18+j*.256,coreZ+t*d*.19,w*.381,.119,.13,0x373d3d)
 }
 for(let s=0;s<4;s++){
  const hzn=s%2===0,len=hzn?w:d,dir=s<2?1:-1;
  // Sample the old bay count first. Changing window divisions must not rearrange streets.
  const tones=Array.from({length:Math.round(len/(red?2.83:2.22))},()=>pick([0x405565,0x3b5264,0x465d69,0x566a72]));
  const portico=hzn&&arcade,stack=brick&&variant===0&&hzn;
  const n=portico?2*max(3,Math.round(w/4.5)):stack?Math.round(len/2.43):tones.length,step=len/n;
  const frame=gabled?0x6f4f37:limestone?0x826e52:0x2e3941;
  function panel(u,y,o,width,height,depth,c,m){
   if(!hzn&&dir===(lobbyBay?1:access)){
    if(y+height/2<=b+3.32)return;
    const rise=max(0,b+3.32-y+height/2);height-=rise;y+=rise*.5
   }
   box(x+(hzn?u:dir*(w/2+o)),y,z+(hzn?dir*(d/2+o):u),hzn?width:depth,height,hzn?depth:width,c,m)}
  let front=isNear&&(hzn||dir*x<0);
  // The recessed foyer has its own glazing. Carry the upper bay rhythm down
  // to the pavement without putting any trim across the three-metre doorway.
  const entry=!hzn&&dir===access&&!lobbyBay;
  if(entry){
   const jamb=curtain?0x728389:zone==='B'?0x554337:0x977a54;
   const detail=(u,y,o,span,rise,thick,c,m)=>box(x+dir*(w/2+o),b+y,z+u,thick,rise,span,c,m);
   for(const side of [-1,1]){
    const L=len*.5-1.53,center=side*(1.53+L*.5);
    detail(center,.149,.126,L,.298,.324,0x565854);
    detail(center,.317,.172,L,.092,.318,stoneCol);
    detail(center,2.556,.151,L,.109,.18,jamb);
    detail(center,3.095,.129,L,.403,.236,skin,wallMat);
    detail(center,2.874,.208,L,.063,.162,stoneCol);
    detail(side*1.63,1.607,.219,.187,3.212,.286,jamb);
    detail(side*1.63,1.834,.385,.105,.587,.053,0xffdb99,lit);
    detail(side*3.61,1.636,.179,.081,2.59,.084,jamb)
   }
  }
  for(let i=0;i<=n;i++){
   let u=-len*.5+i*step;
   const edge=i===0||i===n,major=edge||i%(variant===2?3:2)===0;
   const wide=brick&&i>0&&i<n&&(i===1||i===n-1)&&hzn;
   const width=wide?.84:stack?.566:major?(brick?.632:limestone?.516:curtain?.215:.389):curtain?.074:limestone?.128:.103;
   const masonry=major||stack||wide;
   if(!portico||!major)panel(u,b+h/2,masonry?.099:.015,width,h,masonry?.539:.239,masonry?skin:frame,masonry?wallMat:stone);
   if(!portico&&masonry&&(!edge||brick)){
    // Outboard reveal strips catch the sun even with dynamic shadow maps disabled.
    panel(u,b+h/2,.377,width*.69,h-.38,.086,zone==='E'?0x996944:brick?0x874735:limestone?0xe1d5bb:skin,wallMat)
   }
   if(entry&&abs(u)>4.96){
    const pier=major?max(.33,width):.109;
    box(x+dir*(w/2+.157),b+1.658,z+u,major?.555:.181,3.319,pier,major?skin:0x906f50,major?wallMat:stone)
   }
   if(front&&major)panel(u+.032,b+h/2,.421,.064,h,.068,red?0xc48b6c:0xd4c198);
   if(major&&zone==='E')panel(u,b+h/2,.412,.127,h,.14,0x513f33);
   if(i<n){
    let mid=u+step*.5;
    const tone=tones[i%tones.length];
    panel(mid,b+h/2,-.151,step,h,.147,tone,glazed);
    // The opaque foyer side walls reach the outer perimeter on the ground floor.
    // Bring only this storefront glass forward beyond the render on those walls.
    if(hzn&&!lobbyBay&&mid*access>w*.5-7.54-step*.5){
     panel(mid,b+1.666,.017,step-.036,3.102,.078,tone,glazed);
     panel(mid,b+1.666,.083,.057,3.108,.084,frame)
    }
    if(front||curtain||brick&&!stack||entry)panel(mid,b+h/2,-.023,.065,h,.089,frame);
    if(hzn&&brick&&f>=3&&(number+i+2*dir)%3===0){
     // Top-hung sash, with a weather strip and a projecting drip edge.
     const level=1+((5*i+number+s)%(f-1)),oy=b+level*3.55+2.224;
     const px=x+mid+(i%2?-.213:.213)*step,pz=z+dir*(d*.5+.109);
     const tilt=new T.Quaternion().setFromAxisAngle(V(1,0,0),-dir*.361);
     draw(cube,px,oy,pz,step*.372,.937,.062,0x8fa8b1,glazed,tilt);
     box(px,oy-.432,pz+dir*.171,step*.405,.059,.076,frame);
     for(let k of [-1,1])draw(cube,px+k*step*.191,oy,pz,.036,.97,.074,frame,stone,tilt);
     box(px,oy+.441,pz-dir*.153,step*.407,.067,.119,frame)
    }
    if(!hzn&&dir===access&&f>=3&&(number+i*7)%4===0){
     // Partly open top-hung vent with a projecting lower rail, as in LQ-106.
     const level=1+((i+number*3)%(f-1)),oy=b+level*3.55+1.14;
     const x0=x+dir*(w/2+.071),z0=z+mid;
     draw(cube,x0,oy,z0,.047,.85,.81,0x64828d,glazed,new T.Quaternion().setFromAxisAngle(V(0,0,1),dir*.29));
     panel(mid,oy-.4,.20,.86,.047,.085,0x232f35);
     for(let k of [-1,1])draw(cube,x0,oy,z0+k*.414,.061,.89,.042,frame,stone,new T.Quaternion().setFromAxisAngle(V(0,0,1),dir*.29));
     panel(mid,oy+.4,-.051,.854,.045,.091,frame)
    }
   }
  }
  for(let k=0;k<f;k++){
   let y=b+k*3.55;
   const band=limestone&&k%2===0||zone==='B'||zone==='D'&&k%2===1;
   const spandrel=stack?.914:band?.647:curtain?.194:brick?.535:.321;
   const faced=band||brick||limestone;
   panel(0,y+.137,.002,len,spandrel,.31,faced?skin:0x41484c,wallMat);
   if(front||entry||hzn)panel(0,y+2.735,-.009,len,.067,.129,frame);
   if((front||entry)&&k>0){
    // Recessed shadow gap, drip lip, and interrupted sill at slab edge.
    panel(0,y+.132+spandrel*.5,.173,len,.054,.271,0x493e37);
    panel(0,y+.201+spandrel*.5,.186,len+.05,.074,.39,brick?0xb69578:stoneCol);
    if((k+variant)%3===1&&brick){
     for(let b0=0;b0<n;b0++){
      if((number+b0+2*k+zone.charCodeAt(0))%4!==0)continue;
      const u=-len/2+(b0+.5)*step,w0=step*.86;
      for(let j=0;j<4;j++)panel(u,y+2.87+.091*j,.089,w0,.047,.209,0x645347);
      for(let k0 of [-1,1])panel(u+w0*.49*k0,y+3.005,.094,.051,.417,.217,0x302f2c)
     }
    }
   }
   if(stack||brick&&k%2===1||limestone&&k%2===0){
    panel(0,y+.146+spandrel*.5,.154,len,.078,.218,brick?0x734637:stoneCol);
    panel(0,y+.205+spandrel*.5,.096,len,.053,.163,frame)
   }
   if(zone==='E'&&k>0){
    panel(0,y+.238,.208,len+.863,.161,.763,0x8b6347);
    panel(0,y+.148,.497,len+.91,.063,.226,0xb69369)
   }else if(cornice&&k%2===1)panel(0,y+.485,.22,len+.8,.15,.68,stoneCol);
   else if(zone==='B'&&k>0)panel(0,y+.42,.19,len+.7,.16,.66,0x343637);
   else if(front||k%3===0)panel(0,y+.35,.09,len,.1,.38,k===1||k===f-1?stoneCol:0x947a61);
  }
  if(hzn){
   panel(0,b+.177,.192,len+.823,.354,.521,0x605d55);
   panel(0,b+.387,.296,len+.956,.099,.454,0xb8ab92)
  }
  if(!gabled){
   panel(0,roof-.47,.147,len+.6,.21,.59,zone==='C'?0x506066:skin);
   if(variant===2||limestone)panel(0,roof-.247,.269,len+.91,.109,.817,stoneCol)
  }
  if(front&&(!hzn&&dir*x<0)){
   panel(0,b+3.39,.89,len*.7,.155,2.74,0x484c4c);
   panel(0,b+3.54,.89,len*.71,.097,2.75,0xf4e0bb);
   for(let a of [-1,1])panel(a*(len*.33),b+1.69,1.97,.13,3.38,.13,iron)
  }
 }
}

// Nearby traffic uses the same reflection directions as the player's bodywork.
materialCode.roadCoat=`
 vec3 nC=normalize(wn),eyeC=normalize(cameraPosition-wp);
 vec3 rayC=reflect(-eyeC,nC);
 float aC=atan(rayC.x,rayC.z);
 float glossC=pow(1.-abs(clamp(dot(nC,eyeC),-1.,1.)),3.);
 float rimC=.037+.32*glossC;
 float edgeC=.092+.19*hash(vec2(floor(aC*3.56),.6));
 vec3 refC=mix(vec3(.038,.047,.049),vec3(.14,.197,.235),smoothstep(-.15,.041,rayC.y));
 refC=mix(refC,mix(vec3(.84,.894,.902),vec3(.205,.461,.725),smoothstep(.16,.86,rayC.y)),smoothstep(edgeC-.029,edgeC+.041,rayC.y));
 float hotC=pow(max(0.,dot(rayC,normalize(vec3(-54.,80.-46.*parkSun,45.-114.*parkSun)))),219.);
 float glassC=smoothstep(.71,.97,wp.y-1.25)*(1.-smoothstep(.023,.055,diffuseColor.r));
 float headC=smoothstep(.38,.88,diffuseColor.b);
 diffuseColor.rgb=diffuseColor.rgb*(.55+.56*smoothstep(-.06,.79,nC.y))+(.87+.12*damp)*refC*(rimC+.265*glassC)+vec3(1.,.862,.577)*hotC*.8;
 diffuseColor.rgb*=1.-.45*(1.-smoothstep(1.52,1.86,wp.y));
 diffuseColor.rgb+=headC*vec3(.35,.406,.536)*dusk;
`;
const roadCoat=surface('roadCoat');roadCoat.vertexColors=true;roadCoat.side=T.DoubleSide;
