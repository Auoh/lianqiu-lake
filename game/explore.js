// Clickable footprints share the game layout. A destination is always on public ground.
let destination=null,arrivals=new Set();
try{let visits=JSON.parse(localStorage.getItem('lakebound.park.visited')||'[]');if(Array.isArray(visits))arrivals=new Set(visits.filter(id=>allBuildings.some(a=>a.id===id)))}catch{}
function visitInterior(east){lead(allBuildings.find(a=>a.id===(east?'H1':'D3')))}
$('eastCafe').onclick=()=>visitInterior(true);
$('westLobby').onclick=()=>visitInterior(false);
function approach(a){
 if(a.id==='D3'&&free(-51.48,-35,.35))return [-51.48,-35];
 if(a.hall){const h=a.hall,q=[h.face+h.dir*1.35,a.z];if(free(...q,.35,car))return q}
 let order=a.x>0?[-1,1]:[1,-1];
 if(a.id==='H2')order=[1,-1];
 for(let gap of [2.35,3.2,4.3,5.9,7.1])for(let offset of [0,2,-2,4,-4])for(let face of [0,1])for(let s of order){
  let x=a.x+(face?offset:s*(a.w*.5+gap)),z=a.z+(face?s*(a.d*.5+gap):offset);
  if(free(x,z,.6,car)&&Math.hypot(x-car.position.x,z-car.position.z)>3.5)return [x,z]
 }
 return null
}
function lead(a){
 if(!a)return;
 if(journal.id>=0&&journal.id!==6){say('挑战进行中，请先在任务清单中结束挑战');return}
 let pos=approach(a);if(!pos)return;
 trail.clear();
 destination={a,pos};prevMap=-1;
 if(mapPane.open)mapPane.close();say('前往 '+a.id+' · '+campusPlaces.placename(a)+'　按 M 可取消',2.5)
}
function hitBlock(x,z){
 let best=2.99,hit=null;
 for(let a of allBuildings){
  let d=Math.hypot(max(0,abs(x-a.x)-a.w/2),max(0,abs(z-a.z)-a.d/2));
  if(d<best){hit=a;best=d}
 }
 return hit
}
$('big').onclick=e=>{
 let m=$('big'),b=m.getBoundingClientRect(),s=min(b.width/m.width,b.height/m.height);
 let x=(b.top+b.height*.5-e.clientY)/s,z=(e.clientX-b.left-b.width*.5)/s;
 if(Math.hypot(x+138,z-20)<13)return heli.walkToPad();if(trail.mapClick(x,z))return;let a=hitBlock(x,z);if(a)lead(a)
};
$('cancelNav').onclick=()=>{destination=null;trail.clear();prevMap=-1;mapPane.close();say('已恢复假日任务')};
function discover(){if(heli.active)return;
 const p=veh().position;
 if(mode==='foot'&&destination&&dist(p,...destination.pos)<2.3){
  let a=destination.a;arrivals.add(a.id);trail.visit(a);destination=null;prevMap=-1;
  try{localStorage.setItem('lakebound.park.visited',JSON.stringify([...arrivals]))}catch{}
  say('已抵达 '+a.id+'　·　'+arrivals.size+' / '+allBuildings.length+(workPass.requires(a.id)?'　正门按 E 刷工卡':a.hall?'　走进正门，按 E 互动':''),3.5)
 }
}
function legend(){
 $('cancelNav').hidden=!destination&&!trail.tracking;
 $('visited').textContent=destination?'前往 '+destination.a.id:'已探索 '+arrivals.size+' / '+allBuildings.length;
}
