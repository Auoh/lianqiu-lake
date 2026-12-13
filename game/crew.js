const crew=(()=>{
 const web=['https:','http:'].includes(location.protocol),peers=new Map();
 const id=globalThis.crypto?.randomUUID?.().replaceAll('-','')||Math.random().toString(36).slice(2);
 let room='',gen=0,channel=null,loop=0;
 const status=s=>$('roomState').textContent=s;
 const hosted=web&&globalThis.lakeBoot?.rooms===true;
 let waveButton,pendingWave=0,cooldown=0;
 // Only the room-enabled intranet host opts into a count. Detached HTML,
 // static hosting and the solo server never mount the UI or start a timer.
 function roomTools(){
  const sheet=$('sheet2'),row=document.createElement('div');
  row.className='choicesRow';
  const count=document.createElement('strong'),toggle=document.createElement('button'),note=document.createElement('p');
  count.id='onlineEstimate';toggle.id='onlineToggle';
  count.style.flex='1 1 auto';count.style.fontSize='15px';
  note.textContent='按近一分钟活跃的浏览器标签页估算，可能重复。统计仅发送临时随机码。可独立关闭，不影响同游。';
  waveButton=document.createElement('button');waveButton.id='roomWave';
  waveButton.textContent='挥手问好 · Y';waveButton.disabled=true;
  waveButton.onclick=wave;
  row.append(count);row.append(toggle);sheet.append(row);sheet.append(note);
  const gestures=document.createElement('div');gestures.className='choicesRow';
  gestures.append(waveButton);sheet.append(gestures);
  const pref='lakebound.estimate.disabled';
  let enabled=true,timer=0,epoch=0,tab='',loaded=false,last=-Infinity;
  try{enabled=localStorage.getItem(pref)!=='1'}catch{}
  function randomTab(){
   const a=new Uint8Array(16);
   if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(a);
   else for(let i=0;i<a.length;i++)a[i]=Math.floor(256*Math.random());
   return Array.from(a,n=>n.toString(16).padStart(2,'0')).join('')
  }
  function send(packet,quit=false){
   return fetch('./api/online',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    body:JSON.stringify(packet),keepalive:quit,signal:AbortSignal.timeout(5000)})
  }
  function stop(){
   epoch++;clearTimeout(timer);last=-Infinity;
   if(tab)send({tab,leave:true},true).catch(()=>{});
   tab=''
  }
  async function poll(version){
   if(version!==epoch||!enabled||document.hidden||!loaded)return;
   last=performance.now();if(!tab)tab=randomTab();
   try{
    const response=await send({tab});
    if(!response.ok)throw Error();
    const {online}=await response.json();
    if(!Number.isSafeInteger(online)||online<1||online>8192)throw Error();
    if(version===epoch)count.textContent='全站在线约 '+online+' 人'
   }catch{if(version===epoch)count.textContent='在线估算暂不可用'}
   if(version===epoch&&!document.hidden)timer=setTimeout(()=>poll(version),25000)
  }
  function start(){
   if(!enabled||!loaded||document.hidden)return;
   const version=++epoch;
   clearTimeout(timer);
   const delay=last+25000-performance.now();
   if(delay>0)timer=setTimeout(()=>poll(version),delay);
   else poll(version)
  }
  function show(){
   toggle.textContent=enabled?'关闭统计':'启用统计';
   count.textContent=enabled?'正在估算全站在线人数…':'已关闭在线统计'
  }
  toggle.onclick=()=>{
   enabled=!enabled;show();
   try{localStorage.setItem(pref,enabled?'0':'1')}catch{}
   if(enabled)start();else stop()
  };
  addEventListener('storage',e=>{
   if(e.key!==pref||enabled===(e.newValue!=='1'))return;
   enabled=e.newValue!=='1';show();
   if(enabled)start();else stop()
  });
  show();
  // The loader and preview models have priority over presence traffic.
  addEventListener('load',()=>{loaded=true;start()},{once:true});
  addEventListener('visibilitychange',()=>{if(!document.hidden)start()});
  addEventListener('pagehide',()=>{loaded=false;stop()});
  addEventListener('pageshow',e=>{if(e.persisted){loaded=true;start()}});
  addEventListener('keydown',e=>{
   if(!room||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.key.toLowerCase()!=='y')return;
   if(e.target?.matches?.('input,textarea,[contenteditable]')||paused()||studio||journal.shooting||arrival.active||roadTest.active)return;
   wave()
  })
 }
 function wave(){
  if(!room||!waveButton||waveButton.disabled||performance.now()<cooldown)return;
  cooldown=performance.now()+6000;pendingWave=cooldown;
  waveButton.disabled=true;waveButton.textContent='正在挥手…';
  if(!$('book').open)say('向同游伙伴挥手问好',1.8)
 }
 if(hosted)roomTools();
 $('roomTip').textContent=web?'同一地址下，房间码相同即可碰面。请仅与信任的伙伴分享，房间码不提供身份验证。':'本地文件仅支持同浏览器标签页互联，受浏览器本地文件策略限制。跨设备请用局域网包，在同一网络打开主机地址。';
 function packet(){const o=veh(),p=studio&&mode==='car'?carSlot[0]:o.position;
  return {id,room,x:+p.x.toFixed(2),z:+p.z.toFixed(2),y:+p.y.toFixed(2),a:+(o.rotation.y%(pi*2)).toFixed(3),mode}}
 function remove(k){
  const p=peers.get(k);if(!p)return;scene.remove(p.o);
  const materials=new Set();p.o.traverse(o=>{if(o.material)materials.add(o.material)});
  for(const m of materials){m.map?.dispose();m.dispose()}
  peers.delete(k)
 }
 function accept(v){
  if(!v||v.id===id||v.room!==room||!room||!/^[a-z0-9]{8,40}$/.test(v.id)||![v.x,v.z,v.y,v.a].every(Number.isFinite))return;
  if(v.quit){remove(v.id);return}
  let p=peers.get(v.id);if(!p){
   if(peers.size>=7)return;
   let o=group(scene,v.x,v.y,v.z),auto=group(o),walker=group(o),coat=paint(0x21ad9c),glass=paint(0x23445c);
   part(auto,0,.57,0,1.86,.68,4.65,coat);part(auto,0,1.13,-.15,1.64,.6,2.64,glass);
   for(let s of [-1,1])for(let d of [-1,1])oval(auto,.89*s,.34,d*1.48,.16,.34,.34,glass);
   oval(walker,0,1.44,0,.2,.23,.2,paint(0xeab492));part(walker,0,.98,0,.49,.65,.32,coat);
   for(let s of [-1,1])part(walker,s*.14,.36,0,.17,.72,.24,glass);
   const map=texture(256,64,()=>{});
   const label=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));label.scale.set(2,.5,1);label.position.y=2.45;o.add(label);
   const arm=group(walker,.207,1.196,0);arm.visible=false;
   part(arm,.133,.081,.009,.331,.113,.112,coat).rotation.z=.48;
   const elbow=group(arm,.263,.146,.011);
   part(elbow,0,.127,0,.106,.271,.106,coat);oval(elbow,0,.311,0,.063,.083,.056,paint(0xeab492));
   peers.set(v.id,p={o,auto,walker,arm,elbow,label,last:0,target:V()})
  }
  const waving=hosted&&v.wave===true;
  if(waving!==p.waving){
   p.waving=waving;p.arm.visible=waving;
   const map=p.label.material.map,c=map.image.getContext('2d');
   c.fillStyle=waving?'#ffe1a0':'#0a393b';c.fillRect(0,0,256,64);
   c.fillStyle=waving?'#103e42':'#bdffce';c.textAlign='center';c.font='bold 35px Arial';
   c.fillText((waving?'你好 · ':'LQ · ')+v.id.slice(-4).toUpperCase(),128,45);
   map.needsUpdate=true
  }
  p.target.set(v.x,v.y,v.z);p.yaw=v.a;p.last=performance.now();p.auto.visible=v.mode==='car';p.walker.visible=!p.auto.visible
 }
 function tick(dt){for(let [k,p] of peers){
  if(performance.now()-p.last>6200){remove(k);continue}
  p.o.visible=p.target.distanceToSquared(cam.position)<(tier?180:85)**2;
  if(p.waving){
   p.arm.visible=performance.now()-p.last<3500;
   p.elbow.rotation.z=.52*sin(performance.now()*.01);
   p.label.position.y=2.52+.056*sin(performance.now()*.007)
  }else p.label.position.y=2.45;
  p.o.position.lerp(p.target,1-Math.exp(-dt*7));p.o.rotation.y+=angleDiff(p.yaw,p.o.rotation.y)*(1-Math.exp(-dt*8))
 }}
 function leave(){
  gen++;clearTimeout(loop);
  pendingWave=cooldown=0;
  if(waveButton){waveButton.disabled=true;waveButton.textContent='挥手问好 · Y'}
  if(room){let q={...packet(),quit:true};if(web)fetch('/api/room',{method:'POST',body:JSON.stringify(q),keepalive:true}).catch(()=>{});else channel?.postMessage(q)}
  channel?.close();channel=null;room='';for(let k of peers.keys())remove(k);status('当前为单人漫游')
 }
 async function pulse(n){
  if(n!==gen||!room)return;
  let wait=web?450:180;
  try{
   if(web){
    const q=packet(),greeting=pendingWave;
    if(greeting>performance.now())q.wave=true;
    const res=await fetch('/api/room',{method:'POST',body:JSON.stringify(q),signal:AbortSignal.timeout(4000)});
    if(!res.ok)throw Error();let list=await res.json();if(n!==gen)return;
    list.forEach(accept)
    if(greeting===pendingWave)pendingWave=0;
    if(waveButton){
     waveButton.disabled=performance.now()<cooldown;
     waveButton.textContent=waveButton.disabled?'已挥手 · 稍后再试':'挥手问好 · Y'
    }
   }else channel.postMessage(packet());
   const who=[...peers].find(([,p])=>p.waving);
   status('房间 '+room+' · 已连接 '+(peers.size+1)+' 人 · 我的编号 '+id.slice(-4).toUpperCase()+(who?' · '+who[0].slice(-4).toUpperCase()+' 在向大家挥手':''))
  }catch{if(n!==gen)return;if(waveButton)waveButton.disabled=true;status('尚未连上房间，正在重试。单人漫游可继续。');wait=3000}
  if(n===gen)loop=setTimeout(()=>pulse(n),document.hidden?2200:wait)
 }
 $('makeRoom').onclick=()=>$('roomCode').value=Math.random().toString(36).slice(2,10).toUpperCase();
 $('joinRoom').onclick=()=>{if(heli.active)return status('请先降落再加入同游');
  let s=$('roomCode').value.trim().toUpperCase();if(!/^[A-Z0-9]{4,12}$/.test(s))return status('请填写 4 至 12 位房间码');
  leave();room=s;
  if(!web){try{channel=new BroadcastChannel('lq:'+s);channel.onmessage=e=>accept(e.data)}catch{room='';return status('浏览器不支持本地同游，请用联网版')}}
  status('正在进入房间…');pulse(gen)
 };
 $('quitRoom').onclick=leave;addEventListener('pagehide',leave);status('当前为单人漫游');
 return {tick,get room(){return room},get count(){return peers.size+1}}
})();
