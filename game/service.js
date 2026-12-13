// Handheld props are anchored to the wrist. Only the active arm is constrained.
const service=(()=>{
 const cup=group(scene),holder=avatar.armature.joints[0],desk=V(-58.58,G+1.035,-.52-35);
 const lid=paint(0xf7edda),paper=paint(0xefe1bf),sleeve=paint(0x0a6556);
 mesh(cup,new T.CylinderGeometry(.064,.047,.174,24),paper,0,.087,0);
 mesh(cup,new T.CylinderGeometry(.062,.055,.084,24),sleeve,0,.087,0);
 mesh(cup,new T.CylinderGeometry(.063,.068,.022,24),lid,0,.18,0);
 mesh(cup,new T.CylinderGeometry(.049,.059,.015,24),lid,0,.198,0);
 mesh(cup,new T.BoxGeometry(.027,.03,.004),lid,0,.088,.06);
 const temp=V();
 const clerk=npc[6].h,attendant={o:group(scene,-59.68,G+.023,-34.88)};
 clerk.o.scale.setScalar(1.062);
 living.staff(attendant);attendant.o.rotation.y=pi/2;
 const dart=group(scene),heart=basic(0xf7554b);
 for(let d of [-1,1]){
  mesh(dart,new T.SphereGeometry(.069,10,8),heart,.052*d,0,0);
  mesh(dart,new T.BoxGeometry(.131,.129,.069),heart,.029*d,-.045,0).rotation.z=.79
 }
 let handed=0,petted=0,give=0,blend=0;
 function action(k){
  if(k==='coffee')handed=.87;
  if(k==='deliver')give=1.31;
  if(k==='kitty')petted=1.48
 }
 function tick(dt){
  lobby.tick(dt);hallFrame();
  const t=time.value,p=person.position,carrying=goalIndex===3||journal.coffee;
  const onFoot=mode==='foot',reach=onFoot&&carrying;
  const order=goalIndex===2||journal.order;
  const anim=handed>0?sin(pi*handed/.87):0;
  const pat=petted>0&&onFoot&&dist(p,-29,-44)<3.35?sin(pi*petted/1.48):0;
  if(dt>0){
   handed=max(0,handed-dt);give=max(0,give-dt);petted=max(0,petted-dt)
  }
  blend=onFoot?clamp(blend+dt*(reach?4:-3.4),0,1):0;
  const {upper,head:skull,pelvis}=avatar.armature;
  if(onFoot){
   const amt=blend*blend*(3-2*blend);
   if(amt>0||pat>0){
    holder.arm.rotation.x+=(-.42-.44*anim-holder.arm.rotation.x)*amt;
    holder.fore.rotation.x+=(-1.16+.212*anim-holder.fore.rotation.x)*amt;
    holder.arm.rotation.z=-.12-.155*amt;
    upper.rotation.x+=.52*pat;skull.rotation.x+=.29*pat;
    if(pat){
     const a=avatar.armature.joints[1];a.arm.rotation.x=-.44*pat;a.fore.rotation.x=-.38*pat-.22*pat*sin(19*t);
     pelvis.position.y-=.106*pat;
     for(let j of avatar.armature.joints){j.leg.rotation.x-=.47*pat;j.calf.rotation.x+=.94*pat;j.foot.rotation.x-=.47*pat}
    }
   }
  }
  dart.visible=pat>.01;dart.position.set(-29,G+.82+.37*(1-petted/1.48),-44);dart.quaternion.copy(cam.quaternion);dart.scale.setScalar(pat);
  cat.rotation.x=-.097*pat;catTail.rotation.x=.53*pat;
  if(pat)cat.rotation.y=Math.atan2(p.x+29,p.z+44);
  const cust=clerk.armature;
  if(clerk.o.visible){
   const close=onFoot&&dist(p,64,0)<5;
   cust.head.rotation.y=close?clamp(Math.atan2(p.z,66.28-p.x),-.65,.65):.14*sin(t*1.5);
   cust.head.rotation.x=.15*anim+.087;
   for(let a of cust.joints){
    a.arm.rotation.x=-.46-.21*sin(t*2.17+a.sign)-.48*anim;
    a.fore.rotation.x=-1.04-.21*cos(t*2)
   }
  }
  attendant.o.visible=cam.position.distanceToSquared(attendant.o.position)<39**2;
  if(attendant.o.visible){
   attendant.pose(0);
   const a=attendant.armature;
   a.head.rotation.x=.083+.23*sin(pi*give/1.31);
   a.head.rotation.y=clamp(Math.atan2(-35-p.z,max(.01,p.x+59.68)),-.51,.51);
   for(let j of a.joints){j.arm.rotation.x=-.27;j.fore.rotation.x=-1.19+.073*sin(t*5+j.sign)}
  }
  cup.visible=false;
  if(reach&&person.visible){
   holder.fore.localToWorld(temp.set(.06,-.324,.018));cup.position.copy(temp);cup.position.y-=.089;
   cup.rotation.y=person.rotation.y;cup.visible=true
  }else if(!carrying&&(order||give>0||goalIndex>=4)){
   if(order)cup.position.set(64.45,2.59,0);else cup.position.copy(desk);
   cup.visible=cup.position.distanceToSquared(cam.position)<42**2
  }
 }
 return {tick,action,cup,dart}
})();
