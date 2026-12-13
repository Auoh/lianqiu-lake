// The road and studio share the same hinges, grip submeshes and door seams.
const arrival=(()=>{
 let route,seq=null,vehicle,panels,elapsed=0,entering=false,inside=false,focus=-1;
 const values=[0,0,0,0],goals=[0,0,0,0],suspended=[false,false,false,false];
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const local=(x,y,z)=>car.localToWorld(V(x,y,z));
 const anchor=(i)=>local(i%2?-1:1,models[playCar].H*.557,i<2?.008:-1.075);
 const btn=$('arriveSkip'),tip=$('arriveLabel');
 const words=['主驾','副驾','左后','右后'];
 let peek=null,ready=0,pulse=0,lastCue=false;
 const gripStyle=document.createElement('style');
 gripStyle.textContent=`
 #ui .roadGrip[data-reach="true"]{width:auto;min-width:108px;min-height:38px;text-align:center;border-radius:22px;padding:0 16px;line-height:1.1;font-size:14px;letter-spacing:.035em;background:#102b36e8;color:#d2fff0;border-color:#b8ffebaa;box-shadow:0 3px 18px #071c2540}
 #ui .roadGrip[data-reach="false"]{width:38px;height:38px;box-shadow:none;border:0;background:transparent}
 #ui .roadGrip[data-reach="false"]::before{content:"";width:18px;height:18px;position:absolute;border-radius:50%;border:2px solid white;box-shadow:0 0 0 4px #15273561,0 0 0 8px #99ffe72b;pointer-events:none}
 #ui .roadGrip[data-reach="false"]:hover::before{border-color:#7affd5;box-shadow:0 0 0 4px #0d423f88,0 0 0 9px #99ffe74a}
 #ui .roadGrip[data-state]::after{content:attr(data-state);position:absolute;bottom:calc(100% + 6px);border-radius:15px;padding:5px 11px;line-height:1.25;color:#effffb;background:#0a202ee8;font-size:13px;white-space:nowrap;pointer-events:none}
 #ui #arriveLabel[data-brake="true"]{pointer-events:auto;border:1px solid #c9ffec;background:#0d463bde;cursor:pointer}
 @media(max-width:580px){#ui #arriveLabel{font-size:12px;padding:10px;max-width:58vw}}
 `;
 (document.head||document.body).append(gripStyle);
 function near(i){
  const p=car.worldToLocal(person.position.clone()),s=i%2?-1:1;
  return p.x*s>1.03&&Math.hypot(p.x-s,p.z-(i<2?.05:-1.075))<1.95
 }
 function holdView(){
  peek={time:0,yaw,position:person.position.clone()};
  eyeWalk=false;person.visible=true
 }
 function brakeHint(on){
  tip.setAttribute?.('data-brake',String(on));
  tip.setAttribute?.('role',on?'button':'status');
  tip.tabIndex=on?0:-1
 }
 function release(){
  if(panels){panels.shell.visible=false;for(const m of panels.mask)m.visible=true}
  if(vehicle?.setDoor)for(let j=0;j<4;j++)vehicle.setDoor(0,j%2?-1:1,j>1);
  vehicle=panels=peek=null;ready=pulse=0;lastCue=false;values.fill(0);goals.fill(0);suspended.fill(false);focus=-1
 }
 function hide(){for(let i=0;i<4;i++)$('roadGrip'+i).hidden=true}
 function cancel(){
  if(seq&&panels)for(const j of avatar.armature.joints)j.leg.rotation.y=0;
  seq=null;inside=false;elapsed=0;brakeHint(false);release();hide();btn.hidden=tip.hidden=true;
  $('ui').classList.toggle('boarding',false);
  person.rotation.x=person.rotation.z=0;person.visible=mode==='foot'&&!eyeWalk
 }
 function prepare(){
  if(vehicle)return true;
  const v=modelCache.get(playCar);if(!v)return false;
  if(executive(playCar)){
   const n=v.levels[2].length&&tier>=1?2:v.levels[1].length?1:0;
   if(!n){v.ensure?.(1);say('正在载入车门细节，请稍后再试');return false}
   panels=coachwork.road(v,n);panels.shell.visible=true
  }
  vehicle=v;return true
 }
 function apply(press=0){
  if(!vehicle)return;
  for(let i=0;i<4;i++){
   if(seq&&i===0){if(values[i]>.035&&!seq.heard){soundscape.door(true);seq.heard=true}
   if(values[i]<.021&&seq.heard&&!seq.shut){soundscape.door(false);seq.shut=true}}
   if(panels)coachwork.poseDoor(panels,i,values[i],ready,seq?(i===0?press:0):i===focus?sin(pi*pulse):0);
   else vehicle.setDoor?.(ease(values[i]),i%2?-1:1,i>1)
  }
 }
 function access(i){
  const s=i%2?-1:1;
  for(const a of [.24,.55,.86,1.08])for(const l of [.45,.88,1.065]){
   const q=local(s*(.965+l*sin(a)),0,(i<2?.94:-.212)-l*cos(a));
   if(!free(q.x,q.z,.12,car))return false
  }
  return true
 }
 function toggle(i){
  if(studio||paused()||seq||mode!=='foot'||person.position.distanceTo(car.position)>5.55)return;
  if(!near(i))return say('请靠近对应的车门',1.4);
  if(!goals[i]&&!access(i))return say('车门外空间不足');
  if(!prepare())return;
  pulse=1;focus=i;
  if(!i&&executive(playCar)&&!peek&&walk<.35&&!matchMedia('(prefers-reduced-motion: reduce)').matches)holdView();
  if(values[i]!==goals[i]&&!suspended[i]){suspended[i]=true;say(words[i]+'门已悬停 · 再点反向',1.6);return}
  suspended[i]=false;goals[i]=1-goals[i];if(goals[i])soundscape.door(true);focus=i
 }
 function progress(dt){
  if(!vehicle||seq)return;
  pulse=max(0,pulse-dt/.27);
  if(peek){
   peek.time+=dt;
   if(mode!=='foot'||studio||aerial||journal.shooting||paused()||roadTest.active||reel.active||eyeWalk||
      walk>.1||lift>.015||abs(angleDiff(peek.yaw,yaw))>.04||peek.position.distanceToSquared(person.position)>.012)peek=null
  }
  ready=clamp(ready+(peek?1:-1)*dt/.34,0,1);
  if(mode!=='foot'||studio||person.position.distanceTo(car.position)>6.8){goals.fill(0);suspended.fill(false)}
  for(let i=0;i<4;i++)if(!suspended[i])values[i]+=clamp(goals[i]-values[i],-dt/.97,dt/1.12);
  apply();
  if(!peek&&!ready&&!values.some(Boolean)&&!goals.some(Boolean)){soundscape.door(false);release()}
 }
 function marks(){
  lastCue=false;
  if(seq||mode!=='foot'||studio||aerial||journal.shooting||paused()||roadTest.active||reel.active||person.position.distanceTo(car.position)>4.6){hide();return}
  const eye=car.worldToLocal(cam.position.clone());
  const points=[];
  for(let i=0;i<4;i++){
   const b=$('roadGrip'+i),s=i%2?-1:1;
   b.hidden=true;
   if(eye.x*s<1.03||!near(i)||peek&&i!==0)continue;
   let q=anchor(i);
   if(panels)q=coachwork.buttonAt(panels,i);
   else if(modelCache.get(playCar)?.getGrip)q=modelCache.get(playCar).getGrip(i);
   else if(executive(playCar))q=local(s*(i<2?.996:1.017),i<2?.83:.857,i<2?.057:-1.026);
   else if(values[i])q=local(s*(1+.94*sin(values[i])),models[playCar].H*.56,(i<2?.94:-.21)-.94*cos(values[i]));
   q.project(cam);
   const x=(q.x+1)*innerWidth*.5,y=(1-q.y)*innerHeight*.5;
   if(x<24||x>innerWidth-24||y<76||y>innerHeight-49||abs(q.z)>1||points.some(pt=>Math.hypot(pt.x-x,pt.y-y)<43))continue;
   points.push({x,y});b.hidden=false;
   b.style.left=x+'px';b.style.top=y+'px';b.setAttribute?.('data-reach','false');
   const motion=values[i]!==goals[i]&&!suspended[i],state=motion?'悬停':goals[i]?'关闭':'开启';
   b.title=b.ariaLabel=words[i]+'门 · '+state;
   b.textContent='';
   if((i===0||focus===i)&&x>74&&x<innerWidth-74)b.setAttribute?.('data-state',motion?'按下悬停':suspended[i]?'再按'+state:(goals[i]?'关门':'开门')+' · '+words[i]);
   else b.removeAttribute?.('data-state')
  }
  // A rear approach cannot see the physical driver handle. Offer to walk
  // round to it; never trigger the motor on a far-side door through glass.
  if(executive(playCar)&&!peek&&$('roadGrip0').hidden&&action()?.[2]==='car'&&walk<.32&&lift<.02){
   const b=$('roadGrip0');
   b.hidden=false;b.removeAttribute?.('data-state');b.setAttribute?.('data-reach','true');
   b.style.left='50%';b.style.top=innerHeight<540?'58%':'63%';
   b.title=b.ariaLabel=b.textContent='靠近主驾把手';lastCue=true
  }
 }
 // Shortest unobstructed walking path around the parked body.
 function path(){
  const p=car.worldToLocal(person.position.clone()),L=models[playCar].L*.5+.52;
  const pts=[V(p.x,0,p.z),V(1.54,0,-.39)];
  for(const x of [-1.61,1.61])for(const z of [-L,L])pts.push(V(x,0,z));
  function clear(a,b){
   const n=Math.ceil(a.distanceTo(b)/.1);
   for(let k=1;k<=n;k++){
    let q=local(mix(a.x,b.x,k/n),0,mix(a.z,b.z,k/n));if(!free(q.x,q.z,.306))return false
   }return true
  }
  const ds=pts.map(()=>Infinity),prev=[],done=new Set();ds[0]=0;
  for(let k=0;k<pts.length;k++){
   let j=-1;for(let i=0;i<pts.length;i++)if(!done.has(i)&&(j<0||ds[i]<ds[j]))j=i;
   if(!isFinite(ds[j])||j===1)break;done.add(j);
   for(let i=1;i<pts.length;i++){
    const d=ds[j]+pts[j].distanceTo(pts[i]);if(!done.has(i)&&d<ds[i]&&clear(pts[j],pts[i])){ds[i]=d;prev[i]=j}
   }
  }
  if(!isFinite(ds[1]))return null;
  const way=[];for(let i=1;i!==undefined;i=prev[i])way.unshift(pts[i]);
  return {way,len:ds[1]}
 }
 function start(on,inspect=false){
  if(seq)return;
  if(inspect&&(!on||action()?.[2]!=='car'))return;
  if(!access(0))return say('主驾侧空间不足，请留出开门位置');
  const q=local(1.54,0,-.39);
  if(!free(q.x,q.z,.318))return say('主驾门旁有人或障碍物，请换个位置');
  route=on?path():{way:[],len:0};
  if(!route)return say('请从车头或车尾绕到主驾侧');
  if(!prepare()){
   if(!inspect&&modelCache.get(playCar)?.errors?.[1]){if(on)boardVehicle(car);else leaveVehicle();say('车门细节暂不可用，已切换轻量上下车')}
   return
  }
  const hand=on&&values[0]>.055;
  peek=null;lastCue=false;ready=pulse=0;
  stopInputs();drive.reset();straighten();velocity=0;walk=0;lift=vY=0;
  eyeWalk=aerial=false;cockpit=false;hide();goals.fill(0);suspended.fill(false);
  entering=on;elapsed=0;inside=!on;
  seq={walk:route.len/2.64,open:values[0],others:values.slice(),inspect,hand,heard:hand,braked:false,
       touch:!!panels&&on&&!hand&&!inspect};
  tip.textContent=on?'靠近主驾':'准备下车';brakeHint(false);
  btn.hidden=tip.hidden=false;$('ui').classList.toggle('boarding',true);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish()
 }
 function finish(natural=false){
  if(!seq)return;
  if(seq.inspect){
   seq=null;inside=false;elapsed=0;hide();btn.hidden=tip.hidden=true;
   $('ui').classList.toggle('boarding',false);stopInputs();
   person.position.copy(local(1.54,0,-.39));person.position.y=G+.022;
   head=person.rotation.y=car.rotation.y-1.04;yaw=car.rotation.y-1.43;pitch=.155;
   orbit=walk=lift=vY=velocity=0;avatar.pose(0,0);holdView();ready=0;apply();refresh();
   say('按外把手开门 · 再按可悬停或关门',2.5);return
  }
  const cabin=natural===true&&entering&&executive(playCar)&&(seq.hand||seq.braked);
  cancel();stopInputs();drive.reset();
  if(entering){
   boardVehicle(car);
   if(cabin){cockpit=true;pitch=.232;zoom=1;yaw=head;refresh();say('已入座 · C 切换车外视角',2)}
  }
  else{
   mode='foot';person.position.copy(local(1.54,0,-.39));person.position.y=G+.022;
   person.rotation.y=head=yaw=car.rotation.y;
   pitch=.19;walk=lift=vY=velocity=0;person.visible=true;avatar.pose(0,0);refresh()
  }
 }
 // Solve the shoulder and elbow in torso space. The fingertip is the end
 // of the longest finger in people.wardrobe, not the wrist joint.
 function pressSwitch(rig,weight){
  const j=rig.joints.find(j=>j.sign===1);
  const button=coachwork.buttonAt(panels,0);
  button.addScaledVector(V(1,0,0).applyQuaternion(car.quaternion),.005);
  const target=rig.upper.worldToLocal(button).sub(j.arm.position);
  const finger=V(-.033,-.401,.016),a=j.fore.position.length(),b=finger.length();
  const distance=clamp(target.length(),abs(a-b)+.001,a+b-.001);
  const axis=target.normalize(),along=(distance*distance+a*a-b*b)/(2*distance);
  const pole=V(.32,-1,-.36);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const elbow=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(max(0,a*a-along*along)));
  const shoulder=new T.Quaternion().setFromUnitVectors(j.fore.position.clone().normalize(),elbow.clone().normalize());
  const wrist=axis.multiplyScalar(distance).sub(elbow).applyQuaternion(shoulder.clone().invert()).divide(j.arm.scale);
  const fore=new T.Quaternion().setFromUnitVectors(finger.normalize(),wrist.normalize());
  j.arm.quaternion.slerp(shoulder,weight);
  j.fore.quaternion.slerp(fore,weight)
 }
 // The inboard shoe clears the sill before moving into the footwell.
 // The outboard foot stays planted outside until the cabin cut.
 function stepOver(j,u){
  const inner=j.sign<0,plant=ease((u-.86)/.355),stride=ease((u-1.06)/.812);
  const ankle=inner?
   local(1.49-.979*stride,.058+.365*ease((u-1.169)/.223)-.083*ease((u-1.646)/.22),-.48+1.048*ease((u-1.001)/.72)):
   local(1.59-.323*plant,.047+.054*sin(pi*plant),-.30+.376*plant);
  const target=j.leg.parent.worldToLocal(ankle).sub(j.leg.position);
  const a=-j.calf.position.y,b=-j.foot.position.y,sz=j.leg.scale.z;
  // Keep the avatar's actual calf scale in the two-link solve.
  const A=b*b*(1-sz*sz),B=2*a*b,D=a*a+(b*sz)**2-target.lengthSq();
  const c=clamp(-2*D/(B+Math.sqrt(max(0,B*B-4*A*D))),-.965,.998);
  const bend=Math.acos(c),tilt=Math.atan2(b*sz*sin(bend),a+b*c);
  const joint=new T.Quaternion().setFromUnitVectors(V(0,-1,0),target.normalize());
  if(!inner){
   // Guide the support knee outboard of the sill as the hips descend.
   const outward=V(.64,0,1).applyQuaternion(car.quaternion).applyQuaternion(j.leg.parent.getWorldQuaternion(new T.Quaternion()).invert());
   outward.addScaledVector(target,-outward.dot(target)).normalize();
   const forward=V(0,0,1).applyQuaternion(joint);
   const twist=Math.atan2(target.dot(forward.clone().cross(outward)),forward.dot(outward));
   joint.premultiply(new T.Quaternion().setFromAxisAngle(target,twist*ease((u-1.25)/.43)))
  }
  joint.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-tilt));
  const mixIn=ease((u-.79)/.188);
  j.leg.quaternion.slerp(joint,mixIn);
  j.calf.rotation.x=mix(j.calf.rotation.x,bend,mixIn);
  const sole=joint.multiply(j.calf.quaternion).invert();
  sole.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),inner?.54*stride:.44*plant));
  j.foot.quaternion.slerp(sole,mixIn)
 }
 function phase(t){
  if(!entering)return 4.12-t;
  if(!seq?.hand||t<0)return t;
  const fast=1.05+t*.745;
  // A partly opened leaf still sweeps across the first step. Keep both
  // shoes back a moment, then rejoin the open-door timing at the seat.
  return panels&&seq.open<1?min(.64+t*1.1,fast):fast
 }
 function step(dt){
  if(!seq)return;
  elapsed+=dt;
  const t=elapsed-seq.walk;
  if(seq.inspect&&t>=0){finish();return}
  if(t>=4.12){finish(true);return}
  const u=phase(t);
  // Present the handle first. Release the switch and withdraw before the
  // hinge begins to rotate. An already open door bypasses the reach.
  const press=seq.touch?ease((t-.275)/.045)*(1-ease((t-.366)/.052)):0;
  if(seq.touch)ready=ease((t+.045)/.245)*(1-ease((t-.71)/.19));
  const opening=seq.touch?ease((t-.526)/.735):ease((t-.09)/(seq.hand?.31:1.02));
  const door=entering?mix(seq.open,1,opening):ease((u-.09)/1.02);
  values[0]=door*(1-ease((u-2.92)/1.03));
  for(let i=1;i<4;i++)values[i]=seq.others[i]*(1-ease(elapsed/.93));
  apply(press);
  const sit=ease((u-1.16)/1.29);
  inside=u>1.92;
  person.visible=!inside;
  if(t<0){
   let d=elapsed*2.64,legs=route.way;
   for(let k=1;k<legs.length;k++){
    const a=legs[k-1],b=legs[k],len=a.distanceTo(b);
    if(d>len){d-=len;continue}
    const q=a.clone().lerp(b,d/max(.001,len));
    person.position.copy(local(q.x,0,q.z));person.position.y=G+.022;
    const rot=car.rotation.y+Math.atan2(b.x-a.x,b.z-a.z);
    head+=angleDiff(rot,head)*(1-Math.exp(-dt*14));
    person.rotation.y=head+angleDiff(car.rotation.y-1.04,head)*ease(1+t/.32);
    stride+=dt*8;avatar.pose(stride,2.64);break
   }
  }else if(!inside){
   const approach=panels?ease((u-.88)/.59):ease((u-1.07)/.63),kneel=ease((u-1.49)/.72);
   const duck=panels?ease((u-1.285)/.497):kneel;
   person.position.copy(local(1.54-.305*approach-.825*kneel,0,-.39+.47*approach+.048*kneel));
   // After stepping back onto the road, turn out of the doorway in two
   // beats. Previously the pelvis snapped about sixty degrees on handoff.
   const turnOut=entering?0:1-ease((u-.04)/.71);
   person.position.y=G+.022;person.rotation.y=car.rotation.y-1.04*(1-sit)*(1-turnOut);
   if(panels)for(const j of avatar.armature.joints)j.leg.rotation.y=0;
   avatar.pose(stride,0);
   const rig=avatar.armature,reach=seq.touch?ease(u/.27)*(1-ease((u-.415)/.235)):0;
   if(rig){
    const simpleReach=!panels&&!seq.hand?sin(pi*clamp((u+.05)/.76,0,1)):0;
    rig.pelvis.position.y-=(panels?.268:.36)*duck;
    rig.upper.rotation.x+=(panels?.593*duck:.43*sin(pi*sit)+.12*simpleReach)+.293*reach;
    rig.head.rotation.x+=.21*sin(pi*sit)+.29*reach;rig.upper.rotation.y-=.26*(reach+simpleReach);
    // The gaze leads the switch press, follows the opening leaf, then drops
    // to the sill. On exit, glance at the closing door before turning away.
    const glance=panels?ease((u+.04)/.19)*(1-ease((u-.51)/.47)):0;
    const clear=panels?ease((u-.68)/.34)*(1-ease((u-1.33)/.34)):0;
    const pivot=sin(pi*turnOut);
    rig.head.rotation.x+=.14*glance+.22*clear-.18*duck;
    rig.head.rotation.y+=.33*glance+.21*clear-.35*pivot+.27*duck;
    rig.upper.rotation.y-=.18*pivot;
    rig.upper.rotation.z+=.035*glance+.071*duck;
    for(const j of rig.joints){
     if(panels){if(u>.79)stepOver(j,u)}
     else{j.leg.rotation.x-=1.26*ease((u-(j.sign<0?1.13:1.57))/.66);j.calf.rotation.x+=1.14*sit}
     j.arm.rotation.x-=.72*sit+(j.sign>0?.64:0)*simpleReach;
     j.fore.rotation.x-=.57*sit+.25*simpleReach+(panels?1.05*ease((u-1.09)/.358)+.46*duck:0)
     // Counterbalance with the free arm. The switch arm retracts first,
     // keeping the cuff clear of the moving panel.
     if(panels){
      if(j.sign<0){
       j.arm.rotation.x+=.19*reach+.16*clear;
       j.fore.rotation.x-=.54*reach+.27*clear;
       j.arm.rotation.z-=.069*reach
      }else{
       j.fore.rotation.x-=.28*clear;
       j.arm.rotation.x+=.16*clear
      }
     }
     if(turnOut>0){
      const lag=j.sign>0?turnOut:turnOut-.22*pivot;
      j.foot.rotation.y+=1.04*(lag-turnOut)+.13*j.sign*pivot;
      j.leg.rotation.x-=.18*max(0,-j.sign*sin(2*pi*turnOut));
      j.calf.rotation.x+=.29*max(0,-j.sign*sin(2*pi*turnOut));
      j.arm.rotation.x+=j.sign*.12*pivot
     }
    }
    if(reach>0)pressSwitch(rig,reach);
    if(panels)avatar.refitPose?.()
   }
  }
  const brake=entering&&inside&&u<2.92;
  if(brake!==seq.prompt){seq.prompt=brake;brakeHint(brake)}
  tip.textContent=t<0?'靠近主驾':entering?(u<1.14&&!seq.hand?'迎宾 · 开门':u<1.92?'落座':brake?'空格或点此 · 踩刹车关门':'主驾门关闭'):(u>2.9?'解锁 · 开门':u>1.1?'离开座舱':'车门关闭')
 }
 function camera(){
  if(!seq&&!peek)return false;
  const t=seq?elapsed-seq.walk:0,u=phase(t);
  let eye,aim,fov=44;
  if(peek){
   const a=ease((values[0]-.05)/.9);
   // Track the leaf from outside the swept envelope. The camera sits to
   // the nose side of the player's shoulder, not inside the avatar.
   eye=local(1.55+1.76*a,.985+.34*a,.185+.956*a);
   aim=local(.997+.351*a,.825-.043*a,.05+.182*a);
   fov=39+6*a
  }else if(t<0){
   const p=car.worldToLocal(person.position.clone());
   eye=local(p.x+2.08,1.72,p.z-2.54);aim=local(p.x*.74,.97,p.z*.68);fov=52;
   if(t>-.84){
    const k=ease(1+t/.84);
    eye.lerp(seq.touch?local(3.14,1.31,1.32):local(3.14,1.31,-1.58),k);
    aim.lerp(seq.touch?local(1.24,.97,-.114):local(1.04,.89,.14),k);fov-=8*k
   }
  }else{
   const lean=ease((u-1.34)/.58);
   // Slide toward the open aperture, then cut on the shoulder passing
   // the lens. The seated camera settles to the actual play eye point.
   if(!inside){
    const side=seq.touch?1-ease((u-.46)/.92):0;
    eye=local(3.14-1.38*lean,1.31-.06*lean,mix(-1.58+1.483*lean,1.32,side));
    aim=local(1.04-.52*lean+.2*side,.89+.072*lean+.08*side,.14+.27*lean-.254*side);fov=44+14*lean
   }else if(executive(playCar)){
    // Keep the eye in front of the seat bolster, including a brake skip.
    const a=ease((u-2.92)/.78),b=ease((u-3.7)/.42);
    eye=local(.365-.019*a+.008*b,1.217-.001*a+.001*b,.025-.020*a-.042*b);
    aim=local(.683-.244*a-.085*b,1+.021*a-.034*b,.969+.010*a-.043*b);
    fov=74+2*a+2*b
   }else{
    const a=ease((u-2.36)/1.73),y=models[playCar].H*.778,settle=ease((u-1.89)/.46);
    eye=local(.354+.36*(1-settle),y-.057*(1-settle),-.037+.122*(1-settle));
    aim=local(1.48-1.126*a,.88+.107*a,.54+.396*a);fov=78
   }
  }
  if(!inside){
   const ray=eye.clone().sub(aim),l=ray.length();ray.normalize();
   for(let d=.5;d<l;d+=.12){
    const q=aim.clone().addScaledVector(ray,d);
    if(obstacles(q.x,q.z).some(([x,z,w,b,h])=>abs(x-q.x)<w+.13&&abs(z-q.z)<b+.13&&q.y<G+h+.1)){
     eye.copy(aim).addScaledVector(ray,max(.34,d-.16));eye.y+=.35;fov+=12;break
    }
   }
  }
  cam.position.copy(eye);cam.lookAt(aim);cam.fov=min(101,fov*max(1,1.32/cam.aspect));cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);cam.updateMatrixWorld();return true
 }
 function key(k){
  if(!seq)return false;
  if(k===' '&&entering&&inside){
   seq.braked=true;elapsed=max(elapsed,seq.walk+(seq.hand?(2.92-1.05)/.745:2.92))
  }
  if(['f','enter','escape'].includes(k))finish();return true
 }
 btn.onclick=()=>finish();
 tip.onclick=()=>{if(seq?.prompt)key(' ')};
 for(let i=0;i<4;i++)$('roadGrip'+i).onclick=()=>i===0&&lastCue?start(true,true):toggle(i);
 return {start,finish,step,camera,progress,marks,cancel,key,toggle,apply,hide,get active(){return !!seq},get inspecting(){return !!peek},get state(){return panels},get inside(){return inside},get values(){return values.slice()}}
})();
