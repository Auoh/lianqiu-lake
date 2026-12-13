if(typeof booths!=='undefined')booths.init();
// Spatial queries only visit nearby blocks; camera and movement share collision geometry.
const cells=new Map(),cellKey=(x,z)=>Math.floor(x/25)*100+Math.floor(z/25);
for(let box of solids){
 let [x,z,w,d]=box;
 for(let i=Math.floor((x-w-2)/25);i<=Math.floor((x+w+2)/25);i++)
 for(let k=Math.floor((z-d-2)/25);k<=Math.floor((z+d+2)/25);k++){
  let key=i*100+k;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(box)
 }
}
const obstacles=(x,z)=>cells.get(cellKey(x,z))||[];
let aerial=false,flyDist=94,flyAngle=.74,flyTilt=.59,waterTick=0;
const sunOffset=V(-54,80,45),lastProbe=V(5000,1,1);
function toggleAerial(){if(silk.active)return;if(heli.active)return heli.toggle();
 aerial=!aerial;flyAngle=.63;flyTilt=.58;flyDist=96;
 $('aerial').setAttribute?.('aria-pressed',String(aerial));
 if(aerial)say('俯瞰园区 · 拖动环绕，滚轮调高度，V 返回',2.9);
}
function flycam(){
 if(mode==='foot')person.visible=true;
 let p=veh().position,d=flyDist;
 cam.fov=innerWidth<innerHeight?67:51;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);
 cam.position.set(p.x-d*sin(flyAngle)*cos(flyTilt),max(36,p.y+d*sin(flyTilt)),p.z-d*cos(flyAngle)*cos(flyTilt));
 cam.lookAt(p.x,p.y+1,p.z);cam.updateMatrixWorld();
}
$('aerial').onclick=toggleAerial;
let springs=[0,0,0,0,0,0];
function resetSprings(){springs.fill(0)}
function suspend(o,v,dt,angle){
 // Duplicate frame timestamps have no acceleration sample. Dividing 0 by 0
 // would poison the body transform while the separately mounted wheels roll.
 if(!(dt>0)||!Number.isFinite(dt))return;
 let s=springs,acc=clamp((velocity-v)/dt,-15,10);
 let p=car.position,speed=abs(velocity),railJoint=Math.exp(-Math.pow((abs(p.x)-22)/.31,2))*Number(onSpan(p.z));
 let bump=min(1,speed*.22)*(.005*sin(p.x*3.2+p.z*1.66)+.034*railJoint);
 const targets=[-.0021*acc,clamp(-angle*speed*speed*.00135,-.047,.047),bump];
 for(let j=0;j<3;j++){
  let k=2*j;s[k+1]+=dt*((targets[j]-s[k])*195-s[k+1]*18.7);s[k]+=dt*s[k+1]
 }
 // Never write a non-finite spring sample into the scene graph.
 if(!s.every(Number.isFinite))resetSprings();
 o.rotation.x=s[0];o.rotation.z=s[2];o.position.y=s[4]
}
const shadowHull=new T.BufferGeometry();
shadowHull.setAttribute('position',new T.BufferAttribute(new Float32Array(144),3));
let projected=mesh(scene,shadowHull,basic(0x151d23,{transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false}));
projected.frustumCulled=false;projected.renderOrder=1;
function sunShade(){
 let verts=[],a=car.rotation.y,c=cos(a),s=sin(a),m=models[playCar];
 for(let h of [.18,m.H*.55,m.H*.96])for(let i=0;i<14;i++){
  let t=2*pi*i/14,k=h/m.H;
  let u=m.W*.47*Math.sign(cos(t))*Math.pow(abs(cos(t)),.5)*(k>.8?.82:1);
  let v=m.L*.48*Math.sign(sin(t))*Math.pow(abs(sin(t)),.55)*(k>.8?.61:1);
  verts.push([u*c+v*s-sunOffset.x*h/sunOffset.y,v*c-u*s-sunOffset.z*h/sunOffset.y])
 }
 verts.sort((a,b)=>a[0]-b[0]);
 function edge(a){let q=[];for(let p of a){
  while(q.length>=2){let b=q.at(-2),c=q.at(-1);if((c[0]-b[0])*(p[1]-b[1])>(c[1]-b[1])*(p[0]-b[0]))break;q.pop()}q.push(p)
 }return q.slice(0,-1)}
 let q=edge(verts).concat(edge(verts.reverse())),attr=shadowHull.attributes.position;
 let j=0;for(let i=1;i<q.length-1&&j<46;i++)for(let k of [0,i,i+1])attr.setXYZ(j++,q[k][0],0,q[k][1]);
 shadowHull.setDrawRange(0,j);attr.needsUpdate=true;
 projected.position.set(car.position.x,G+.055,car.position.z)
}
let lastReflection=-5;
const reflectedFrom=V(1e4,0,0),reflectedDir=V(),viewDir=V();
function waterDue(){
 const lake=water.material.uniforms.liveLake;
 if(!tier){lake.value=0;return false}
 const x=abs(cam.position.x),inland=!aerial&&x>90&&x<170;
 const rate=[0,7,15,30][tier]*(inland?.5:1);
 cam.getWorldDirection(viewDir);
 if(lake.value&&clock>=lastReflection&&clock-lastReflection<1/rate-.001&&
    reflectedFrom.distanceToSquared(cam.position)<12&&reflectedDir.dot(viewDir)>.991)return false;
 lastReflection=clock;lake.value=1;reflectedFrom.copy(cam.position);reflectedDir.copy(viewDir);
 return true
}
// A compact radiance scene with the actual building footprints. Update after moving, never for every wheel.
const envScene=new T.Scene(),probeTarget=new T.WebGLCubeRenderTarget(96,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const envCamera=new T.CubeCamera(.22,165,probeTarget);
let radiance=[];
for(let b of allBuildings){
 let h=b.hall?.solid[4]||solids.find(r=>r[0]===b.x&&r[1]===b.z)?.[4]||6;
 let c=C(districtAt(b.x,b.z).color);
 radiance.push([b.x,G+h/2,b.z,b.w,h,b.d,0x395567]);
 for(let k=0;k<h;k+=3.55)radiance.push([b.x,G+k,b.z,b.w+.42,.45,b.d+.42,c]);
 for(let i=-b.w/2;i<b.w/2;i+=3)for(let t of [-1,1])radiance.push([b.x+i,G+h/2,b.z+b.d*t/2,.46,h,.35,c]);
 for(let i=-b.d/2;i<b.d/2;i+=3)for(let t of [-1,1])radiance.push([b.x+b.w*t/2,G+h/2,b.z+i,.34,h,.42,c])
}
for(let x=-24;x<=24;x+=.55)for(let s of [-1,1]){
 let y=G+11.85-12.36*(x/24.4)**2;
 radiance.push([x,y,s*(6.07+1.31*(x/24.4)**2),.66,1.08,.94,white])
}
for(let x=-21;x<=21;x+=3)for(let s of [-1,1]){
 let h=11.85-12.36*(x/24.4)**2;
 radiance.push([x,G+h/2,s*6.3,.091,h,.091,0x574f4a])
}
for(let t of [-1,1])for(let z=-509;z<511;z+=11)if(!onSpan(z,-2))radiance.push([t*32,6,z,3.5,4.9,4.6,0x455937]);
radiance.push([0,0,0,850,2,1160,0x45494c]);
const proxy=new T.InstancedMesh(cube,basic(0xffffff),radiance.length);
for(let i=0;i<radiance.length;i++){let [x,y,z,w,h,d,col]=radiance[i];proxy.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));proxy.setColorAt(i,C(col))}
envScene.add(proxy,envCamera);
function updateProbe(){
 if(!tier||!executive(playCar)||studio||cam.position.distanceTo(car.position)>30||car.position.distanceToSquared(lastProbe)<[0,196,64,25][tier])return;
 lastProbe.copy(car.position);envCamera.position.copy(lastProbe);envCamera.position.y+=1.18;
 envScene.background=C(lightMode?0xcc9670:0x99bedf);
 if(renderer.isWebGLRenderer)envCamera.update(renderer,envScene)
}
function parkFrame(dt){heli.cull();
 car.visible=cam.position.distanceToSquared(car.position)<42025;
 projected.visible=car.visible;
 train.visible=mode==='rail'||cam.position.distanceToSquared(train.position)<157609;

 switchTiles(cam.position,aerial);streamWorld();
 for(let n of npc)n.h.o.visible=n.h.o.position.distanceToSquared(cam.position)<[35,52,80,125][tier]**2;
 bike.visible=mode==='bike'||bike.position.distanceToSquared(cam.position)<120**2;
 cat.visible=cat.position.distanceToSquared(cam.position)<64**2;
 if(Math.hypot(cam.position.x-sun.target.position.x,cam.position.z-sun.target.position.z)>38){
  sun.target.position.set(cam.position.x,0,cam.position.z);sun.position.copy(sun.target.position).add(sunOffset);renderer.shadowMap.needsUpdate=true
 }
 scene.fog.density=aerial?[.0048,.0037,.0031,.0026][tier]:[.0097,.0076,.0061,.0049][tier];
 sunShade();updateProbe();
 const p=veh().position,a=districtAt(p.x,p.z);
 $('area').textContent=a.id+' 区　·　'+a.name+'站周边';
 $('aerial').classList.toggle('chosen',aerial)
}
$('roundTrip').onclick=()=>trail.follow('ride');
function travel(i){drive.reset();eyeWalk=false;if(conductor.active||[2,7,8].includes(journal.id))journal.end();
 if(!s9Loaded)return;
 const a=stops[i];aerial=false;if(mapPane.open)mapPane.close();stopInputs();cockpit=false;straighten();
 mode='foot';velocity=steering=lift=vY=walk=orbit=0;person.visible=true;zoom=1;pitch=.18;
 person.position.set(a.s*107.5,G+.02,a.z);person.rotation.y=head=yaw=a.z>0?pi:0;
 car.position.set(a.s*104,G+.036,a.z+(a.z>0?-7:7));car.rotation.set(0,head,0);
 prevMap=-1;refresh();say(a.id+' 区 · '+a.name+'站　车辆已停在站前',3.2)
}
for(let a of stops){
 let b=document.createElement('button');b.id='to'+a.id;b.innerHTML='<b>'+a.id+'</b> '+a.name+'站';b.onclick=()=>trail.follow('station'+a.id);$('stations').append(b)
}
$('homeBase').onclick=()=>trail.follow('car');
campusPlaces.mount();
function drawMap(big,t){
 const p=veh().position,m=big?$('big'):$('mini'),ctx=m.getContext('2d'),w=m.width,h=m.height;
 let sc=big?w/1130:w/149,cx=big?0:p.x,cz=big?0:p.z;
 let u=(x,z)=>w/2+(big?z-cz:x-cx)*sc,v=(x,z)=>h/2+(big?cx-x:z-cz)*sc;
 function rect(x,z,l,d,c){
  let a=u(x,z),b=v(x,z),dx=(big?d:l)*sc,dy=(big?l:d)*sc;
  if(a+dx<0||a-dx>w||b+dy<0||b-dy>h)return;
  ctx.fillStyle=c;ctx.fillRect(a-dx/2,b-dy/2,dx,dy)
 }
 function dot(x,z,c,r=7){ctx.fillStyle=c;ctx.beginPath();ctx.arc(u(x,z),v(x,z),r,0,2*pi);ctx.fill()}
 function txt(x,z,s){ctx.font='bold '+(big?19:23)+'px system-ui';ctx.textAlign='center';ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.fillStyle='#123940';ctx.strokeText(s,u(x,z),v(x,z));ctx.fillText(s,u(x,z),v(x,z))}
 ctx.fillStyle='#a7c6a0';ctx.fillRect(0,0,w,h);
 for(let j=big?-560:cz-81;j<(big?560:cz+81);j+=4){
  let r=bank(1,j),l=bank(-1,j);rect((r-l)/2,j,r+l,4.8,'#519aac');
  for(let s of [-1,1])rect(s*channel(j),j,18,4.8,'#519aac')
 }
 for(let z of spans)rect(0,z,611,10.4,'#fdf7e9');
 for(let s of [-1,1])for(let a of avenues)rect(s*a,0,10,1040,'#fdf7e9');
 for(let [s,z,len] of landings)rect(s*19,z,11,len,'#cdb295');
 if(big)legend();dot(-138,20,'#075c62',big?10:15);txt(-138,20,'H');
 for(let b of allBuildings){
  rect(b.x,b.z,b.w,b.d,destination?.a===b?'#f5b036':arrivals.has(b.id)?'#19837a':'#ae846a');
  if(big){ctx.textAlign='center';ctx.font='bold 12px Arial';ctx.fillStyle='#fff';ctx.fillText(b.id,u(b.x,b.z),v(b.x,b.z)+4)}
 }
 ctx.beginPath();for(let i=0;i<8;i++)for(let j=0;j<=72;j++){let [x,z]=track(i,j/72);ctx.lineTo(u(x,z),v(x,z))}
 ctx.lineWidth=big?3:5;ctx.strokeStyle='#ae4034';ctx.stroke();
 for(let a of stops){
  dot(a.x,a.z,'#903428',10);dot(a.x,a.z,'#fff',6);
  if(big||Math.hypot(p.x-a.x,p.z-a.z)<44)txt(a.x-a.s*(big?15:10),a.z,a.id+' '+a.name+'站')
 }
 if(big){txt(9,-86,'月亮桥');txt(9,25,'双拱桥')}
 // Parking test bays are a game feature, marked independently of real station labels.
 if(big||mode==='car'||trail.tracking==='parking'){
  for(const side of [-1,1]){
   const x=side*48,z=parkingSpan(side),px=u(x,z),py=v(x,z),r=big?11:17;
   ctx.save();ctx.beginPath();ctx.arc(px,py,r,0,2*pi);ctx.fillStyle='#1359a9';ctx.fill();
   ctx.lineWidth=big?2:3;ctx.strokeStyle='#fff';ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#fff';ctx.font='bold '+(big?16:25)+'px Arial';ctx.fillText('P',px,py+1);ctx.restore()
  }
 }
 dot(train.position.x,train.position.z,'#cd3424',big?7:10);dot(car.position.x,car.position.z,'#243240',8);dot(bike.position.x,bike.position.z,'#488260',6);
 pathGuide.map(ctx,u,v,big);trail.map(big,dot,txt);
 if(trail.hasGoal()&&!heli.active&&mode!=='rail'){dot(t[0],t[1],'#734d17',11);dot(t[0],t[1],'#ffdb53',7)}
 ctx.save();ctx.translate(u(p.x,p.z),v(p.x,p.z));ctx.rotate((big?pi/2:pi)-head);ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(12,13);ctx.lineTo(0,9);ctx.lineTo(-12,13);ctx.closePath();ctx.fillStyle='#155cc2';ctx.strokeStyle='white';ctx.lineWidth=3;ctx.fill();ctx.stroke();ctx.restore()
}
