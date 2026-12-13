// Live media on a hinged screen. Load the decoder only on the user's gesture.
const salon=(()=>{
 let stage,roof,video,screen,tex,shade=.0,anim=0,warm=false,layout='',now=0,url,glow;
 function create(shell){
  if(stage?.parent===shell)return;
  if(stage)stage.removeFromParent();
  stage=group(shell);
  const frame=paint(0x15161b,{roughness:.59});
  part(stage,0,1.364,-.272,.758,.029,.079,frame);
  roof=group(stage,0,1.352,-.265);
  part(roof,0,-.195,0,.697,.39,.016,frame);
  const plane=new T.PlaneGeometry(.663,.373);
  screen=mesh(roof,plane,basic(0x0c1823),0,-.195,-.009);
  screen.rotation.y=pi;stage.visible=false;
  glow=group(stage);
  const line=basic(0xb7faff);
  for(let s of [-1,1]){
   part(glow,s*.364,1.355,-.272,.026,.009,.098,line);
   part(glow,s*.744,.801,-.733,.005,.004,.819,line)
  }
 }
 function stop(){
  if(video){video.pause?.();video.removeAttribute?.('src');video.load?.();video=null}
  if(url){URL.revokeObjectURL(url);url=null}
  if(tex){tex.dispose();tex=null;screen.material.map=null;screen.material.needsUpdate=true}
  if(stage)stage.visible=false;
  layout='';anim=0;now=0;
  $('cwHold').hidden=$('cwMute').hidden=true;
  for(const k of ['cwFilm','cwWelcome','cwCharge'])$(k).classList.toggle('selected',false);
  $('cwFilm').textContent='后排投影'
 }
 function use(key){
  stop();layout=key;$(key).classList.toggle('selected',true);
  if(key!=='cwFilm')return;
  if(!exhibitClips.history){$('cwRead').textContent='当前版本未安装展馆影片。';return}
  create(coachwork.data.shell);stage.visible=true;roof.rotation.x=-pi*.5;
  $('cwFilm').textContent='收起幕布';$('cwHold').hidden=$('cwMute').hidden=false;
  $('cwHold').textContent='暂停短片';$('cwMute').textContent='打开声音';
  video=document.createElement('video');video.playsInline=true;video.muted=true;video.loop=true;
  const src=exhibitClips.history;
  if(src.startsWith('data:')&&typeof URL!=='undefined'&&URL.createObjectURL){
   url=URL.createObjectURL(new Blob([Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0))],{type:'video/mp4'}))
  }
  video.src=url||src;
  if(typeof video.play!=='function')return;
  tex=new T.VideoTexture(video);tex.colorSpace=T.SRGBColorSpace;
  screen.material.map=tex;screen.material.color.setHex(0xffffff);screen.material.needsUpdate=true;
  const player=video;
  video.onerror=()=>{if(player===video)$('cwRead').textContent='视频未能加载，请检查浏览器解码和网络'};
  video.play().catch(()=>{if(player===video)$('cwHold').textContent='播放短片'})
 }
 function tick(dt){
  if(!layout)return;
  now+=dt;
  if(layout==='cwFilm'){
   anim=clamp(now/1.23,0,1);roof.rotation.x=-(1-anim*anim*(3-2*anim))*1.57;
   $('cwRead').textContent='后排投影演示　·　从一部电话到练秋湖'
  }
  if(layout==='cwCharge')$('cwRead').textContent='前排双无线充电位　·　手机放入后显示充电状态'
  if(layout==='cwWelcome'){
   $('cwRead').textContent=now<.32?'外把手微动开关 · 已解锁':now<1.42?'车窗微降 · 主驾门打开':now<3.4?'车门警示灯 · 再按可关门':'主驾门关闭 · 车窗回升'
  }
 }
 function pose(c){
  const set=(x,y,z,a,b,d,f)=>{c.position.set(x,y,z);c.lookAt(a,b,d);c.fov=min(108,360/pi*Math.atan(Math.tan(f*pi/360)*max(1,1.4/c.aspect)))};
  if(layout==='cwFilm')set(.035,1.121,-.936,0,1.082,-.262,53);
  if(layout==='cwCharge')set(-.119,.928,.291,.0,.682,.506,49);
  if(layout==='cwWelcome'){
   const t=clamp((now-.32)/1.48,0,1),s=t*t*(3-2*t);
   if(now<2.18)set(1.438+1.424*s,.986+.21*s,-.145-.695*s,1+.33*s,.822-.099*s,.023+.15*s,36+s*9);
   else set(2.51,1.092,-.729,.774,.455,.179,35)
  }
 }
 $('cwHold').onclick=()=>{
  if(!video)return;const held=video.paused;
  if(held)video.play?.()?.catch(()=>{});else video.pause?.();
  $('cwHold').textContent=held?'暂停短片':'播放短片'
 };
 $('cwMute').onclick=()=>{if(video){video.muted=!video.muted;$('cwMute').textContent=video.muted?'打开声音':'静音'}};
 $('cwLeather').onclick=()=>{warm=!warm;$('cwLeather').textContent=warm?'浅色内饰':'赤茶内饰'};
 function reset(){stop();warm=false;$('cwLeather').textContent='切换内饰'}
 function pauseFilm(){if(video&&!video.paused){video.pause?.();$('cwHold').textContent='播放短片'}}
 return {reset,use,stop,tick,pose,pauseFilm,get active(){return layout},get elapsed(){return now},get warm(){return warm}}
})();
