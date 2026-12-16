// Grappling in metres. The cable is a one-sided length constraint, not a path animation.
// move() supplies physics substeps; camera() renders the articulated rig once per frame.
const silk=(()=>{
 const P=()=>person.position, groundY=G+.022, harness=1.26;
 const v=V(),q=V(),pull=V(),hand=V(),end=V(),side=V(),up=V(),view=V(),eye=V(),look=V(),backup=V(),pin=V(),aim=V();
 const smooth=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const D=Math.hypot, speed=()=>D(v.x,v.z),height=()=>P().y-groundY;
 let flying=false,savedView=false,landing=null,started=0,air=0,life=0,ropelen=0,travel=0;
 let latched=false,held=false,assist=true,hook=null,prevHook=null,sign=1,taut=false,charge=0,reach=0;
 let roll=0,banking=0,tuck=0,dive=0,streak=0,perfect=0,best=0,flash='',timer=0,lockout=0;
 let slide=0,retract=0,modeBefore='',aero=0,steer=0;
 const edges=allBuildings.map(a=>{
  const roof=a.hall?.solid?.[4]||max(7,...obstacles(a.x,a.z).filter(([x,z,w,d])=>abs(a.x-x)<=w&&abs(a.z-z)<=d).map(b=>b[4]||0));
  return {id:a.id,x:a.x,z:a.z,w:a.w*.49,d:a.d*.49,h:a.id==='A9'?77.5:clamp(roof,6,38)}
 });
 const grid=new Map();
 for(const b of edges)for(let i=Math.floor((b.x-b.w-2)/25);i<=Math.floor((b.x+b.w+2)/25);i++)
  for(let j=Math.floor((b.z-b.d-2)/25);j<=Math.floor((b.z+b.d+2)/25);j++){
   const k=i*100+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b)
  }
 const empty=[],blocks=(x,z)=>grid.get(cellKey(x,z))||empty;
 function top(x,z,pad=.33){
  let h=0;
  for(const a of blocks(x,z))if(abs(x-a.x)<a.w+pad&&abs(z-a.z)<a.d+pad)h=max(h,a.h+.56);
  for(const b of obstacles(x,z))if(abs(x-b[0])<b[2]+pad&&abs(z-b[1])<b[3]+pad)h=max(h,(b[4]||1.5)+.15);
  if(abs(x)<24.1&&abs(z)<6.9+pad)h=max(h,12.53-12.36*(x/24.4)**2);
  if(abs(abs(x)-113)<3.25+pad||abs(abs(z)-375)<3.2&&abs(x)<114)h=max(h,8.4);
  return h
 }
 const clearGround=(x,z)=>abs(x)<312&&abs(z)<518&&!bridgeWalk.vehicleBlocked(x,z,.3)&&free(x,z,.52)&&!inHall(x,z,1)&&!(x>53&&x<71&&abs(z)<9.6)&&!(x<-51&&x>-62&&abs(z+35)<8.5);
 function tell(s,t=1){flash=s;timer=t}
 function audio(s){soundscape.swing?.(s)}
 function gearBlocked(){return !s9Loaded||mode!=='foot'||lakeTrip.active||journal.id>=0||journal.shooting||paused()||arrival.active||studio||reel.active||roadTest.active}
 // Time trial runs in both directions along the open west embankment.
 const gates=[[-45,10,-24],[-39,11,-63],[-34,10.5,-102],[-39.5,12,-141],[-46,11,-180],[-40.5,11.5,-219]];
 const startNorth={x:-48.4,z:2.37,name:'湖西 · 摆荡起点'},startSouth={x:-40,z:-245,name:'湖西 · 返程起点'};
 const recordKey='lakebound.swing.1';let record=0,race=null,results='',reportTime=0;
 try{record=Number(localStorage.getItem(recordKey))||0;if(!Number.isFinite(record)||record<0)record=0}catch{}
 const zone=()=>D(P().x-startNorth.x,P().z-startNorth.z)<12?-1:D(P().x-startSouth.x,P().z-startSouth.z)<19?1:0;
 const closestStart=()=>P().z<-120?startSouth:startNorth;
 function gate(i=0){if(!race)return null;let n=race.i+i;return gates[race.dir<0?n:5-n]}
 const rings=[];
 function hoops(){
  if(rings.length)return;
  for(let i=0;i<3;i++){
   const o=group(scene),c=i?0x92dcff:0xffcd71;
   const hoop=mesh(o,new T.TorusGeometry(5.9,i?.064:.1,7,72),basic(c,{transparent:true,opacity:i?.38:.93,depthWrite:false}));
   const halo=mesh(o,new T.RingGeometry(5.78,6.14,72),basic(c,{transparent:true,opacity:i?.06:.18,side:T.DoubleSide,depthWrite:false}));
   if(!i){
    const rim=basic(0xfff6db,{side:T.DoubleSide});
    for(let k=0;k<4;k++){
     let t=mesh(o,new T.RingGeometry(6.12,6.34,12,1,-.18,.36),rim);t.rotation.z=k*pi*.5
    }
   }
   rings.push(o)
  }
 }
 function place(){
  for(let i=0;i<rings.length;i++){
   let g=gate(i),obj=rings[i];obj.visible=!!g&&flying&&!landing;
   if(g)obj.position.set(g[0],G+g[1],g[2])
  }
 }
 function finishRun(){
  let hits=race.hits,clean=hits===6,r=Math.round(started*100)/100;
  const pb=clean&&(!record||r<record),medal=clean&&perfect>=3&&r<=14?'金牌':clean?'银牌':hits>=4?'铜牌':'再试一次';
  if(pb){record=r;try{localStorage.setItem(recordKey,String(r))}catch{}}
  let pts=trail.swingPrize(hits,medal==='金牌');
  results=medal+' · '+hits+'/6 环 · '+r.toFixed(2)+' 秒'+(pb?'  新纪录':'')+(pts?'  +'+pts+' 分':'');
  race=null;place();reportTime=5;tell(results,3);audio('finish');if(held||assist)land(true)
 }
 function score(z0,x0,y0){
  const g=gate();if(!g)return;
  const p=P(),dz=(p.z-z0)*race.dir;
  if(dz>0&&(p.z-g[2])*race.dir>=0&&(z0-g[2])*race.dir<=0){
   const f=(g[2]-z0)/(p.z-z0),u=x0+(p.x-x0)*f-g[0],w=y0+(p.y-y0)*f+1-G-g[1];
   if(D(u,w)<=5.9){
    race.hits++;audio('gate');tell('穿环  '+race.hits+' / 6',.67)
   }else{
    let why=abs(u)>abs(w)?(u*race.dir>0?'偏左':'偏右'):w>0?'太高':'太低';
    tell('漏环 · '+why,.8);streak=0
   }
   race.i++;place();if(race.i===6){finishRun();return}
  }
  if(started>34||p.x< -78||p.x> -9||(g[2]-p.z)*race.dir>83){
   race=null;place();results='偏离赛道 · 已转为自由摆荡';reportTime=0;tell(results,2.3)
  }
 }
 // Use static wall and roof instances independently of camera streaming.
 // A navigation box gives the name, only a triangle hit gives the pin.
 let solids=null;
 const ray=new T.Raycaster(),origin=V(),target=V(),hits=[];
 function indexBuildings(){
  solids=[];
  for(const b of streamBatches){
   if(b.kind!==3||b.g!==cube&&b.g.type!=='CylinderGeometry')continue;
   for(const c of b.cells)for(let j=0;j<c.count;j++){
    const m=c.transforms,i=16*j,x=m[i+12],y=m[i+13],z=m[i+14];
    if(y<G+2||D(m[i],m[i+2])<4||D(m[i+8],m[i+10])<4)continue;
    const a=blocks(x,z).find(a=>abs(a.x-x)<a.w*.86&&abs(a.z-z)<a.d*.86);
    if(!a)continue;
    const o=new T.Mesh(b.g,b.m);o.matrixWorld.fromArray(m,i);
    if(!b.g.boundingBox)b.g.computeBoundingBox();
    const box=b.g.boundingBox.clone().applyMatrix4(o.matrixWorld);
    if(box.max.y<G+5)continue;
    o.userData={id:a.id,box};solids.push(o)
   }
  }
 }
 // A projecting cornice or pier may cover the last metre of a wall shot.
 // Re-test nearby facade trim without allocating meshes for every window.
 const trim=new T.Mesh(cube,basic(0xffffff));
 function exterior(hit){
  const {x,y,z}=hit.point;
  ray.near=max(0,hit.distance-1.6);ray.far=hit.distance;
  hits.length=0;
  for(const b of streamBatches)if(b.kind===3&&b.g===cube){
   trim.material=b.m;
   for(const c of b.cells){
    if(D(x-c.x,z-c.z)>c.r+2)continue;
    const m=c.transforms;
    for(let j=0;j<m.length;j+=16){
     if(abs(m[j+13]-y)>abs(m[j+5])*.5+1.6||
        abs(m[j+12]-x)>(abs(m[j])+abs(m[j+8]))*.5+1.6||
        abs(m[j+14]-z)>(abs(m[j+2])+abs(m[j+10]))*.5+1.6)continue;
     trim.matrixWorld.fromArray(m,j);trim.raycast(ray,hits)
    }
   }
  }
  ray.near=0;
  for(const t of hits)if(t.distance<hit.distance)hit=t;
  return hit
 }
 function choose(){
  if(!solids)indexBuildings();
  const p=P(),dx=sin(yaw),dz=cos(yaw);origin.copy(p);origin.y+=harness;
  const near=[],choices=[];
  for(const o of solids){
   const {id,box}=o.userData,l=box.min,r=box.max;
   if(box.distanceToPoint(origin)>82)continue;
   near.push(o);
   const x=clamp(p.x+dx*23,l.x+.08,r.x-.08),z=clamp(p.z+dz*23,l.z+.08,r.z-.08);
   const y=min(r.y-.06,origin.y+32),f=(x-p.x)*dx+(z-p.z)*dz,w=abs((x-p.x)*dz-(z-p.z)*dx);
   if(y<max(G+11.5,origin.y+2)||f<6||w>min(35,f*1.55))continue;
   const cost=abs(f-23)+w*.54+abs(y-origin.y-15)*.42+(id===prevHook?16:0);
   choices.push({x,y,z,cost})
  }
  choices.sort((a,b)=>a.cost-b.cost);
  for(const c of choices){
   ray.set(origin,target.set(c.x,c.y,c.z).sub(origin).normalize());ray.far=82;
   hits.length=0;ray.intersectObjects(near,false,hits);
   if(!hits.length)continue;
   const id=hits[0].object.userData.id;
   const {point:{x,y,z},faceIndex}=exterior(hits[0]);
   if(y<=origin.y+1.5||(x-p.x)*dx+(z-p.z)*dz<5)continue;
   return {x,y,z,id,faceIndex}
  }
  return null
 }
 function cast(){
  if(!flying||landing||hook||lockout>0)return;
  const p=P();hook=choose();
  if(!hook){lockout=.105;if(!timer)tell('前方无可挂楼面 · 转向建筑',.59);return}
  pin.set(hook.x,hook.y,hook.z);
  sign=((pin.x-p.x)*cos(head)-(pin.z-p.z)*sin(head))>0?1:-1;
  q.copy(p);q.y+=harness;ropelen=pin.distanceTo(q);
  latched=taut=false;charge=life=0;travel=clamp(ropelen/182,.072,.22);retract=0;
  audio('cast')
 }
 function phase(){
  if(!hook||!latched)return -1;
  let p=P();
  return ((p.x-pin.x)*sin(head)+(p.z-pin.z)*cos(head))/max(5,pin.y-p.y-harness)
 }
 const windowOpen=()=>taut&&phase()>.086&&phase()<.61&&v.y>1.1&&speed()>8;
 function letGo(manual=false){
  if(!hook)return;
  const good=manual&&windowOpen();
  if(good){
   streak++;perfect++;best=max(streak,best);
   tell('完美抛出  ×'+streak,1.05);audio('perfect');
   if(streak===3)trail.swingPrize(0,false,true)
  }else if(manual){
   if(taut||life>.25){tell(phase()<.086?'松早了 · 等绳子过垂线':'松晚了 · 下一次提早',.92);streak=0}
   audio('release')
  }
  prevHook=hook.id;hook=null;latched=taut=false;retract=.124;air=0;lockout=.11;charge=0
 }
 function hold(on){
  if(!flying||landing||on===held)return;
  held=on;assist=false;
  if(on){if(!hook){lockout=0;cast()}}else letGo(true)
 }
 function landingSpot(){
  const p=P(),dir=speed()>1?Math.atan2(v.x,v.z):head;
  const dist0=clamp(.43*speed()+height()*.27,1,17);
  for(const radius of [dist0,dist0*.5,2,0,16,21,29,39,51,63,79]){
   for(let j=0;j<(radius?36:1);j++){
    let a=dir+(j%2?-1:1)*Math.ceil(j/2)*pi/18;
    let x=p.x+sin(a)*radius,z=p.z+cos(a)*radius;
    if(clearGround(x,z)&&top(x,z,.24)<.5)return V(x,groundY,z)
   }
  }
  return backup.clone()
 }
 function land(done=false){
  if(landing)return;
  if(!done){race=null;results='';reportTime=0}
  landing=landingSpot();holdCancel();place();slide=0;retract=0;
  if(abs(landing.x-P().x)+abs(landing.z-P().z)>42)tell('附近无落脚点 · 沿湖岸回收',1.8)
 }
 function holdCancel(){hook=null;taut=held=latched=false;charge=0;assist=false}
 function reset(){
  if(flying){
   eyeWalk=savedView;person.rotation.set(0,head,0);lift=vY=walk=0;person.position.y=groundY;
   feet.visible=true;feet.position.y=.045;avatar.pose(stride,0,false);
   $('ui').classList.toggle('silkOn',false)
  }
  flying=false;landing=race=null;holdCancel();place();show(false);v.set(0,0,0);
  $('silkBar').hidden=$('tetherLabel').hidden=$('raceArrow').hidden=true;
  $('webFly').textContent='X　蛛丝摆荡';$('webRace').hidden=true;
  if(modeBefore)$('vehicle').textContent=modeBefore;
  modeBefore='';timer=reportTime=0
 }
 function toggle(trial=false){
  if(flying){if(!landing&&!trial)land();return}
  if(!trail.unlocked)return say('完成两项任务即可解锁蛛丝摆荡 · '+trail.skillCount+' / 2');
  if(gearBlocked()||workPass.pending||workPass.prompt()||!clearGround(P().x,P().z))return say('走到室外空地，再按 X 起跳');
  if(trial&&!zone()){trail.follow('silkRun');return}
  workPass.reset();pathGuide.clear();if(aerial)toggleAerial();
  if(trial){race={i:0,dir:zone(),hits:0};hoops();yaw=race.dir<0?pi:0;if(trail.tracking==='silkRun')trail.clear()}
  backup.copy(P());savedView=eyeWalk;eyeWalk=false;modeBefore=$('vehicle').textContent;
  person.visible=true;feet.visible=false;head=yaw;flying=true;assist=true;held=false;
  started=life=air=roll=banking=tuck=dive=reach=aero=charge=lockout=timer=streak=best=perfect=steer=0;
  prevHook=null;pitch=.153;results=flash='';reportTime=retract=0;
  if(!trial&&zone()===-1&&sin(yaw)>.87&&!choose())head=yaw=pi;
  const run=17.5+min(4.6,walk*.95);
  v.set(sin(head)*run,16.8,cos(head)*run);walk=0;lift=max(lift,.04);P().y=groundY+lift;
  view.copy(cam.position);if(trial||view.distanceTo(P())>12)view.copy(P()).add(V(-5*sin(head),2.6,-5*cos(head)));
  $('ui').classList.toggle('silkOn',true);cast();place();refresh()
 }

 // Preserve tangential momentum. While moving toward the support, the
 // self-tensioner takes up slack. On the outward arc it can only pull.
 function step(dt){
  const p=P(),x0=p.x,z0=p.z,y0=p.y;
  started+=dt;timer=max(0,timer-dt);retract=max(0,retract-dt);lockout=max(0,lockout-dt);
  if(landing){
   slide+=dt;
   const dx=landing.x-p.x,dz=landing.z-p.z,d=D(dx,dz),k=min(6.4,28/max(.1,d));
   v.x=smooth(v.x,dx*k,10,dt);v.z=smooth(v.z,dz*k,10,dt);
   const safety=max(top(p.x+v.x*.14,p.z+v.z*.14),top(p.x,p.z));
   const floor=max(safety>0?safety+1.2:0,min(7,d*.42));
   v.y=smooth(v.y,clamp((floor-height())*4.7,-max(18,height()*1.4),19),10,dt);
   p.addScaledVector(v,dt);lift=max(0,height(),top(p.x,p.z,.18));p.y=groundY+lift;
   if(d>1)head+=angleDiff(Math.atan2(dx,dz),head)*(1-Math.exp(-6*dt));
   yaw+=angleDiff(head,yaw)*(1-Math.exp(-4*dt));banking=smooth(banking,0,6,dt);dive=0;
   if((d<.19&&lift<.08&&clearGround(p.x,p.z))||slide>6.5){
    p.copy(landing);const note=results||'着陆 · 按 X 再次起跳';reset();refresh();stopInputs();say(note,4.5)
   }
   return
  }
  const dx=clamp(+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft)+jx,-1,1);
  const pump=clamp(+!!(keys.w||keys.arrowup)+jz,0,1);
  const down=!!(keys.shift||runner||keys.s||keys.arrowdown||jz<-.35);
  steer=smooth(steer,dx,14,dt);dive=smooth(dive,+down,7,dt);
  yaw-=steer*dt*(1.94-.43*min(1,speed()/30));
  head+=angleDiff(yaw,head)*(1-Math.exp(-8*dt));
  const turn=angleDiff(head,Math.atan2(v.x,v.z));
  banking=smooth(banking,clamp(-turn*.7+steer*.32,-.75,.75),6,dt);
  const da=hook||abs(dx)>.01?clamp(turn*(1-Math.exp(-(taut?9:4)*dt)),-4*dt,4*dt):0;
  const vx=v.x*cos(da)+v.z*sin(da);
  v.z=v.z*cos(da)-v.x*sin(da);v.x=vx;
  if(!hook){
   air+=dt;
   if((held||assist)&&air>.23&&v.y<5)cast()
  }
  const f=sin(head),b=cos(head),sp=speed();
  const thrust=(latched?5.1:0)+pump*(taut?6.8:3.2)+dive*2.3;
  const drag=!latched?1:Math.exp(-dt*(.026+.0067*max(0,sp-17)+.18*max(0,sp-30)));
  v.x=v.x*drag+dt*f*thrust;v.z=v.z*drag+dt*b*thrust;
  v.y=max(-33,v.y-dt*(17.7+22*dive));
  // Look ahead at the campus collision grid. A low approach gives the
  // winch time to lift the rider; tall facades deflect instead of teleporting.
  const h=height(),here=top(x0,z0);
  let rise=0;
  for(let a=.14;a<.86;a+=.17){
   let obstacle=top(x0+v.x*a,z0+v.z*a);
   if(obstacle>0&&obstacle<h+16)rise=max(rise,(obstacle+1.3-h)/a+4.3*a)
  }
  if(latched&&(rise>0||h<7.4&&started>.5)){
   let goal=max(rise,h<7.4?6:0);
   v.y+=min(64*dt,max(0,min(goal,17)-v.y))
  }
  q.copy(p).addScaledVector(v,dt);
  if(hook){
   life+=dt;
   if(life>=travel){
    latched=true;pull.copy(q).sub(pin);pull.y+=harness;
    const len=pull.length();pull.multiplyScalar(1/max(.001,len));
    const radial=v.dot(pull);
    // Winch speed is relative to the line itself, independent of inward motion.
    // Do not double-count shortening while the rider is closing in faster.
    
    const reel=pump*min(1,life*2.3)*(len>9&&q.y<pin.y-6?3.35:0);
    const tensioner=reel+clamp((7.5-height())*2.7,0,7);
    ropelen=max(4,min(len,ropelen-tensioner*dt));
    const tension=len-ropelen;
    taut=tension>.00001||radial>=-.045;
    if(tension>0){
     q.addScaledVector(pull,-tension);
     if(radial> -tensioner)v.addScaledVector(pull,-radial-tensioner)
    }
    if(taut){if(!charge)audio('catch');charge+=dt}
   }
  }
  const barrier=top(q.x,q.z);
  if(barrier>h+1.1&&barrier>here+.75){
   const stopX=top(q.x,z0)>h+.85,stopZ=top(x0,q.z)>h+.85;
   if(stopX||!stopZ){q.x=x0;v.x*=.04}
   if(stopZ||!stopX){q.z=z0;v.z*=.04}
   if(latched&&pin.y>q.y)v.y=max(v.y,6);
   if(!timer)tell('楼面阻挡 · 转向换点',.8)
  }
  p.copy(q);const ground=top(p.x,p.z),lo=ground+(ground>.1?.32:0);
  if(height()<=lo){
   p.y=groundY+lo;
   if(lo===0&&clearGround(p.x,p.z)){
    const note=results||'着陆 · 按 X 再次起跳';reset();refresh();stopInputs();say(note,4.5)
   }else{v.y=0;land(!!results)}
   return
  }
  if(abs(p.x)>311||abs(p.z)>517){p.x=clamp(p.x,-311,311);p.z=clamp(p.z,-517,517);land();return}
  lift=height();person.rotation.y=head;
  if(hook&&(held||assist)&&((taut&&phase()>.36&&v.y>1.3)||phase()>.8||life>3.4))letGo();
  if(race)score(z0,x0,y0);
 }

 // One reusable strip. The wrist and support both remain in world space.
 const n=20,verts=new T.BufferAttribute(new Float32Array((n+1)*6),3),geo=new T.BufferGeometry(),indices=[];
 for(let k=0;k<n;k++){let a=k*2;indices.push(a,a+1,a+2,a+2,a+1,a+3)}
 geo.setIndex(indices);geo.setAttribute('position',verts);verts.setUsage(T.DynamicDrawUsage);
 const strand=mesh(scene,geo,basic(0xf2ffff,{side:T.DoubleSide}));
 strand.frustumCulled=false;
 const beacon=mesh(scene,sphere,basic(0x82ffec));
 function show(on){strand.visible=beacon.visible=on}
 show(false);
 const downBone=V(0,-1,0),rot=new T.Quaternion(),point=V();
 function bodyPose(dt){
  const rig=avatar.armature;
  avatar.pose(stride,0,true);
  const hang=landing?0:hook?1:0,final=landing?clamp(lift/2.7,0,1):1;
  reach=smooth(reach,hang,hook?22:10,dt);
  tuck=smooth(tuck,clamp((taut?.69:.16)+.035*v.y+.24*reach,0,1),8,dt);
  aero=smooth(aero,clamp(.13-.029*v.y+.65*dive-.21*reach,-.26,1),6,dt);
  person.rotation.set(0,head,0);
  rig.upper.rotation.set((.29+.68*aero-.32*reach)*final,sign*.23*reach,banking*.59*final);
  rig.head.rotation.x=-(.25*aero+.29*reach)*final;
  rig.head.rotation.y=clamp(-banking*.4,-.37,.37);
  for(let j of rig.joints){
   const main=j.sign===sign;
   const knee=(main?.31:1.04)*tuck;
   j.leg.rotation.set((-.27-knee+.56*aero+(main?.09:-.11))*final,0,j.sign*(.1+.19*(1-reach))*final);
   j.calf.rotation.x=(.5+.8*knee+.21*reach)*final;
   j.foot.rotation.x=(.26-.21*knee)*final;
   j.arm.rotation.set((.51+.41*aero-.29*tuck)*final,0,j.sign*(.16+(.86-.49*reach)*final));
   j.fore.rotation.set(-.28-.32*tuck,0,-j.sign*.08);
   if(main){
    j.arm.parent.worldToLocal(aim.copy(pin));aim.sub(j.arm.position).normalize();
    rot.setFromUnitVectors(downBone,aim);j.arm.quaternion.slerp(rot,reach);
    j.fore.rotation.x+=reach*.22;
    j.fore.localToWorld(hand.set(0,-.267,0))
   }
  }
 }
 function cable(){
  if(landing||(!hook&&!retract)){show(false);return}
  const shot=hook?min(1,life/travel):retract/.124;
  strand.visible=true;
  beacon.visible=!!hook&&latched;beacon.position.copy(pin);
  beacon.scale.setScalar(shot<1?.098:.147+.022*cos(life*9));
  end.lerpVectors(hand,pin,shot);
  side.copy(end).sub(hand);up.copy(cam.position).sub(hand);side.cross(up).normalize();
  const l=hand.distanceTo(end),bend=taut?.018:shot<1?.32:min(.48,.023*l);
  for(let i=0;i<=n;i++){
   const r=i/n,w=sin(pi*r);point.lerpVectors(hand,end,r);
   point.y-=w*bend;
   point.addScaledVector(side,w*(1-shot)*.35*sin(23*r-25*life));
   const width=.011+.0011*r*l;
   verts.setXYZ(i*2,point.x-width*side.x,point.y-width*side.y,point.z-width*side.z);
   verts.setXYZ(i*2+1,point.x+width*side.x,point.y+width*side.y,point.z+width*side.z)
  }
  verts.needsUpdate=true;strand.material.color.setHex(windowOpen()?0xffe9a6:0xefffff)
 }
 function camera(dt=.016){
  if(!Number.isFinite(dt))dt=.016;
  const p=P(),s=clamp((speed()-10)/22,0,1);
  const fov=smooth(cam.fov,(innerWidth<innerHeight?73:60)+s*12+dive*3,5,dt);
  if(abs(cam.fov-fov)>.009){cam.fov=fov;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix)}
  const dx=sin(yaw),dz=cos(yaw),dist=(4.28+s*1.36)*clamp(zoom,.71,1.32);
  eye.set(p.x-dx*dist,p.y+1.84+3.44*clamp(pitch,-.15,.74)-.065*clamp(v.y,-15,13),p.z-dz*dist);
  view.addScaledVector(v,clamp(dt,0,.056)*.69);view.lerp(eye,1-Math.exp(-11*dt));view.y=max(view.y,p.y+.93);
  look.set(p.x+dx*3.1,p.y+1.28+.056*clamp(v.y,-13,11)-pitch*1.7,p.z+dz*3.1);
  cam.position.copy(view);
  for(let i=1;i<=16;i++){
   let r=i/16;point.lerpVectors(p,view,r);point.y+=1.27*(1-r);
   if(point.y<groundY+top(point.x,point.z,.19)+.21){
    cam.position.lerpVectors(p,view,max(.08,r-.082));cam.position.y=max(p.y+1.35,cam.position.y);break
   }
  }
  roll=smooth(roll,-banking*.125,5,dt);cam.lookAt(look);cam.rotateZ(roll);cam.updateMatrixWorld();
  person.visible=true;bodyPose(dt);cable()
 }
 function project(node,w,txt,horizontal=false){
  point.copy(w).project(cam);const behind=point.z>1||point.z< -1;
  if(!Number.isFinite(point.x+point.y+point.z)){node.hidden=true;return}
  if(behind&&!horizontal){node.hidden=true;return}
  if(horizontal){
   let a=angleDiff(Math.atan2(w.x-P().x,w.z-P().z),yaw);
   const off=behind||abs(point.x)>.78||abs(point.y)>.72;
   node.hidden=!off;if(!off)return;
   if(behind||abs(point.x)>.78){point.x=a<0?.8:-.8;txt=a<0?txt+'  →':'←  '+txt}
   else txt=(point.y>0?'↑  ':'↓  ')+txt
  }else node.hidden=false;
  node.style.left=clamp(point.x*50+50,12,88)+'%';
  node.style.top=clamp(50-point.y*50,14,73)+'%';node.textContent=txt
 }
 function hud(){
  const b=$('webFly'),button=$('webRace');
  b.hidden=!flying&&(!trail.unlocked||gearBlocked()||!!passport.venue()||!!workPass.prompt());
  if(!b.hidden)b.textContent=coarse()?(flying?(landing?'着陆中…':'着陆'):'蛛丝摆荡'):(flying?(landing?'着陆中…':'X　着陆'):'X　蛛丝摆荡');
  button.hidden=b.hidden||flying||!zone();
  if(!flying)return;
  $('marker').hidden=$('orient').hidden=$('quickTrail').hidden=true;
  $('chapter').textContent=race?'湖西穿环 · '+race.hits+' / 6':landing?'收丝着陆':assist?'辅助摆荡':'手动摆荡';
  $('meters').textContent=race?started.toFixed(1)+' 秒':Math.round(lift)+' m';
  const g=gate(),perfectNow=windowOpen(),a=phase();
  $('task').textContent=landing?'正在回到地面':race?'第 '+(race.i+1)+' 环　'+Math.ceil(D(P().x-g[0],P().z-g[2]))+' m':Math.round(3.6*speed())+' km/h　'+(streak?'连击 ×'+streak:'自由探索');
  $('detail').textContent=landing?(results||'着陆后可继续任务'):race?'A / D 修正方向，穿过金环。全中并在 14 秒内完成 3 次完美抛出得金牌。':'按住空格连续挂楼。松手抛飞，空中再按接丝。';
  const label=$('tetherLabel');
  if(hook)project(label,pin,hook.id+' · '+Math.round(P().distanceTo(pin))+' m');else label.hidden=true;
  if(g)project($('raceArrow'),aim.set(g[0],G+g[1],g[2]),'第 '+(race.i+1)+' 环',true);else $('raceArrow').hidden=true;
  const bar=$('silkBar');bar.hidden=!!landing;
  if(landing)return;
  bar.classList.toggle('letGo',perfectNow);
  $('silkPrompt').textContent=perfectNow&&held?'现在松手！':timer?flash:assist?'按住空格连荡，松手抛飞':!hook?held?'搜索前方楼面':'空格接丝':!latched?'出丝中':a<.086?'继续按住，等到金色区':a>.61?'松手，接下一根':'等待绳索拉紧';
  $('silkStats').textContent=(race?Math.round(speed()*3.6)+' km/h　':'')+(race?'完美 ×'+perfect:hook?(taut?'受力  ':'收线  ')+ropelen.toFixed(1)+' m':v.y>=0?'上抛':'下落');
  $('silkTrack').hidden=!hook;
  $('silkCursor').style.left=clamp((a+1)*50,1,99)+'%'
 }
 function init(){
  $('quest').insertAdjacentHTML?.('beforeend','<div id="silkActions"><button id="webFly" hidden type="button" aria-keyshortcuts="X">X　蛛丝摆荡</button><button id="webRace" hidden type="button" aria-keyshortcuts="T">T　湖西穿环</button></div>');
  $('ui').insertAdjacentHTML?.('beforeend','<div id="silkBar" hidden><div><strong id="silkPrompt"></strong><span id="silkStats"></span></div><div id="silkTrack"><i></i><em id="silkCursor"></em></div></div><div id="tetherLabel" hidden></div><div id="raceArrow" hidden></div>');
  $('webFly').onclick=()=>{toggle();$('webFly').blur?.()};
  $('webRace').onclick=()=>{toggle(true);$('webRace').blur?.()}
 }

 return {init,toggle,step,camera,hud,hold,closestStart,zone,reset,
  relax(){if(!landing&&held){held=false;assist=true}},
  get active(){return flying},get landing(){return !!landing},get record(){return record},get speed(){return speed()},
  get report(){return {v:v.toArray(),t:started,anchor:hook&&{...hook},length:ropelen,taut,phase:phase(),ready:windowOpen(),assist,perfect,streak,race:race&&{...race},results,flash,held}}
 }
})();
