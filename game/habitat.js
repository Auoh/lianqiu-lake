// One small mesh per nearby tree: low sedge rosettes and windblown
// leaf litter. Use a local seed so distribution never shifts the map.
const treeFloor=(()=>{
 const g=new T.BufferGeometry(),p=[];
 let s=8241;const rnd=()=>((s=s*16807%2147483647)/2147483647);
 for(let j=0;j<14;j++){
  let phi=j*2.4,dist=.36+.56*rnd(),x=dist*cos(phi),z=dist*sin(phi);
  for(let k=0;k<6;k++){
   let a=phi+k*2.4,r=.092+rnd()*.25,h=.125+rnd()*.34,u=cos(a),v=sin(a);
   let w=.022+.017*rnd();
   p.push(x,0,z,x+u*r*.38-v*w,h*.68,z+v*r*.38+u*w,x+u*r*.38+v*w,h*.68,z+v*r*.38-u*w,
          x+u*r*.38-v*w,h*.68,z+v*r*.38+u*w,x+r*u,h,z+r*v,x+u*r*.38+v*w,h*.68,z+v*r*.38-u*w)
  }
  for(let k=0;k<2;k++){
   let a=phi+k*1.26,u=cos(a),v=sin(a),w=.034,l=.076;
   let c=x*1.46+.39*rnd(),b=z*1.15-.46*rnd();
   p.push(c-l*u,.014,b-l*v,c+w*v,.036,b-w*u,c-w*v,.041,b+w*u,
    c+w*v,.036,b-w*u,c-w*v,.041,b+w*u,c+l*u,.017,b+l*v)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
})();
// LQ-019 to LQ-023: warm rockwork, bog plants and pads in small sheltered
// stretches, with open water between. All coordinates are in metres.
materialCode.meadow=`
 vec2 sod=wp.xz;
 float patchTint=n(sod*.14)*.57+n(sod*.036)*.43;
 float mottling=.66*n(sod*1.74)+.34*n(sod*6.79);
 float fibers=.48*n(sod*vec2(66.,45.)+mottling*2.)+.52*hash(floor((sod+sod.yx*vec2(.32,-.48))*vec2(144.,91.)));
 float closeGrass=1.-smoothstep(.026,.138,length(fwidth(sod)));
 float stripes=cos((sod.x*.72+sod.y*.41)+.042*mottling);
 float browning=smoothstep(.36,.77,patchTint+.08*mottling);
 vec3 wetGrass=mix(vec3(.54,.68,.58),vec3(1.12,.997,.73),browning);
 diffuseColor.rgb*=wetGrass*(.677+.51*mottling+.046*stripes+closeGrass*(fibers-.5)*.67);
 diffuseColor.rgb*=1.-damp*.23;
`;
const meadow=surface('meadow');
// Warm sun-bleached crowns above the pond and a darker, damp lower band.
materialCode.bankStone=`
 vec2 rock=wp.xz+vec2(.71,.53)*wp.y;
 float fleck=n(rock*12.);
 float warmRock=smoothstep(.02,.38,wp.y+.06*fleck);
 diffuseColor.rgb*=mix(vec3(.42,.53,.40),vec3(1.23,1.13,1.),warmRock);
 diffuseColor.rgb*=.56+.46*fleck+.37*n(rock*2.);
`;
const bankStone=surface('bankStone');
// Metric courses follow the waterline. Horizontal caps use their real seams.
materialCode.quayStone=`
 bool courtyard=wp.x< -180.&&wp.x> -202.&&wp.z>349.&&wp.z<398.;
 float hQ=wp.y-(courtyard?1.334:0.);
 vec3 normQ=abs(normalize(wn));
 vec2 uvQ=normQ.y>.65?wp.zx:vec2(normQ.x>.5?wp.z:wp.x,hQ);
 float pixelQ=length(fwidth(uvQ));
 float detailQ=1.-smoothstep(.009,.083,pixelQ);
 float roughQ=n(uvQ*11.4);
 float ironQ=n(uvQ*2.17+.36*roughQ);
 float grainQ=n(uvQ*97.);
 float tideQ=1.-smoothstep(.015,.192,hQ-.074*ironQ-.035*roughQ);
 float dampQ=max(tideQ,damp*.44);
 vec2 tileQ=uvQ/vec2(1.37,.331);
 tileQ.x+=.46*mod(floor(tileQ.y),2.);
 vec2 stepQ=abs(fract(tileQ)-.5)*vec2(1.37,.331);
 vec2 jointQ=vec2(.685,.1655)-stepQ;
 float lineQ=min(jointQ.x,jointQ.y)+.005*(roughQ-.5);
 float shadingQ=.71+.28*ironQ+.13*roughQ+.14*detailQ*(grainQ-.5);
 if(!courtyard && normQ.y<.65){
  shadingQ*=.86+.23*hash(floor(tileQ));
  shadingQ*=1.-.53*(1.-smoothstep(.002,.016,lineQ))*detailQ;
  shadingQ+=.057*(1.-smoothstep(.014,.024,lineQ))*detailQ;
 }
 diffuseColor.rgb*=shadingQ*mix(vec3(1.),vec3(.34,.4,.37),dampQ);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.069,.096,.034),tideQ*smoothstep(.51,.79,.57*ironQ+.43*roughQ));
`;
const quayStone=surface('quayStone');
function plantShore(){
 let k=934771;
 const rnd=()=>((k=Math.imul(k,1664525)+1013904223)>>>0)/4294967296;
 const choose=list=>list[Math.floor(rnd()*list.length)];
 const rocks=[0x928670,0x706958,0xae9a76,0x8e7d65,0x646053];
 const greens=[0x68792e,0x3f652c,0x719337,0x496a38,0x85964b];
 // Folded lance-shaped leaves grow from a common base. Unlike the canopy
 // sprigs these remain visible even on the lowest tier.
 const rush=new T.BufferGeometry(),points=[];
 for(let j=0;j<9;j++){
  const a=j*2.4,h=.44+.56*rnd(),r=.14+.42*rnd(),x=cos(a),z=sin(a);
  const tip=[x*r,h,z*r],left=[x*r*.32-z*.069,h*.53,z*r*.32+x*.069],
   right=[x*r*.32+z*.069,h*.53,z*r*.32-x*.069],fold=[x*r*.26,h*.63,z*r*.26];
  points.push(0,0,0,...left,...fold,0,0,0,...fold,...right,...left,...tip,...fold,...fold,...tip,...right)
 }
 rush.setAttribute('position',new T.Float32BufferAttribute(points,3));rush.computeVertexNormals();
 const reed=new T.MeshLambertMaterial({side:T.DoubleSide});
 const pad=new T.CylinderGeometry(.93,1,.06,12,1,false,.13,2*pi-.26);
 function pocket(x,z,side,sz){
  // side points from the dry bank into the water, including on the two canals.
  for(let i=0;i<4;i++){
   const y=sz*(.44+.65*rnd()),u=x+side*(.14+rnd()*.51),v=z+(i-1.5)*.64;
   draw(leaf,u,y*.04,v,y*1.05,y*.77,y*.91,choose(rocks),bankStone,rnd()*pi);
   for(let j=0;j<3;j++){
    const pebble=.09+.047*j;
    draw(leaf,u+side*y*.91,-.013,v+(j-1)*.39,pebble,pebble*.72,pebble*.88,choose(rocks),bankStone,j*2.4)
   }
   draw(rush,u+side*.5,-.085,v+.31,.72,.46+.76*rnd(),.92,choose(greens),reed,rnd()*pi)
  }
  const cx=x+side*(1.62+.86*rnd());
  for(let i=0;i<10;i++){
   const theta=i*2.4,r=Math.sqrt(i)*.32,w=.092+.137*rnd();
   const X=cx+r*cos(theta),Z=z+1.28*r*sin(theta);
   draw(pad,X,.018+.0018*i,Z,w,w,w*.96,choose(greens),foliage,rnd()*6.28);
   if(i===0&&rnd()<.58){
    for(let j=0;j<5;j++){
     const a=1.257*j;
     draw(leaf,X+.056*cos(a),.083,Z+.056*sin(a),.063,.066,.032,j%2?0xffced3:0xffebdb,foliage,-a)
    }
   }
  }
 }
 for(const s of [-1,1]){
  for(let z=-507;z<509;z+=9+rnd()*18){
   if(onSpan(z,-5))continue;
   if(abs(z)>72){
    const edge=bank(s,z);
    pocket(s*edge,z,-s,.78+.55*rnd());
    // Landward flowering groups behind the 2.8 metre pedestrian margin.
    if(edge<28.4){
     for(let j=0;j<6;j++){
      const v=z+j*.71-1.83,u=s*(bank(s,v)+4.14+.59*rnd());
      const h=.29+.46*rnd(),tint=choose(greens);
      draw(boughs,u,G-.11+h*.4,v,.63+h*.44,h,.69,tint,crown,rnd()*6);
      if(j%2===0)draw(twigs,u,G-.11+h*.4,v,1.1,h*1.23,.87,tint,leaflets,rnd()*6);
      if(j<3&&sin(z)>.08){
       for(let a=0;a<4;a++)draw(leaf,u+.24*cos(a*1.57),G+h*1.35-.106,v+.24*sin(a*1.57),.105,.074,.098,s<0?0xd33752:0xffdb99,foliage)
      }
     }
    }
   }
   // Use alternating sides; keep both ends of every bridge unobstructed.
   const side=rnd()<.5?1:-1;
   pocket(s*(channel(z)+side*9),z,-s*side,1.01+.19*sin(.14*z))
  }
  for(let z of [-47,49])pocket(s*24,z,-s,.85);
 }
 flush()
}

// Garden ponds reuse the lake pass. The low tier retains view-dependent
// ripples and the sky lobe without allocating an extra render target.
materialCode.stillPond=`
 float breeze=0.;
 #ifdef POND_CLOCK
 breeze=poolClock*.19;
 #endif
 vec2 pondP=wp.xz;
 float footprintP=length(fwidth(pondP));
 float detailP=1.-smoothstep(.028,.135,footprintP);
 bool canalP=abs(wp.x+191.)<4.13&&wp.z>350.&&wp.z<397.1&&wn.y>0.;
 float shoreP=canalP?min(4.11-abs(wp.x+191.),min(wp.z-350.,397.-wp.z)):4.;
 float roll=n(pondP*vec2(1.18,2.25)+vec2(.4,breeze));
 vec2 poolUV=mat2(.948,-.317,.317,.948)*pondP;
 float rill=n(poolUV*vec2(2.2,8.7)+vec2(breeze*-.35,.45*roll+breeze*1.23));
 vec2 slopeP=vec2(roll-.5,rill-.5);
 if(hasWater>.5 && detailP>.005){
  vec2 crossedP=vec2(n(poolUV.yx*vec2(4.2,13.)-breeze),n(poolUV*vec2(7.,24.)+rill*.27+breeze*1.6))-.5;
  slopeP+=crossedP*.38*detailP;
  if(canalP){
   float capillary=sin(shoreP*31.+roll*4.3-breeze*12.);
   slopeP.x+=capillary*.129*exp(-1.13*shoreP);
   float frontP=wp.z-351.37;
   slopeP.y+=.531*sin(11.41*frontP+2.61*roll-breeze*22.4)*exp(-.48*abs(frontP));
  }
 }
 slopeP*=(.53+.47*detailP)*(.43+.57*smoothstep(.0,.84,shoreP));
 vec2 shiftP=slopeP*vec2(.013,.024)*(1.+.92*damp);
 vec3 eyeP=normalize(cameraPosition-wp);
 float glancingP=pow(max(0.,1.-abs(eyeP.y)),3.);
 float planeP=0.;
 #ifdef POND_CLOCK
 planeP=poolLevel;
 #endif
 vec4 dataP=wetVP*vec4(wp.x,2.*planeP-wp.y,wp.z,1.);
 vec2 uvP=.5+.5*dataP.xy/max(.01,dataP.w);
 vec3 reflectedP=mix(vec3(.103,.196,.242),vec3(.51,.631,.68),glancingP)*(1.-.918*dusk);
 // Use the measured-in-scene height field when live mirrors are absent.
 if(hasWater<.5 && glancingP>.015 && wn.y>0.){
   vec3 rpP=normalize(vec3(-eyeP.x+shiftP.x*2.4,abs(eyeP.y)+shiftP.y*2.4,-eyeP.z));
   for(int jP=6;jP>=0;jP--){
     float tP=3.+float(jP)*(1.94+float(jP)*.5);
     vec3 hitP=wp+rpP*tP;
     vec4 fieldP=texture2D(horizonTex,.5+hitP.xz*vec2(.0013671875,.0009114583));
     float coverP=smoothstep(.2,1.75,fieldP.r*44.-hitP.y);
     float postP=smoothstep(.368,.483,abs(fract((hitP.x+hitP.z)*.303)-.5));
     float bandP=smoothstep(.344,.492,abs(fract((hitP.y-1.28)/3.54)-.5));
     vec3 leafP=mix(vec3(.023,.047,.031),vec3(.089,.144,.061),fieldP.g);
     vec3 faceP=mix(vec3(.061,.089,.105),mix(vec3(.265,.155,.086),vec3(.48,.412,.31),fieldP.g),max(postP,bandP));
     reflectedP=mix(reflectedP,mix(leafP,faceP,step(.5,fieldP.b))*(1.-.87*dusk),coverP*.88);
   }
 }
 if(hasWater>.5&&dataP.w>.02){
   float borderP=min(min(uvP.x,1.-uvP.x),min(uvP.y,1.-uvP.y));
   vec2 offsetP=shiftP*smoothstep(vec2(.0),vec2(.022),min(uvP,1.-uvP));
   vec3 mirrorP=texture(wetView,clamp(uvP+offsetP,.001,.999)).rgb;
   // Elevated ponds share the lake pass. At a low grazing angle the
   // mirrored camera can see a bank below the water. Retain sky fill.
   reflectedP=mix(reflectedP,mirrorP,smoothstep(-.08,.0,borderP)*(abs(planeP-wp.y)<.08?.988:.66));
 }
 vec3 pondBed=mix(vec3(.029,.082,.062),vec3(.07,.162,.136),n(pondP*1.15));
 float edgeP=1.;
 if(canalP)edgeP=smoothstep(0.,1.05,shoreP);
 if(wp.z>454.8&&wp.z<460.25&&wp.x< -243.)edgeP=smoothstep(0.,.97,2.73-abs(wp.z-457.52));
 float attenuationP=.53+.47*edgeP;
 if(canalP){
  // Reflected radiance has already been lit. Composite it after Lambert lighting
  // so the sky and lights remain visible in the shade of the stone arch.
  vec3 normalP=normalize(vec3(slopeP.x*.068,1.,slopeP.y*.101));
  float horizonP=pow(1.-clamp(dot(eyeP,normalP),0.,1.),4.);
  vec3 rayP=reflect(-eyeP,normalP);
  float sunP=clamp(dot(rayP,poolSun),0.,1.);
  float openP=smoothstep(.21,.65,dot(reflectedP,vec3(.26,.58,.16)));
  float sheenP=(pow(sunP,162.)*.29+pow(sunP,2020.)*1.79)*openP*(1.-damp)*(1.-dusk);
  float bridgeP=smoothstep(.94,2.67,abs(wp.z-384.));
  float contactP=smoothstep(.0,.46,shoreP);
  pondBed=mix(vec3(.012,.065,.067),vec3(.067,.117,.071),(1.-edgeP)*.81+.17*roll);
  if(detailP>.01 && shoreP<1.54){
   vec2 bedP=pondP+vec2(roll,rill)*.026+slopeP*.054;
   float sandP=n(bedP*vec2(19.,14.));
   float shaftP=abs(sin(22.*bedP.x+roll*5.+breeze)+sin(19.*bedP.y+rill*1.51-breeze));
   pondBed+=vec3(.032,.045,.022)*detailP*(1.-edgeP)*(sandP+.92*(1.-smoothstep(.012,.22,shaftP)));
  }
  diffuseColor.rgb=pondBed*(.49+.51*contactP)*(.52+.48*bridgeP)*(.90+.12*roll+.09*rill);
  float weightP=(.118+.84*horizonP)*(.53+.47*contactP);
  if(hasWater<.5)weightP*=.67;
  pondMix=vec4(reflectedP+vec3(1.,.87,.62)*sheenP,weightP);
 }else{
  diffuseColor.rgb=mix(pondBed*attenuationP,reflectedP,.064+.79*glancingP)*mix(.61,1.,edgeP);
  diffuseColor.rgb*=.77+.19*roll+.26*rill;
  diffuseColor.rgb+=vec3(.135,.166,.143)*smoothstep(.83,.995,rill)*(.12+glancingP);
 }
`;
const stillPond=surface('stillPond');
{
 const decorate=stillPond.onBeforeCompile;
 stillPond.onBeforeCompile=s=>{
  decorate(s);
  s.uniforms.wetView={value:tex.texture};s.uniforms.wetVP={value:refMatrix};
  s.uniforms.hasWater=water.material.uniforms.liveLake;s.uniforms.poolClock=time;s.uniforms.poolLevel=mirrorLevel;s.uniforms.horizonTex={value:horizonMap};
  s.uniforms.poolSun=sunRay;
  s.fragmentShader='#define POND_CLOCK\nuniform sampler2D wetView;uniform mat4 wetVP;uniform float hasWater,poolClock,poolLevel;uniform highp sampler2D horizonTex;uniform vec3 poolSun;vec4 pondMix=vec4(0.);\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,pondMix.rgb,pondMix.a);\n#include <opaque_fragment>')
 }
}
const lilyParts=(()=>{
 // A notched, cupped pad with radial ribs. Petals form two whorls.
 const p=[],c=[],petals=[],tints=[];
 for(let j=0;j<28;j++){
  const a=.134+j*(2*pi-.268)/28,b=.134+(j+1)*(2*pi-.268)/28;
  for(let t of [0,b,a]){
   let r=t?1+.047*sin(t*7):0,y=t?.035*cos(t*5)+.067:0;
   p.push(r*cos(t),y,r*sin(t));let f=t?.92+.11*cos(a*14):1.45;
   c.push(f,f,f*.92)
  }
 }
 for(let j=0;j<15;j++){
  const t=2.39996*j,r=j<9?1:.61,w=j<9?.247:.217,h=j<9?.56:.93;
  const v=[[0,.032,0],[.49,.13,-w],[.51,.082,0],[.49,.13,w],[r,h,0]];
  for(let k of [0,1,2,0,2,3,1,4,2,2,4,3]){
   let [x,y,z]=v[k];petals.push(cos(t)*x+sin(t)*z,y,sin(t)*x-cos(t)*z);
   tints.push(1.,.18+.77*y,.32+.67*y)
  }
 }
 const bake=(pos,color)=>{
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.computeVertexNormals();return g
 };
 return {pad:bake(p,c),flower:bake(petals,tints),mat:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})}
})();
// Close-up plants for the walk beside the canal and the ends of the timber piers.
// Shared meshes are streamed in the same small-detail cells as the old flat pads.
const waterGarden=(()=>{
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const make=fn=>{
  const p=[],index=[],c=[];
  const panel=(m,n,at)=>{
   for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
    const [x,y,z,col]=at(j/m,k/n),i=p.length/3;
    p.push(x,y,z);c.push(col.r,col.g,col.b);
    if(j&&k)index.push(i-n-2,i-1,i,i-n-2,i,i-n-1)
   }
  };
  fn(panel);const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(index);g.computeVertexNormals();return g
 };
 const pad=make(panel=>panel(4,52,(v,u)=>{
  const t=.155+(2*pi-.31)*u,a=cos(t),b=sin(t),fold=cos(u*26*pi);
  const r=v*(.936+.039*sin(7*t)+.029*cos(13*t)-.043*fold);
  const edge=v**3;
  const y=.012+v*.045+edge*(.043+.036*cos(3*t)+.029*sin(8*t))+.011*fold*v;
  const tint=C(0xb2c369).lerp(C(0x507842),.41+.37*v+.084*fold+.094*sin(t*3));
  return [r*a-.047,y,r*b,tint]
 }));
 const bloom=make(panel=>{
  for(let j=0;j<21;j++){
   const t=j*2.39996,a=cos(t),b=sin(t),ring=Math.floor(j/9);
   const l=1-.32*ring+.061*sin(j),h=.49+.26*ring+.08*sin(t);
   panel(5,4,(v,u)=>{
    const side=2*u-1,w=(.25-.042*ring)*Math.pow(max(.0001,sin(pi*v)),.72)*side;
    const r=(.021+v*l)*(1.16-.18*v);
    const y=v*v*h+.096*Math.abs(side)*sin(pi*v)+.065*ring;
    const tint=C(0xf5af52).lerp(C(0xffeee8),min(1,v*3.56)).lerp(C(0xe68fa4),v*v*(.7-.18*ring));
    return [r*a-w*b,y,r*b+w*a,tint]
   })
  }
 });
 const rush=make(panel=>{
  for(let j=0;j<15;j++){
   const t=2.39996*j,a=cos(t),b=sin(t),lean=.13+.67*sin(1.83*j)**2;
   panel(6,2,(v,u)=>{
    const w=(2*u-1)*(.036-.031*v**3),r=.025+lean*v**1.69;
    const y=v*(1.15+.157*sin(j))-.59*lean*v**3-.014*abs(2*u-1);
    const tint=C(0x334a26).lerp(C(j%3?0x789044:0xb1ae60),v*(.74+.26*u));
    return [r*a-w*b,y,r*b+w*a,tint]
   })
  }
 });
 function lily(x,y,z,r,a,flower){
  draw(pad,x,y,z,r,r,r*.92,a%2>1?0xf7ffde:0xdaefd4,mat,a);
  if(!flower)return;
  const s=r*.63;
  draw(bloom,x,y+.04,z,s,s,s,0xfff9ff,mat,a);
  pole(x,y+.023,z,.006,.046,0x54803f);
  ball(x,y+.064,z,s*.21,s*.155,s*.21,0xdda234)
 }
 return {lily,mat,grass:(x,y,z,h,a)=>draw(rush,x,y-.036,z,h*.74,h,h*.68,0xffffff,mat,a)}
})();
function pondLily(x,z,i,u,v){
 const {pad,flower,mat}=lilyParts,sz=.114+.174*v,y=G+.356+.004*u;
 const a=2*pi*u;
 draw(pad,x,y,z,sz,sz,sz*.9,i%2?0x648142:0x507c46,mat,a);
 if(i%3===0){
  const r=.102+.053*u;
  draw(flower,x,y+.017,z,r,r,r,0xffe1e5,mat,a);
  pole(x,y+r*.53,z,r*.215,r*.36,0xeab445)
 }
 if(i%4===0)draw(pad,x+.33*cos(a),y+.006,z+.33*sin(a),sz*.73,sz,sz*.67,0x69944a,mat,-a)
}

