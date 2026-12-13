const {run}=require('./test.cjs');
run('ready').then(()=>run(`
(()=>{
 let events=[],rows=[],nav=[];
 const ledger=typeof trail==='undefined'?null:trail,opening=ledger?.balance;
 const {lakeCatch,lakeRow,lakeNavigate}=window;
 window.lakeCatch=e=>{events.push(e);lakeCatch?.(e)};
 window.lakeRow=e=>{rows.push(e);lakeRow?.(e)};
 window.lakeNavigate=t=>{nav.push(t);lakeNavigate?.(t)};
 function pump(n){
  for(let i=0;i<Math.round(n*60);i++){move(1/60);clock+=1/60;if(i%6===0){chase();lakeTrip.ambient()}}
  lakeTrip.hud();assert(cam.matrixWorld.elements.every(Number.isFinite));
 }
 function visit(side=0){
  const dock=lakeTrip.targets[side];assert(free(dock.x,dock.z,.35));
  person.position.set(dock.x,G+.022,dock.z);pump(.04);
  assert(lakeTrip.near&&action()?.[2]==='dock'&&!$('moor').hidden)
 }
 function bite(){
  interact('E');assert(lakeTrip.fishing==='cast');
  pump(1);assert(lakeTrip.fishing==='wait'&&$('lakeCast').disabled);
  interact('E');assert(lakeTrip.fishing==='wait','early press should not lose the fish');
  for(let i=0;i<55&&lakeTrip.fishing!=='bite';i++)pump(.1);
  assert(lakeTrip.fishing==='bite'&&!$('lakeBite').hidden&&!$('lakeCast').disabled);
  assert($('catchLog').textContent.includes('秒')&&lakeTrip.guide.includes('提竿'));
 }
 function hook(){
  bite();interact('E');pump(.1);assert(lakeTrip.fishing==='reel'&&!$('fishPower').hidden);
  assert($('lakeBite').hidden&&lakeTrip.progress===0);
 }
 function landFish(pointer){
  const n=events.length,b=$('lakeCast'),prev=lakeTrip.count;
  let pulling=false;
  for(let i=0;i<105&&lakeTrip.fishing==='reel';i++){
   const old=pulling;
   pulling=lakeTrip.tension<.33||pulling&&lakeTrip.tension<.75;
   if(pointer){
    if(pulling&&!old)b.onpointerdown({pointerId:1,button:0});
    if(old&&!pulling){b.onpointerup({pointerId:1});b.onclick({detail:1})}
   }else keys[' ']=pulling;
   pump(.12);
   assert(lakeTrip.progress>=0&&lakeTrip.progress<=1)
  }
  keys={};
  if(pointer){b.onpointerup({pointerId:1});b.onclick({detail:1})}
  assert(lakeTrip.fishing==='catch'&&lakeTrip.progress===1);
  assert($('lakeKicker').textContent.includes('钓到了')&&$('fishTip').textContent.includes(' cm')&&$('fishTip').textContent.includes('g'));
  assert(!$('fishBook').hidden&&$('fishPages').textContent.includes(' cm'));
  assert(events.length===n+1&&lakeTrip.count===prev+1&&lakeTrip.record[events[n].kind]>0&&events[n].weight>0);
  assert(JSON.parse(localStorage.getItem('lb.creel.v2')).count===lakeTrip.count);
  pump(3.3);assert(lakeTrip.fishing==='catch'&&events.length===n+1);
  $('moor').onclick();assert(!lakeTrip.fishing);pump(.1);
 }
 reset();const start=person.position.clone();$('dockWalk').onclick();
 assert(nav[0]===lakeTrip.targets[0]&&person.position.equals(start),'map must not teleport');
 if(ledger)assert(ledger.tracking==='fish','map must activate the fishing route');
 if(ledger&&typeof pathGuide!=='undefined'){
  // Walk to the shore using only the same arrows as the player.
  keys.w=true;
  for(let i=0;i<1800&&!lakeTrip.near;i++){
   pathGuide.update(1/30,target());
   const next=pathGuide.next;assert(next,'dock route must be continuous');
   yaw=Math.atan2(next[0]-person.position.x,next[1]-person.position.z);
   move(1/30)
  }
  keys={};pump(.1);assert(lakeTrip.near&&action()?.[2]==='dock'&&!$('moor').hidden)
 }else visit();
 bite();pump(3.8);assert(lakeTrip.fishing==='miss'&&$('fishTip').textContent.includes('错过'));
 $('lakeCast').onclick({detail:1});assert(lakeTrip.fishing==='cast');interact('F');
 hook();keys[' ']=true;pump(4);keys={};assert(lakeTrip.fishing==='miss'&&$('fishTip').textContent.includes('断'));interact('F');
 hook();pump(6);assert(lakeTrip.fishing==='miss'&&$('fishTip').textContent.includes('脱钩'));interact('F');
 bite();interact('F');assert(!lakeTrip.active&&$('lakeBite').hidden&&events.length===0);
 hook();landFish(false);assert(mode==='foot');
 if(ledger){
  assert(ledger.balance>opening&&ledger.tracking==='free','first catch should finish the fishing route');
  ledger.follow('boat');assert(ledger.tracking==='boat')
 }
 const afterFish=ledger?.balance;
 $('moor').onclick();assert(mode==='boat'&&lakeTrip.afloat);changeView();
 keys.w=true;pump(4);keys={};pump(.3);assert(veh().position.x>0&&lakeTrip.rowed>=8&&rows.length===1);
 const afterRow=ledger?.balance;
 if(ledger)assert(afterRow>afterFish&&ledger.tracking==='free','manual rowing should complete the boating route');
 changeView();hook();landFish(true);assert(mode==='boat');
 const meters=lakeTrip.rowed;interact('F');pump(12);
 assert(mode==='foot'&&person.position.x>0&&free(person.position.x,person.position.z,.32));
 assert(lakeTrip.rowed===meters&&rows.length===1);
 visit(1);interact('F');assert(lakeTrip.rowed===0);
 keys.w=true;pump(15);keys={};assert(veh().position.x>=-9.43&&rows.length===2);interact('F');
 assert(mode==='foot'&&person.position.x<0);
 interact('F');for(let i=0;i<40;i++){keys={w:true,a:i%3===0};pump(.34);assert(Math.abs(veh().position.x)<9.5&&Math.abs(veh().position.z+28)<20.1)}
 keys={};interact('F');pump(14);assert(mode==='foot'&&rows.length===3);
 hook();$('lakeCast').onpointerdown({pointerId:1});pump(.23);$('lakeCast').onpointercancel({pointerId:1});const h=lakeTrip.progress;pump(.5);assert(lakeTrip.progress===h);
 reset();pump(.04);assert(!lakeTrip.active&&mode==='foot'&&person.visible&&$('lakeHud').hidden&&events.length===2);
 const random=Math.random;
 try{
  // A new player reacts to the actual prompt at 320 ms intervals, without access to the raw tension.
  for(const fps of [20,30,60])for(let species=0;species<5;species++)for(let side=0;side<2;side++){
   const simulate=t=>{
    const steps=Math.ceil(t*fps),dt=t/steps;
    for(let i=0;i<steps;i++){clock+=dt;move(dt)}
    lakeTrip.hud()
   };
   reset();visit(side);let k=0;
   Math.random=()=>[.9,(species+.1)/5,.9,.7,.7][(k++)%5];
   const before=events.length;
   interact('E');simulate(4.9);assert(lakeTrip.fishing==='bite');interact('E');simulate(.9);
   for(let j=0;j<30&&lakeTrip.fishing==='reel';j++){
    keys[' ']=!lakeTrip.guide.startsWith('松开');simulate(.32)
   }
   keys={};assert(lakeTrip.fishing==='catch',fps+' '+species+' '+side+' '+lakeTrip.guide);
   assert(events.length===before+1&&lakeTrip.count===events.length);
   interact('F');assert(!lakeTrip.active)
  }
 }finally{Math.random=random}
 assert(Object.keys(lakeTrip.record).length===5);
 if(ledger)assert(ledger.balance===afterRow,'repeat catches and voyages must not duplicate first-time awards');
 console.log('PASS dock navigation, 3 failure causes, retry, keyboard + touch catches, exact events, rowing, safe landing, reset. 30/30 catches following prompts at 20/30/60 fps across both docks and all species.')
})()
`)).catch(e=>{console.error(e.stack.slice(-1100));process.exitCode=1})
