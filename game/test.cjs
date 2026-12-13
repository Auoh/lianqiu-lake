const fs=require('fs'),vm=require('vm'),assert=require('assert')
const page=fs.readFileSync(__dirname+'/dist/index.html','utf8');
const mem=new Map(), el={};let painter=new Proxy({createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{get(o,k){return o[k]||(()=>{})}})
function elem(){return {style:{},classList:{toggle(){}},textContent:'',getContext(){return painter},hidden:false,append(ch){if(ch.id)el[ch.id]=ch},showModal(){this.open=true},close(){this.open=false},replaceChildren(){},focus(){}}}
const ctx=vm.createContext({TextDecoder,atob,Blob,Response,DecompressionStream,window:{},console,performance,location:{protocol:'file:'},devicePixelRatio:1,innerWidth:1400,innerHeight:800,addEventListener(){},requestAnimationFrame(){},document:{querySelectorAll(){return []},getElementById(id){return el[id]??=elem()},createElement:elem,body:elem()},localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},matchMedia:()=>({matches:false}),assert})
function run(s){return vm.runInContext(s,ctx)}
for(let m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)){run(m[1]);if(m[1].includes('const THREE='))run('THREE.WebGLRenderer=class{shadowMap={}; setPixelRatio(){} setSize(){} setRenderTarget(){} render(a,b){a.updateMatrixWorld();b.updateMatrixWorld()}}')}
module.exports={ctx,run};
if(require.main===module)run('ready').then(()=>run(`
function advance(t){for(let j=0;j<Math.round(t*100);j++)move(.01)}
for(let id=0;id<4;id++){
 reset();goalIndex=0;garage(true);selectModel(id);showroom(.02);garage(false,true);assert(playCar===id);
 keys.w=true;for(let i=0;i<200&&action()?.[2]!=='car';i++)advance(.05);keys={};assert(action()?.[2]==='car');interact('F');assert(arrival.active);advance(10);assert(mode==='car');
 if(id===0||id===2){
  assert(wheels.length===4);changeView();chase();updateS9(cam);assert(cockpit&&cam.fov===78&&!modelCache.get(id).occupant.o.visible);keys={w:true,d:true};move(.02);chase();updateS9(cam);
  assert(wheels[0].hub.rotation.x>0&&wheels[0].pivot.rotation.y<0&&wheels[3].pivot.rotation.y===0&&modelCache.get(id).helm.quaternion.z!==0);assert(eyeS9.distanceTo(V(.354,1.217,-.037))<.001);
  head=yaw=pi/2;steering=0;keys={};changeView();chase();updateS9(cam);assert(!cockpit&&cam.fov===58&&modelCache.get(id).occupant.o.visible);
  garage(true);for(let j=0;j<4;j++){$('badge').onclick();showroom(.02);assert(inspect===(j+1)%4)}garage(false);
 }
 keys.w=true;
 let N=0;while(car.position.x<33.5&&N++<800)move(.01);keys={' ':true};advance(1.5);keys={};
 console.log(models[id].name,'parked',car.position.x,car.position.z,goalIndex);assert(velocity===0&&goalIndex===2);interact('F');arrival.finish();assert(mode==='foot');
 keys.w=true;advance(10);keys={};console.log('counter',person.position.x,person.position.z,action());interact('E');assert(goalIndex===3);
 person.position.set(-50,G+.02,-35);interact('E');assert(goalIndex===3);yaw=-pi/2;keys.w=true;advance(4.22);keys={};interact('E');assert(goalIndex===4);person.position.set(-29,G+.02,-44);interact('E');assert(goalIndex===5);
 goalIndex=0;loadLocal();assert(goalIndex===5);
 garage(true);selectModel((id+1)%4,4);garage(false);assert(playCar===id&&garageModel===id);
}
reset();person.position.set(-37,G,5.33);interact('F');assert(mode==='bike');keys.w=true;advance(.9);keys={' ':true};advance(1);keys={};interact('F');arrival.finish();assert(mode==='foot');
for(let i=0;i<8;i++){
 aerial=false;travel(i);assert(action()?.[2]==='tram');assert(free(person.position.x,person.position.z,.34));
 assert(allowed(car.position.x,car.position.z,head,false),'parking '+i);
 interact('F');assert(mode==='rail'&&trainIndex===i);clock+=8;environment(clock);interact('F');assert(mode==='rail');clock=(Math.floor(clock/legTime)+1)*legTime+.5;environment(clock);assert(trainIndex===(i+1)%8);interact('F');assert(mode==='foot'&&gateNear(person.position).index===(i+1)%8)
}
assert(allBuildings.length===104);console.log('blocks',allBuildings.length,'stops',stops.map(a=>a.blocks.length));
for(let z of spans)for(let x=-304;x<=304;x++)if(z!==0||x<54||x>72)assert(allowed(x,z,pi/2,false),'cross '+x+' '+z);
for(let x of [...avenues,104])for(let s of [-1,1])for(let z=-510;z<=510;z++)assert(allowed(s*x,z,0,false),'avenue '+s*x+' '+z);
for(let [x,z] of [[0,26],[230,20],[-230,-72],[0,98]])assert(!free(x,z,.34));
for(let a of stops){travel(a.index);toggleAerial();frame(last+17);assert(cam.position.y>=36);toggleAerial();frame(last+17);drawMap(true,target())}
const home=person.position.clone();$('roundTrip').onclick();assert(person.position.equals(home)&&mode==='foot');interact('F');assert(mode==='rail'&&!aerial&&rideView===0);frame(last+17);assert(doorsOpen>.85);
assert(train.worldToLocal(cam.position.clone()).distanceTo(V(-.816,2.235,-.35))<.01);
changeView();frame(last+17);assert(rideView===1);
changeView();frame(last+17);assert(rideView===2&&rider.visible);changeView();frame(last+17);assert(!rider.visible&&rideView===0);
toggleAerial();frame(last+17);assert(cam.position.y>=36);toggleAerial();
clock+=9;environment(clock);frame(last+17);assert(!station()&&doorsOpen===0);interact('F');assert(mode==='rail');
clock=legTime*3+2;environment(clock);interact('F');assert(mode==='foot'&&!aerial);
reset();
for(let a of allBuildings){let pt=approach(a);assert(pt&&free(...pt,.35),'walkable '+a.id);assert(hitBlock(a.x,a.z)===a);lead(a);assert(destination.a===a);person.position.set(pt[0],G,pt[1]);discover();assert(!destination&&arrivals.has(a.id))}
assert(arrivals.size===104);console.log('All 104 markers reachable');
for(let t=0;t<192;t+=.125){
 clock=t;environment(t);rideAnimation(t);train.updateMatrixWorld(true);
 // The centre and each cab occupy fixed arc-length offsets. On a curve
 // the chord is shorter; the rigid body sits at the mean bogie elevation.
 const section=travelSign>0?trainIndex:(trainIndex+7)%8;
 const u=clamp((clock%legTime-stopTime)/(legTime-stopTime),0,1),f=u*u*(3-2*u);
 const distance=legLength(section)*(travelSign>0?f:1-f);
 const sample=ds=>railProfile.sample(section,distance+ds);
 const expected=ds=>{
  const [x,z]=sample(ds);
  return V(x,(sample(ds-4.15)[3]+sample(ds+4.15)[3])*.5,z)
 };
 const center=expected(0);
 assert(train.position.distanceTo(center)<.001);
 for(const {o,offset} of articulated){
   assert(abs(abs(offset)-12.88)<1e-6);
   const p=o.localToWorld(V(0,0,offset)),ref=expected(offset);
   assert(Math.hypot(p.x-ref.x,p.z-ref.z)<.002);
   assert(abs(p.y-ref.y)<.001);
   assert(abs(train.position.distanceTo(p)-center.distanceTo(ref))<.001);
   if(station())assert(abs(p.y-6.54)<.001)
 }
 if(clock%legTime>stopTime)assert(doorsOpen===0)
}
console.log('PASS 1536 train positions');
reset();jump();advance(.2);assert(lift>0);advance(1);assert(lift===0);console.log('PASS')
`))
