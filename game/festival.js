// Three site-specific exhibitions. All factual text is a dated, attributed news
// digest. Nothing is fetched unless the player opts to follow an official link.
const festival=(()=>{
 const shows=[
  {id:'G8',key:'harmony',title:'鸿蒙',film:'从第一块屏到一亿台',ribbon:'HarmonyOS',tone:'#22589a',ink:0x22589a,light:0x93daf6,
   prize:'万物相连',date:'2026年11月24日',headline:'鸿蒙终端设备突破一亿台',
   news:'华为在深圳宣布，搭载鸿蒙 5、6 或 7 的手机、平板和电脑合计超过一亿台。三类设备合并统计，可获取的应用和服务超过四十六万。',
   link:'https://www.huawei.com/cn/news/2026/11/harmonyos-system',
   brief:'从 2019 年的智慧屏到 2026 年的三类终端，留意每个里程碑统计了哪些设备。',
   quiz:[['这条新闻中，超过一亿的是哪一项？',['注册开发者','三类设备合计数量','应用数量'],1,'按手机、平板和电脑三类终端统计。'],['统计涵盖哪些系统版本？',['鸿蒙 5、6 和 7','只有鸿蒙 7','只有鸿蒙 5'],0,'三代系统都计入了这次统计。']]},
  {id:'D7',key:'ascend',title:'昇腾超节点',film:'384 颗 NPU 如何协作',ribbon:'Atlas 900 A3',tone:'#813029',ink:0x762b29,light:0xffb280,
   prize:'协同计算',date:'2026年9月17日',headline:'昇腾 960 超节点亮相上海',
   news:'在华为全联接大会上，华为发布了采用近封装光学技术的昇腾 960 超节点，面向大模型训练和推理场景。',
   link:'https://www.huawei.com/cn/news/2026/9/hc-ascend960-supernode',
   extra:'https://e.huawei.com/cn/products/computing/ascend/atlas-900-a3-superpod',
   brief:'本展台示意早一代 Atlas 900 A3 的 12 个计算柜和 4 个总线设备柜。灵衢互联可把最多 384 颗 NPU 连接起来协同工作。',
   quiz:[['Atlas 900 A3 最多可以互联多少颗 NPU？',['12 颗','48 颗','384 颗'],2,'384 是 A3 的最大互联规模。'],['展台上两排设备分别承担什么工作？',['计算与互联','录音与放映','扫描与打印'],0,'前排是计算柜，后排是总线设备柜。']]},
  {id:'C5',key:'storage',title:'华为存储',film:'一次读请求的旅程',ribbon:'OceanStor Dorado',tone:'#0c605c',ink:0x175650,light:0x63efce,
   prize:'数据守护',date:'2026年9月17日',headline:'华为推出 OceanStor M900',
   news:'在上海举行的华为全联接大会上，华为推出了面向人工智能推理的 OceanStor M900 记忆存储，为超节点提供共享记忆空间。',
   link:'https://e.huawei.com/cn/news/2026/solutions/storage/hc-context-memory-storage',
   extra:'https://e.huawei.com/cn/news/2025/solutions/storage/new-gen-oceanstor-dorado-converged',
   brief:'眼前的磁盘阵列示意另一款产品。2025 年 4 月 29 日，华为在慕尼黑发布新一代 OceanStor Dorado 融合全闪存存储，支持块、文件和对象三种数据服务。',
   quiz:[['介绍片里的 Dorado 支持哪三类数据服务？',['视频、音频和图片','块、文件和对象','冷、温和热'],1,'块、文件和对象是三种不同的数据访问方式。'],['新闻里哪款产品为超节点提供共享记忆空间？',['HarmonyOS','Atlas 900 A3','OceanStor M900'],2,'M900 面向人工智能推理，和本馆介绍片中的 Dorado 是两款产品。']]}
 ];
 const byId=id=>shows.find(s=>s.id===id);
 const cache='lakebound.exhibits.v2',score=[0,0,0];
 let saving=true,choice=0,voice=null,serial=0,feedback='';
 try{
  const stored=JSON.parse(localStorage.getItem(cache)||'{}');
  shows.forEach((q,i)=>{if(Number.isInteger(stored?.[q.key]))score[i]=Math.min(q.quiz.length,Math.max(0,stored[q.key]))})
 }catch{saving=false}
 function save(){
  try{localStorage.setItem(cache,JSON.stringify(Object.fromEntries(shows.map((q,i)=>[q.key,score[i]]))));saving=true}
  catch{saving=false}
 }
 const members=[];
 function build(h){
  const q=byId(h.a.id);
  if(!q)return false;
  const {a,face,dir:s}=h,X=u=>face-s*u;
  q.h=h;h.title=q.title+'展';a.kind=h.title;
  const B=(u,y,v,w,l,d,c,m)=>box(X(u),G+y,a.z+v,w,l,d,c,m);
  const plaque=(txt,u,y,v,w,l,bg,fg)=>sign(txt,X(u),G+y,a.z+v,w,l,s*pi/2,bg,fg);
  const dark=0x1b292e,pale=0xe4edf1,gold=0xd0ad74;
  // Full-width valance with side returns fixed to the canopy. On both sides of
  // the entry, the fabric drops hang over glazing, never over the door opening.
  B(-1.627,3.19,0,.129,.679,5.826,q.ink);
  plaque(a.id+'    '+h.title+'    ·    练秋湖科技展',-1.698,3.19,0,5.756,.629,q.tone,'#fff5dd');
  for(let k of [-1,1]){
   B(-1.627,3.19+.34*k,0,.162,.043,5.83,gold,roomMetal);
   B(-.27,1.757,k*2.522,.078,2.363,.778,q.ink);
   B(-.321,1.752,k*2.522,.031,2.13,.599,dark);
   for(let j=-2;j<=2;j++)B(-.348,1.763+j*.351,k*2.522,.023,.12,.241+.164*cos(j),q.light,lit);
   for(let j of [-1,1])B(-.183,1.758+j*1.17,k*2.522,.289,.05,.832,gold,roomMetal)
  }
  B(4.679,.398,0,.114,.58,5.33,q.ink);
  plaque(q.ribbon,4.616,.39,0,3.065,.424,q.tone,'#fff5dd');
  B(5.47,.855,0,1.488,.094,5.049,0x253235,roomMetal);
  B(5.477,.919,0,1.466,.034,4.997,0x4b5558,roomMetal);
  B(4.741,.878,0,.042,.023,4.931,q.light,lit);
  const stripe=(u,y,v,w,l,d,c=q.light)=>B(u,y,v,w,l,d,c,lit);
  if(q.key==='harmony'){
   const panels=[[-1.38,.514,.922],[0,1.296,.855],[1.534,1.345,.844]];
   for(let i=0;i<3;i++){
    const [v,w,l]=panels[i],y=1.256+l/2,u=5.54;
    B(u,.975,v,.588,.079,.551,dark,roomMetal);B(u+.081,1.216,v,.069,.426,.072,pale,roomMetal);
    draw(eased,X(u),G+y,a.z+v,.124,l,w,dark,roomMetal);
    B(u-.063,y,v,.014,l-.083,w-.082,0x0c2540);
    stripe(u-.076,y+l*.316,v,.013,.038,w*.643);
    for(let j=0;j<9;j++)stripe(u-.076,y-.161+.088*sin(j*.735+i),v+(j-4)*w*.086,.015,.24+.109*cos(j*.691+i),w*.078,j%3===1?0x78a2fa:q.light);
    B(u-.083,y+l*.473,v,.014,.021,.039,0x394a5b)
   }
  }else if(q.key==='ascend'){
   for(let row=0;row<2;row++){
    const count=row?4:12,u=row?5.882:5.121;
    for(let j=0;j<count;j++){
     let v=(j-(count-1)/2)*(row?.972:.367),w=row?.616:.325,l=row?1.384:.936;
     B(u,.936+l*.5,v,.51,l,w,row?0x414a4f:dark,roomMetal);
     for(let k=-3;k<=3;k++){
      B(u-.268,.936+l*(.5+.126*k),v,.035,l*.097,w*.89,0x3b4249);
      stripe(u-.291,.936+l*(.5+.126*k),v+w*.26,.021,.014,.038,k%2?0x73f6c4:q.light);
     }
     stripe(u-.276,.936+l*.965,v,.029,.021,w*.82);
     if(!row){
      const to=(Math.floor(j/3)-1.5)*.972;
      beam([X(u+.25),G+1.085,a.z+v],[X(5.623),G+1.72,a.z+to],.014,.021,q.light,lit)
     }
    }
   }
  }else{
   for(let j=-1;j<=1;j++){
    let v=j*1.397,y=1.463+(j===0?.149:0);
    B(5.616,y,v,.883,(y-.936)*2,1.239,0x2a3538,roomMetal);
    for(let k=-2;k<=2;k++){
     B(5.152,y+k*.192,v,.049,.186,1.159,0xb4bcbe,roomMetal);
     for(let d=-3;d<=3;d++){
      let gap=d===-2&&k===1&&j===0?.282:0;
      B(5.106-gap*.5,y+k*.192,v+d*.155,.078+gap,.162,.142,0x202b31);
      B(5.041-gap,y+k*.192,v+d*.155,.051,.042,.108,0x848b8e,roomMetal);
      stripe(5.054-gap,y+k*.192+.047,v+d*.155,.027,.013,.059,(k+j+d)%4?q.light:0x45626a)
     }
    }
   }
  }
  return true
 }
 function init(){
  for(const q of shows){
   const h=q.h;
   if(!h)continue;
   // A host stands in the service gap behind the model, not in the player's path.
   const o=group(scene,h.face-h.dir*6.738,G+.022,h.a.z-2.344),m={o};
   living.staff(m);o.rotation.y=h.dir*pi/2;o.visible=false;members.push(m)
  }
  $('book').addEventListener?.('close',stop);
  $('book').addEventListener?.('cancel',stop);
  addEventListener('pagehide',stop)
 }
 function tick(){
  for(const m of members){
   m.o.visible=cam.position.distanceToSquared(m.o.position)<18**2;
   if(!m.o.visible)continue;
   m.pose(0);const a=m.armature;
   a.head.rotation.y=.26*cos(time.value*.62);
   a.joints[0].arm.rotation.x=-.63-.18*sin(time.value*1.562);
   a.joints[0].fore.rotation.x=-.88+.113*cos(time.value*2.3)
  }
 }

 function local(q){return passport.venue()===q.id}
 function earned(){
  const stamps=passport.stamps,wins=journal.stats.wins;
  return [
   ...shows.map((q,i)=>[q.prize,score[i]===q.quiz.length,q.id+' · 答对两题']),
   ['科技巡展家',shows.every((q,i)=>score[i]===q.quiz.length),'完成三馆问答'],
   ['一杯咖啡',stamps.has('H1')&&stamps.has('D3'),'到访 H1 与 D3'],
   ['八区漫游',new Set([...stamps].map(k=>k[0])).size===8,'每区至少一枚印章'],
   ['湖畔摄影师',!!wins[4],'完成湖畔摄影挑战'],
   ['环湖车长',!!wins[3],'完成小火车司机挑战'],
   ['猫咪朋友',!!wins[5],'完成猫咪寻踪挑战'],
   ['全图足迹',stamps.size===allBuildings.length,'收集全部 '+allBuildings.length+' 枚印章']
  ]
 }
 function stop(){
  if(voice&&voice.pause){voice=null;lakeVoice.stop('news')}
  if(voice){const synth=globalThis.speechSynthesis;voice=null;try{synth?.cancel()}catch{}}
  if($('festSpeak'))$('festSpeak').textContent='播报新闻'
 }
 function report(t){$('festNote').textContent=t}
 function speak(){
  if(voice){stop();report('播报已停止');return}
  const q=shows[choice],synth=globalThis.speechSynthesis;
  const clip=lakeVoice.play('news','news-'+q.key,ok=>{
   if(voice!==clip)return;
   voice=null;$('festSpeak').textContent='播报新闻';report(ok?'播报完毕':'播报中断，可阅读上方新闻摘要')
  });
  if(clip){voice=clip;$('festSpeak').textContent='停止播报';report('正在播报 '+q.headline);return}
  try{
   const localVoice=synth?.getVoices?.().find(v=>v.localService&&/^zh([-_]CN|[-_]Hans|$)/i.test(v.lang));
   if(!localVoice||!globalThis.SpeechSynthesisUtterance)throw Error();
   const msg=voice=new SpeechSynthesisUtterance('据华为官方消息，'+q.date+'。'+q.headline+'。'+q.news);
   msg.lang='zh-CN';msg.voice=localVoice;msg.rate=.99;
   const done=t=>{if(msg!==voice)return;voice=null;$('festSpeak').textContent='播报新闻';report(t)};
   msg.onend=()=>done('播报完毕');msg.onerror=()=>done('播报中断，可阅读上方新闻摘要');
   $('festSpeak').textContent='停止播报';report('正在播报 '+q.headline);synth.speak(msg)
  }catch{voice=null;$('festSpeak').textContent='播报新闻';report('当前浏览器未提供本地普通话语音。可阅读上方摘要，或待语音加载后重试。')}
 }
 function film(){
  const q=shows[choice],open=globalThis.openExhibitFilm;
  if(typeof open!=='function'){report('此版本未附介绍片，可先听新闻或到馆答题。');return}
  stop();$('book').close();
  try{const playing=open(q.key);playing?.catch?.(()=>say('介绍片暂时无法播放，N → 展会可重试'))}
  catch{say('介绍片暂时无法播放，N → 展会可重试')}
 }
 function travelTo(q,nav){
  if(journal.id>=0||roadTest.active||reel.active||drive.active()){report('请先结束当前挑战、预演或倒车，再切换目的地。');return}
  const h=q.h;
  stop();$('book').close();
  lead(h.a)
 }
 function answer(i,ticket){
  const q=shows[choice],n=score[choice],quiz=q.quiz[n];
  if(ticket!==serial||!quiz||!local(q))return false;
  const ok=i===quiz[2];
  feedback=ok?'答对了！'+quiz[3]:'再试一次。'+quiz[3];
  if(ok){score[choice]++;passport.stamp(q.id);save();trail.noteQuiz(q.id,score[choice])}
  refreshPanel();return ok
 }
 function select(n){
  if(!shows[n])return;
  choice=n;feedback='';refreshPanel()
 }
 function refreshPanel(){
  stop();
  const q=shows[choice],n=score[choice],desk=local(q),done=n===q.quiz.length,quiz=q.quiz[n];
  const awards=earned(),unlocked=awards.filter(a=>a[1]).length,ticket=++serial;
  const list=shows.map((r,i)=>'<button id="festPick'+i+'" aria-pressed="'+(choice===i)+'">'+r.id+' · '+r.title+(score[i]===2?' ✓':'')+'</button>').join('');
  let prompt=done?'<strong>已获得「'+q.prize+'」</strong>':'';
  if(!done&&desk){
   prompt='<strong>现场问答 '+(n+1)+' / 2　'+quiz[0]+'</strong><div class="choicesRow">'+quiz[1].map((item,i)=>'<button id="festAns'+i+'">'+item+'</button>').join('')+'</div>'
  }else if(!done)prompt='<strong>到场答题 · '+n+' / 2</strong><p>从正门走到展台前按 E，答对两题解锁「'+q.prize+'」。</p>';
  $('festPanel').innerHTML='<div class="festTabs">'+list+'</div>'+
   '<article style="--poster:'+q.tone+'"><small>'+q.id+'　/　'+stops[q.h.idx].name+'站</small><h2>'+q.title+'展</h2>'+
   '<button id="festFilm">▶　看介绍片 · '+q.film+'</button></article>'+
   '<div class="choicesRow" id="festRoute">'+(desk?'<strong>已在 '+q.id+' 展台</strong>':'<button id="festGo" class="primary">指路去展馆</button>')+'</div>'+
   '<p>'+q.brief+(q.extra?' <a href="'+q.extra+'" target="_blank" rel="noopener noreferrer">展品资料 ↗</a>':'')+'</p>'+
   '<div class="festNews"><small>华为官方新闻摘编　'+q.date+'</small><h3>'+q.headline+'</h3><p>'+q.news+'</p>'+
   '<div class="choicesRow"><button id="festSpeak">播报新闻</button><a href="'+q.link+'" target="_blank" rel="noopener noreferrer">华为原文 ↗</a></div></div>'+
   '<div id="festNote" role="status" aria-live="polite">'+feedback+'</div><div class="festQuiz">'+prompt+'</div>'+
   '<details id="festProgress" '+(done?'open':'')+'><summary>我的成就　'+unlocked+' / '+awards.length+'</summary><div class="festAwards">'+awards.map(([title,won,why])=>'<div class="'+(won?'won':'')+'"><strong>'+(won?'✓ ':'○ ')+title+'</strong><small>'+why+'</small></div>').join('')+'</div></details>'+
   '<small>'+(saving?'进度保存在本机浏览器':'本次成绩未能写入浏览器，仅本次有效')+'。虚拟展品为教学示意，新闻按发布日期收录。</small>';
  shows.forEach((r,i)=>$('festPick'+i).onclick=()=>select(i));
  if(!desk){$('festGo').onclick=()=>travelTo(q,true)}
  if(!done&&desk)quiz[1].forEach((_,i)=>$('festAns'+i).onclick=()=>answer(i,ticket));
  $('festSpeak').onclick=speak;$('festFilm').onclick=film
 }
 function enter(){
  const id=passport.venue(),q=byId(id);
  if(!q)return;
  feedback=passport.stamp(id);choice=shows.indexOf(q);
  if(journal.opened)refreshPanel();else journal.show(5);
  globalThis.openExhibitFilm?.(q.key,true)
 }
 function tab(i){
  if(i!==5){stop();feedback='';return}
  const nearby=byId(passport.venue());
  if(nearby)choice=shows.indexOf(nearby);
  refreshPanel();$('book').scrollTop=0
 }
 function prompt(id){
  const q=byId(id);
  return q?['E',q.id+' · '+q.title+'展 · 看短片','exhibit']:null
 }
 return {init,tick,build,prompt,enter,tab,earned,stop}
})();

