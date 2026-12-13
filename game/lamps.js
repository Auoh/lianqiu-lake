// All road lighting is evaluated per surface using car-local coordinates.
// No per-lamp shadow maps or separate passes.
const beamPose={value:new T.Vector4()},beamPower={value:new T.Vector4()},lampTint=basic(0xfff5d9);
const beaconPositions=[];
(()=>{
 const post=0x2d4548;
 function lantern(x,z,dx,dz){
  const top=G+6.1,tipX=x+dx*1.32,tipZ=z+dz*1.32;
  pole(x,G+3.08,z,.067,6.16,post);pole(x,G+.43,z,.128,.86,post);
  beam([x,top-.54,z],[tipX,top,tipZ],.091,.091,post);
  box(tipX,top,tipZ,dx?.9:.34,.135,dz?.9:.34,post);
  box(tipX,top-.079,tipZ,dx?.82:.29,.073,dz?.82:.29,0xffffff,lampTint);
  beaconPositions.push(tipX,top-.12,tipZ)
 }
 for(const x of [-288,-161,-40,40,161,288])for(let z=-495;z<516;z+=30){
  if(spans.some(s=>abs(s-z)<9))continue;
  let s=Math.sign(x);lantern(x-5.5*s,x===40&&z===-15?-20.5:z,s,0)
 }
 for(let z of spans)for(let x=-285;x<=285;x+=30){
  if(avenues.some(a=>abs(a-abs(x))<9)||(z===0&&abs(x)>25)||(abs(x)>100&&abs(x)<120))continue;
  lantern(x,z-5.55,0,1)
 }
 flush()
})();
const bokeh=(()=>{
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(beaconPositions,3));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{beamPower},vertexShader:`varying float lum;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);float z=-p.z;
 lum=smoothstep(.5,5.,z)*(1.-smoothstep(52.,154.,z));
 gl_Position=projectionMatrix*p;gl_PointSize=clamp(1900./max(z,1.),3.,180.);}`,
 fragmentShader:`uniform vec4 beamPower;varying float lum;
 void main(){vec2 q=gl_PointCoord-.5;float d=length(q);
 float l=exp(-12.*d)*.47+exp(-49.*d)*1.21+exp(-abs(q.y)*170.-abs(q.x)*14.)*.3;
 gl_FragColor=vec4(vec3(1.,.72,.38),l*lum*beamPower.z*(.73+beamPower.w*.33));}`});
 const o=new T.Points(g,mat);scene.add(o);return o
})();
function moveBeams(){
 const a=car.rotation.y;
 beamPose.value.set(car.position.x,car.position.z,sin(a),cos(a));
 const strength=clamp(worldNight.value+.72*gold.value+.31*worldRain.value,0,1);
 beamPower.value.set((mode==='car'||roadTest.active)?1:.12,drive.braking?1:.1,strength,worldRain.value);
 lampTint.color.setRGB(.61+strength,.64+.23*strength,.66-.26*strength);
 bokeh.visible=strength>.04&&tier>0;
}

