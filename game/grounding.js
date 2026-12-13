// Build a one-channel ground occlusion atlas in map coordinates. No extra render pass.
const shadeMap=(()=>{
 const width=1024,height=1536,scale=1.4;let bytes=new Uint8Array(width*height);
 function imprint(x,z,dx,dz,r,depth){
  let u=width*.5+x*scale-.5,v=height*.5+z*scale-.5;
  dx*=scale;dz*=scale;r*=scale;
  for(let j=max(0,Math.floor(v-dz-r));j<=min(height-1,v+dz+r);j++){
   let z0=max(0,abs(j-v)-dz),q0=z0*z0;
   for(let i=max(0,Math.floor(u-dx-r));i<=min(width-1,u+dx+r);i++){
    let x0=max(0,abs(i-u)-dx),q=max(0,1-(x0*x0+q0)/(r*r)),p=i+j*width;
    bytes[p]=max(bytes[p],depth*q*q)
   }
  }
 }
 for(const [x,z,w,d,h] of solids){
  if(h>4&&w*d>15)imprint(x,z,w,d,6.3,92);
  imprint(x,z,w,d,min(2.6,1.02+h*.22),h>2?180:119)
 }
 for(const [x,z,h] of plantedTrees){
  imprint(x,z,.21,.21,1.43,159);
  imprint(x+h*.112,z-h*.113,.18,.15,h*.55,82)
 }
 for(let a of stops){
  imprint(109*a.s,a.z,1.91,14.9,7,104);
  imprint(96*a.s,a.z,.93,4.79,2.34,99)
 }
 for(let i=0;i<8;i++)for(let j=0;j<legLength(i);j+=2){
  let [x,z]=track(i,j/legLength(i));imprint(x,z,.71,.71,5.44,71)
 }
 // A fixed high-sun projection for devices without a shadow map. Fade out in overcast or dusk.
 const contact=bytes;bytes=new Uint8Array(width*height);
 for(const [x,z,rx,rz,h] of solids){
  if(h<3.7||rx*rz<6)continue;
  const n=Math.ceil(h*.47);
  for(let k=0;k<=n;k++){
   const height=h*k/n;
   imprint(x+.435*height,z+.693*height,rx,rz,1.+.04*height,126)
  }
 }
 for(const [x,z,h] of plantedTrees){
  const a=x+h*.31,b=z+h*.48;
  imprint(a,b,.12,.11,h*.55,104);
  for(let k=0;k<5;k++){
   const u=x*.17+z*.36+k*2.4;
   imprint(a+sin(u)*h*.24,b+cos(u)*h*.213,.01,.01,h*.21,96)
  }
 }
 for(let i=0;i<8;i++)for(let j=0;j<legLength(i);j+=1.6){
  let [x,z]=track(i,j/legLength(i));imprint(x+2.63,z+4.2,.92,.92,1.45,137)
 }
 // Projection at the default 10:00 sun position. The bridge web has four openings.
 for(const sign of [-1,1]){
  for(let i=-49;i<=49;i++){
   const x=i*.5,t=x/24.4,rise=max(0,11.85-12.36*t*t);
   const z=sign*(6.07+1.31*t*t);
   imprint(x+.435*rise,z+.693*rise,.22,.17,.95,144);
   const u=abs(x)/34,h=11.85*(1-u*u*(3-2*u));
   imprint(x+.435*h,sign*(6.1+.68*u)+.693*h,.17,.14,.8,113)
  }
  for(let x=-23;x<24;x+=2)imprint(x,6.22*sign,.05,.05,.78,116)
 }
 for(let mid of [-12,-4,4,12])for(let i=-8;i<=8;i++)for(let j=-12;j<=12;j++){
  const x=mid+.5*i,z=j*.5;
  if((i/7.34)**2+(j/11.54)**2<1)continue;
  const h=11.85-12.36*(x/24.4)**2;
  imprint(x+.435*h,z+.693*h,.19,.15,.82,148)
 }
 // Low objects get a compact foot shadow and a sunward falloff.
 for(const [x,z,w,d,h] of solids){
  if(h<.6||h>2.6||w*d>4.8||w*d<.17)continue;
  imprint(x+.28*h,z+.39*h,w*.91,d*.91,.54,133);
 }
 const packed=new Uint8Array(width*height*2);
 for(let i=0;i<bytes.length;i++){packed[i*2]=contact[i];packed[i*2+1]=bytes[i]}
 const tex=new T.DataTexture(packed,width,height,T.RGFormat);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 for(let key of ['meadow','pavers','asphalt','timber','laneEnamel']){
  const mat={meadow,pavers,asphalt,timber,laneEnamel:enamel}[key],apply=mat.onBeforeCompile;
  materialCode[key]+=`
   if(wp.y<1.31&&wp.y>.99&&wn.y>0.){
    vec2 shadowGround=texture2D(shadeMap,.5+wp.xz*vec2(1.4/1024.,1.4/1536.)).rg;
    float ao=shadowGround.x;
    float fallOff=1.;
    #ifdef USE_SHADOWMAP
     fallOff=smoothstep(66.,124.,distance(cameraPosition.xz,wp.xz));
    #endif
    ao=max(ao,shadowGround.y*fallOff*(1.-damp*.87)*(1.-parkSun)*(1.-dusk)*(.786+.285*n(wp.xz*3.15)));
    diffuseColor.rgb*=vec3(1.)-ao*vec3(.96,.91,.84);
   }`;
  mat.onBeforeCompile=shader=>{
   apply(shader);shader.uniforms.shadeMap={value:tex};
   shader.fragmentShader='uniform sampler2D shadeMap;\n'+shader.fragmentShader
  }
 }
 return tex
})();
// Red channel stores occupied height, green tint and blue separates trees from architecture.
const horizonMap=(()=>{
 const w=512,h=768,pixels=new Uint8Array(w*h*4);
 function footprint(x,z,rx,rz,top,shade,brick){
  const u=w/2+x*.7,v=h/2+z*.7,du=rx*.7,dv=rz*.7;
  for(let j=max(0,Math.floor(v-dv));j<min(h,v+dv);j++)for(let i=max(0,Math.floor(u-du));i<min(w,u+du);i++){
   const radial=((i+.5-u)/du)**2+((j+.5-v)/dv)**2;
   const k=4*(i+j*w),high=top*(brick?1:Math.sqrt(max(0,1.-radial*.81)));
   if(pixels[k]>=high*255/44)continue;
   pixels[k]=min(255,high*255/44);pixels[k+1]=shade;pixels[k+2]=brick?255:0;pixels[k+3]=255
  }
 }
 for(const b of allBuildings){
  let height=solids.find(o=>abs(b.x-o[0])<.15&&abs(b.z-o[1])<.15)?.[4]||9;
  footprint(b.x,b.z,b.w*.5,b.d*.5,G+height,/^[DEG]/.test(b.id)?27:224,true)
 }
 for(const [,x,z,m,d] of forestQuarter.wings){
  const h=solids.find(b=>b[0]===x&&b[1]===z)?.[4]||7.1;
  footprint(x,z,m/2,d/2,G+h,27,true)
 }
 for(const [x,z,h] of plantedTrees)footprint(x,z,.36*h,.36*h,G+h,127+99*sin(x*z),false);
 const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const hook=glazed.onBeforeCompile;
 glazed.onBeforeCompile=s=>{
  hook(s);s.uniforms.horizonTex={value:tex};
  s.fragmentShader='uniform highp sampler2D horizonTex;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb,.68);\n#include <opaque_fragment>')
 };
 return tex
})();

water.material.uniforms.lakeHeight={value:horizonMap};
