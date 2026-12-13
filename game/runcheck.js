// Controlled replay uses the existing renderer. No navigation, quest or save updates.
const roadTest=(()=>{
 const names=['晴天过桥','雨夜主驾','黄昏俯瞰'];
 let saved=null,rows=[],frames=[],index=0,prev=0,ms=0,first=true;
 const gui=$('testUI'),result=$('testResult');
 function start(){if(heli.active){$('testResult').textContent='请降落后再运行路测';return}
  if(saved)return;
  if(crew.room){result.textContent='测试会临时移动座驾，请先退出同游房间。';return}
  if(drive.active()){result.textContent='按 W 切回前进挡后再开始测试';return}
  settings.close();stopInputs();
  saved={report:$('graphicsSummary').textContent,mode,head,yaw,pitch,zoom,velocity,clock,t:time.value,person:person.visible,car:car.position.clone(),rot:car.rotation.y,cockpit,aerial,weather:climate.snapshot(),tier,scaleFactor,steering,flyAngle,flyTilt,flyDist,model:garageModel,paint:paintColor,spins:modelCache.get(2).wheels.map(w=>w.hub.rotation.x),prompt:toastTime};
  rows=[];index=0;ms=0;first=true;frames=[];prev=0;
  gui.hidden=false;$('ui').hidden=true;
  person.visible=false;mode='car';playCar=2;assemble(2,3);velocity=12;steering=0;clock=0;
  $('reportBtn').hidden=true;result.textContent='';
  prevMap=-1;
 }
 function stop(complete=false){
  if(!saved)return;
  const s=saved;saved=null;gui.hidden=true;$('ui').hidden=false;
  const wheelsT=modelCache.get(2).wheels;
  wheelsT.forEach((w,i)=>w.hub.rotation.x=s.spins[i]);
  playCar=s.model;assemble(playCar,s.paint);
  mode=s.mode;cockpit=s.cockpit;aerial=s.aerial;flyAngle=s.flyAngle;flyDist=s.flyDist;flyTilt=s.flyTilt;
  car.position.copy(s.car);car.rotation.y=s.rot;person.visible=s.person;
  velocity=s.velocity;steering=s.steering;clock=s.clock;time.value=s.t;yaw=s.yaw;pitch=s.pitch;head=s.head;zoom=s.zoom;
  climate.restore(s.weather);environment(clock);rideAnimation(clock);chase();parkFrame(0);climate.tick(0);moveBeams();
  refresh();stopInputs();mark=last=performance.now();num=0;settle=2;repaintWorld=true;prevMap=-1;
  if(complete){
   const slowest=Math.min(...rows.map(x=>x.fps));
   const note=slowest>=30?'三个场景的平均帧率均达到 30 FPS。':tier?'建议降低一档画质后复测。':'建议缩小游戏窗口或开启自动画质。';
   result.textContent=presets[tier]+' · '+canvas.width+' × '+canvas.height+'\n'+rows.map(r=>r.scene+'   '+r.fps.toFixed(1)+' FPS   P95 '+r.p95.toFixed(1)+' ms').join('\n')+'\n'+note;
   $('reportBtn').hidden=false;
  }else result.textContent='测试已取消，已回到原来的位置。';
  settings.showModal();
 }
 function draw(now,dt){
  if(document.hidden){prev=0;return}
  if(first){
   prev=now;first=false;ms=0;frames=[];
   climate.preset(index===0?10:index===1?21:17.6,index===1?1:0);
   cockpit=index===1;aerial=index===2;pitch=cockpit?.12:.19;zoom=1;
  }
  const gap=prev?now-prev:0;prev=now;
  ms+=gap;
  if(ms>=1000&&gap>0)frames.push(gap);
  if(ms>=6000&&frames.length){
   const sorted=frames.slice().sort((a,b)=>a-b);
   rows.push({scene:names[index],fps:1000*frames.length/frames.reduce((a,b)=>a+b),p95:sorted[Math.ceil(.95*sorted.length)-1],frames:frames.length});
   if(++index===3){stop(true);return}
   first=true;return
  }
  const t=clamp(ms/6000,0,1);
  clock=index*6+ms/1000;time.value=clock;environment(clock);rideAnimation(clock);
  head=yaw=index===1?pi:pi/2;
  car.position.set(index===1?-40:-38+t*76,G+.036,index===1?117-80*t:1.64);car.rotation.y=head;
  for(let w of wheels)w.hub.rotation.x=clock*12/.3687;
  if(aerial){flyAngle=.44+t*1.25;flyDist=105;flyTilt=.52}
  chase();parkFrame(dt);climate.tick(dt);moveBeams();living.tick(dt,climate.night,climate.wet);renderWorld();
  $('testPhase').textContent=(index+1)+' / 3　'+names[index]+'　'+(ms<1000?'预热':Math.ceil((6000-ms)*.001)+' 秒');
  $('testBar').value=index*6000+ms
 }
 $('testGo').onclick=start;$('testStop').onclick=()=>stop();
 $('reportBtn').onclick=()=>{
  const report={version:'S9T night',preset:presets[tier],resolution:[canvas.width,canvas.height],results:rows};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download='Lakebound-FPS.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 };
 document.addEventListener?.('visibilitychange',()=>prev=0);
 addEventListener('resize',()=>{if(saved)stop()});
 return {start,stop,draw,get active(){return !!saved},get rows(){return rows}}
})();
