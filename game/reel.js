// On-site visits are saved separately from navigation and the timed challenges.
const passport=(()=>{
 const key='lakebound.visits.1',stamps=new Set();
 try{for(let id of JSON.parse(localStorage.getItem(key)||'[]'))if(allBuildings.some(a=>a.id===id))stamps.add(id)}catch{}
 const panels=$('passport');
 function venue(){
  if(mode!=='foot'||silk.active)return;
  const p=person.position,h=inHall(p.x,p.z);
  if(h&&(h.face-p.x)*h.dir>1.68)return h.a.id;
  if(p.x>56.8&&p.x<69.3&&abs(p.z)<8.31)return 'H1';
  if(p.x< -53.55&&p.x> -60.6&&abs(p.z+35)<7.6)return 'D3'
 }
 function enter(i){
  if(journal.id>=0){$('passStatus').textContent='请先结束挑战，再设置导航。';return}
  $('book').close();lead(allBuildings.find(b=>b.id===galleries[i]))
 }
 function refreshBook(){
  const full=stops.filter(s=>s.blocks.some(a=>stamps.has(a.id))).length;
  $('passStatus').textContent='到馆 '+stamps.size+' / 104　 ·　 区域 '+full+' / 8　 ·　 选择代表馆开启步行指引';
  for(let s of stops){
   const n=s.blocks.filter(a=>stamps.has(a.id)).length;
   const b=$('hall'+s.id);b.classList.toggle('visited',n>0);
   b.innerHTML='<i>'+s.id+'</i><span><b>'+galleryNames[s.index]+'</b><small>'+s.name+'站　'+n+' / '+s.blocks.length+'</small></span>'
  }
 }
 for(let s of stops){let b=document.createElement('button');b.id='hall'+s.id;b.onclick=()=>enter(s.index);panels.append(b)}
 function stamp(id){
  if(!id)return;
  const old=stamps.has(id);stamps.add(id);arrivals.add(id);
  let saved=true;try{localStorage.setItem(key,JSON.stringify([...stamps]));localStorage.setItem('lakebound.park.visited',JSON.stringify([...arrivals]))}catch{saved=false}
  return (old?'已到访 ':'新印章 ')+id+'　·　'+stamps.size+' / 104'+(saved?'':'　仅本次')
 }
 function prompt(){
  const id=venue();
  return id?[ 'E',stamps.has(id)?id+' · 查看印章':id+' · 到馆盖章','stamp']:null
 }
 return {refreshBook,enter,stamp,venue,prompt,stamps}
})();
const reel=(()=>{
 const names=['湖上清晨','桥边启程','掠过双拱','环湖列车','一杯午后','红轨展厅','水巷茶室','光环艺廊','雨夜归途','灯火初上'];
 const hours=[6.65,10,11,13,14,15,16,17,19.2,19.5];
 let saved=null,index=-1,elapsed=0;
 const ui=$('roll'),panel=$('rollCaption');
 function begin(){if(heli.active)return say('请先返航再预览镜头');
  if(crew.room||journal.id>=0||drive.active()){if($('book').open)$('book').close();say('请先离开同游、结束挑战并退出倒车，再预览镜头。');return}
  if(saved||!s9Loaded||journal.shooting||studio||roadTest.active)return;
  if($('book').open)$('book').close();
  stopInputs();
  saved={mode,playCar,playPaint,clock,time:time.value,env:climate.snapshot(),velocity,cockpit,aerial,pos:car.position.clone(),rot:car.rotation.y,visible:person.visible,
   wheel:modelCache.get(2).wheels.map(w=>[w.hub.rotation.x,w.pivot.rotation.y]),body:modelCache.get(2).body.rotation.clone(),rise:modelCache.get(2).body.position.y};
  ui.hidden=false;$('ui').hidden=true;
  mode='car';playCar=2;assemble(2,3);person.visible=false;cockpit=false;
  let v=modelCache.get(2);v.body.rotation.set(0,0,0);v.body.position.y=0;for(let w of wheels)w.pivot.rotation.y=0;
  elapsed=0;index=-1;seek(0)
 }
 function end(){
  if(!saved)return;
  const s=saved;saved=null;ui.hidden=true;$('ui').hidden=false;
  let v=modelCache.get(2);v.body.rotation.copy(s.body);v.body.position.y=s.rise;
  v.wheels.forEach((w,i)=>{w.hub.rotation.x=s.wheel[i][0];w.pivot.rotation.y=s.wheel[i][1]});
  playCar=s.playCar;assemble(playCar,s.playPaint);mode=s.mode;clock=s.clock;time.value=s.time;
  velocity=s.velocity;cockpit=s.cockpit;aerial=s.aerial;
  car.position.copy(s.pos);car.rotation.y=s.rot;person.visible=s.visible;
  climate.restore(s.env);environment(clock);rideAnimation(clock);chase();parkFrame(0);climate.tick(0);service.tick(0);moveBeams();refresh();stopInputs();
  mark=last=performance.now();num=0;settle=2;repaintWorld=true;prevMap=-1
 }
 function seek(i){if(!saved)return;elapsed=(i+10)%10*6;index=-1}
 function draw(dt){
  if(document.hidden)return;
  elapsed+=dt;if(elapsed>=60){end();return}
  const k=Math.floor(elapsed/6),u=elapsed/6-k,t=u*u*(3-2*u),mix=.7*u+.3*t;
  if(k!==index){
   index=k;climate.preset(hours[k],k===8?1:0);
   panel.textContent=String(k+1).padStart(2,'0')+'   /   '+names[k];
   streamMode=-1;lastReflection=-100;lastProbe.set(5000,0,0);renderer.shadowMap.needsUpdate=true
  }
  aerial=k===0||k===9;clock=k===3?9.8+u*6:18+elapsed;time.value=saved.time+elapsed;
  environment(clock);rideAnimation(clock);
  let x=k===2?-19+38*u:k===8?-20+38*u:-12,z=1.65;
  velocity=k===2||k===8?38/6:0;car.position.set(x,G+.036,z);car.rotation.y=pi/2;
  for(let w of wheels)w.hub.rotation.x=(x+20)/.3687;
  function lens(f,a,b,c,i,j,l){
   cam.fov=f+(innerWidth<innerHeight?23:0);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);
   cam.position.set(a,b,c);cam.lookAt(i,j,l);cam.updateMatrixWorld()
  }
  if(k===0)lens(48,-17+20*mix,36-21*mix,75-32*mix,1,6,1);
  if(k===1){let a=.34+mix*.77;lens(46,x+6.9*cos(a),2.23+.72*t,z-6.9*sin(a),x,2.03,z)}
  if(k===2)lens(56,x-6.45,2.49+1.89*t,z+2.32-2.12*mix,x+1.07,2.12,z);
  if(k===3){
   const a=train.rotation.y,b=train.position,d=19-2.5*t;
   lens(61,b.x+d*cos(a)+5*sin(a),15.4-2.5*t,b.z-d*sin(a)+5*cos(a),b.x,8.6,b.z)
  }
  if(k===4)lens(61,58.45+2.72*mix,3.005,1.99-3.56*mix,65.44,3.11,.07);
  if(k>=5&&k<=7){
   const h=allBuildings.find(a=>a.id===galleries[[3,1,6][k-5]]).hall;
   const focus=(f,d,y,z,l,v)=>lens(f,h.face-h.dir*d,G+y,h.a.z+z*h.dir,h.face-h.dir*5.49,G+l,h.a.z+v*h.dir);
   if(k===5)focus(54,2.37-.42*mix,1.44+.47*mix,2.8-4.4*mix,1.51,1.15-2.1*mix);
   if(k===6)focus(49,2.7+.87*mix,2.94-.65*mix,-1.22+1.65*mix,1.14,0);
   if(k===7)focus(60,1.39-1.1*mix,2.11-.63*mix,2.65-4.45*mix,1.69,0);
  }
  if(k===8)lens(53,x-6.27,2.04+.94*t,z+2.45-1.22*t,x+.65,2.04,z);
  if(k===9)lens(49,11-40*mix,15+42*mix,-32-40*mix,0,4,1);
  parkFrame(dt);climate.tick(dt);living.tick(dt,climate.night,climate.wet);service.tick(dt);moveBeams();renderWorld();
  $('rollTime').style.transform='scaleX('+elapsed/60+')'
 }
 $('playReel').onclick=begin;$('endReel').onclick=end;
 $('reelNext').onclick=()=>seek(index+1);$('reelPrev').onclick=()=>seek(index-1);
 return {begin,end,draw,seek,clean(){if(saved)ui.hidden=!ui.hidden},get active(){return !!saved},get index(){return index}}
})();
