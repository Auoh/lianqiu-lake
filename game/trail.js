// The exploration ledger is deliberately local to this browser, like the rest of the solo save.
const trail=(()=>{
 const storage='lakebound.outdoors.3',opening=60;
 const cuts={
  lights:[62,20,'鸿蒙 · 从第一块屏到一亿台','从智慧屏、实况窗到鸿蒙电脑，沿九个时间点回看这七年。',[[0,'2019'],[6,'2020'],[12,'2021'],[17,'2022'],[23.5,'2023'],[30.6,'2024'],[39.8,'2025'],[45,'2026.06'],[50.8,'2026.11']]],
  clip:[86,25,'声音去了哪里','为什么旁边的人听到的声音，和耳边不一样？换两个位置看声波怎样叠加。',[[0,'佩戴'],[14.56,'C 形桥'],[25,'动圈发声'],[44.15,'减少漏音'],[63,'两处听感']]],
  fold:[86,25,'让屏幕重新展平','把内外两道弧线拉直，看看为什么折叠时需要留出空间。',[[0,'开合'],[11,'同步连杆'],[32,'屏幕分层'],[49.5,'弧长对比'],[67.5,'磁控展平']]],
  pod:[90,34,'千卡如何协作','拆开一次矩阵乘法，再看一个数据包的往返和多包并行有什么区别。',[[0,'机柜到芯片'],[14.2,'拆分矩阵'],[28,'灵衢互联'],[49,'时延与带宽'],[67,'统一编址']]],
  flash:[90,32,'一张照片的旅程','硬盘坏了，照片还能找回来吗？用一个缺位实验理解校验的作用。',[[0,'读照片'],[12.2,'查缓存'],[24.1,'双流分离'],[36.1,'固态盘'],[54,'找回一位'],[72,'三重校验']]],
  router:[84,25,'雪山里的天线','隔着几堵墙，信号怎么到卧室？俯瞰户型，跟着金线走一遍。',[[0,'透明天线'],[18.1,'追踪方位'],[34.7,'电力线组网'],[46.5,'跨房间'],[64.5,'漫游与散热']]],
  watch:[84,25,'桥头向右转','卫星怎样帮你定位？从飞行时间开始，看三个测距圆如何交到一点。',[[0,'表镜'],[16,'像素发光'],[37.3,'旋转表冠'],[49,'卫星定位'],[61.25,'测距实验']]]
 };
 const clipKey=k=>products[k]?.movie||k;
 const hasReel=k=>!!(exhibitClips[clipKey(k)]||exhibitClips['long-'+clipKey(k)]);
 const timeLabel=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 const products={
  clip:{price:'¥1,299 起',spec:'中国大陆 · FreeClip 2',priceUrl:'https://consumer.huawei.com/cn/headphones/freeclip2/',name:'FreeClip 2',cost:90,code:'01',title:'耳夹为什么能戴稳？',part:'C 形桥 · 开放式聆听',
   facts:[['约 5.1 g','单只重量'],['C 形桥','硅胶与记忆金属'],['双振膜','开放式声学单元']],
   body:'前端发声单元靠近耳道，后端固定在耳后。柔软的液态硅胶包覆记忆金属，C 形桥提供回弹与夹持力，耳道仍保持开放。',
   question:'哪一处结构连接耳前和耳后？',answers:['C 形桥','双振膜'],correct:0,
   gift:'解锁主角的银色耳夹，可在收藏中摘戴。',link:'headphones/freeclip2'},
  fold:{price:'¥12,999',spec:'12 GB + 256 GB',priceUrl:'https://consumer.huawei.com/cn/support/content/zh-cn16126004/',name:'Mate X8',cost:160,code:'02',title:'两侧屏幕怎样一起开合？',part:'天工铰链 · 连杆同步',
   facts:[['6.54 英寸','外屏对角线'],['8.2 英寸','展开内屏对角线'],['约 4.2 mm','展开机身厚度¹']],
   body:'天工铰链以连杆同步机构协调两侧开合，核心部件使用特种钢。展开后，磁控展平和分段支撑共同作用于柔性屏。¹ 标准版，不含屏幕边框和摄像头模组。',
   question:'天工铰链用什么机构协调开合？',answers:['双振膜','连杆同步机构'],correct:1,
   gift:'解锁摄影模式的地点明信片，按 H 取景、回车保存。',link:'phones/mate-x8'},
  storage:{name:'OceanStor Dorado 8000',short:'Dorado 8000',movie:'flash',code:'03',cost:75,part:'数据怎样抵达闪存',pulse:'演示读写路径',title:'读一张照片，为什么需要分流？',
   facts:[['1–4 TB','单引擎四控缓存'],['100G RDMA','后端通道'],['28 个','单引擎 I/O 模块上限']],
   body:'控制流负责安排读取，数据流负责运送内容。FlashLink 3.0 将两者分开，让盘、控制器和接口卡协同工作。M900 是另一款面向 AI 推理的独立产品。',
   question:'FlashLink 3.0 分开了哪两条流？',answers:['数据流和控制流','音频流和视频流'],correct:0,
   url:'https://e.huawei.com/cn/products/storage/all-flash-storage/dorado-8000-18000',extra:['M900','https://www.huawei.com/cn/news/2026/9/hc-context-memory-storage'],
   gift:'解锁「深海」摄影卡，按 H 取景，回车保存。',skin:'深海',shade:'#0d4a51',ink:'#99f1d8',mark:'DORADO  /  03'},
  ascend:{name:'Atlas 950 SuperPoD',short:'Atlas 950',movie:'pod',code:'04',cost:80,part:'让千卡协同工作',pulse:'点亮灵衢互联',title:'千张卡怎样找到同一份数据？',
   facts:[['1,024 卡','WAIC 展出规模'],['256 TB','统一内存编址'],['3 μs','往返时延 RTT']],
   body:'灵衢把计算柜连在一起。统一编址让芯片用同一套地址识别不同位置的内存。模型参照 2026 年 7 月亮相的 950 真机。9 月发布的 960 则可扩展至 4,096 卡。',
   question:'统一编址意味着什么？',answers:['合成一颗芯片','共用一套地址'],correct:1,
   url:'https://www.huawei.com/cn/news/2026/7/atlas-950-superpod',extra:['960 发布','https://www.huawei.com/cn/news/2026/9/hc-ascend960-supernode'],
   gift:'解锁「星轨」摄影卡，按 H 取景，回车保存。',skin:'星轨',shade:'#222046',ink:'#dcd2ff',mark:'ASCEND  /  04'},
  harmony:{name:'鸿蒙 · 终端设备突破一亿台',short:'鸿蒙一亿台',movie:'lights',code:'05',cost:0,part:'从第一块屏到一亿台',pulse:'重播展台灯光',title:'点亮三块屏幕，回看三次里程碑',
   facts:[['1 亿+','手机、平板、电脑'],['46 万+','应用和服务'],['1,200 万+','注册开发者']],
   body:'2026 年 11 月 24 日，华为公布搭载鸿蒙 5、6、7 的三类设备合计突破一亿台。一个人可以拥有多台设备。12 月 2 日，这个数字已超过 1.03 亿台。',
   url:'https://www.huawei.com/cn/news/2026/11/harmonyos-system',extra:['12 月更新','https://www.huawei.com/cn/news/2026/12/harmonyos-collective-achievement-award'],
   gift:'点亮三块屏幕，免费收藏「湖光」摄影卡。',skin:'湖光',shade:'#182e42',ink:'#ffdf98',mark:'HARMONY  /  05'},
  router:{name:'华为路由 X3 Pro',short:'X3 Pro',price:'¥1,299',spec:'日照金山 · 母路由',priceUrl:'https://www.ithome.com/0/895/203.htm',cost:75,code:'06',title:'透明山峰里，天线藏在哪里？',part:'光与隐形天线',pulse:'点亮雪山',
   facts:[['250.9 mm','母路由高度'],['6 根','Wi-Fi 天线'],['双频','2.4 与 5 GHz']],
   body:'透明外壳里的天线采用微米级工艺，让细线不易察觉。光从底部映向山体，昼夜呈现不同光影。此处展示母路由，子路由为单独型号。',
   question:'山体上细密的隐藏结构是什么？',answers:['显示屏','天线'],correct:1,
   gift:'解锁「金山」摄影卡。按 H 取景，回车保存。',link:'routers/x3-pro',skin:'金山',shade:'#56341f',ink:'#ffdb94',mark:'SUNRISE  /  06'},
  watch:{name:'HUAWEI WATCH 6',short:'WATCH 6',price:'¥2,899',spec:'标准款 · 46 mm 天青蓝',priceUrl:'https://consumer.huawei.com/cn/support/content/zh-cn16113994/',cost:85,code:'07',title:'转动表冠，屏幕如何响应？',part:'腕上的机械交互',pulse:'唤醒表盘',
   facts:[['1.5 英寸','46 mm 款屏幕'],['466 × 466','屏幕分辨率'],['氟橡胶','天青蓝表带']],
   body:'不锈钢前壳包围圆形显示屏。转动上方表冠，可在支持的界面滚动浏览。这里选择的是天青蓝 46 mm 版本，42 mm 版本的尺寸和售价不同。',
   question:'不滑动屏幕，如何滚动支持的列表？',answers:['拉动表带','旋转表冠'],correct:1,
   gift:'解锁「流光」摄影卡。按 H 取景，回车保存。',link:'wearables/watch-6',skin:'流光',shade:'#153349',ink:'#9ce7ff',mark:'TIME  /  07'}
 };
 const icons={
  ride:'M5 17V6Q5 3 9 3H15Q19 3 19 6V16Q19 18 17 18H7Q5 18 5 16ZM5 11H19M8 18L5 21M16 18L19 21M9 14H10M14 14H15M12 4V11',
  fish:'M3 12Q10 1 19 12Q10 23 3 12ZM18 12L22 8V16ZM8 11H8.5M12 7Q9 12 12 17',
  boat:'M3 13L21 13L18 18H6ZM12 3V13M12 3L5 10H12M15 5L19 10H15M4 21H20',
  expo:'M4 9V21H20V9M2 9L5 3H19L22 9Q20 13 17 9Q14 13 12 9Q9 13 7 9Q4 13 2 9ZM9 21V15H15V21',
  air:'M3 5H17M10 5V10M2 10H15Q20 10 21 16H9L5 12H2ZM9 19H22M13 16V19M17 16V19M2 8V12',
  stamp:'M12 21Q4 13 4 9A8 8 0 1 1 20 9Q20 13 12 21ZM9 9A3 3 0 1 0 15 9A3 3 0 1 0 9 9',
  car:'M3 16V12L6 6H18L21 12V17H3ZM4 12H20M6 17V20M18 17V20M7 14.5H8M16 14.5H17',
  coffee:'M4 9H17V13Q17 19 11 19Q4 19 4 13ZM17 10H20Q23 15 17 15M3 21H19M7 3V5M11 2V5M15 3V5',
  flag:'M5 21V3M5 4Q9 1 13 4T21 4V14Q17 17 13 14T5 14',
  star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
  pin:'M3 16L9 8L13 12L16 8L21 16V20H3ZM16 5H17',
  check:'M4 12L9 17L20 6'
 };
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[k]||icons.stamp)+'"/></svg>';
 const waterWalk=()=>typeof heritage!=='undefined'?heritage.targets:[];
 const autos=()=>typeof motorShow!=='undefined'?motorShow.targets:[];
 const sightsList=()=>[...sights.targets,...waterWalk()];
 const atShow=()=>mode==='foot'&&autos().length&&motorShow.near(person.position);
 const linkStop=k=>k.startsWith('station')?k.slice(-1):isProduct(k)?(stalls().find(v=>v.id===k).z<0?'G':'H'):k==='hima'?'F':k==='stoneSteps'?'B':sightsList().find(q=>q.id===k)?.zone||'';
 const ramble=['jiangnan','stoneSteps','waterisle','falls'];
 const walkNames=['拍临河街','走过石拱桥','拍水上小岛','拍春笋站叠瀑'];
 const bridgeStop=i=>({id:'stoneSteps',name:['东岸 · 石阶入口','石拱桥 · 桥顶','西岸 · 下桥'][i],x:sights.arch.x+[6.57,0,-6.59][i],z:sights.arch.z,r:1.08});
 let outing=false,inducting=false,crossing=0,lastPark=0;
 const stopName=id=>stops.find(a=>a.id===id)?.name||'';
 const stalls=()=>typeof booths!=='undefined'?booths.targets:[];
 const stationPoint=a=>({x:108*a.s,z:a.z,r:6.4,id:'station'+a.id,name:a.name+'站'});
 const range=(p,a)=>Math.hypot(p.x-a.x,p.z-a.z);
 const nearest=(list,p=veh().position)=>list.reduce((best,a)=>!best||range(a,p)<range(best,p)?a:best,null);
 const stopFor=p=>nearest(stops.map(stationPoint),p);
 const vistaAt=()=>mode==='foot'?sightsList().find(a=>range(person.position,a)<=a.r):null;
 const productAt=()=>mode==='foot'?stalls().find(a=>range(person.position,a)<=a.r):null;
 const isProduct=k=>Object.hasOwn(products,k),data={stage:0,onboarding:0,earned:{},bag:[],wear:true,photo:true,skin:''};
 let writable=true,tracking='',way=null,boarding=null,rideTo='',lastRide='',railPhase='',onShow='',detail=true,oldHero=true,buyConfirm=false;
 let turning=null,elapsed=0,tab='walk',popAge=0,noticeQueue=[],currentShot=null;
 try{
  let v=JSON.parse(localStorage.getItem(storage)||'{}');
  if(v?.earned&&typeof v.earned==='object')for(const [k,r] of Object.entries(v.earned))if(/^[\w.-]+$/.test(k)&&r&&Number.isInteger(r.n)&&r.n>=0&&r.n<501&&typeof r.title==='string')data.earned[k]=r;
  if(Number.isInteger(v?.stage)&&v.stage>=0&&v.stage<=4)data.stage=v.stage;
  if(Number.isInteger(v?.onboarding)&&v.onboarding>=0&&v.onboarding<=3)data.onboarding=v.onboarding;
  if(Array.isArray(v?.bag))for(const k of new Set(v.bag))if(isProduct(k))data.bag.push(k);
  if(data.bag.includes(v?.skin)&&products[v.skin]?.skin)data.skin=v.skin;
  data.wear=v?.wear!==false;data.photo=v?.photo!==false
 }catch{writable=false}
 const has=k=>Object.hasOwn(data.earned,k),owned=k=>data.bag.includes(k);
 // Count a completed experience once, even if the player spends all the points.
 const skillCount=()=>min(2,Object.keys(data.earned).filter(k=>/^(ride|air|fish|boat|story|cat|stamp|post|hima|swipe|loop|bridge|parking)$|^(quiz|fest|photo|job)/.test(k)||isProduct(k)).length);
 let freedom=skillCount()===2;
 let credit=opening+Object.values(data.earned).reduce((sum,r)=>sum+r.n,0)-data.bag.reduce((sum,k)=>sum+products[k].cost,0);
 const escape=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 function saveTrail(){
  try{localStorage.setItem(storage,JSON.stringify(data));writable=true}catch{writable=false}
  $('credit').textContent=credit+' 积分';$('credit').title=writable?'查看足迹和藏品':'浏览器存储不可用，进度仅本次有效'
 }
 function reward(key,title,n,quiet=false){
  if(has(key))return false;
  data.earned[key]={title,n};credit+=n;saveTrail();
  if(!freedom&&skillCount()===2){freedom=true;noticeQueue.unshift({title:'蛛丝飞行已解锁',n:0})}
  if(!quiet)noticeQueue.push({title,n});return true
 }
 const stopsDone=()=>stops.filter(s=>has('station'+s.id)).length;
 const sightsDone=()=>sightsList().filter(s=>has(s.id)).length;
 function clear(){
  outing=inducting=false;crossing=0;turning=null;tracking='';way=boarding=null;rideTo='';pathGuide.clear();prevMap=-1;
  if(mode!=='rail')lastRide=''
 }
 function dismiss(){
  for(const n of ['book','mapPanel','itinerary'])if($(n).open)$(n).close();
  stopInputs()
 }
 function nextExpo(){return Object.keys(products).find(k=>!has(k))||Object.keys(products).find(k=>!has('quiz'+k))||'clip'}
 function nextStage(){
  if(!outing||tracking!==ramble[data.stage])return;
  data.stage++;saveTrail();
  if(data.stage<4){follow('lakewalk');say('采风 '+data.stage+' / 4 · 下一站，'+walkNames[data.stage]+(usesRail()?'。跟路标去车站':'。按 Q 对准路标'),3.6)}
  else{
   clear();tracking='free';reward('lakewalk','湖畔采风 · 三张照片一座桥',60);
   say('湖畔采风完成 · 三张照片，一座桥。按 J 查看成就',4)
  }
 }
 function swingPrize(n,gold,combo=false){
  let pts=0;
  if(n>=4&&reward('silkRun','湖西穿环 · 铜牌',30,true))pts+=30;
  if(n===6&&reward('silkClean','六环全中 · 银牌',25,true))pts+=25;
  if(gold&&reward('silkGold','湖西疾风 · 金牌',45,true))pts+=45;
  if(combo&&reward('silkCombo','连续三次完美抛出',25))pts+=25;
  return pts
 }
 function go(k){
  if(k==='silkRun')return silk.closestStart();
  if(k==='stoneSteps')return bridgeStop(0);
  if(k==='expo')k=nextExpo();
  let p=veh().position;
  if(k==='ride'||k==='pilot')return gateNear(p)?stationPoint(gateNear(p)):stopFor(p);
  if(k==='fish'||k==='boat')return nearest(lakeTrip.targets||[{x:-14.38,z:-28,name:'西岸码头'},{x:14.38,z:-28,name:'东岸码头'}]);
  if(k==='air')return {x:-136.64,z:14.34,name:'湖西停机坪'};
  if(k==='parking'){
   if(mode!=='car'||!executive(playCar))return go('car');
   const side=dist(p,-39,parkingSpan(-1))<dist(p,39,parkingSpan(1))?-1:1,z=parkingSpan(side);
   return {x:side*39,z:z+(p.z<z?-1.6:1.6),name:side<0?'月亮桥西 · 泊车区':'双拱桥东 · 泊车区'}
  }
  if(k==='car')return {x:car.position.x,z:car.position.z,name:models[playCar].name};
  if(k==='bike')return {x:bike.position.x,z:bike.position.z,name:'湖畔单车'};
  if(k==='cat')return {x:-29,z:-44,name:'湖边橘猫'};
  if(k==='coffee')return {x:64,z:0,name:'咖啡柜台'};
  if(k==='swipe')return {x:-51.44,z:-35,name:'D3 · 研发大堂'};
  if(k==='bridge')return {x:0,z:1.5,name:'双拱桥'};
  return [...autos(),...stalls(),...sightsList(),...stops.map(stationPoint)].find(a=>a.id===k)
 }
 const inductionSteps=['swipe','ride','jiangnan'],inductionNames=['到 D3 刷工卡','乘车去水镇','拍下临河街'];
 function nextInduction(){
  data.onboarding++;saveTrail();
  if(data.onboarding===3){
   clear();tracking='free';reward('induction','新员工报到 · 第一张园区照',70);
   say('报到完成！已记录临河街的摄影足迹。',3.8)
  }else follow('induction')
 }
 function follow(k){
  if(!s9Loaded||arrival.active||studio||heli.active||lakeTrip.active||onShow)return;
  const joining=k==='induction',resume=k==='lakewalk';
  if(joining){
   if(mode==='rail'){dismiss();say('请在下车后继续报到');return}
   if(data.onboarding===3){data.onboarding=0;saveTrail()}
   k=inductionSteps[data.onboarding]
  }
  if(resume){
   if(data.stage>=4){data.stage=0;saveTrail()}
   k=ramble[data.stage]
  }
  if(k==='expo')k=nextExpo();
  if(mode==='rail'&&k.startsWith('station')&&!conductor.active){dismiss();reserve(k.slice(-1));return}
  const end=go(k);
  if(!end&&!['story','free'].includes(k))return;
  dismiss();if(journal.id>=0)journal.end();clear();destination=null;
  if(k==='story'){say('继续咖啡任务，跟随路标前进');return}
  tracking=k;way=end;outing=resume;inducting=joining;
  if(k==='parking'&&!executive(playCar)){say('按 G 换成享界 S9T 或 S9，再前往蓝色 P 标记',3);return}
  if(linkStop(k)&&mode==='foot'&&range(person.position,way)>230){
   const near=stopFor(person.position),d=stationPoint(stops['ABC'.includes(linkStop(k))?2:3]);
   boarding=range(person.position,d)<=range(person.position,near)+32?d:near;
   if(boarding.id==='station'+linkStop(k))boarding=null
  }
  if(mode==='rail'&&linkStop(k))reserve(linkStop(k));
  if(k==='free'){say('自由漫游 · J 随时选择任务');return}
  if(k==='ride'&&mode==='rail'){say('选择下车站，或等列车停稳按 F');return}
  say(k==='pilot'?'去站台按 E 接班，按 F 可普通乘车':boarding?'建议到'+boarding.name+'乘车 · 在'+stopName(linkStop(k))+'站下车':'已标记 '+end.name+' · 跟随绿色路标',2.8)
 }
 function challenge(i){
  if(mode==='rail'&&i!==3){dismiss();say('请先到站按 F 下车，再开始挑战');return}
  if(i===3){if(mode==='rail'){dismiss();say('到站下车，步行至入口再接班');return}follow('pilot');return}
  dismiss();if(journal.id>=0)journal.end();clear();destination=null;
  if(i===2||i===8){tracking='drive'+i;way=go('car');if(mode!=='car'){say('先到座驾旁按 F，上车后开始挑战');return}}
  journal.start(i)
 }
 function goal(){
  if(!tracking||tracking==='free'||mode==='rail')return null;
  let k=tracking,a=way;
  if(k==='car'||k==='bike'||k.startsWith('drive'))a=go(k==='bike'?'bike':'car');
  if(k==='parking')a=go(k);
  if(usesRail())a=boarding;
  if(!a)return null;
  let label=a.name,action='沿绿色路标前进',title=label;
  const distNow=range(veh().position,a);
  if(k==='ride'||k==='pilot'||k.startsWith('station')||usesRail()){
   title=k==='pilot'?'小火车司机 · 先到站':'小火车 · '+label;
   action=distNow<6.4?k==='pilot'?'按 E 接班 · W 加速，S 制动':'按 F 上车，跳过候车时间':usesRail()?'站口按 F，将在'+stopName(linkStop(k))+'站下车':'按 Q 对准路标，走到站名牌下按 F'
  }else if(k==='fish'||k==='boat'){
   title=k==='fish'?'湖畔垂钓':'泛舟水湾';action=k==='fish'?'走到栈台尽头，按 E 抛竿':'码头按 F 登船，划行 8 米'
  }else if(isProduct(k)){title='桥头 · '+products[k].name;action=distNow<=a.r?(hasReel(k)?'按 E 直接播放讲解短片':'按 E 体验展台互动'):(k==='harmony'?'找红色横幅，按 E 看鸿蒙历程':'沿路标到展台，按 E 看拆解')}
  else if(k==='silkRun')action=silk.zone()?'按 T 起跳，依次穿过六个光环':'前往湖西起点，按 T 开始计时';
  else if(k==='hima')action=atShow()?'按 E 近看'+motorShow.label():'走到银色长廊里，靠近展车按 E';
  else if(k==='swipe')action='到研发楼正门，按 E 贴卡开门';
  else if(k==='air')action='停机坪按 F 起飞，C 切到航拍';
  else if(k==='car'||k.startsWith('drive')||k==='bike')action='靠近后按 F '+(k==='bike'?'骑行':'上车');
  else if(k==='cat')action='靠近橘猫，按 E 打招呼';
  else if(k==='stoneSteps')action=['从临河街一侧靠近石阶','沿桥心上台阶，到拱顶','沿另一侧石阶下到对岸'][crossing];
  else if(outing||inducting)action=distNow<=a.r?'E 取景 · 回车拍照':'到达后按 E 取景，回车拍照';
  else if(k==='bridge')action='从桥面经过，留下足迹';
  else if(way?.look||sightsList().some(q=>q.id===k))action=distNow<=a.r?'已抵达 · 按 E 对准地标':'找到观景点，自动收集印记';
  if(mode==='car'||mode==='bike')action=distNow<20?'空格停稳，按 F 下车步行':'沿指引接近目标，最后一段步行';
  if(k==='parking'){
   title=mode==='car'&&executive(playCar)?a.name:'自动泊车';
   action=!executive(playCar)?'按 G 选择享界 S9T 或 S9':mode==='car'?
    (distNow<10?'停稳并松开控制键，按 B 泊车':'沿车道驶向蓝色 P · 看到提示减速'):
    mode==='foot'?'找到'+models[playCar].name+'，按 F 上车':'先按 F 下车，再寻找享界'
  }
  return [a.x,a.z,label,title,action]
 }
 function usesRail(){return !!(boarding&&mode==='foot'&&range(person.position,way)>185)}
 function hasGoal(){return journal.id>=0||!!destination||tracking!==''&&tracking!=='free'||!tracking&&goalIndex<5}
 function prompt(){
  if(mode!=='foot'||journal.id>=0||silk.active)return null;
  if(tracking==='pilot'&&gateNear(person.position))return ['E','接班 · 驾驶小火车','experience'];
  if(atShow())return ['E','看车 · '+motorShow.label(),'experience'];
  const v=vistaAt();if(v)return ['E','取景 · '+v.name+(has('photo'+v.id)?'':'　+10'),'experience'];
  let a=productAt();return a?['E',(a.id==='harmony'?'看历程 · ':'看拆解 · ')+(products[a.id].short||products[a.id].name),'experience']:null
 }
 function board(a){
  lastRide=journal.id===3?'':a.id;rideTo='';railPhase='';boarding=null;
  if(inducting&&data.onboarding===1)rideTo=a.id==='B'?'C':'B';
  else if(linkStop(tracking)&&a.id!==linkStop(tracking))rideTo=linkStop(tracking);
  else if(tracking.startsWith('station')&&tracking!=='station'+a.id)rideTo=tracking.slice(-1);
  if(rideTo&&journal.id!==3)lineHeading(shortWay(a,rideTo));
  pathGuide.clear()
 }
 function reserve(id){
  if(!stops.some(a=>a.id===id)||mode!=='rail'||conductor.active)return;
  if(trainIndex===stops.find(s=>s.id===id).index&&station()){disembark();return}
  rideTo=id===rideTo?'':id;
  if(rideTo&&station()&&clock%legTime<stopTime-.8)lineHeading(shortWay(stops[trainIndex],rideTo));
  railPhase='';say(rideTo?'已预约 '+stops.find(s=>s.id===id).name+'站 · 到站自动下车':'已取消预约，可在停站时按 F 下车')
 }
 function exit(a){
  if(lastRide&&lastRide!==a.id)reward('ride','搭乘小火车抵达新站',40);
  if(inducting&&data.onboarding===1&&lastRide&&lastRide!==a.id&&!conductor.active)nextInduction();
  else if(!inducting&&(tracking==='ride'&&lastRide!==a.id||tracking==='station'+a.id))tracking='free';
  lastRide=rideTo=railPhase='';$('trainGuide').hidden=true
 }
 function railHud(){
  const el=$('trainGuide');el.hidden=mode!=='rail'||conductor.active;
  if(el.hidden)return;
  const current=stops[trainIndex],on=station(),next=railNext(current),nextDrop=stops.find(s=>s.id===rideTo);
  const id=trainIndex+'/'+on+'/'+rideTo+'/'+travelSign;
  if(railPhase!==id){
   railPhase=id;
   const line=Array.from({length:8},(_,i)=>stops[(current.index+8+travelSign*i)%8]);
   $('trainLine').innerHTML=line.map(s=>'<button type="button" aria-pressed="'+(s.id===rideTo)+'" id="alight'+s.id+'" class="'+(s===current&&on?'platform':s===next?'nextStop':'')+'"><i></i>'+s.name+'</button>').join('');
   for(const s of stops)$('alight'+s.id).onclick=()=>reserve(s.id)
  }
  const hops=nextDrop?((nextDrop.index-current.index)*travelSign+8)%8||8:0;
  $('railPlan').textContent=nextDrop?'已预约 '+nextDrop.name+'站 · 还有 '+hops+' 站':'点站名预约 · 停靠时自动选近路';
  $('railNow').textContent=on?current.name+'站 · '+Math.ceil(stopTime-clock%legTime)+' 秒后发车':'下一站 '+next.name+' · '+Math.ceil(legTime-clock%legTime)+' 秒';
  $('task').textContent=$('railNow').textContent;
  $('detail').textContent=nextDrop?'到 '+nextDrop.name+'站自动下车':'C 切换座位 · 拖动环视';
  $('chapter').textContent='环湖小火车 · 往'+next.name+'站'
 }
 function notify(dt){
  popAge-=dt;
  if(popAge<=0&&noticeQueue.length){
   const o=noticeQueue.shift();$('unlockName').textContent=o.title;$('unlockPts').textContent=o.n?'+'+o.n+' 积分':'户外按 X 起飞';
   $('unlockBadge').hidden=false;popAge=noticeQueue.length?1.9:3.2
  }else if(popAge<=0)$('unlockBadge').hidden=true
 }
 function recordStop(a){
  if(!a)return;
  reward('station'+a.id,'初到 · '+a.name+'站',5);
  if(stopsDone()===8)reward('loop','八站巡游',80)
 }
 function noteQuiz(k,n){if(n>=2)reward('fest'+k,k+' · 科技展问答',25)}
 function tick(dt){
  elapsed+=dt;
  if(mode==='rail'&&rideTo&&station()&&stops[trainIndex].id===rideTo&&!conductor.active){disembark()}
  if(lastPark!==valet.count){
   lastPark=valet.count;
   if(lastPark>0){
    if(tracking==='parking'){clear();tracking='free'}
    reward('parking','精准入位 · 自动泊车',20)
   }
  }
  if(tracking.startsWith('drive')&&mode==='car'&&!arrival.active){journal.start(+tracking.slice(5))}
  if(mode==='car'||mode==='bike')boarding=null;
  if((tracking==='car'&&mode==='car')||(tracking==='bike'&&mode==='bike'))tracking='free';
  if(mode==='heli'&&heli.phase==='fly'){reward('air','空中摄影师',25);if(tracking==='air')tracking='free'}
  if(mode==='car'&&abs(car.position.x)<5&&abs(car.position.z)<6)reward('bridge','驾车跨过双拱桥',15);
  if(goalIndex>=5)reward('story','咖啡送达 · 找到橘猫',50);
  for(const i in journal.stats.wins)if(journal.names[i])reward('job'+i,journal.names[i],i==='3'||i==='6'?65:30);
  if(inducting&&data.onboarding===0&&workPass.allowedD3)nextInduction();
  if(outing&&tracking==='stoneSteps'&&mode==='foot'&&!silk.active&&!lakeTrip.active&&!lift&&range(person.position,way)<way.r){
   if(crossing===2)nextStage();
   else{way=bridgeStop(++crossing);pathGuide.clear();prevMap=-1}
  }
  if(elapsed<.18)return;elapsed=0;
  if(mode==='foot'&&!arrival.active&&!lakeTrip.active&&!silk.active){
   const p=person.position,st=gateNear(p),inside=passport.venue();
   if(st){recordStop(st);if(tracking==='station'+st.id)tracking='free'}
   const a=inside?allBuildings.find(v=>v.id===inside):hitBlock(p.x,p.z);
   if(a&&!arrivals.has(a.id)){
    arrivals.add(a.id);
    try{localStorage.setItem('lakebound.park.visited',JSON.stringify([...arrivals]))}catch{writable=false}
   }
   if(a&&arrivals.has(a.id))reward('block'+a.id,'新足迹 · '+a.id,3);
   for(const q of sightsList())if(range(p,q)<=q.r){
    reward(q.id,q.name,20);
    if(!outing&&!inducting&&tracking===q.id){tracking='free';say('到达 '+q.name+' · 按 E 拍一张纪念照',3.3)}
    if(sightsDone()===sightsList().length)reward('scenic','湖畔风景收藏家',45)
   }
  }
  if(passport.stamps.size>0)reward('stamp','第一枚到馆印章',15);
  if(post.seals.size===3)reward('post','时光邮差',45);
  if(arrivals.size===104)reward('full','104 栋足迹',104)
 }
 function faceRoute(){
  if(mode!=='foot'||!hasGoal()||arrival.active||lakeTrip.active||journal.shooting||paused()||aerial)return;
  pathGuide.update(0,target());
  const p=person.position,n=pathGuide.next;
  if(!n||pathGuide.length<2)return;
  const a=Math.atan2(n[0]-p.x,n[1]-p.z);
  turning={from:yaw,head,to:a,tilt:pitch,t:0};
  $('orient').blur?.()
 }
 function turnStep(dt){
  if(!turning)return;
  if(mode!=='foot'||!hasGoal()||aerial||journal.shooting||arrival.active||lakeTrip.active||pointers.size){turning=null;return}
  const q=turning;
  q.t=Math.min(1,q.t+dt/.33);
  const f=q.t*q.t*(3-2*q.t);
  yaw=q.from+angleDiff(q.to,q.from)*f;
  head=q.head+angleDiff(q.to,q.head)*f;
  pitch=q.tilt+((eyeWalk?.065:.207)-q.tilt)*f;person.rotation.y=head;
  if(q.t===1)turning=null
 }
 let bridgeNotice=false;
 function hud(dt){
  if(typeof booths!=='undefined')booths.tick(dt);
  railHud();notify(dt);
  $('p4').hidden=inducting&&journal.id<0&&!destination&&mode!=='rail'&&!lakeTrip.active;
  let overlay=mode==='rail'||mode==='heli'||lakeTrip.active||journal.id>=0||arrival.active||valet.active;
  $('quickTrail').hidden=overlay||mode!=='foot'||journal.shooting||!!lakeTrip.near||!!destination||!!(tracking&&tracking!=='free');
  $('trailHome').hidden=heli.active||lakeTrip.active||arrival.active;
  $('credit').hidden=arrival.active||!!lakeTrip.active;
  $('orient').hidden=mode!=='foot'||aerial||journal.shooting||!hasGoal()||arrival.active||lakeTrip.active||pathGuide.length<2;
  if(mode==='rail'||mode==='heli'||journal.shooting||valet.active||arrival.active||silk.active){pathGuide.clear();return}
  if(lakeTrip.active){
   $('chapter').textContent='镜桥水湾';
   $('task').textContent=lakeTrip.fishing?'湖畔垂钓':'泛舟水湾';
   $('detail').textContent=lakeTrip.guide||'按 F 结束';
   $('meters').textContent=lakeTrip.fishing?Math.round(100*clamp(lakeTrip.progress||0,0,1))+'%':Math.min(8,lakeTrip.rowed||0).toFixed(1)+' / 8 m';
   pathGuide.clear();return
  }
  const t=target();
  if(!bridgeNotice&&!overlay&&!aerial&&!destination&&(!tracking||tracking==='free')&&!journal.shooting){
   const p=veh().position;
   if(p.x>2&&p.x<21&&Math.abs(p.z)<5.9){
    bridgeNotice=true;say(mode==='car'?'桥东有 7 个展台 · 可在咖啡店前泊车，下车后按 E 看展':'桥头科技展 · 左转看鸿蒙和折叠屏，右转看昇腾和存储',4)
   }
  }
  pathGuide.update(dt,hasGoal()?t:null);
  if(tracking&&journal.id<0&&!destination){
   if(tracking==='free'){
    $('chapter').textContent='自由漫游 · '+arrivals.size+' 栋';
    $('task').textContent='今天还想去哪？';$('detail').textContent='打开任务清单，选择下一站';$('meters').textContent=''
   }else if(t){
    $('chapter').textContent=usesRail()?stopName(linkStop(tracking))+'站 · 乘车接驳':(isProduct(tracking)?'产品体验':'探索中');
    $('task').textContent=t[3];$('detail').textContent=t[4];
    $('meters').textContent=Math.round(pathGuide.length||dist(veh().position,t[0],t[1]))+' m';
    const done=has(tracking);for(let i=1;i<5;i++)$('p'+i).classList.toggle('on',done||i===1)
   }
  }else if(!hasGoal()&&journal.id<0){$('task').textContent='过桥看展，还是湖畔钓鱼？';$('detail').textContent='J 查看任务、展片和积分'}
  if(mode==='foot'&&gateNear(person.position)&&journal.id<0&&(!tracking||tracking==='free'||tracking==='ride'||tracking==='pilot'||tracking.startsWith('station')||usesRail())){
   const a=gateNear(person.position);
   $('task').textContent=a.name+'站 · 站台入口';
   $('detail').textContent=tracking==='pilot'?'按 E 当司机 · F 普通乘车':inducting&&data.onboarding===1?'按 F 乘车，自动预约'+stopName(a.id==='B'?'C':'B')+'站':usesRail()?'按 F 上车，到'+stopName(linkStop(tracking))+'站自动下车':'F 上车，车上点站名预约下车'
  }
  if(mode==='foot'&&vistaAt()&&journal.id<0&&(!(outing||inducting)||vistaAt().id===tracking)){
   const q=vistaAt();
   $('task').textContent=q.name;
   $('detail').textContent=has('photo'+q.id)?'已收录 · 按 E 重新取景':'按 E 取景，回车拍照 +10'
  }
  if(inducting&&journal.id<0&&!destination){
   $('chapter').textContent='新员工报到　'+(data.onboarding+1)+' / 3 · '+inductionNames[data.onboarding];
   for(let i=1;i<=4;i++)$('p'+i).classList.toggle('on',i<=data.onboarding+1);
   if(data.onboarding===2&&vistaAt()?.id===tracking)$('detail').textContent='按 E 取景，回车拍照完成报到';
  }
  if(outing&&tracking===ramble[data.stage]&&journal.id<0&&!destination){
   $('chapter').textContent='湖畔采风　'+(data.stage+1)+' / 4 · '+walkNames[data.stage];
   for(let i=1;i<=4;i++)$('p'+i).classList.toggle('on',i<=data.stage+1);
   if(vistaAt()?.id===tracking)$('detail').textContent='按 E 取景，回车拍照后继续';
  }
  if(mode==='foot'&&productAt())$('detail').textContent=hasReel(productAt().id)?'按 E 直接播放 · 片后可互动':'按 E 体验展台互动';
  if(mode==='foot'&&lakeTrip.near&&journal.id<0)$('detail').textContent='E 抛竿钓鱼 · F 驾船';
  if(destination&&journal.id<0)$('detail').textContent=workPass.requires(destination.a.id)?'到正门按 E 刷卡，再进楼盖章':'到正门记录足迹，走进楼内按 E';
  if(atShow())$('detail').textContent='走到车旁按 E，近看或换车';
  if(workPass.prompt())$('detail').textContent=inducting&&data.onboarding===0&&!workPass.atD3?'报到点在 D3，跟随路标继续前进':'按 E 或点击刷工卡，开门后进入';
  if(tracking==='free'&&journal.id<0&&!destination)for(let i=1;i<=4;i++)$('p'+i).classList.toggle('on',false);
  if(journal.id===3)$('marker').hidden=true
 }
 function map(big,dot,txt){
  for(const a of [...sightsList(),...stalls(),...autos(),...(lakeTrip.targets||[])]){
   if(!big&&range(a,veh().position)>65)continue;
   dot(a.x,a.z,'#193f41',big?7:9);dot(a.x,a.z,has(a.id)?'#79e4bf':'#ffcc60',big?4:6);
   if(big&&a.id==='fold')txt(a.x+8,a.z-18,'桥头科技展')
   if(big&&a.id==='hima')txt(a.x-12,a.z+18,'鸿蒙智行')
   if(big&&a.id==='jiangnan')txt(a.x-7,a.z+25,'临河街')

  }
 }
 function mapClick(x,z){
  for(const a of [...sightsList(),...stalls(),...autos(),...(lakeTrip.targets||[]),...stops.map(stationPoint)])if(range(a,{x,z})<(a.id.startsWith('station')?11:6)){
   follow(a.id.endsWith('Dock')?'fish':a.id);return true
  }
  return false
 }
 const walks=[
  ['lakewalk','湖畔采风 · 三张照片一座桥','坐小火车到水镇，拍临河街，走过石拱桥，再拍 B15 水庭和 E 春笋站旁的叠瀑。',60,'flag'],
  ['induction','新员工报到 · 第一张园区照','到 D3 正门刷工卡，跟着路标去车站按 F。下车后，到水镇临河街按 E 取景，回车拍照。',70,'stamp'],
  ['ride','坐一站小火车','跟着绿箭头到站口，按 F 上车。点下一站预约下车，C 切到靠窗座。',40,'ride'],
  ['parking','体验自动泊车','选享界 S9T 或 S9，驶向月亮桥西或双拱桥东的蓝色 P。空格刹停，松开后按 B。',20,'car'],
  ...waterWalk().map(q=>[q.id,q.name,'B 水镇站下车。'+q.desc,20,'pin']),
  ['swipe','第一次刷工卡','走到 D3 正门，点击刷工卡。走进大堂按 E 盖章。',10,'stamp'],
  ['hima','鸿蒙智行 · 四车同台','从 F 广场站向湖边走，在银色长廊挑一款车，靠近按 E。',20,'car'],
  ['fish','钓到第一条鱼','栈台按 E 抛竿，咬钩再按 E，控制张力直到出现鱼获卡。',35,'fish'],
  ['boat','自己划出 8 米','码头按 F 上船，用方向键划行。F 可返航。',25,'boat'],
  ['clip','蓝色展台 · FreeClip 2','过双拱桥左转找蓝色展台，按 E 看耳夹拆解片。',10,'expo'],
  ['fold','金色展台 · Mate X8','到桥东金色展台看天工铰链，答题再赚 15 积分。',10,'expo'],
  ['router','日照金山 · 华为路由 X3 Pro','在终端展区看透明山峰里的隐藏天线。',10,'expo'],
  ['watch','天青蓝 · HUAWEI WATCH 6','在终端展区唤醒圆形表盘，体验表冠交互。',10,'expo'],
  ['storage','湖绿展台 · Dorado 8000','过双拱桥右转，按 E 看一张照片怎样从闪存读回。',10,'expo'],
  ['ascend','紫蓝展台 · 昇腾 950','在存储展台旁找到 20 台机柜，按 E 看一千多张卡怎么协作。',10,'expo'],
  ['harmony','鸿蒙露天展台 · 终端破亿','过双拱桥左转，找湖边的红色横幅。按 E 看短片，点亮三屏得 30 积分和湖光摄影卡。',10,'expo'],
  ['story','送一杯湖畔咖啡','找到座驾，过桥取单，送到 D3，再去看猫。',50,'coffee'],
  ['air','飞到湖面上空','停机坪按 F 起飞，C 切换镜头，F 返航。',25,'air'],
  ['cat','和橘猫打招呼','到 D3 附近的树荫下，按 E 摸摸它。',10,'stamp'],
  ['car','找回我的车','车辆留在停车处，靠近后按 F 上车。',0,'car'],
  ['bike','骑车看风景','找到湖西的单车，按 F 骑行。',0,'pin']
 ];
 const bonusRows=[['induction','新员工报到','D3 刷卡，乘车，再拍临河街',70],['lakewalk','湖畔采风','按路线过桥并拍下三处风景',60],['quizharmony','一亿台的灯火','在湖畔点亮手机、平板和电脑',30],['stamp','第一枚到馆印章','进入任意大堂按 E 盖章',15],['loop','八站巡游','步行到访全部 8 个站口',80],['scenic','湖畔风景收藏家','游览全部观景点',45],['album','水岸相册','所有观景点各拍一张风景照',30],['post','时光邮差','在 A5、B9、F1 收集三封信',45],['full','全图足迹','走近 104 栋建筑',104]];
 function row(k,name,text,n,sym,index,action,marked,desc=''){
  let done=has(k),active=marked??(!inducting&&!outing&&tracking===k||k==='story'&&!tracking&&!destination&&journal.id<0&&!done);
  return '<button class="outRow'+(active?' focus':'')+'" id="item'+index+'"><i>'+icon(done?'check':sym)+'</i><span><b>'+escape(name)+'</b><small>'+escape(text)+'</small></span><em>'+(done?'已完成':n?'+'+n+' 分':desc)+'<strong>'+(active?'追踪中':action||'指路')+' ›</strong></em></button>'
 }
 function render(){
  $('outCount').textContent=credit+' 积分';$('outStats').textContent='足迹 '+arrivals.size+'/104　·　车站 '+stopsDone()+'/8　·　风景 '+sightsDone()+'/'+sightsList().length;
  $('outSave').textContent=writable?'单人进度保存在当前浏览器':'存储不可用 · 仅本次游戏有效';
  const a=$('outList');let actions=[],html='';
  for(let k of ['walk','cinema','scene','event','memo'])$('out'+k).setAttribute?.('aria-pressed',String(k===tab));
  if(tab==='walk'){
   const here=stopFor(veh().position);
   html='<section class="swingCard"><b>蛛丝飞行　'+skillCount()+' / 2</b><span>'+(freedom?'X 起跳或落地。按住空格连续挂楼，松手抛飞，空中再按接丝。湖西按 T 挑战六环。':'做两件不同的事即可解锁。试试在 D3 刷卡，再进楼盖章。')+'</span></section>'+
    '<div class="outNote">'+(mode==='rail'?'点击线路站名预约下车。':'最近的站口是 '+here.name+'，直线约 '+Math.round(range(veh().position,here))+' 米。选任务后按 Q 对准路线，W 前进。')+'</div>';
   const list=walks.slice();
   if(freedom)list.splice(1,0,['silkRun','湖西穿环 · 计时挑战','在起点按 T。穿过 4 环得铜牌，6 环得银牌。14 秒内全中并完成 3 次完美抛出得金牌。'+(silk.record?' 最佳 '+silk.record.toFixed(2)+' 秒。':''),30,'flag']);
   list.forEach(([k,name,text,n,sym],i)=>{
    if(k==='induction'){
     const s=data.onboarding;
     html+=row(k,name,s>0&&s<3?'已完成 '+s+'/3 · 下一步，'+inductionNames[s]+'。进度会保留。':text,n,sym,i,s===3?'重游':s?'继续':'报到',inducting);
     actions.push(()=>follow(k));return
    }
    if(k==='lakewalk'){
     const stage=data.stage;
     html+=row(k,name,stage>0&&stage<4?'已完成 '+stage+'/4 · 下一步，'+walkNames[stage]+'。进度会保留。':text,n,sym,i,stage===4?'重游':stage?'继续':'出发',outing);
     actions.push(()=>follow(k));return
    }
    let q=go(k),p=veh().position;
    let m=q?Math.round(range(p,q))+' m':'';
    html+=row(k,k==='ride'&&mode!=='rail'?name+' · '+here.name:name,text+(products[k]?.price?'　参考价 '+products[k].price:''),n,sym,i,m||'指路');
    actions.push(()=>follow(k))
   })
  }else if(tab==='cinema'){
   const keys=['harmony','fold','clip','ascend','storage','router','watch'];
   html='<div class="outNote">'+(keys.every(hasReel)?'七部产品片可直接观看。':'未安装影片的展项可直接前往展台。')+'想亲手操作、答题集分，去双拱桥东头找展台。</div>';
   for(const k of keys){
    const key=clipKey(k),[long,short,title,desc]=cuts[key];
    const duration=hasReel(k)?'▶ '+timeLabel(exhibitClips['long-'+key]?long:short):'互动';
    html+='<div class="reelRow"><button id="item'+actions.length+'" class="reelPlay"><span class="reelTime">'+duration+'</span><span><small>'+escape(products[k].short||products[k].name)+'</small><b>'+title+'</b><small>'+desc+'</small></span></button><button class="reelGo" id="item'+(actions.length+1)+'">去展台 ›</button></div>';
    actions.push(()=>hasReel(k)?preview(k):follow(k),()=>follow(k))
   }
  }else if(tab==='scene'){
   html='<div class="outNote">每处初访 +20，按 E 取景，首次拍下地标再得 10 分。科技展馆答对两题 +25。</div>';
   for(const a of sightsList()){
    html+=row(a.id,a.name,a.desc+(has('photo'+a.id)?' 已拍摄。':' 取景 +10。'),20,'pin',actions.length,Math.round(range(veh().position,a))+' m');
    actions.push(()=>follow(a.id))
   }
   for(const [id,title] of [['D7','昇腾超节点'],['C5','华为存储'],['G8','鸿蒙']]){
    const a=allBuildings.find(b=>b.id===id);
    html+=row('fest'+id,id+' · '+title,'从正门进入，按 E 听新闻、看介绍片和答题。',25,'expo',actions.length,'导航',destination?.a===a);
    actions.push(()=>{dismiss();if(journal.id>=0)journal.end();lead(a)})
   }
  }else if(tab==='event'){
   html='<div class="outNote">从当前位置出发。选择新挑战会替换当前目标，首次完成可得积分。</div>';
   journal.names.forEach((n,i)=>{
    html+=row('job'+i,n,journal.tips[i],i===3||i===6?65:30,i===3?'ride':'flag',i,'开始',journal.id===i);
    actions.push(()=>{if(journal.id===i)dismiss();else challenge(i)})
   })
  }else{
   html='<div class="outNote">初始 '+opening+' 分 · 每栋首次到访 +3 分，每个站口 +5 分。积分和展品仅在游戏中使用。</div><div class="outGifts">';
   for(const [k,v] of Object.entries(products)){
    const yes=owned(k),used=k==='clip'?data.wear:k==='fold'?data.photo&&!data.skin:data.skin===k;
    html+='<button id="item'+actions.length+'"><small>'+(yes?'已收藏':k==='harmony'?'点亮获得':v.cost+' 积分')+'</small><b>'+v.name+'</b>'+(v.price?'<small>参考价 '+v.price+'</small>':'')+'<span>'+(yes?k==='clip'?used?'摘下耳夹':'佩戴耳夹':(used?'关闭':'启用')+(v.skin||'地点')+'摄影卡':'指路去展台')+' ›</span></button>';
    actions.push(()=>{if(!owned(k))return follow(k);
     if(k==='clip'){data.wear=!data.wear;avatar.wearClip?.(data.wear)}else{data.skin=k==='fold'||used?'':k;data.photo=!used}
     saveTrail();render()
    })
   }
   html+='</div><h3>特别成就</h3>'+bonusRows.map(([k,title,text,n])=>'<div class="outRecord"><b>'+(has(k)?'✓　':'○　')+title+'</b><small>'+text+' · +'+n+'</small></div>').join('');
   html+='<h3>入账记录</h3>'+Object.values(data.earned).reverse().map(q=>'<div class="outRecord"><span>'+escape(q.title)+'</span><b>+'+q.n+'</b></div>').join('')+'<div class="outRecord"><span>初次见面</span><b>+'+opening+'</b></div>'
  }
  a.innerHTML=html;actions.forEach((fn,i)=>$('item'+i).onclick=fn);
  $('outEnd').textContent=journal.id>=0?'结束挑战':'自由漫游';
  $('outEnd').onclick=()=>follow('free');a.scrollTop=0
 }
 function open(k='walk'){
  if(heli.active||lakeTrip.active||arrival.active||studio||journal.shooting||roadTest.active||reel.active||silk.active)return say('请先结束当前体验再选任务');
  if($('itinerary').open)return close();
  dismiss();tab=k;render();$('itinerary').showModal()
 }
 function close(){if($('showcaseVideo').open)return stopFilm();if($('itinerary').open)$('itinerary').close();stopInputs()}
 function showStudio(dt){
  if(!onShow||$('showcaseVideo').open)return;
  const narrow=innerWidth<780,side=narrow?0:Math.min(424,innerWidth*.4),bottom=narrow?innerHeight*.52:0;
  const w=innerWidth,h=innerHeight,safeH=h-bottom,ratio=(w-side)/safeH;
  const view=booths.view(onShow,ratio,detail);
  cam.fov=2*Math.atan(Math.tan(view.fov*pi/360)*h/safeH*1.12)*180/pi;
  cam.setViewOffset(w,h,side*.5,bottom*.5,w,h);
  cam.position.copy(view.eye);cam.lookAt(view.look);cam.updateMatrixWorld();
  mirror.projectionMatrix.copy(cam.projectionMatrix);
  booths.tick(dt);parkFrame(0);renderWorld()
 }
 function leaveShow(){
  if(!onShow)return;
  stopFilm();onShow='';$('showcase').close();cam.clearViewOffset();
  person.visible=oldHero;$('ui').hidden=false;stopInputs();chase();
  mirror.projectionMatrix.copy(cam.projectionMatrix);repaintWorld=true
 }
 function buy(k){
  if(k==='harmony'||$('showcaseVideo').open||!isProduct(k)||onShow!==k||productAt()?.id!==k||!$('showcase').open||owned(k)||credit<products[k].cost)return false;
  if(!buyConfirm){buyConfirm=true;showPanel('再点一次确认兑换，兑换后余 '+(credit-products[k].cost)+' 分。');return false}
  credit-=products[k].cost;data.bag.push(k);buyConfirm=false;
  if(k==='clip'){data.wear=true;avatar.wearClip?.(true)}else{data.photo=true;data.skin=k==='fold'?'':k}
  saveTrail();showPanel('已收藏。'+products[k].gift);return true
 }
 function answer(k,i){
  if($('showcaseVideo').open||!isProduct(k)||k!==onShow||!$('showcase').open||productAt()?.id!==k||has('quiz'+k))return;
  if(products[k].correct!==i){$('productStatus').textContent='再想一想，答案就在上面的结构说明里。';return}
  reward('quiz'+k,products[k].name+' · 技术小测',15,true);buyConfirm=false;
  showPanel('答对了，已获得 15 积分。')
 }
 // Three source-specific milestones. These totals overlap; they must never be summed.
 const milestones=[
  ['2026.06.12','HarmonyOS 6',66,'手机','6/harmonyos7-hdc'],
  ['2026.09.19','HarmonyOS 6 / 7',85,'平板','9/hc-agentic-era-harmonyos'],
  ['2026.11.24','HarmonyOS 5 / 6 / 7',100,'电脑','11/harmonyos-system']
 ];
 let lightStep=0;
 function lightPuzzle(){
  const won=has('quizharmony'),i=Math.min(2,lightStep),[date,os,n]=milestones[i],lit=lightStep?milestones[lightStep-1][2]:0;
  const lamps=Array.from({length:100},(_,j)=>'<i class="'+(j<lit?'lit':'')+'" style="--lag:'+(j*5)+'ms"></i>').join('');
  const modes=milestones.map(([day,ver,q,label],j)=>'<button id="device'+j+'" '+(j!==lightStep?'disabled':'')+'><i></i>'+label+(j<lightStep?' ✓':'')+'</button>').join('');
  return '<div id="lightsBoard"><div class="outFlex"><b>'+(lightStep===3?'湖畔百灯齐明':date+'　·　'+os)+'</b><span>'+lit+' / 100</span></div><div id="lightsGrid" aria-hidden="true">'+lamps+'</div>'+
   '<div class="outFlex lightsButtons">'+modes+'</div><div id="lampNote" role="status">'+
   (lightStep<3?'点亮'+milestones[i][3]+'，揭开当期设备数。':won?'已点亮 · 湖光摄影卡已收藏':'已点亮')+'</div>'+
   '<div class="dates">'+milestones.map(([day,ver,q,label,slug],j)=>'<a target="_blank" rel="noopener noreferrer" href="https://www.huawei.com/cn/news/2026/'+slug+'">'+day.slice(5)+' · '+(lightStep>j?(q===100?'1 亿':q*100+' 万')+'+':'查看')+' ↗</a>').join('')+'</div></div>'+
   '<small>一灯代表 100 万台。分别采用当期公布的版本范围，各期数据不能相加。三块屏幕代表操作顺序，与各类设备占比无关。</small>'
 }
 function lightUp(i){
  if($('showcaseVideo').open||onShow!=='harmony'||productAt()?.id!==onShow||i!==lightStep||i>2)return;
  const [date,ver,n]=milestones[lightStep++];
  booths.pulse?.(onShow);
  const fresh=lightStep===3&&reward('quizharmony','一亿台的灯火',30,true);
  if(fresh){if(!owned('harmony'))data.bag.push('harmony');data.photo=true;data.skin='harmony';saveTrail()}
  const note=date+'　'+ver+' 突破 '+(n===100?'1 亿':n*100+' 万')+' 台。'+(fresh?' ＋30 积分，已启用湖光摄影卡。':'');
  showPanel(note);
  $('lampNote').textContent=note+(lightStep<3?' 接着点亮'+milestones[lightStep][3]+'。':'');
  if(lightStep<3)$('device'+lightStep).focus?.({preventScroll:true})
 }
 function showPanel(note=''){
  const k=onShow,v=products[k],done=has('quiz'+k),got=owned(k),poor=credit<v.cost,isLight=k==='harmony';
  const url=v.url||'https://consumer.huawei.com/cn/'+v.link+'/',[label,more]=v.extra||['规格',url+'specs/'];
  const after=Object.keys(products).find(id=>!has(id))||Object.keys(products).find(id=>id!==k&&!has('quiz'+id));
  const intro='<div class="outFlex"><small>双拱桥东　 /　体验台 '+v.code+'　·　'+Object.keys(products).filter(has).length+' / '+Object.keys(products).length+' 已到访</small><button id="closeEx">离开　×</button></div>'+
   '<h2>'+v.name+'</h2>'+(v.price?'<a class="listPrice" href="'+v.priceUrl+'" target="_blank" rel="noopener noreferrer"><b>'+v.price+'</b>　大陆发布参考价 · '+v.spec+' ↗</a>':'')+'<div class="outFlex facts">'+v.facts.map(([a,b])=>'<span><b>'+a+'</b><small>'+b+'</small></span>').join('')+'</div>'+
   '<div class="outFlex"><button id="productFilm">▶　重播短片</button>'+(v.pulse?'<button id="showPulse">'+v.pulse+'</button>':'')+'</div><h3>'+v.title+'</h3>';
  const sources='<p>'+v.body+'</p><small>'+(isLight?'统计口径':'结构为原理示意')+'　<a href="'+url+'" target="_blank" rel="noopener noreferrer">华为官网 ↗</a>　<a href="'+more+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a></small>';
  const quiz=()=>'<div id="popQuiz">'+(done?'<b>✓　已完成技术小测 · 15 积分</b>':'<b>'+v.question+'　+15</b><div class="outFlex">'+v.answers.map((s,i)=>'<button id="popAnswer'+i+'">'+s+'</button>').join('')+'</div>')+'</div>';
  const buyArea=()=>'<button id="productBuy" '+(poor||got?'disabled':'')+'>'+(got?'已收入收藏':poor?'需 '+v.cost+' 积分 · 还差 '+(v.cost-credit)+' 分':(buyConfirm?'确认兑换':'兑换藏品')+'　'+v.cost+' 积分')+'</button><small>'+v.gift+(poor&&!got?'　探索新地点或做任务可以加分。':'')+'</small>';
  $('showPanel').innerHTML=intro+(isLight?lightPuzzle()+sources:sources+quiz())+
   '<div id="productStatus" role="status">'+(isLight&&lightStep?'':note)+'</div>'+
   '<div class="outFlex"><b>余额 '+credit+' 积分</b><small>'+(isLight?(done?'湖光摄影卡 · 已解锁':'点亮三屏 +30 分和摄影卡'):'虚拟藏品 · 不涉及支付')+'</small></div>'+
   (isLight?'':buyArea())+(after?'<button id="followNext">下一站　'+(products[after].short||products[after].name)+'　›</button>':'');
  $('closeEx').onclick=leaveShow;$('productFilm').onclick=()=>film(k);
  $('productFilm').hidden=!hasReel(k);
  if(after)$('followNext').onclick=()=>{leaveShow();follow(after)};
  if(v.pulse)$('showPulse').onclick=()=>booths.pulse?.(k);
  if(isLight){
   for(let i=0;i<3;i++)$('device'+i).onclick=()=>lightUp(i);
  }else{
   $('productBuy').onclick=()=>buy(k);
   if(!done)for(let i=0;i<2;i++)$('popAnswer'+i).onclick=()=>answer(k,i)
  }
 }
 function preview(k,brief=false){
  if(!isProduct(k)||onShow||$('showcaseVideo').open)return;
  if(!hasReel(k)){if(!$('itinerary').open)open('cinema');return}
  if(!$('itinerary').open)open('cinema');
  if($('itinerary').open)showCut(k,brief,'返回片单')
 }
 function showCut(k,brief,back){
  const key=clipKey(k),extended=!brief&&!!exhibitClips['long-'+key],id=(extended?'long-':'')+key;
  const [seconds,short,title]=cuts[key];
  const name=extended?(k==='harmony'?title:title+'　·　'+(products[k].short||products[k].name)):products[k].name+'　·　速览';
  playVideo(exhibitClips[id],name+'　'+timeLabel(extended?seconds:short),back,{k,key,id,extended})
 }
 function stopFilm(){
  const v=$('exPlayer');
  v.ontimeupdate=null;v.onloadedmetadata=null;
  $('filmMix').onclick=$('filmCut').onclick=$('filmCC').onclick=null;
  filmText.clear(v);
  if($('showcaseVideo').open){$('showcaseVideo').close();if(onShow)booths.pulse?.(onShow)}
  v.pause?.();v.removeAttribute?.('src');v.load?.();
  if(currentShot){URL.revokeObjectURL(currentShot);currentShot=null}
 }
 function film(k){
  if($('showcaseVideo').open||onShow!==k||!isProduct(k)||!$('showcase').open)return;
  if(!hasReel(k))return;
  showCut(k,false,'看展台互动')
 }
 function feature(){
  if(!exhibitClips.wing||onShow||$('showcaseVideo').open)return;
  if(!$('itinerary').open)open();
  if($('itinerary').open)playVideo(exhibitClips.wing,'掠过练秋湖　·　01′30″','返回任务')
 }
 function playVideo(src,title,back,info=null){
  const v=$('exPlayer'),mix=$('filmMix');stopFilm();lakeVoice.stop();
  const cc=$('filmCC'),cut=$('filmCut'),bar=$('cutChapters'),dialog=$('showcaseVideo');
  const alternate=info&&exhibitClips[info.id+'-score'],hasMix=!!alternate&&src!==alternate;
  filmFocus.bind(v);
  const updateCaptions=filmText.prepare(v,cc,info&&(info.extended?'':'quick-')+info.key);
  const chapters=info?.extended?cuts[info.key][4]:[];
  cut.hidden=!info||!exhibitClips[info.key]||!exhibitClips['long-'+info.key];
  if(!cut.hidden){
   cut.textContent=info.extended?'速览 '+timeLabel(cuts[info.key][1]):(info.k==='harmony'?'历程 ':'拆解 ')+timeLabel(cuts[info.key][0]);
   cut.onclick=()=>showCut(info.k,info.extended,back)
  }
  bar.hidden=!chapters.length;bar.classList.toggle('dates',info?.key==='lights');dialog.classList.toggle('chapters',!!chapters.length);
  bar.innerHTML=chapters.map(([ts,label],i)=>'<button id="jumpCut'+i+'" type="button"><small>'+timeLabel(Math.floor(ts))+'</small>'+label+'</button>').join('');
  chapters.forEach(([ts],i)=>{$('jumpCut'+i).onclick=()=>{v.currentTime=ts;v.play?.()?.catch?.(()=>{})}});
  const markChapter=()=>chapters.forEach(([ts],i)=>$('jumpCut'+i).setAttribute?.('aria-current',String(v.currentTime>=ts&&v.currentTime<(chapters[i+1]?.[0]||Infinity))));
  v.ontimeupdate=markChapter;
  let score=false;
  mix.hidden=!hasMix;mix.textContent='仅配乐';
  mix.onclick=hasMix?()=>{
   const t=v.currentTime||0,resume=!v.paused;
   score=!score;mix.textContent=score?'听讲解':'仅配乐';
   v.pause?.();
   if(currentShot){URL.revokeObjectURL(currentShot);currentShot=null}
   loadCut(score?alternate:src,t,resume)
  }:null;
  $('videoTitle').textContent=title;$('filmQuit').textContent=back+'　×';$('filmQuit').setAttribute?.('aria-label',back);
  $('showcaseVideo').setAttribute?.('aria-label',title);
  $('showcaseVideo').showModal();loadCut(src,0,true);
  function loadCut(src,t,resume){
  if(src.startsWith('data:')&&typeof URL!=='undefined'&&URL.createObjectURL){
   let bytes=Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0));src=currentShot=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))
  }
  v.onloadedmetadata=()=>{updateCaptions();markChapter()};v.src=src;v.currentTime=t;markChapter();
  if(resume)v.play?.()?.catch?.(()=>{if($('showcaseVideo').open&&v.src===new URL(src,location.href).href)$('videoTitle').textContent='按播放键观看 · '+title})
  }
 }
 function enter(){
  if(onShow||!prompt())return;
  if(tracking==='pilot'&&gateNear(person.position)){
   journal.start(3);return
  }
  if(atShow()){
   motorShow.enter();
   if(studio){reward('hima','参观鸿蒙智行车展',20);if(tracking==='hima')tracking='free'}
   return
  }
  const v=vistaAt();if(v)return journal.cameraOpen(v);
  const a=productAt();if(!a)return;
  stopInputs();oldHero=person.visible;person.visible=false;onShow=a.id;lightStep=0;detail=true;buyConfirm=false;
  pathGuide.hide();$('ui').hidden=true;$('widen').textContent='看完整展台';
  const fresh=reward(a.id,'初识 '+products[a.id].name,10,true);
  if(tracking===a.id)tracking='free';
  showPanel(fresh?'首次体验，已获得 10 积分。':'');
  $('showcase').showModal();$('showPanel').scrollTop=0;film(a.id)
 }
 function photograph(src){
  const style=products[data.skin];if(!data.photo||(!style&&!owned('fold')))return src;
  let p=veh().position,d=districtAt(p.x,p.z);
  const image=document.createElement('canvas'),w=image.width=src.width,h=src.height,m=Math.ceil(w*.084);
  image.height=h+m;const g=image.getContext('2d');
  g.drawImage(src,0,0);g.fillStyle=style?.shade||'#f7f5eb';g.fillRect(0,h,w,m);
  g.fillStyle=style?.ink||'#173f40';g.font='600 '+w*.03+'px Microsoft YaHei';g.fillText('练秋湖　·　'+d.name+'站',w*.038,h+m*.64);
  g.textAlign='right';g.font='600 '+w*.016+'px system-ui';g.fillText((style?.mark||'LAKEBOUND')+'   /   '+new Date().toLocaleDateString('zh-CN'),w*.96,h+m*.6);
  return image
 }
 function init(){
  const sheet=document.createElement('style');sheet.textContent=/*TRAILCSS*/;document.head?.append(sheet);
  $('quest').insertAdjacentHTML?.('beforeend','<div id="trailHome"><button id="trailOpen">'+icon('flag')+' 任务清单 <kbd>J</kbd></button><button id="orient" hidden title="对准前方路标，按 W 前进">转向 <kbd>Q</kbd></button><button id="credit" aria-label="查看我的积分和收藏"></button></div><div id="quickTrail">'+[['ride','坐小火车'],['fish','钓鱼'],['expo','桥头看展']].map(([k,n])=>'<button id="quick'+k+'">'+icon(k)+n+'</button>').join('')+'</div>');
  $('ui').insertAdjacentHTML?.('beforeend','<section hidden id="unlockBadge" role="status">'+icon('star')+'<b id="unlockName"></b><span id="unlockPts"></span></section><section hidden id="trainGuide"><div class="outFlex"><b id="railNow"></b><small id="railPlan"></small></div><div id="trainLine"></div></section>');
  document.body.insertAdjacentHTML?.('beforeend',
   '<dialog id="itinerary" aria-labelledby="outHeading"><div id="outCover"><div class="outFlex"><h2 id="outHeading">探索练秋湖</h2><button type="button" id="outFilm" aria-label="播放九十秒短片，掠过练秋湖"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1.7Q3 .5 4.3 1.2L14 7.2Q15 8 14 8.8L4.3 14.8Q3 15.5 3 14.3Z"/></svg>看短片<span>90 秒</span></button><button id="outClose" aria-label="继续漫游">继续漫游　×</button></div><div class="outFlex"><span id="outStats"></span><b id="outCount"></b></div></div>'+
   '<nav>'+[['walk','任务'],['cinema','看展片'],['scene','风景与展馆'],['event','挑战'],['memo','我的收藏']].map(([k,n])=>'<button id="out'+k+'">'+n+'</button>').join('')+'</nav><div id="outList"></div>'+
   '<footer><button id="outEnd"></button><button id="outMap">地图</button><button id="outBook">手记与影片</button><small id="outSave"></small></footer></dialog>'+
   '<dialog id="showcase" aria-label="产品体验台"><button id="widen">看完整展台</button><section id="showPanel"></section></dialog>'+
   '<dialog id="showcaseVideo" aria-label="产品短片"><div class="outFlex"><b id="videoTitle"></b><button id="filmCut" type="button" hidden></button><button id="filmCC" aria-pressed="false" hidden>字幕</button><button type="button" id="filmMix" hidden>仅配乐</button><button id="filmQuit">看展台互动　×</button></div><video id="exPlayer" controls playsinline preload="none"></video><div id="cutChapters" hidden></div></dialog>');
  for(const [name,key] of [['TownGate','canal'],['Parking','parking'],['Falls','falls'],['Town','jiangnan'],['Isle','waterisle'],['Motor','hima'],['Expo','expo']])$('map'+name).onclick=()=>follow(key);
  $('orient').onclick=faceRoute;$('trailOpen').onclick=()=>open();$('credit').onclick=()=>open('memo');$('outClose').onclick=close;
  for(let k of ['walk','cinema','scene','event','memo'])$('out'+k).onclick=()=>{tab=k;render()};
  for(const k of ['ride','fish','expo'])$('quick'+k).onclick=()=>follow(k);
  $('outBook').onclick=()=>{close();journal.show()};$('outMap').onclick=()=>{close();mapToggle()};
  $('widen').onclick=()=>{detail=!detail;$('widen').textContent=detail?'看完整展台':'看产品特写'};
  $('outFilm').hidden=!exhibitClips.wing;$('outFilm').onclick=feature;
  $('exPlayer').onplaying=()=>{$('videoTitle').textContent=$('videoTitle').textContent.replace(/^按播放键观看 · /,'')};
  $('filmQuit').onclick=stopFilm;$('exPlayer').onended=stopFilm;
  $('showcaseVideo').oncancel=e=>{e.preventDefault();stopFilm()};
  $('showcase').oncancel=e=>{e.preventDefault();leaveShow()};
  $('exPlayer').onerror=()=>{if($('showcaseVideo').open)$('videoTitle').textContent='影片未加载，请返回重试'};
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&$('showcaseVideo').open)$('exPlayer').pause?.()});
  window.lakeCatch=o=>{if(o?.weight>0){reward('fish','初次收获 · '+o.kind,35);if(tracking==='fish')tracking='free'}};
  window.lakeRow=o=>{if(o?.distance>=8){reward('boat','泛舟水湾 · 8 米',25);if(tracking==='boat')tracking='free'}};
  window.lakeNavigate=a=>{follow('fish');if(a)way=a};
  avatar.wearClip?.(owned('clip')&&data.wear);
  for(const i in journal.stats.wins)if(journal.names[i])reward('job'+i,journal.names[i],i==='3'||i==='6'?65:30,true);
  saveTrail()
 }
 return {init,swingPrize,feature,preview,previewHarmony:()=>preview('harmony'),faceRoute,turnStep,open,close,follow,challenge,clear,goal,tick,hud,hasGoal,board,exit,reserve,map,mapClick,noteQuiz,enter,prompt,studio:showStudio,photograph,
  scenicPhoto(a){
   if(a!==vistaAt())return;
   if(!reward('photo'+a.id,'风景照 · '+a.name,10))say('已拍摄 · '+a.name);
   if(outing&&a.id===tracking)nextStage();
   else if(inducting&&data.onboarding===2&&a.id==='jiangnan')nextInduction();
   if(sightsList().every(q=>has('photo'+q.id)))reward('album','水岸相册',30)
  },
  visit(a){
   reward('block'+a.id,'新足迹 · '+a.id,3);
   if(!outing&&!inducting&&journal.id<0&&!(a.id==='H1'&&goalIndex===2||a.id==='D3'&&goalIndex===3))tracking='free'
  },
  kitty(){reward('cat','橘猫朋友',10);if(tracking==='cat')tracking='free'},
  swipe(id){reward('swipe','第一张工卡 · '+id,10);if(inducting){if(id==='D3'&&data.onboarding===0)nextInduction()}else if(tracking==='swipe')tracking='free'},
  get skillCount(){return skillCount()},get unlocked(){return freedom},
  get opened(){return !!($('itinerary').open||onShow)},get shopOpen(){return !!onShow},get tracking(){return tracking},get balance(){return credit},get wantsRail(){return tracking==='ride'||tracking==='pilot'||tracking.startsWith('station')||usesRail()}}
})();
