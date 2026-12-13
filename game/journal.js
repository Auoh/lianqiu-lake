const journal=(()=>{
 const book=$('book'),names=['早八冲刺','午休两站','环湖计时','小火车司机','湖畔摄影','猫咪寻踪','新员工报到','咖啡闪送','倒车入位'];
 const tips=['08:55 出发，五分钟内到 D3 打卡','在餐车吃饭，去对岸取咖啡，再回工位','沿道路穿过 8 道金色路门，挑战个人纪录','驾驶红色列车，在八站准确停靠','找到三处机位，拍下练秋湖地标','找到橘猫、鱼干和它的秘密窝','探访八个街区，每区点亮一栋楼','从 H1 取两杯咖啡，按订单依次送到两个不同的展馆','湖东车位前调头，车头朝湖西。按 S 倒进绿框，空格刹停 2 秒'];
 const paths=[
 [[-57.4,-35,'D3 前台','步行靠近前台，按 E 打卡']],
 [[-32,16,'湖西餐车','靠近餐车，按 E 用餐'],[64,0,'咖啡柜台','进店按 E 领取咖啡'],[-57.4,-35,'D3 前台','回到工位，按 E 结束午休']],
 [[-40,138],[-11,178],[40,137],[40,2],[40,-141],[11,-178],[-40,-139],[-40,0]].map(([x,z],i)=>[x,z,'路门 '+(i+1),'驾驶车辆经过金色路门']),
 [],[[-31,39,'湖畔之心','按 E 取景，调整镜头拍照',-25,39,2.65],[26,106,'水岸露台','按 E 取景，调整镜头拍照',-20,106,4.8],[-29,-18,'白色双拱桥','按 E 取景，调整镜头拍照',0,0,6]],
 [[-29,-44,'橘猫','按 E 和橘猫打招呼'],[-32,16,'鱼干','在餐车按 E 取鱼干'],[-32,-51,'秘密窝','找到猫窝，按 E 放下鱼干']],[]];
 const bay=group(scene,48,G+.067,1.64),edge=basic(0x85fbd1);
 for(const s of [-1,1]){
   part(bay,0,0,1.55*s,6.56,.018,.072,edge);
   part(bay,3.24*s,0,0,.08,.018,3.15,edge);
   part(bay,0,0,.98*s,.08,.019,.68,edge)
 }
 bay.visible=false;
 let previousClimate=null,dwell=0,backed=false,lastRoute='';
 function nextOrder(){
  let i=Math.floor(Math.random()*8),j=(i+1+Math.floor(Math.random()*7))%8;
  if(lastRoute===i+'-'+j)[i,j]=[j,i];
  lastRoute=i+'-'+j;
  paths[7]=[[64,0,'H1 · 取两杯咖啡','进入咖啡厅后按 E 取单'],...[i,j].map((k,idx)=>{
   let h=allBuildings.find(a=>a.id===galleries[k]).hall;
   return [h.face-h.dir*2.53,h.a.z,h.a.id+' · '+h.title,(idx?'第二杯':'第一杯')+' · 进馆后按 E 送达',h.a.id]
  })]
 }
 paths[8]=[[48,1.64,'倒入绿色车位','按 S 低速倒车，空格刹停']];
 const data={wins:{},laps:[],zones:[],rail:0};try{Object.assign(data,JSON.parse(localStorage.getItem('lq.log.1')||'{}'))}catch{}
 let id=-1,step=0,elapsed=0,shooting=false,vista=null,guide=false,offset=0,tilt=0,oldPitch=0,oldYaw=0,oldZoom=1;
 const keep=()=>{try{localStorage.setItem('lq.log.1',JSON.stringify(data))}catch{}};
 const gate=group(scene),honey=basic(0xffc951,{transparent:true,opacity:.85});
 for(let s of [-1,1])part(gate,s*4.9,2.1,0,.14,4.2,.14,honey);
 part(gate,0,4.2,0,10,.19,.18,honey);part(gate,0,.085,0,9.8,.05,.45,honey);gate.visible=false;
 const food=group(scene,-29.8,G,16),mint=paint(0x1f8072),cloth=paint(0xffe8bb);
 part(food,0,.62,0,1.24,1.05,2.9,mint);part(food,-.11,1.18,0,1.68,.1,3.16,cloth);
 for(let s of [-1,1])for(let a of [-1,1]){part(food,s*.51,1.75,a*1.31,.06,1.5,.06,mint);oval(food,s*.61,.25,a*1.08,.085,.24,.24,charcoal)}
 for(let k=-5;k<=5;k++)part(food,-.05,2.4,.31*k,1.97,.22,.31,k%2?cloth:mint);
 for(let k=-2;k<=2;k++)oval(food,-.34,1.28,k*.34,.16,.08,.14,cloth);
 sign('午 间 食 堂',-30.87,G+2.41,16,2.4,.45,-pi/2,'#fff0c9','#164935');
 const nest=group(scene,-30.7,G,-51);part(nest,0,.26,0,.81,.52,.76,cloth);part(nest,-.411,.175,0,.023,.35,.4,charcoal);
 for(let s of [-1,1])part(nest,0,.61,s*.22,.95,.07,.56,mint).rotation.x=s*.52;
 function tab(i){
  festival.tab(i);if(i===6)post.render();
  if(i===4)passport.refreshBook();
  for(let j=0;j<7;j++){$('sheet'+j).hidden=j!==i;$('tab'+j).classList.toggle('sel',j===i)}
  $('bookStats').textContent='已完成 '+Object.keys(data.wins).length+' / '+names.length+'　 ·　到访 '+arrivals.size+' 栋　 ·　'+(crew.room?'同游 '+crew.room:'单人漫游');
  $('records').innerHTML=names.map((n,k)=>'<div><span>'+n+'</span><b>'+(data.wins[k]?k===3?data.rail+' 分':data.wins[k].toFixed(1)+' 秒':k===6?data.zones.length+' / 8':'待探索')+'</b></div>').join('');
  $('times').textContent=data.laps.map((v,i)=>(i+1)+'. '+v.toFixed(2)+' 秒').join('　')||'完成环湖计时后显示最快成绩。';
  $('rewardInfo').textContent=data.wins[6]?'已解锁隐藏车漆「湖心金」 · 在车库选用':'集齐八区印章可解锁「湖心金」限定车漆。';
  for(let j=0;j<names.length;j++){$('event'+j).classList.toggle('sel',j===id);$('status'+j).textContent=j===id?'重来':data.wins[j]?'再玩':'开始'}
 }
 function show(i=0){if(lakeTrip.active)return say('请先按 F 收竿或靠岸');if(heli.active)return cameraOpen();if(book.open){book.close();return}stopInputs();tab(i);book.showModal()}
 function end(){if(previousClimate){climate.restore(previousClimate);previousClimate=null}bay.visible=false;dwell=0;backed=false;if(conductor.active)conductor.stop();gate.visible=false;id=-1;step=0;prevMap=-1;refresh()}
 function win(points=0,seconds=elapsed){
  if(id<0)return;
  if(id===2)data.laps=[...data.laps,seconds].sort((a,b)=>a-b).slice(0,5);
  if(id===3)data.rail=max(data.rail,points);
  if(id===6)unlock();
  data.wins[id]=min(data.wins[id]||Infinity,max(.01,seconds));keep();
  say('完成「'+names[id]+'」 · '+(id===3?points+' 分':id===6?'解锁湖心金车漆':seconds.toFixed(1)+' 秒'),5);end()
 }
 globalThis.onRailComplete=(p,s)=>{if(id===3)win(p,s)};
 function unlock(){
  if(colorsCar.length>6)return;
  colorsCar.push(['湖心金',0xb6985d]);let b=document.createElement('button');b.id='co6';b.title=b.ariaLabel='湖心金';b.style.background='#b6985d';b.onclick=()=>selectModel(garageModel,6);$('paints').append(b)
 }
 function start(k){
  if(k===3&&(mode!=='foot'||!gateNear(person.position)))return trail.challenge(3);
  if((k===2||k===8)&&mode!=='car')return trail.challenge(k);
  if(book.open)book.close();end();destination=null;stopInputs();
  trail.clear();
  id=k;elapsed=step=0;
  if(k===0){previousClimate=climate.snapshot();climate.preset(8+55/60,0)}
  if(k===7)nextOrder();
  if(k===8){
   
   bay.visible=true;dwell=0;backed=false;edge.color.setHex(0x85fbd1)
  }
  
  if(k===3)conductor.start();
  if(k===6){data.zones=[];keep()}
  say(tips[k],3);refresh()
 }
 function point(){
  if(id===6){
   const q=stops.find(s=>!data.zones.includes(s.id))||stops[0],a=q.blocks[0],pos=approach(a)||[q.s*108,q.z];
   return [...pos,a.id+' · '+q.title,'按 M 选楼，靠近该区楼宇']
  }
  return paths[id]?.[step]
 }
 function advance(){step++;prevMap=-1;if(step>=paths[id].length)win();else say('下一站 · '+point()[2])}
 function actionHere(){
  const q=point();
  if(id===7&&mode==='foot'&&q){
   if(step===0&&dist(person.position,64,0)<3.12)return ['E','取两杯咖啡','outing'];
   if(step>0&&passport.venue()===q[4])return ['E','送达咖啡','outing']
  }
  if(mode!=='foot'||!q||![0,1,4,5].includes(id)||dist(person.position,...q.slice(0,2))>(id===4?6:3.8))return null;
  return ['E',id===0?'上班打卡':id===1?['吃午餐','取咖啡','回工位'][step]:id===4?'地标取景':['摸摸橘猫','取鱼干','喂猫'][step],'outing']
 }
 function tick(dt){
  if(id<0)return;
  elapsed+=dt;
  if(id===0)climate.setHour(8+55/60+elapsed/3600)
  if(id===8){
   const p=car.position,da=abs(angleDiff(head,-pi/2)),m=models[playCar];
   const dx=abs(p.x-48),dz=abs(p.z-1.64);
   const inside=mode==='car'&&da<.145&&dx+.5*(m.L*cos(da)+m.W*sin(da))<3.225&&dz+.5*(m.W*cos(da)+m.L*sin(da))<1.535;
   if(velocity<-.08&&inside)backed=true;
   if(!inside)backed=false;
   dwell=backed&&abs(velocity)<.045?dwell+dt:0;
   edge.color.setHex(backed?0x51ff94:dx<3?0xfadb78:0x85fbd1);
   paths[8][0][3]=mode!=='car'?'靠近车按 F 继续':backed?(dwell?'停稳 '+dwell.toFixed(1)+' / 2.0 秒':'按空格刹车'):dx<3?'调整方向，倒入框内 · 偏移 '+dz.toFixed(2)+' m':'驶到车位前掉头，朝湖西按 S 倒车';
   if(dwell>=2){win();return}
  }
  if((id===0||id===1)&&elapsed>=300){say('时间到了 · J 打开任务清单再试一次');end();return}
  if(id===6&&mode!=='rail'){
   let p=veh().position,a=hitBlock(p.x,p.z)||allBuildings.find(b=>arrivals.has(b.id)&&Math.hypot(max(0,abs(p.x-b.x)-b.w/2),max(0,abs(p.z-b.z)-b.d/2))<9);
   if(a&&!data.zones.includes(a.id[0])){data.zones.push(a.id[0]);arrivals.add(a.id);keep();try{localStorage.setItem('lakebound.park.visited',JSON.stringify([...arrivals]))}catch{}say('点亮 '+a.id+' · '+data.zones.length+'/8');if(data.zones.length===8)win()}
  }
  if(id===2){
   const q=point();gate.visible=true;gate.position.set(q[0],G,q[1]);gate.rotation.y=step===1||step===5?pi/2:0;
   if(mode==='car'&&dist(car.position,q[0],q[1])<5.4)advance()
  }
 }
 function hud(){
  if(id<0||destination&&id===6)return;
  const q=point(),r=mode==='rail';
  $('chapter').textContent=names[id]+(id===6?' · '+data.zones.length+'/8':id===0?' · 08:'+Math.floor(55+elapsed/60):id===3?'':' · '+elapsed.toFixed(1)+'s');
  if(id===3){$('task').textContent=conductor.title();$('detail').textContent=conductor.caption();$('speed').textContent=Math.round(conductor.kmh);$('unit').textContent=' km/h';$('meters').textContent=conductor.score+' 分'}
  else if(!r&&q){$('task').textContent=q[2];$('detail').textContent=q[3];$('meters').textContent=Math.round(dist(veh().position,q[0],q[1]))+' m'}
  for(let i=1;i<=4;i++)$('p'+i).classList.toggle('on',i<=4*(id===6?data.zones.length/8:step/(paths[id].length||8)))
 }
 function cameraOpen(site=null){
  if(shooting)return;vista=site?.look?site:null;
  if(book.open)book.close();stopInputs();shooting=true;oldYaw=yaw;oldPitch=pitch;oldZoom=zoom;
  $('ui').hidden=true;$('cameraControls').hidden=false;guide=!vista&&id===4&&!!actionHere();offset=tilt=0;
  $('guideShot').hidden=!(guide||vista);$('photoLabel').textContent=vista?vista.name+' · 拖动微调，回车拍照':guide?point()[2]+' · 拖动微调':'拖动环视 · 滑杆调焦';
  $('lens').value=vista?({highpoint:74,moon:44,capsule:49,canal:62,falls:55}[vista.id]||54):guide&&step===1?31:54;
 }
 function cameraClose(){shooting=false;guide=false;vista=null;$('cameraControls').hidden=true;$('ui').hidden=false;yaw=oldYaw;pitch=oldPitch;zoom=oldZoom;stopInputs()}
 function lens(){
  if(!shooting)return;
  if(vista){
   person.visible=false;cam.position.set(vista.x,G+1.64,vista.z);
   cam.lookAt(...vista.look);cam.rotateY(offset);cam.rotateX(tilt)
  }else if(guide){person.visible=false;
   const [x,z,,,a,b,y]=point();cam.position.set(x,3.1,z);cam.lookAt(a,y,b);cam.rotateY(offset);cam.rotateX(tilt)
  }
  cam.fov=+$('lens').value||54;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);cam.updateMatrixWorld()
 }
 function capture(){
  if(!shooting)return;
  chase();lens();parkFrame(0);renderWorld();
  if(canvas.toDataURL){const a=document.createElement('a');a.download='Lakebound-'+Date.now()+'.jpg';a.href=trail.photograph(canvas).toDataURL('image/jpeg',.95);a.click()}
  if(vista){
   const a=vista,onTarget=Math.abs(offset)<.55&&Math.abs(tilt)<.43;
   cameraClose();
   if(onTarget)trail.scenicPhoto(a);else say('已拍摄 · 再次按 E，对准地标可收集风景照');
   return
  }
  let ok=guide&&Math.abs(offset)<.34&&Math.abs(tilt)<.27;
  cameraClose();if(ok)advance();else say('照片已拍摄'+(id===4?' · 请靠近机位并对准地标':''))
 }
 function init(){
  if(data.wins[6])unlock();
  for(let i=0;i<7;i++)$('tab'+i).onclick=()=>tab(i);
  names.forEach((n,i)=>{let b=document.createElement('button');b.id='event'+i;
   b.innerHTML='<i>'+['早','午','环','轨','影','猫','新','送','泊'][i]+'</i><span><b>'+n+'</b><small>'+tips[i]+'</small></span><em id="status'+i+'"></em>';b.onclick=()=>trail.challenge(i);$('outings').append(b)});
  $('launch').onclick=()=>show();$('freeRide').onclick=()=>{trail.clear();end();book.close();say('已结束挑战，返回漫游')};
  $('goMap').onclick=()=>{book.close();mapToggle()};$('tuning').onclick=()=>{book.close();toggleSettings()};
  $('announce').onchange=()=>conductor.voice=$('announce').checked;
  $('shoot').onclick=$('goPhoto').onclick=cameraOpen;$('closeCamera').onclick=cameraClose;$('capture').onclick=capture;$('guideShot').onclick=()=>{offset=tilt=0}
 }
 return {init,start,end,names,tips,tick,hud,show,point,actionHere,get order(){return id===1&&step===1||id===7&&step===0},get coffee(){return id===1&&step===2||id===7&&step>0},act(){if(id===7)service.action(step===0?'coffee':'deliver');if(id===1&&step>0)service.action(step===1?'coffee':'deliver');if(id===5&&step===0)service.action('kitty');if(id===4)cameraOpen();else advance()},get id(){return id},get shooting(){return shooting},get guide(){return guide||!!vista},get opened(){return book.open},pan(x,y){offset-=x*.003;tilt-=y*.003},cameraOpen,cameraClose,capture,lens,get stats(){return data}}
})();
