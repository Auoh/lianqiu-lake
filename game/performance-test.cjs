const {run}=require('./test.cjs')
async function test(){
 await run('ready');
 run(`
 const vTest=modelCache.get(2);
 assert(vTest.levels[2].length===0&&vTest.lod===1);
 assert(vTest.levels[1].reduce((s,k)=>s+k.mesh.geometry.index.count/3,0)===94512);
 assert(vTest.levels[0].reduce((s,k)=>s+k.mesh.geometry.index.count/3,0)===14298);
 for(const m of [0,2]){
  for(let i=0;i<2;i++){
   const tier=modelCache.get(m).levels[i],type=i?'body / Emblem star':'body / Lettering';
   assert(tier.some(e=>e.mesh.name===type),'car '+m+' badge missing at level '+i)
   const pts=tier.find(e=>e.mesh.name==='body / Lettering').mesh.geometry.attributes.position;
   let tail=0,nose=0;
   for(let j=0;j<pts.count;j++){
    if(pts.getZ(j)>2.3&&Math.abs(pts.getX(j))<.03)nose++;
    if(pts.getZ(j)<-2.3&&Math.abs(pts.getX(j))<.29){
     tail++;assert(m===2?pts.getY(j)>.95:pts.getY(j)<.844,'incorrect side of rear light')
    }
   }
   assert(tail>10&&(i||nose>5));
  }
 }
 assert(sun.layers.test(mirror.layers)&&hemi.layers.test(mirror.layers));
 const before=clock;
 $('performanceButton').onclick();assert(paused());
 for(let i=0;i<4;i++){
  $('level'+i).onclick();frame(last+40);
  assert(choice===i&&tier===i&&renderer.shadowMap.enabled===(i!==0));
  assert(!!water.material.uniforms.liveLake.value===(i!==0));
  assert(JSON.parse(localStorage.getItem(prefKey)).choice===i);
 }
 assert(clock===before);toggleSettings();
 assert(!paused());
 reset();toggleAerial();frame(last+16);assert(vTest.lod===0);
 // Spawn is now ~22 m from the car, between the 20/24 m LOD thresholds.
 // Returning from aerial view should keep the far mesh until we approach.
 reset();chooseTier(1);frame(last+16);
 const checkDistance=(metres,expected)=>{
  cam.position.copy(car.position).add(V(0,0,metres));updateS9(cam);
  assert.equal(vTest.lod,expected,'vehicle LOD at '+metres+' m');
 };
 checkDistance(26,0);checkDistance(22,0);
 checkDistance(19,1);checkDistance(22,1);checkDistance(25,0);
 checkDistance(19,1);chase(.016);updateS9(cam);assert(vTest.lod===1);
 garage(true);showroom(.016);
 `);
 await run('vTest.ensureHigh()');
 run(`
 showroom(.016);assert(vTest.lod===2);
 for(let j=0;j<4;j++){$('badge').onclick();showroom(.02);assert(vTest.lod===2)}
 $('badge').onclick();assert(inspect===1&&!$('badgeBack').hidden);
 $('badgeBack').onclick();assert(inspect===0&&$('badgeBack').hidden);
 garage(false);reset();frame(last+16);assert(vTest.lod===1);
 function simulateFPS(rate,samples){
  for(let i=0;i<samples;i++){num=rate*2-1;sampleFPS(mark+2000)}
 }
 chooseTier(-1);simulateFPS(20,4);assert(tier===1);simulateFPS(20,4);assert(tier===0);
 simulateFPS(20,4);assert(scaleFactor<1);
 simulateFPS(60,36);assert(tier===3&&scaleFactor===1);
 chooseTier(1);simulateFPS(10,12);assert(tier===1&&reportedFPS===10);
 $('fpsSwitch').checked=false;$('fpsSwitch').onchange();assert($('framerate').textContent==='画质');
 for(let q of [0,1,2,3]){
   chooseTier(q);
   for(let i=0;i<8;i++){
    travel(i);frame(last+16);takeTrain();
    for(let j=0;j<5;j++){clock=legTime*(i+j/5);frame(last+16);changeView()}
    toggleAerial();frame(last+16);assert(streamBatches.every(b=>b.out.count<=b.count));
   }
 }
 console.log('PASS LOD, gallery, presets, pause, reflection, FPS feedback, all 8 stops on all tiers')
 `)
}
test().catch(e=>{console.error(e.stack.slice(-850));process.exitCode=1})
