// Visitor role-play only. Nothing is sent or stored about a real employee.
const workPass=(()=>{
 const publicHalls=new Set([...galleries,'A5','B9','F1','F12','H1','D7','C5','G8','B15']);
 const offices=new Map(halls.filter(h=>!publicHalls.has(h.a.id)).map(h=>[h.a.id,h]));
 const lobby={a:{id:'D3',z:-35},face:-52.83,dir:1};offices.set('D3',lobby);
 const rig=group(scene),glassDoor=basic(0x518292,{transparent:true,opacity:.34,depthWrite:false});
 const frame=paint(0x334747),metal=paint(0xabbabe),black=paint(0x15272d),light=basic(0xffbd57),line=basic(0xe4f3ec,{transparent:true,opacity:.65});
 const leafs=[-1,1].map(s=>{
  const leaf=group(rig);
  part(leaf,0,1.39,0,.046,2.74,1.45,glassDoor);
  for(const i of [-1,1])part(leaf,0,1.39,.706*i,.054,2.74,.034,metal);
  for(const y of [.067,2.74])part(leaf,0,y,0,.056,.09,1.44,frame);
  for(const y of [1.02,1.08])part(leaf,0,y,0,.049,.022,1.31,line);
  return {leaf,s}
 });
 part(rig,0,2.885,0,.18,.2,3.24,frame);
 part(rig,.092,2.89,0,.012,.035,.38,light);
 // A single rig follows the nearest lobby. No per-building tick or texture allocation.
 const reader=group(rig,.27,1.25,-1.51);
 part(reader,-.12,-.245,0,.23,.08,.1,metal);
 part(reader,0,0,0,.099,.395,.237,frame);
 part(reader,.058,.008,0,.02,.34,.201,black);
 part(reader,.072,.133,0,.01,.017,.15,light);
 for(const edge of [-1,1]){
  part(reader,.074,edge*.049,0,.01,.008,.14,line);
  part(reader,.074,0,edge*.067,.01,.097,.007,line)
 }
 part(reader,.077,.007,.031,.012,.034,.031,light);
 const idcard=group(reader);part(idcard,0,0,0,.012,.126,.194,paint(0xe7efdd));
 part(idcard,0,.039,0,.016,.033,.194,paint(0x246369));
 for(let i=0;i<2;i++)part(idcard,.01,-.033+i*.021,-.025,.008,.01,.096,metal);
 rig.visible=idcard.visible=false;
 const u=(h,x)=>(h.face-x)*h.dir;
 function here(x,z){
  if(abs(x-lobby.face)<12&&abs(z+35)<8.5)return lobby;
  const h=inHall(x,z,4.5);return h&&offices.get(h.a.id)
 }
 let granted=null,scanning=null,shown=null,t=0,entered=false,age=0;
 function ready(h){return h===granted&&t>=.76}
 function prompt(){
  if(mode!=='foot'||silk.active||lakeTrip.active||arrival.active||scanning)return null;
  const p=person.position,h=here(p.x,p.z);
  if(!h||granted===h||u(h,p.x)<-3.18||u(h,p.x)>.08||abs(p.z-h.a.z)>2.06)return null;
  return ['E',h.a.id+' · 刷工卡进楼','swipe']
 }
 function tap(){
  if(!prompt())return;
  const p=person.position;scanning=here(p.x,p.z);t=0;age=0;
  $('passNumber').textContent=scanning.a.id+'　/　虚拟访客';
  $('passCopy').textContent='正在贴卡';$('passCard').hidden=false;
 }
 function permits(x,z){
  const h=here(x,z);if(!h||ready(h))return true;
  const d=u(h,x),p=person.position;
  // Only block actual crossings. Someone walking parallel to a facade
  // must not snag a virtual barrier outside the door.
  return abs(z-h.a.z)>1.58||d<-.18||d>1.55||d<=u(h,p.x)
 }
 function reset(){
  granted=scanning=shown=null;t=age=0;entered=rig.visible=false;$('passCard').hidden=true
 }
 function step(dt){
  const p=person.position,h=mode==='foot'&&!silk.active?here(p.x,p.z):null;
  if((granted||scanning)&&h!==(granted||scanning))reset();
  if(!h){rig.visible=false;shown=null;return}
  const depth=u(h,p.x);
  if(h===granted){
   age+=dt;
   if(depth>.56)entered=true;
   if(depth<(entered?-1.06:-3.3)||(!entered&&age>9))reset()
  }
  if(h===scanning||h===granted){
   t+=dt;
   if(scanning&&t>.43){
    granted=h;scanning=null;entered=false;age=0;trail.swipe(h.a.id);
    $('passCopy').textContent='已通过 · 请进';$('passCard').classList.toggle('scanned',true)
   }
   if(t>1.61)$('passCard').hidden=true
  }
 }
 function draw(){
  const p=person.position,h=mode==='foot'&&!silk.active?here(p.x,p.z):null;
  rig.visible=!!h;
  if(!h){shown=null;return}
  if(h!==shown){
   rig.position.set(h.face+.085*h.dir,G,h.a.z);rig.rotation.y=h.dir>0?0:pi;shown=h
  }
  light.color.set(h===granted?0x65ffbe:0xffbd57);
  const f=clamp((t-.43)/.38,0,1);
  for(const {s,leaf} of leafs){
   leaf.visible=h!==lobby;leaf.position.z=s*(.728+1.49*f*f*(3-2*f))
  }
  idcard.visible=t>0&&t<.94;
  if(idcard.visible){
   const v=1-clamp(min(t/.39,(.94-t)/.34),0,1);
   idcard.position.set(.109+.31*v,-.28*v,.32*v);idcard.rotation.z=-.18-.72*v;
   const arm=avatar.armature.joints[0];arm.arm.rotation.x=-1.13*(1-v);arm.fore.rotation.x=-.46*(1-v)
  }
 }
 function init(){
  $('ui').insertAdjacentHTML?.('beforeend','<aside id="passCard" hidden role="status"><small>LAKEBOUND　 /　访客工卡</small><b id="passNumber"></b><span id="passCopy"></span></aside>')
 }
 return {init,draw,step,reset,tap(){if(!prompt())return;$('passCard').classList.toggle('scanned',false);tap()},prompt,permits,requires:id=>offices.has(id),get atD3(){return here(person.position.x,person.position.z)===lobby},get allowedD3(){return granted===lobby},get pending(){return !!scanning},get count(){return offices.size}}
})();
