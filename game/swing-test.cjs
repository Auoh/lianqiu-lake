const {run}=require('./test.cjs');
run('ready').then(()=>run(`
(()=>{
 const p=person.position,dt=.0125,go=(n,draw=false)=>{
  for(let i=0;i<n;i++){
   move(dt);if(draw&&i%4===0){chase(.05);silk.hud();assert(cam.matrixWorld.elements.every(Number.isFinite))}
   assert(p.toArray().every(Number.isFinite));assert(lift>=0)
  }
 };
 reset();trail.swipe('D3');trail.kitty();assert(trail.unlocked);assert(silk.zone());
 trail.follow('silkRun');assert(trail.goal()[2].includes('湖西'));
 silk.toggle(true);assert(silk.report.race);silk.hold(true);
 const fixed=silk.report.anchor;go(38,true);
 assert.deepStrictEqual(silk.report.anchor,fixed);
 const before=silk.report.v;silk.hold(false);
 assert(!silk.report.anchor&&!silk.report.assist);assert.deepEqual(silk.report.v,before);
 silk.relax();assert(!silk.report.assist);go(48,true);assert.equal(silk.report.v[0],before[0]);assert.equal(silk.report.v[2],before[2]);assert(Math.abs(silk.report.v[1]-before[1]+17.7*48*dt)<.01);assert(silk.report.v[2]<-12);
 silk.hold(true);assert(silk.report.anchor);assert.notDeepStrictEqual(silk.report.anchor,fixed);
 silk.relax();assert(silk.report.assist);silk.toggle();go(400);assert(!silk.active);
 console.log('PASS fixed anchor, early release, ballistic flight, recast, focus-loss recovery');
 reset();yaw=pi;silk.toggle();silk.hold(true);let i=0;
 while(!silk.report.ready&&++i<240)go(1);
 assert(silk.report.ready);const old=silk.report.v;silk.hold(false);
 assert.deepStrictEqual(silk.report.v,old);assert.equal(silk.report.streak,1);
 const vy=silk.report.v[1];keys.shift=true;go(30);keys={};
 assert(silk.report.v[1]<vy-10);go(600);assert(!silk.active&&free(p.x,p.z,.31));
 console.log('PASS timed release, velocity continuity, dive and touchdown');
 // Re-intersect the resident InstancedMesh buffers, independent of silk's
 // own building index. Each new pin must be on a rendered building triangle.
 reset();silk.toggle();silk.hold(true);
 const buildings=new Set(),start=p.clone(),src=p.clone();let casts=0,previous=null;
 for(let i=0;i<760;i++){
  const a=silk.report.anchor;assert(silk.active&&!silk.landing&&silk.report.held);
  if(a&&!previous){
   assert(allBuildings.some(b=>b.id===a.id));buildings.add(a.id);casts++;
   chase(dt);streamWorld();
   const hit=V(a.x,a.y,a.z);src.y+=1.26;
   const ray=new T.Raycaster(src,hit.clone().sub(src).normalize(),0,src.distanceTo(hit)+.01);
   const meshes=streamBatches.filter(b=>b.kind===3&&b.out.visible).map(b=>b.out);
   const intersections=ray.intersectObjects(meshes,false);
   assert(intersections.some(t=>t.point.distanceTo(hit)<.00001&&t.faceIndex===a.faceIndex),'missed '+a.id);
  }else if(a)assert.deepStrictEqual(a,previous);
  previous=a;src.copy(p);go(1)
 }
 assert(buildings.size>=5&&casts>=5&&start.distanceTo(p)>210);
 console.log('PASS continuous hold',casts,'casts onto',Array.from(buildings).join(', '),'distance',Math.round(start.distanceTo(p)));
 // At the far start, aim away from the last campus building. No airborne
 // substitute is allowed even when the trigger stays down the whole jump.
 reset();p.x=-40;p.z=-245;yaw=pi;silk.toggle();silk.hold(true);
 let airborne=0;
 while(silk.active&&airborne++<240){
  assert(!silk.report.anchor&&!silk.landing);go(1)
 }
 assert(!silk.active&&airborne>145&&airborne<160);
 console.log('PASS no support, ballistic touchdown',airborne*dt);
 const xs=[-45,-39,-34,-39.5,-46,-40.5],zs=[-24,-63,-102,-141,-180,-219];
 function ride(dir,play){
  reset();if(dir>0){p.x=-40;p.z=-244}
  silk.toggle(true);assert.equal(silk.report.race.dir,dir);let last=-60;
  for(let i=0;i<1600&&silk.active;i++){
   const r=silk.report;
   if(r.race&&play){
    const g=dir>0?5-r.race.i:r.race.i,dx=xs[g]-p.x,dz=zs[g]-p.z;
    const diff=angleDiff(yaw,Math.atan2(dx,dir*max(12,dir*dz)));
    keys={a:diff<-.055,d:diff>.055};
    if(r.ready&&r.held&&r.phase>.22){silk.hold(false);last=i}
    else if(!r.held&&i-last>36&&r.v[1]<1)silk.hold(true)
   }
   go(1);if(i%5===0){chase(.0625);silk.hud()}
  }
  assert(!silk.active&&free(p.x,p.z,.31));assert(!silk.report.anchor&&!silk.report.race);
  const note=silk.report.results;
  if(play){assert.equal(silk.zone(),-dir);assert(note.includes('金牌')&&note.includes('6/6'));assert(silk.record>0)}
  else assert(!note.includes('金牌'));
  console.log('PASS',play?'steered':'no controls',note)
 }
 ride(-1,false);ride(-1,true);const credit=trail.balance;ride(1,true);ride(-1,true);
 assert.equal(trail.balance,credit,'unlimited points on replay');
 reset();assert(!silk.active&&feet.visible&&$('silkBar').hidden);
 console.log('PASS round-trip, persisted record, unique points and full cleanup')
})()
`)).catch(e=>{console.error(e.stack.slice(-1650));process.exitCode=1})
