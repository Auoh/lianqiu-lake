const {run}=require('./test.cjs');
run('ready').then(async()=>{
 if(process.argv.includes('--hq')){
  await run("Promise.all([modelCache.get(0).ensureHigh(),modelCache.get(2).ensureHigh()])");
  run('tier=2');
 }
 run(`
garage(true);
for(const id of [2,0]){
 selectModel(id);showroom(.016);
 const v=modelCache.get(id);
 assert(!coachwork.open);assert(!$('cwOpen').hidden);
 $('cwOpen').onclick();showroom(.016);
 const state=coachwork.data;
 assert(state&&state.mask.length&&state.doors.length===4);
 console.log('door panels',id,state.mask.length,state.doors.map(q=>[q.leaf.children.length,q.grip.children.length]));
 for(const obj of state.mask)assert(!obj.visible);
 for(let i=0;i<4;i++){
  const door=state.doors[i];assert(door.glass&&door.grip.children.length>=3);
  assert(door.leaf.children.some(o=>o.name.endsWith('/ Lunar Silver')&&o.geometry.index.count>80));
  assert(door.grip.children.some(o=>o.name.endsWith('/ Lunar Silver')));
  assert(door.leaf.children.some(o=>o.name.endsWith('/ Ivory')));
  $('cwDoor'+i).onclick();
  showroom(.18);assert(coachwork.moving);assert(Math.abs(door.grip.position.x)>.01);
  $('cwSkip').onclick();showroom(.015);
  assert(!coachwork.moving);assert(Math.abs(door.hinge.rotation.y)>.95);
  assert(door.hinge.rotation.y*door.s<0);
  assert(door.glass.position.y<0);
  const pt=door.leaf.localToWorld(V(door.s*.94,.84,i<2?.01:-1.075));
  assert(Math.abs(pt.x)>1.53);
  assert(coachwork.project(i));
 }
 state.shell.traverse(o=>{
  if(!o.geometry)return;
  const g=o.geometry;
  for(let attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  if(g.index)assert(g.index.array.every(k=>k>=0&&k<g.attributes.position.count));
 });
 for(let j=0;j<(id===2?8:7);j++){
   $('cwView').onclick();showroom(.033);assert(showCamera.projectionMatrix.elements.every(Number.isFinite));
 }
 $('cwAll').onclick();showroom(.32);$('cwDoor0').onclick();showroom(.02);$('cwSkip').onclick();showroom(.01);
 assert.equal(coachwork.progress.join(','),'1,0,0,0');
 $('cwBack').onclick();showroom(.01);
 assert(!coachwork.open&&!state.shell.visible);
 assert(v.levels[v.lod].every(o=>o.mesh.visible));
 $('cwOpen').onclick();showroom(.015);$('cwAll').onclick();$('cwSkip').onclick();showroom(.02);
 selectModel(1);assert(!coachwork.open&&$('cwOpen').hidden&&!state.shell.visible)
}
selectModel(2);$('cwOpen').onclick();showroom(.05);$('cwDoor0').onclick();showroom(.28);garage(false,true);
assert(!coachwork.open&&!studio&&playCar===2);console.log('PASS doors, point projection, transitions, skip, materials, LOD and reset')
`)
}).catch(e=>{console.error(e.stack.slice(-1050));process.exitCode=1})
