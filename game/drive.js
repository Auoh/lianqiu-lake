// Arcade controls with rear-axle kinematics. Same curvature drives the steering arms and the backing guides.
const drive=(()=>{
 let brakeLamp=false,reverse=false,hold=0,steerAngle=0,acc=0;
 const path=$('backGuide'),ctx=path.getContext('2d'),prompt=$('clearance');
 const v=V(),spot={},pt={};
 function reset(){
  hold=steerAngle=acc=steering=0;brakeLamp=reverse=false;
  path.hidden=prompt.hidden=true;canvas.style.transform=''
 }
 function track(out,x,z,a,ds,k,b){
  const turn=ds*k,mid=a+turn*.5,chord=ds*(abs(turn)<.0001?1:sin(turn*.5)/(turn*.5));
  out.a=a+turn;
  out.x=x+sin(mid)*chord+b*(sin(out.a)-sin(a));
  out.z=z+cos(mid)*chord+b*(cos(out.a)-cos(a));
  return out
 }
 function step(dt,dx,dz,brake){
  const pilot=valet.next(dt,dx,dz,brake);
  const model=models[playCar],wet=climate.wet,u=abs(velocity),oppose=dz*velocity<0;
  const changing=oppose||hold>0&&dz!==0;
  if(!dz||brake)hold=0;
  brakeLamp=!!brake||changing;
  if(brake||changing||!dz){
   const rate=brake?20.3-5.5*wet:changing?14.3-3.7*wet:1.08+u*u*.0068;
   velocity=Math.sign(velocity)*max(0,u-dt*rate);acc=0;
   if(changing&&!brake&&dz){
    if(oppose)hold=.32;
    if(!velocity)hold=max(0,hold-dt)
   }
  }else{
   if(!velocity)reverse=dz<0;
   const torque=dz<0?4.35:[8.5,7.7,8.2,9.1][playCar];
   acc+=(dz*torque*(1-.39*u/25)*(1-.19*wet)-acc)*(1-Math.exp(-dt*9));
   velocity=clamp(velocity+dt*acc,-5.4,25)
  }
  steering+=(dx-steering)*(1-Math.exp(-dt*(dx?7.8:12.3)));
  const grip=10.8-3.4*wet;
  const limit=min(.578,Math.atan(grip*model.B/max(.01,u*u)));
  steerAngle=steering*limit;
  if(pilot){
   velocity=pilot.speed;reverse=pilot.reverse;brakeLamp=pilot.brake;
   acc=hold=0;steerAngle=pilot.angle;steering=limit?steerAngle/limit:0
  }
  const k=-Math.tan(steerAngle)/model.B;
  const p=car.position;
  track(spot,p.x,p.z,head,velocity*dt,k,model.B*.49);
  if(allowed(spot.x,spot.z,spot.a,false)){
   p.x=spot.x;p.z=spot.z;head=spot.a
  }else{velocity=acc=0;brakeLamp=true}
  for(let w of wheels){
   const ratio=1-w.pivot.position.x*k;
   const scale=w.z>0?Math.hypot(ratio,model.B*k):ratio;
   w.hub.rotation.x+=velocity*dt*scale/model.R;
   w.pivot.rotation.y=w.z>0?Math.atan2(model.B*k,ratio):0
  }
  return steerAngle
 }
 function active(){return mode==='car'&&reverse&&!valet.top&&!aerial&&!journal.shooting&&!roadTest.active&&!studio}
 function camera(){
  const a=head,p=car.position,z=models[playCar].L*.5+.045;
  cam.position.set(p.x-z*sin(a),p.y+.975,p.z-z*cos(a));
  cam.lookAt(cam.position.x-3.7*sin(a),p.y-.64,cam.position.z-3.7*cos(a));
  cam.updateMatrixWorld()
 }
 function hud(){
  const show=active();
  path.hidden=prompt.hidden=!show;
  $('gear').textContent=mode==='car'?(reverse?'R':velocity===0?'P':'D'):'';
  if(!show)return;
  const w=innerWidth,h=innerHeight;
  if(path.width!==w||path.height!==h){path.width=w;path.height=h}
  ctx.clearRect(0,0,w,h);ctx.lineWidth=max(2,min(4,w*.0027));ctx.lineJoin='round';
  const carInfo=models[playCar],p=car.position,k=-Math.tan(steerAngle)/carInfo.B;
  function at(d){return track(pt,p.x,p.z,head,-d,k,carInfo.B*.49)}
  function project(d,side){
   at(d);const a=pt.a,b=carInfo.L*.5+.125,c=side*(carInfo.W*.5+.058);
   // A mirror view so the steering direction matches the player's screen.
   v.set(pt.x-sin(a)*b+cos(a)*c,G+.08,pt.z-cos(a)*b-sin(a)*c).project(cam);
   return [(1-v.x)*w*.5,(1-v.y)*h*.5]
  }
  let clear=6.1;
  for(let j=1;j<=60;j++){at(j*.1);if(!allowed(pt.x,pt.z,pt.a,false)){clear=j*.1;break}}
  for(let [d,e,col] of [[.28,1.06,'#ff645b'],[1.06,2.35,'#ffcc52'],[2.35,5.45,'#67ffbc']]){
   ctx.beginPath();ctx.strokeStyle=col;
   for(let s of [-1,1]){
    ctx.moveTo(...project(d,s));
    for(let i=1;i<=15;i++)ctx.lineTo(...project(d+(e-d)*i/15,s));
    ctx.lineTo(...project(e,s*.73))
   }
   ctx.stroke()
  }
  prompt.textContent=clear>6?'倒车影像   ·   W 切回前进':'倒车影像   ·   静态边界约 '+clear.toFixed(1)+' m';
  prompt.style.color=clear<1.35?'#ff978c':'#effff9';
  if(valet.active){
   const g=valet.goal,angle=abs(angleDiff(head,g.a))*180/pi;
   const align=angle<10?' · 横偏 '+Math.round(abs(p.z-g.z)*100)+' cm':' · 夹角 '+Math.round(angle)+'°';
   prompt.textContent=valet.blocked?'等待'+valet.blocked+'通行':g.name+' · 余程 '+valet.remaining.toFixed(1)+' m'+align;
   prompt.style.color=valet.blocked?'#ff9873':'#c2ffe6';
   // End-of-bay gate in the live mirrored image. Omit off-camera
   // segments instead of drawing through the camera's near plane.
   const gate=g.x+Math.sign(g.x)*3.1;
   if((gate-p.x)*sin(head)+(g.z-p.z)*cos(head)<-carInfo.L*.5-.22&&angle<28){
    ctx.strokeStyle=valet.blocked?'#ff9873':'#d8fff4';ctx.lineWidth=max(2,w*.002);ctx.beginPath();
    for(const s of [-1,1]){
     for(const [i,z] of [g.z+1.38*s,g.z+.5*s].entries()){
      v.set(gate,G+.094,z).project(cam);
      ctx[i?'lineTo':'moveTo']((1-v.x)*w*.5,(1-v.y)*h*.5)
     }
    }
    ctx.stroke()
   }
  }
 }
 return {step,reset,camera,hud,active,get braking(){return mode==='car'&&brakeLamp&&!roadTest.active},get angle(){return steerAngle}}
})();