// Water-edge willows and upright dawn redwoods. Both use the existing
// stem/fork and tuft batches so distant trees add no new material pass.
const willowTassel=(()=>{
 const p=[],g=new T.BufferGeometry();
 for(let k=0;k<8;k++){
  const a=k*2.39996,u=cos(a),v=sin(a),r=.25+.55*abs(sin(k*1.73)),l=.58+.42*cos(k*.9)**2;
  for(let j=0;j<9;j++){
   const t=j/9,side=j%2?1:-1,x=r*u+.11*t*t,z=r*v+.042*t;
   const y=-t*l,w=.018+.007*cos(a+j);
   p.push(x-w,y,z,x+w,y,z+.012,x+.12*side,y-l*.169,z+.071*side);
   if(j>0)p.push(x,y,z-w,x,y,z+w,x+.061*side,y-l*.16,z-.092*side)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
})();
function laneTree(x,z,h,autumn){
 const nearWater=abs(x)<33||abs(abs(x)-231)<20;
 const groveType=sin(.034*z-.81*x)+.32*sin(z*.46);
 const willow=nearWater&&groveType>-.11&&!autumn;
 const spire=!nearWater&&groveType>.39;
 if((!willow&&!spire)||abs(x)<70&&abs(z)<76)return grove(x,z,h,autumn);
 // Preserve the 4 trunk and 7 x 4 limb random draws of a normal avenue tree.
 // This keeps road furniture, planted beds and traffic identical on rebuild.
 const start=rand()*pi*2,tilt=rand()*.32-.16,aspect=.8+.28*rand(),tone=rand();
 const tint=C(willow?0x67803a:autumn?0xb5652f:0x365e42).multiplyScalar(.81+.41*tone);
 const wood=willow?0x625441:0x554136;
 plantedTrees.push([x,z,h]);
 const rise=h*(spire?.93:.63),y0=G-.155;
 draw(trunkWood,x,y0+rise*.5,z,.018*h,rise,.018*h,wood,barkFinish,start);
 for(let i=0;i<7;i++){
  const t=i/6,a=start+i*2.39996+.28*rand(),scale=.91+.21*rand();
  const r=h*(spire?.122-.111*t:.242-.203*t)*aspect*scale;
  const u=x+cos(a)*r+t*tilt,v=z+sin(a)*r;
  const y=y0+h*((spire?.335:.607)+t*(spire?.587:.19)+rand()*.038);
  const base=y-h*(spire?.131:.27),axis=V(u-x,y-base,v-z),radius=h*(.008-.004*t);
  draw(treeFork,x,base,z,radius,axis.length(),radius,wood,barkFinish,new T.Quaternion().setFromUnitVectors(unit,axis.normalize()));
  const w=h*(spire?.151-.102*t:.187-.047*t)*scale,high=spire?.162*h:w*.81;
  let color=tint.clone().multiplyScalar(.69+.47*t+rand()*.33);
  draw(boughs,u,y,v,w,high,w*.95,color,crown,a);
  draw(twigs,u,y,v,w,high,w*.95,color.clone().multiplyScalar(1.23),leaflets,a);
  if(willow&&i<5){
   const X=u+cos(a)*w*.59,Z=v+sin(a)*w*.59;
   draw(willowTassel,X,y-.19*w,Z,w*.78,h*.417,w*.84,color,leaflets,a)
  }
 }
 draw(treeFloor,x,G-.097,z,.95,.62,.92,0x6b8036,leaflets,start)
}

// Reuse one eroded, asymmetrical stone mesh at both garden pools.
// A height-sensitive wet rim and mineral veins read from world space.
const gardenStoneMesh=(()=>{
 const src=new T.IcosahedronGeometry(1,2),pos=src.attributes.position;
 const index=[],pts=[],weld=new Map();
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),key=[x,y,z].map(v=>Math.round(v*10000)).join('/');
  if(!weld.has(key)){
   weld.set(key,pts.length/3);
   const f=1+.108*sin(5*x+z*2)*cos(y*4+z)+.063*sin(6*z-2*y+1)+.041*cos(8*x-5*z);
   pts.push(x*f+.14*y,y*f*(1-.12*y*y)+.055*sin(4*x+z),z*f+.073*x*y)
  }
  index.push(weld.get(key))
 }
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3));mesh.setIndex(index);mesh.computeVertexNormals();src.dispose();
 return mesh
})();
materialCode.wetGranite=`
 vec2 strata=vec2(wp.x+.49*wp.z,wp.y*2.6+.43*wp.z-.37*wp.x);
 float bandS=n(strata*4.4),fineS=n(strata*47.);
 float veinS=smoothstep(.71,.84,n(strata*vec2(1.5,8.4)+bandS*.83));
 float waterS=wp.z<0.?1.603:1.386;
 float sinkS=wp.y-waterS+.048*(fineS-.5);
 float wetS=smoothstep(-.038,.24,sinkS);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.177,.145),.35);
 diffuseColor.rgb*= (.42+.61*wetS)*(.56+.56*bandS+.39*fineS);
 diffuseColor.rgb+=vec3(.069,.057,.039)*veinS*wetS;
 float lichenS=smoothstep(.50,.83,bandS*.51+fineS*.41+n(wp.xz*7.5)*.24);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.091,.035),lichenS*.53);
`;
const wetGranite=surface('wetGranite');
