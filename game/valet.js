// Two practice zones. Parking paths are calculated in the same rear-axle frame
// and checked with the same collider used for manual play. No real vehicle API.
const valet=(()=>{
 const button=$('valetButton'),view=$('valetView'),bay=group(scene),edge=basic(0x63f9c0);
 const pose=()=>({x:car.position.x,z:car.position.z,a:head});
 const bays=[-1,1].flatMap(s=>[1.64,-1.64].map((z,i)=>({x:s*48,z:z+parkingSpan(s),a:-s*pi/2,name:(s<0?'湖西':'湖东')+' P'+(i+1)})));
 let job=null,overhead=true,selected=null,preferred=null,success=0;
 const ease=q=>q*q*(3-2*q);
 // The painted stall numbers are present when walking too. All four
 // markings share a single atlas and draw, separate from the active cue.
 const signs=texture(1024,1024,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h);
  for(let n=0;n<4;n++){
   ctx.save();ctx.translate(n%2*512+256,Math.floor(n/2)*512+256);
   ctx.scale(1,2);
   ctx.fillStyle='#d7e3d6';ctx.strokeStyle='#e3e8df';ctx.lineWidth=5;
   ctx.beginPath();ctx.moveTo(-243,-116);ctx.lineTo(243,-116);ctx.lineTo(243,116);ctx.lineTo(-243,116);ctx.stroke();
   ctx.font='600 47px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P 0'+(n%2+1),-152,3);
   ctx.fillStyle='#efc867';
   for(let y of [-64,64])for(let i=0;i<4;i++)ctx.fillRect(194,y-20+i*12,11,7);
   ctx.restore()
  }
 });
 const corners=[],uv=[],indices=[];
 for(const [n,g] of bays.entries()){
  const s=Math.sign(g.x);
  for(let k=0;k<4;k++){
   const x=k%2,z=k>>1;
   corners.push(g.x+s*(x-.5)*6.7,G+.051,g.z+s*(z-.5)*3.41);
   uv.push((n%2+x)*.5,1-(Math.floor(n/2)+z)*.5)
  }
  indices.push(...[0,2,1,2,3,1].map(k=>4*n+k))
 }
 const layout=new T.BufferGeometry();layout.setAttribute('position',new T.Float32BufferAttribute(corners,3));
 layout.setAttribute('uv',new T.Float32BufferAttribute(uv,2));layout.setIndex(indices);
 const paintLines=new T.Mesh(layout,new T.MeshBasicMaterial({map:signs,transparent:true,opacity:.8,depthWrite:false}));
 scene.add(paintLines);
 const guideGroup=group(scene);
 const pickNext=()=>{
  if(job)return viewSwitch();
  if(!eligible()||paused()||journal.id===8)return false;
  const choices=candidates();if(choices.length<2)return false;
  preferred=choices[1];hud();say('目标车位 · '+preferred.name,1.2);return true
 };
 for(const s of [-1,1]){
  part(bay,0,0,s*1.53,6.45,.017,.072,edge);
  part(bay,s*3.19,0,0,.07,.017,3.12,edge)
 }
 bay.visible=false;
 const guides=[-1,1].map(()=>{const l=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0x99fbde,dashSize:.31,gapSize:.175,transparent:true,opacity:.9,depthWrite:false})); l.frustumCulled=false;guideGroup.add(l);return l});
 guideGroup.visible=false;
 const eligible=()=>mode==='car'&&!silk.active&&executive(playCar)&&!arrival.active&&!studio&&!roadTest.active&&!reel.active&&!journal.shooting&&!aerial&&(journal.id<0||journal.id===8);
 // The advance notice follows roads, never an unrestricted circle around the bays.
 const panel=$('valetTools'),line=$('parkLine'),tip=$('parkHint'),rangeText=$('parkRange');
 button.setAttribute?.('aria-keyshortcuts','B');
 panel.setAttribute?.('aria-describedby','parkHint parkRange');
 const approachRadius=34,parkingRadius=18.5;
 const nearRoad=()=>{const p=car.position,x=abs(p.x),z=abs(p.z-parkingSpan(p.x));
  return (x>=14&&x<=52.4&&z<=4.14)||(x>=36&&x<=44.2&&z<=35.7)
 };
 function nearby(preview){
  const p=car.position,x=abs(p.x),z=abs(p.z-parkingSpan(p.x));
  if(!nearRoad()||!allowed(p.x,p.z,head,false)||
    bays.some(b=>dist(p,b.x,b.z)<.5&&abs(angleDiff(head,b.a))<.095))return [];
  const along=z<=4.14&&x>=30&&x<=52.4;
  const across=x>=36&&x<=44.2&&z<=14.5;
  // Only extend the manoeuvre envelope along the lane, not across pavement.
  if(!preview&&!((along&&(x>=36||abs(sin(head))>.84))||(across&&(z<=9.25||abs(cos(head))>.84))))return [];
  const sign=velocity<-.08?-1:1;
  if(preview){
   const forward=z>4.14?-Math.sign(p.z-parkingSpan(p.x))*cos(head):Math.sign(p.x)*sin(head);
   if(forward*sign<.56)return []
  }
  return bays.filter(b=>dist(p,b.x,b.z)<=(preview?approachRadius:parkingRadius)&&(journal.id!==8||b===bays[2]))
    .sort((a,b)=>dist(p,a.x,a.z)-dist(p,b.x,b.z))
 }
 function candidates(){
  const list=nearby(false);
  if(!list.includes(preferred))preferred=null;
  if(preferred&&list[1]===preferred)list.reverse();return list
 }
 function notice(state,b,text){
  if(panel.hidden)panel.hidden=false;
  if(panel.dataset&&panel.dataset.phase!==state)panel.dataset.phase=state;
  const headLine=state==='run'?'泊车中':'自动泊车';
  const distLabel=b.name.split(' ')[0]+' · '+Math.round(dist(car.position,b.x,b.z))+' m';
  if(line.textContent!==headLine)line.textContent=headLine;
  if(tip.textContent!==text)tip.textContent=text;
  if(rangeText.textContent!==distLabel)rangeText.textContent=distLabel
 }
 // Signed arc length s, signed curvature k. Compute position at the car's
 // centre rather than moving the mesh independently of the rear wheels.
 function arc(p,s,k){
  const a=p.a+s*k,b=models[playCar].B*.49,u=(p.a+a)*.5,c=k?2*sin(s*k*.5)/k:s;
  return {a,x:p.x+c*sin(u)+b*(sin(a)-sin(p.a)),z:p.z+c*cos(u)+b*(cos(a)-cos(p.a))}
 }
 function route(p,goal,locked=null){
  const wb=models[playCar].B,r=wb/Math.tan(.57),plans=[];
  const end=arc(goal,-wb*.49,0);
  // A common tangent connects the start and end turning circles. The
  // reverse gear has a negative path length, independently of wheel angle.
  function propose(q,lead,tail){
   const t=arc(end,tail,0),b=arc(q,-wb*.49,0);
   for(const r0 of [-r,r])for(const r1 of [-r,r]){
    const x=t.x-b.x+r1*cos(t.a)-r0*cos(b.a),z=t.z-b.z-r1*sin(t.a)+r0*sin(b.a);
    const m=r1-r0,v=x*x+z*z-m*m;
    if(v<-.00001)continue;
    for(const d of [-1,1]){
     const s=d*Math.sqrt(max(0,v)),a=Math.atan2(x,z)-Math.atan2(m,s);
     const cmds=[...lead,[r0*angleDiff(a,q.a),1/r0],[s,0],[r1*angleDiff(goal.a,a),1/r1],[-tail,0]].filter(c=>abs(c[0])>.00001);
     if(!cmds.length||cmds.at(-1)[0]>-.22)continue;
     let cost=0,swaps=0;
     for(let i=0;i<cmds.length;i++){
      const [l,k]=cmds[i];cost+=abs(l)*(k?1.17:1);
      if(i&&l*cmds[i-1][0]<0)swaps++
     }
     if(swaps<=3&&cost<43)plans.push({cmds,cost:cost+swaps*3.1+cmds.length*.42})
    }
   }
  }
  // Keep the full swept body on the intersection, not just its centre.
  // The map's usual player collider deliberately allows driving on grass.
  function verge(w){
   let spill=0;
   for(const a of [-2.55,2.55])for(const b of [-1,1]){
    const x=w.x+a*sin(w.a)+b*cos(w.a),z=w.z+a*cos(w.a)-b*sin(w.a);
    spill=max(spill,min(abs(z-parkingSpan(x)),abs(abs(x)-40))-4.46)
   }
   return spill
  }
  function search(final=false){
   plans.sort((a,b)=>a.cost-b.cost);
   let best;
   for(const plan of plans.slice(0,final?240:65)){
    if(best&&plan.cost>best.cost)break;
    let off=0;
    let from=p,ok=true,pts=[V(p.x,G+.079,p.z)];
    for(const [l,k] of plan.cmds){
     const n=Math.ceil(abs(l)/.14);
     for(let i=1;i<=n;i++){
      const w=arc(from,l*i/n,k);
      if(!allowed(w.x,w.z,w.a,false)||locked&&gap(w,locked.b,locked.a,locked.w,locked.l)<.27){ok=false;break}
      off=max(off,verge(w));
      if((!final&&off>.45)||off>1.8||gap(w,bike.position,bike.rotation.y,.32,.945)<.075){ok=false;break}
      pts.push(V(w.x,G+.079,w.z))
     }
     if(!ok)break;
     from=arc(from,l,k)
    }
    if(ok&&dist(from,goal.x,goal.z)<.003&&abs(angleDiff(from.a,goal.a))<.002){
     const cost=plan.cost+off*24+(plan.cmds.at(-1)[1]?1.75:0);
     if(!best||cost<best.cost)best={...plan,cost,goal,pts}
    }
   }
   if(best)return best
  }
  for(const tail of [0,1.4,3.4])propose(p,[],tail);
  let a=search();if(a)return a;
  for(const d of [-1,1])for(const l of [1.4,2.9,4.4,6.2])for(const k of [-1/r,0,1/r]){
   const q=arc(p,d*l,k);
   if(!allowed(q.x,q.z,q.a,false))continue;
   for(const tail of [0,1.5,3.2])propose(q,[[d*l,k]],tail)
  }
  return search(true)
 }
 // Minkowski separation along both vehicles' local axes, including the
 // real overhangs. Positive means no overlap, in world-space metres.
 function gap(w,b,angle,r,l){
  const m=models[playCar],h=m.L*.5,u=m.W*.5;
  const x=b.x-w.x,z=b.z-w.z,cc=abs(cos(angle-w.a)),sc=abs(sin(angle-w.a));
  return max(abs(x*cos(w.a)-z*sin(w.a))-u-r*cc-l*sc,abs(x*sin(w.a)+z*cos(w.a))-h-r*sc-l*cc,
    abs(x*cos(angle)-z*sin(angle))-r-u*cc-h*sc,abs(x*sin(angle)+z*cos(angle))-l-u*sc-h*cc)
 }
 // Build a speed envelope in arc length, once per manoeuvre. Blend curvature
 // on both sides of joins, preserving the total yaw of each gear run. The
 // integral form makes variable frame rates and small corrections stable.
 function profile(path,start,span=.64){
  const runs=[],B=models[playCar].B,points=[start];
  let p=start,total=0;
  for(const [ds,k] of path.cmds){
   const s=Math.sign(ds);
   if(runs.at(-1)?.s!==s)runs.push({s,bands:[],d:0,steps:[]});
   const r=runs.at(-1);
   if(!r.bands.length||r.bands.at(-1).k!==k)r.bands.push({k,x:r.d,l:0});
   r.bands.at(-1).l+=abs(ds);r.d+=abs(ds)
  }
  for(const r of runs){
   const b=r.bands,edges=[];
   for(let n=1;n<b.length;n++){
    const w=min(span,b[n-1].l*.46,b[n].l*.46);
    edges.push({x:b[n].x,w,k:b[n].k-b[n-1].k})
   }
   function integral(x){
    let yaw=x*b[0].k;
    for(const e of edges){
     const t=clamp(.5+(x-e.x)/(2*e.w),0,1);
     yaw+=e.k*(2*e.w*t*t*t*(1-.5*t)+max(0,x-e.x-e.w))
    }
    return yaw
   }
   const n=max(3,Math.ceil(r.d/.046)),h=r.d/n;
   const v=[],braking=1.1-climate.wet*.19;
   let prev=0;
   for(let i=0;i<n;i++){
    const next=integral((i+1)*h),k=(next-prev)/h,t=-Math.atan(k*B);
    prev=next;
    const steeringRate=i?abs(t-r.steps[i-1].angle)/h:0;
    const limit=min(r.s<0?1.32:1.66,1.12/max(.001,steeringRate),Math.sqrt(.96/max(.001,abs(k))));
    v[i]=i?min(limit,Math.sqrt(v[i-1]*v[i-1]+1.65*h)):0;
    r.steps.push({k,angle:t,p,idx:points.length-1});
    p=arc(p,h*r.s,k);points.push(p)
   }
   v[n]=0;
   for(let i=n-1;i>=0;i--)v[i]=min(v[i],Math.sqrt(v[i+1]*v[i+1]+2*braking*h));
   let sec=0;
   for(let i=0;i<n;i++){
    const q=r.steps[i];
    q.t=sec;q.v=v[i];q.dt=2*h/max(.00001,v[i]+v[i+1]);q.acc=(v[i+1]-v[i])/q.dt;
    sec+=q.dt
   }
   r.sec=sec;r.h=h;r.integral=integral;r.offset=total;total+=r.d
  }
  if(dist(p,path.goal.x,path.goal.z)>.009&&span>.065)return profile(path,start,span*.66);
  for(let i=1;i<points.length;i+=2){
   const w=points[i];
   if(!allowed(w.x,w.z,w.a,false)||gap(w,bike.position,bike.rotation.y,.32,.945)<.03)return null
  }
  return {runs,points,total}
 }
 // Check moving lane traffic, the player's bike and walking characters.
 // A temporary stop pauses progress along the planned path at the true
 // wheel position. Resume only when the same swept segment is clear.
 function sensor(j,side){
  const p=pose(),r=j.runs[j.i],step=r.steps[j.step];
  let least=20,block='';j.locked=null;
  const ahead=max(.47,velocity*velocity/3.4+.41);
  function check(b,a,w,l,kind){
   if(abs(b.x-p.x)>9||abs(b.z-p.z)>9)return;
   let space=gap(p,b,a,w,l);
   least=min(least,space);
   const limit=min(r.steps.length-1,j.step+Math.ceil(ahead/r.h));
   for(let i=j.step;i<=limit;i+=3){
    if(gap(r.steps[i].p,b,a,w,l)<.21){block=kind;j.locked={b,a,w,l};return}
   }
  }
  for(const o of living.traffic||[])if(o.active&&o.node.visible)check(o,o.angle,o.cycling?.33:.99,o.cycling?.96:2.48,o.cycling?'骑行者':'车辆');
  for(const {h} of npc)if(h.o.visible)check(h.o.position,0,.29,.29,'行人');
  for(const {o} of living.walkers||[])if(o.visible&&o.position.y<G+1)check(o.position,0,.29,.29,'行人');
  j.near=least;j.block=block
 }
 function cancel(note='自动泊车已取消 · 手动接管'){
  if(!job)return;
  const saved=job.wasCockpit;prevMap=-1;
  job=null;drive.reset();velocity=0;straighten();yaw=head;orbit=0;guideGroup.visible=bay.visible=false;
  panel.hidden=button.hidden=view.hidden=true;cockpit=mode==='car'&&saved;
  if(note)say(note,2.1)
 }
 function prepare(j){
  const r=j.runs[j.i];
  j.snap=drive.angle;j.steer=r?.steps[0].angle||0;
  j.t=0;j.step=0;j.wait=0;
  j.delay=max(j.i===0?1.26:.75,abs(j.snap-j.steer)*1.24);
  j.phase=j.i===0?'识别车位':r?'制动换挡':'回正驻车';
  j.sense=0;j.block='';j.pause=0;j.slow=1;j.near=20
 }
 function paintRoute(motion){
  guides.forEach((l,k)=>{
   const width=models[playCar].W*(k?.49:-.49);
   const pts=motion.points.map(q=>V(q.x+cos(q.a)*width,G+.084,q.z-sin(q.a)*width));
   l.geometry.dispose();l.geometry=new T.BufferGeometry().setFromPoints(pts);l.computeLineDistances()
  });
 }
 function activate(){
  if(job){cancel();return}
  if(!eligible()||paused())return;
  if(abs(velocity)>.08){say('请先停车，再开启泊车演示');return}
  if(jx||jz||braking||[' ','a','d','s','w','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k])){say('请松开控制键后再开始');return}
  const list=candidates();
  if(!list.length){say(nearby(true).length?'沿车道靠近桥头，出现绿色按钮再停稳':'月亮桥西、双拱桥东有蓝色 P 标记 · 可在 J 选择自动泊车');return}
  if(dist(car.position,list[0].x,list[0].z)<.45&&abs(angleDiff(head,list[0].a))<.09){say('已在停车位内');return}
  let path,motion;
  for(const goal of list){
   if(preferred&&goal!==preferred)continue;
   path=route(pose(),goal);
   if(path&&(motion=profile(path,pose())))break
  }
  if(!motion){say('轨迹受阻 · 请换车位或向桥面移动再试');return}
  const demo=journal.id===8;
  if(demo)journal.end();
  const saved=cockpit,angle=drive.angle;
  stopInputs();drive.reset();velocity=0;cockpit=false;straighten();
  overhead=true;job={...path,...motion,i:0,done:0,elapsed:0,expected:pose(),from:cam.position.clone(),wasCockpit:saved};
  if(saved||job.from.distanceToSquared(car.position)>500||job.from.y<G)job.from.copy(car.position).add(V(-sin(head)*6,2.85,-cos(head)*6));
  prepare(job);job.snap=angle;job.delay=max(job.delay,abs(angle-job.steer)*1.24);
  selected=path.goal;bay.position.set(selected.x,G+.066,selected.z);bay.visible=true;
  edge.color.setHex(0x63f9c0);
  paintRoute(motion);
  guideGroup.visible=true;
  say(demo?'转入演示 · 本次不计手动成绩':'已选 '+path.goal.name+' · 自动泊车演示',1.4);
  hud()
 }
 function next(dt,dx,dz,brake){
  if(!job)return null;
  if(!eligible()||abs(dx)>.035||abs(dz)>.035||brake){cancel();return null}
  const j=job,g=j.goal,w=j.expected;
  if(dist(car.position,w.x,w.z)>.015||abs(angleDiff(head,w.a))>.015){cancel('车位附近有障碍 · 已退出泊车');return null}
  const r=j.runs[j.i],out={angle:drive.angle,reverse:r?r.s<0:false,speed:0,brake:true};
  j.elapsed+=dt;
  if(j.wait<j.delay){
   j.wait+=dt;
   const easeIn=ease(clamp((j.wait/j.delay-.1)/.84,0,1));
   out.angle=j.snap+(j.steer-j.snap)*easeIn;
   if(!r)j.phase=j.wait/j.delay<.8?'回正驻车':'已入位';
   else if(j.wait/j.delay>.6)j.phase=r.s<0?'挂入倒挡':'挂入前进挡';
   return out
  }
  if(!r){
   const ok=dist(car.position,g.x,g.z)<.04&&abs(angleDiff(head,g.a))<.02;
   if(ok)success++;
   cancel(ok?'已泊入 '+g.name+' · 自动演示完成':'演示结束 · 请手动调整位置');return null
  }
  if((j.sense-=dt)<=0){sensor(j);j.sense=.065}
  if(j.block){
   j.pause+=dt;j.cool=.55;j.phase='让行 · '+j.block;
   // If another vehicle is waiting for us too, try a new legal
   // manoeuvre from rest. Never teleport or silently move the obstacle.
   if(j.pause>2.5&&!j.slow&&!j.replanned&&j.locked){
    j.replanned=true;
    const from=pose(),reroute=route(from,g,j.locked),newRun=reroute&&profile(reroute,from);
    if(newRun){
     Object.assign(j,reroute,newRun,{done:0,i:0,cool:0,expected:from});
     prepare(j);paintRoute(newRun);j.phase='重新规划';say('绕开占用区域 · 已调整路线',1.5);return out
    }
   }
   if(j.pause>7.5){cancel('通道持续受阻 · 请手动接管');return null}
  }else if(j.cool>0){j.cool-=dt;j.phase='检查周边'}
  else j.pause=0;
  const holding=j.block||j.cool>0;
  j.slow=clamp(j.slow+dt*(holding?-1.9:1.04),0,1);
  if(!j.slow||!dt)return out;
  let budget=dt*j.slow,meters=0;
  while(budget>1e-9&&j.step<r.steps.length){
   const q=r.steps[j.step],t=j.t-q.t,chunk=min(budget,q.dt-t);
   const ds=(q.v+q.acc*(t+chunk*.5))*chunk;
   meters+=ds;budget-=chunk;j.t+=chunk;
   if(j.t>=q.t+q.dt-1e-9)j.step++
  }
  const s=j.done-r.offset;
  const k=meters>1e-9?(r.integral(s+meters)-r.integral(s))/meters:r.steps.at(-1).k;
  out.angle=-Math.atan(models[playCar].B*k);
  out.speed=meters*r.s/dt;out.brake=holding||abs(out.speed)<abs(velocity)-.0001;
  j.expected=arc(pose(),meters*r.s,k);
  j.done+=meters;
  if(!holding)j.phase=r.s<0?(j.total-j.done<1.7?'对齐车位':abs(k)>.045?'转向倒车':'倒入车位'):'向前调整';
  if(j.step>=r.steps.length){j.i++;prepare(j);j.snap=out.angle}
  return out
 }
 function viewSwitch(){if(!job)return false;overhead=!overhead;guideGroup.visible=overhead;cockpit=!overhead;yaw=head;orbit=0;return true}
 function camera(){
  if(!job||!overhead)return false;
  const j=job,p=car.position,g=j.goal,r=dist(p,g.x,g.z),t=ease(min(1,j.elapsed/.99));
  const z=p.z+.24*(g.z-p.z),x=p.x+.24*(g.x-p.x),s=Math.sign(g.x);
  // Bridge-side jib, pitched to retain the horizon-facing fascia and tyre
  // contact points. Frame the selected stall and the turn on portrait too.
  const h=(7.9+r*.86)/clamp(cam.aspect,.51,1.12);
  const exit=j.i===j.runs.length?ease(min(1,j.wait/j.delay)):0;
  cam.fov=54;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);
  const boom=V(x-s*(2.42+exit*2.62),G+h-exit*3.44,z+4.2-exit*.05);
  const center=V(x,G+.48+exit*.24,z);
  if(t<1){
   // Lift up first; this avoids driving the lens through the roof.
   const sweep=ease(clamp((t-.28)/.72,0,1));
   boom.x=j.from.x+(boom.x-j.from.x)*sweep;boom.z=j.from.z+(boom.z-j.from.z)*sweep;
   boom.y=j.from.y+(boom.y-j.from.y)*ease(min(1,t*1.46));
   center.x=p.x+(x-p.x)*t;center.y+=.76*(1-t);center.z=p.z+(z-p.z)*t
  }
  cam.position.copy(boom);cam.lookAt(center);cam.updateMatrixWorld();return true
 }
 // A live plan view replaces the route map during low-speed manoeuvres.
 // This is a projection of world poses, not a second WebGL render pass.
 function surround(j){
  const cv=$('mini'),c=cv.getContext('2d'),q=cv.width/14.8,p=pose(),m=models[playCar],b=j.goal;
  if(!cv.width||!c.roundRect)return;
  const accent=j.block?'#ff966a':'#80edc9';
  function line(x1,z1,x2,z2,col,w){
   c.beginPath();c.moveTo(x1,z1);c.lineTo(x2,z2);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function icon(o,a,w,d,col){
   if(abs(o.x-p.x)>10||abs(o.z-p.z)>10)return;
   c.save();c.translate(o.x,o.z);c.rotate(-a);c.fillStyle=col;
   c.beginPath();c.roundRect(-w*.5,-d*.5,w,d,min(.32,w*.38));c.fill();c.restore()
  }
  c.save();c.translate(cv.width/2,cv.height/2);c.scale(q,q);
  c.fillStyle='#0d222b';c.fillRect(-8,-8,16,16);
  c.save();c.rotate(pi+p.a);c.translate(-p.x,-p.z);
  c.fillStyle='#293f4a';const mid=parkingSpan(b.x);c.fillRect(p.x-11,mid-4.5,22,9);c.fillRect(Math.sign(b.x)*40-4.5,p.z-11,9,22);
  for(const s of [-1,1]){
   for(const n of [-1,1]){
    const x=Math.sign(b.x)*40;
    line(x+4.5*n,mid+s*4.3,x+21*n,mid+s*4.3,'#a1b7c0',.06);
    line(x+4.3*n,mid+s*4.5,x+4.3*n,mid+s*24,'#a1b7c0',.06)
   }
  }
  for(const g of bays)if(abs(p.x-g.x)<11){
   c.fillStyle=g===b?'#73e2bd26':'#b9d6dc10';c.fillRect(g.x-3.18,g.z-1.5,6.36,3);
   c.strokeStyle=g===b?accent:'#85a2aa';c.lineWidth=g===b?.13:.06;c.strokeRect(g.x-3.18,g.z-1.5,6.36,3)
  }
  const r=j.runs[j.i],n=r?r.steps[j.step].idx:j.points.length;
  if(r){
   c.strokeStyle=accent;c.lineWidth=.105;c.beginPath();c.setLineDash([.3,.22]);
   c.moveTo(p.x,p.z);
   for(let i=n+1;i<j.points.length;i+=3)c.lineTo(j.points[i].x,j.points[i].z);
   c.lineTo(b.x,b.z);c.stroke();c.setLineDash([])
  }
  icon(bike.position,bike.rotation.y,.62,1.9,'#ffae64');
  for(const o of living.traffic||[])if(o.active&&o.node.visible)icon(o,o.angle,o.cycling?.62:1.94,o.cycling?1.93:4.95,'#ffad62');
  for(const {h} of npc)if(h.o.visible)icon(h.o.position,0,.66,.66,'#ffbd6e');
  for(const {o} of living.walkers||[])if(o.visible&&o.position.y<G+1)icon(o.position,0,.66,.66,'#ffbd6e');
  c.restore();
  c.fillStyle='#f0f5f4';c.beginPath();c.roundRect(-m.W*.5,-m.L*.5,m.W,m.L,.46);c.fill();
  c.fillStyle='#2e4a58';c.beginPath();c.roundRect(-.81,-1.43,1.62,3.24,.32);c.fill();
  c.fillStyle='#122d3b';c.fillRect(-.69,-.65,1.38,1.75);
  for(const side of [-1,1]){
   c.save();c.translate(side*m.W*.51,-m.B*.5);c.rotate(drive.angle);c.fillStyle=accent;c.fillRect(-.11,-.4,.22,.8);c.restore();
   line(side*.4,m.L*.5-.2,side*.86,m.L*.5-.2,drive.braking?'#ff5e40':'#b33629',.16)
  }
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
  c.save();c.scale(1/q,1/q);c.font='bold '+Math.round(q)+'px Arial';c.fillText(!r?'P':r.s<0?'R':'D',0,.17*q);c.restore();
  c.fillStyle='#112935e8';c.beginPath();c.roundRect(-3.6,4.2,7.2,1.64,.8);c.fill();
  c.fillStyle=accent;c.scale(1/q,1/q);c.font='bold '+Math.round(.91*q)+'px Arial';c.fillText(j.block?'STOP':(100*j.done/j.total).toFixed(0)+' %',0,5.06*q);
  c.restore()
 }
 function hud(){
  const show=eligible()&&!paused();
  if(!show&&!job)preferred=null;
  const list=show&&!job?candidates():[],b=job?.goal||list[0];
  const moving=abs(velocity)>.08;
  button.hidden=!b||(!job&&moving);view.hidden=!job;bay.visible=!!job||!!b&&journal.id!==8;
  if(!b){
   selected=null;
   const ahead=show&&nearby(true)[0];
   if(ahead)notice('ahead',ahead,'前方有车位 · 请减速靠近');
   else panel.hidden=true;
   return
  }
  if(!job){
   if(b!==selected){selected=b;bay.position.set(b.x,G+.066,b.z)}
   edge.color.setHex(0x63f9c0);
   const demo=journal.id===8;
   if(moving){notice('slow',b,'空格或按住刹车，停稳后松开');return}
   notice('ready',b,demo?'演示不计手动成绩':list.length>1?'松开按键 · 点车位号切换':'松开按键 · 按 B 或点开始');
   button.textContent=demo?'B  演示':'B  开始泊车';
   view.hidden=demo||list.length<2;
   view.textContent=b.name.split(' ')[1]+' ⇄';
   view.title='当前目标 '+b.name+' · 点击更换车位';
   return
  }
  notice('run',b,job.block?'已制动 · 等待通行':b.name.split(' ')[1]+' · 方向键或刹车接管');
  const j=job,r=j.runs[j.i],left=max(0,j.total-j.done),warn=!!j.block;
  edge.color.setHex(warn?0xff855e:0x63f9c0);
  surround(j);
  for(const guide of guides){
   const n=r?r.steps[j.step].idx:j.points.length;
   guide.geometry.setDrawRange(n,j.points.length-n);
   guide.material.color.setHex(warn?0xff9769:r?.s===1?0xf9d690:0x99fbde)
  }
  button.textContent='B  取消泊车';view.textContent=overhead?'C  车载':'C  环视';
  view.title='按 C 切换泊车视角';
  $('chapter').textContent='模拟泊车 · '+b.name;
  $('task').textContent=j.phase;$('marker').hidden=true;
  $('detail').textContent=warn?'已制动 · 等待通行':(r?(j.i+1)+' / '+j.runs.length+' 段 · ':'')+'方向键或刹车接管';
  $('meters').textContent=left.toFixed(1)+' m';
  $('gear').textContent=!r?'P':r.s<0?'R':'D'
 }
 button.onclick=activate;view.onclick=pickNext;
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)cancel()});
 return {activate,cancel,next,viewSwitch,camera,hud,get active(){return !!job},get top(){return !!job&&overhead},get blocked(){return job?.block},get remaining(){return job?max(0,job.total-job.done):0},get count(){return success},get goal(){return job?.goal}}
})();
