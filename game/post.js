// Films are packaged as separate, range-readable files on the LAN, embedded for standalone use.
const exhibitClips=/*CLIPS*/;
// No synthesis or model download on client computers. Never overlap two announcements.
const lakeVoice=(()=>{
 let track=null,owner='',callback=null;
 function stop(who='',interrupted=true){
  if(!track||who&&owner!==who)return;
  const a=track,done=callback;
  track=callback=null;owner='';a.onended=a.onerror=null;
  a.pause?.();a.removeAttribute?.('src');a.load?.();
  if(interrupted)done?.(false)
 }
 function play(who,key,onEnd){
  const src=exhibitClips['cue-'+key];
  if(typeof Audio!=='function'||!src)return null;
  stop();let a;
  try{a=new Audio(src)}catch{return null}
  track=a;owner=who;callback=onEnd;
  const finish=ok=>{if(a!==track)return;stop(who,false);onEnd?.(ok)};
  a.onended=()=>finish(true);a.onerror=()=>finish(false);
  try{a.play()?.catch?.(()=>finish(false))}catch{stop(who,false);return null}
  return a
 }
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stop()});
 return {play,stop}
})();
// One speaking source at a time, including another copy of this game on the same origin.
const filmFocus=(()=>{
 const players=new Set();
 let active=null,channel;
 function quiet(except){
  for(const p of players)if(p!==except&&!p.paused)p.pause?.();
  salon.pauseFilm();festival.stop();lakeVoice.stop();
  try{if(globalThis.speechSynthesis?.speaking)globalThis.speechSynthesis.cancel()}catch{}
 }
 try{
  if(typeof BroadcastChannel==='function'&&location.protocol!=='file:'){
   channel=new BroadcastChannel('lakebound.film.v1');
   channel.onmessage=e=>{if(e.data==='play')quiet(null)}
  }
 }catch{}
 function bind(v){
  if(players.has(v))return;
  players.add(v);
  const release=()=>{
   if(active!==v||(!v.paused&&!v.ended&&!v.error))return;
   active=null;soundscape.screeningMode(false)
  };
  v.addEventListener?.('play',()=>{
   if(v.paused)return;
   active=v;quiet(v);soundscape.screeningMode(true);
   channel?.postMessage('play')
  });
  for(const event of ['pause','ended','emptied','error'])v.addEventListener?.(event,release)
 }
 return {bind}
})();
const filmText=(()=>{
 const transcripts=/*SUBTITLES*/;
 const tracks=new WeakMap();
 let enabled=true;
 try{enabled=localStorage.getItem('lake.caption')!=='off'}catch{}
 function clear(v){
  const track=tracks.get(v);
  if(track)track.mode='disabled'
 }
 function prepare(v,button,id){
  clear(v);
  const cues=transcripts[id];
  button.hidden=!(cues&&v.addTextTrack&&typeof VTTCue==='function');
  button.onclick=null;
  if(button.hidden)return ()=>{};
  function apply(){
   const track=tracks.get(v);
   if(track)track.mode=enabled?'showing':'disabled';
   button.setAttribute?.('aria-pressed',String(enabled));
   button.title=enabled?'关闭字幕':'开启字幕'
  }
  button.onclick=()=>{
   enabled=!enabled;apply();
   try{localStorage.setItem('lake.caption',enabled?'on':'off')}catch{}
  };
  button.setAttribute?.('aria-pressed',String(enabled));
  return ()=>{
   if(!tracks.has(v))tracks.set(v,v.addTextTrack('captions','中文','zh-CN'));
   const track=tracks.get(v);
   track.mode='hidden';
   for(const cue of Array.from(track.cues||[]))track.removeCue(cue);
   for(const [start,end,text] of cues){
    const cue=new VTTCue(start,end,text);
    cue.size=94;cue.line=-1;track.addCue(cue)
   }
   apply()
  }
 }
 return {clear,prepare}
})();
const post=(()=>{
 const film=$('theatre'),player=$('filmVideo'),titles={harmony:'鸿蒙 · 从第一块屏到一亿台',ascend:'384 颗 NPU 如何协作',storage:'一次读请求的旅程',history:'从一部电话到练秋湖'};
 const chapters={ascend:['矩阵','拆分','同步','机柜','内存','演进'],storage:['照片','缓存','命中','未命中','多路径','演进'],harmony:['2019','2020','2021','2022','2023','2024','2025','2026.06','2026.11'],history:['深圳','电话','无线','研发','鸿蒙','练秋湖']};
 const sites=[
  ['A5','孔桥','秋湖荟','创业来信','在深圳创立的那一年，华为从代理销售用户交换机起步。',1987],
  ['B9','水镇','箐浦荟','无线来信','这一年，华为推出 GSM 无线解决方案。电话渐渐走出了房间。',1997],
  ['F1','广场','练秋阁','第一块屏','这一年，华为首次发布鸿蒙操作系统。它最先用在智慧屏上，后来陆续来到手机、平板和电脑。',2019]
 ];
 const seals=new Set();let key='',feedback='',objectURL='';
 try{for(let a of JSON.parse(localStorage.getItem('lake.stamps.v1')||'[]'))if(sites.some(r=>r[0]===a))seals.add(a)}catch{}
 function cleanup(){
  filmText.clear(player);player.onloadedmetadata=null;
  player.pause?.();player.removeAttribute?.('src');player.load?.();
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}
  key='';stopInputs()
 }
 function back(){
  const i=key==='history'?6:5;
  film.close();cleanup();if(!journal.opened)journal.show(i)
 }
 let returnToQuiz=false;
 const historyPoints=[0,6,12,17,23.5,30.6,39.8,45,50.8];
 const startAt=(key,i)=>key==='harmony'?historyPoints[i]:9*i;
 function open(name,live=false){
  if(!titles[name]||!exhibitClips[name])return;
  if(journal.opened)$('book').close();
  stopInputs();returnToQuiz=live;key=name;$('filmHeading').textContent=titles[name];$('filmStatus').textContent=name==='harmony'?'62 秒 · 2019 至 2026 · 普通话讲解':'54 秒 · 普通话讲解 · 原理示意';
  const src=exhibitClips[name];
  if(src.startsWith('data:')&&typeof URL!=='undefined'&&URL.createObjectURL){
   let b=Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0));
   objectURL=URL.createObjectURL(new Blob([b],{type:'video/mp4'}))
  }
  filmFocus.bind(player);
  player.onloadedmetadata=filmText.prepare(player,$('theatreCC'),name==='harmony'?'lights':name);
  player.src=objectURL||src;player.playbackRate=1;
  $('filmChapters').innerHTML=chapters[name].map((n,i)=>'<button id="chp'+i+'">'+n+'</button>').join('');
  chapters[name].forEach((n,i)=>$('chp'+i).onclick=()=>{player.currentTime=startAt(name,i);player.play?.()?.catch?.(()=>{})});
  film.showModal();return player.play?.()?.catch?.(()=>{$('filmStatus').textContent='点击画面中的播放键开始'})
 }
 globalThis.openExhibitFilm=open;
 player.ontimeupdate=()=>{if(key)for(let j=0;j<chapters[key].length;j++)$('chp'+j).classList.toggle('current',player.currentTime>=startAt(key,j)&&(j===chapters[key].length-1||player.currentTime<startAt(key,j+1)))};
 player.onerror=()=>{if(key)$('filmStatus').textContent='无法解码视频，请用新版 Edge 或 Chrome 打开，或检查内网视频文件'};
 player.onended=()=>{if(returnToQuiz&&film.open)return back();$('filmStatus').textContent='本片结束 · 可点章节回看或返回手记'};
 film.oncancel=e=>{e.preventDefault();back()};$('filmBack').onclick=back;
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&film.open)player.pause?.()});
 function postal(id){return sites.find(s=>s[0]===id)}
 function enter(){
  const id=passport.venue();
  if(!postal(id))return;
  passport.stamp(id);feedback='';journal.show(6)
 }
 function seal(id,v){
  if(mode!=='foot'||passport.venue()!==id||!postal(id))return;
  if(v===postal(id)[5]){
   passport.stamp(id);seals.add(id);try{localStorage.setItem('lake.stamps.v1',JSON.stringify([...seals]))}catch{}
   feedback=seals.size===3?'集齐三站！现在可以导出纪念票。':'年份正确，寄出一封时光来信。'
  }else feedback='再想一想。可以点上方短片，按章节找到对应年份。';
  render()
 }
 function ticket(){
  if(seals.size!==3)return;
  const can=document.createElement('canvas');can.width=1600;can.height=814;
  const g=can.getContext('2d'),ink='#143e3b',paper='#faf0d8',red='#b64232';
  g.fillStyle=ink;g.fillRect(0,0,1600,814);g.fillStyle=paper;g.fillRect(34,34,1532,746);
  function label(t,x,y,f,col=ink){g.font=f;g.fillStyle=col;g.fillText(t,x,y)}
  label('LAKEBOUND    /    TIME POST',100,129,'bold 34px Georgia');
  label('练秋湖  ·  时光漫游票',94,257,'bold 83px Microsoft YaHei');
  label('NO.  87 – 97 – 19',1156,121,'bold 30px Georgia',red);
  g.strokeStyle=ink;g.lineWidth=7;g.beginPath();g.moveTo(105,478);g.lineTo(1490,478);g.stroke();
  sites.forEach(([id,st,name,,_,yr],i)=>{
   const x=260+i*520;
   g.beginPath();g.arc(x,478,96,0,2*pi);g.fillStyle=paper;g.fill();g.strokeStyle=red;g.stroke();
   label(''+yr,x-64,494,'bold 51px Georgia',red);label(st+'站  ·  '+name,x-123,641,'bold 30px Microsoft YaHei')
  });
  label('三站来信收集完成     /     游戏纪念票，仅供收藏',104,741,'28px Microsoft YaHei');label(new Date().toLocaleDateString('zh-CN'),1270,741,'28px Georgia');
  const a=document.createElement('a');a.href=can.toDataURL('image/png');a.download='湖畔时光纪念票.png';a.click()
 }
 function render(){
  const local=mode==='foot'?passport.venue():'';
  $('letters').innerHTML=sites.map(([id,st,name,t,s,year],i)=>{
   const here=id===local;
   return '<article><b>'+st+'站　'+id+' · '+name+'</b><small>'+(seals.has(id)?'已寄出':t)+'</small><p>'+(here||seals.has(id)?s:'沿小火车线路到'+st+'站，步行进馆后按 E 读信。')+'</p>'+
    (here&&!seals.has(id)?'选出信中的年份<div class="choicesRow">'+[1987,1997,2019].map(y=>'<button id="year'+y+'">'+y+'</button>').join('')+'</div>':here?'已到馆':'<button id="leadLetter'+i+'">指路到这里</button>')+'</article>'
  }).join('');
  $('mailInfo').textContent='时光来信　'+seals.size+' / 3　'+feedback;
  $('ticket').hidden=seals.size!==3;
  sites.forEach(([id],i)=>{
   if(local===id){if(!seals.has(id))for(let v of [1987,1997,2019])$('year'+v).onclick=()=>seal(id,v)}
   else $('leadLetter'+i).onclick=()=>{
    if(journal.id>=0){$('mailInfo').textContent='请先完成或退出当前挑战，再设置导航';return}
    $('book').close();lead(allBuildings.find(h=>h.id===id))
   }
  })
 }
 $('ticket').onclick=ticket;$('playHistory').onclick=()=>open('history');
 return {postal,enter,render,seal,seals,get opened(){return !!film.open}}
})();
