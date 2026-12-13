/*! Upper body gait adapted from 07_01 and 09_01 at https://mocap.cs.cmu.edu/
 * Carnegie Mellon University Motion Capture Database, funded by NSF EIA-0196217. */
// These tracks drive the upper body, leaving planted feet,
// bridge heights, root displacement, turn lean and prop interactions to gameplay.
const captureStride=(()=>{
 const clips=/*GAIT_CURVES*/;
 // Align the running take with the left heel strike of the walking take.
 const prepare=(rows,offset)=>rows.map(row=>{
  const avg=row.reduce((s,x)=>s+x,0)/row.length;
  return row.map((_,i)=>(row[(i+offset)%row.length]-avg)*.001)
 });
 const walk=prepare(clips[0],0),sprint=prepare(clips[1],13);
 function value(row,i,t){
  const prev=row[(i+31)&31],a=row[i],b=row[(i+1)&31],next=row[(i+2)&31];
  return a+.5*t*(b-prev+t*(2*prev-5*a+4*b-next+t*(3*(a-b)+next-prev)))
 }
 return function captureStride(r,cycle,run,effort,bank){
  const f=cycle*32,i=Math.floor(f)&31,t=f-Math.floor(f);
  const weight=effort*effort*(3-2*effort);
  function channel(id,walkGain=1,runGain=1){
   return (1-run)*value(walk[id],i,t)*walkGain+run*value(sprint[id],i,t)*runGain
  }
  const torso=r.upper.rotation,oldYaw=torso.y;
  torso.x+=weight*channel(0,.64,.47);
  torso.y+=weight*.84*(channel(1,1.12,1.38)+.139*bank-torso.y);
  torso.z+=weight*.48*channel(2,.64,.75);
  r.head.rotation.y-=(torso.y-oldYaw)*.62;
  for(const j of r.joints){
   const k=j.sign===1?3:6;
   const swing=channel(k,j.sign===1?.99:1.48,j.sign===1?1.42:1.66);
   const arm=j.arm.rotation,fore=j.fore.rotation;
   arm.x+=weight*.82*(.113+run*.32+swing-arm.x);
   arm.z+=weight*channel(k+1,.66,.84);
   // Limit flexion to leave room for the jacket, backpack and camera strap.
   const elbow=clamp(-.43-run*.95+channel(k+2,.76,.87),-1.76,-.09);
   fore.x+=weight*.84*(elbow-fore.x)
  }
 }
})();
