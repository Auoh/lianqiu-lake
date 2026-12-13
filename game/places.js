// Public place references are deliberately separate from the fictional mission graph.
// The eight station labels come from LQ-104. See sources-places.md for evidence.
const campusPlaces=(()=>{
 const names=Object.freeze({A5:'秋湖荟',B9:'箐浦荟',F1:'练秋阁',F12:'星光咖啡厅'});
 const listed=new Set(['G1','G2','F11']);
 const stationNames=['孔桥','水镇','中央','彩虹桥','春笋','广场','红豆','贝壳'];
 const sources=[
  ['华建集团环境院 · B 区水镇与 E 区山涧','https://m.thepaper.cn/baijiahao_30276510'],
  ['上观新闻 · 水镇岛上的苏式园林','https://m.jfdaily.com/wx/detail.do?id=942805'],
  ['青浦区 · E 组团建设记录','https://www.shqp.gov.cn/shqp/jjfz2/20230215/1094855.html'],
  ['华为 · 园区地图','https://e.huawei.com/marketingcloud/pep/asset/20000001/Material/a30ef6db34a6498d9f3a856eab37ebfa/M3T1A669N1172496567271170099/%E4%B8%8A%E6%B5%B7%E5%8D%8E%E4%B8%BA%E7%BB%83%E7%A7%8B%E6%B9%96%E7%A0%94%E5%8F%91%E4%B8%AD%E5%BF%83-%E5%9C%B0%E5%9B%BEto%20G2.pdf#page=2'],
  ['中铁四局 · 八站双向','https://www.crec4.com/content-2141-36315-1.html'],
  ['上海院 · 山顶与水镇','https://www.sohu.com/a/917539392_121123902'],
  ['赛事日程 · 场所名称','https://finals.ucup.ac/schedule/'],
  ['青浦区 · 八个组团','https://www.shqp.gov.cn/prog/gzgzdt/20240719/1179952.html'],
  ['复旦大学 · 园区参访','https://www.xyfw.fudan.edu.cn/dd/49/c39286a712009/page.htm']
 ];
 function placename(a){
  if(names[a.id])return names[a.id];
  if(a.id==='H1')return '湖畔咖啡（游戏）';
  if(a.id==='D3')return '研发大堂（游戏）';
  return a.hall?.rich?a.hall.title+'（游戏）':'游戏点位'
 }
 function mount(){
  const host=$('campusGuide'),region=$('placeList'),nav=$('placeZones');
  if(!host||!region||!nav)return;
  const notes=[
   ['山顶聚落','地上单体 11 栋。A9 塔楼高 77.5 米。塔身和站上观景餐厅按公开资料推演，完整山地高差未还原。','highpoint','A9 塔楼'],
   ['水镇站 · 江南水乡','实景里，水从餐厅下方跌入中轴河道，沿河可见拱桥、廊道和庭院。岛上有苏式园林。游戏以 B 区 15 栋地上单体为参照，沿水巷可走到 B15 岛旁。临河街是游戏路标，桥位和庭院尺寸为推演。','jiangnan','沿水巷去石拱桥'],
   ['中央站','施工资料列出 6 栋单体及 1 栋门卫室。中央站可换乘小火车，C5 存储展馆为游戏设定。','stationC','中央站入口'],
   ['大学院落','地上单体 14 栋。实景以研发楼和实验室为主。D3 刷工卡和 D7 昇腾体验为游戏内容。','swipe','D3 体验刷卡'],
   ['春笋站 · 林间叠瀑','设计团队称 E 组团为「森林小镇」。实景为人造山丘上的研发楼群，有 12 栋地上单体，山涧跌水全长约 510 米。游戏表现了其中一段，山下车库未还原。找江南水巷请选 B 水镇站。','falls','去看林间叠瀑'],
   ['临水广场','施工资料列出 14 栋单体。实际街区围绕临水广场展开。七个展台及四车联展为游戏活动。','hima','鸿蒙智行车展'],
   ['红豆站','施工资料列出 25 栋单体。红砖街区与拱形窗为造型推演。G8 鸿蒙体验为游戏内容。','stationG','红豆站入口'],
   ['贝壳站','能核实贝壳站和临水地块。地上单体总数未确认。实际 H 区更靠湖内，游戏在岸边设置站台。','stationH','贝壳站入口']
  ];
  const selected=$('routeSketch');
  const highlight=atlas.mount(selected);
  const format=a=>'<button type="button" data-place="'+a.id+'"><b>'+a.id+'</b><span>'+placename(a)+'</span></button>';
  const focus=allBuildings.filter(a=>names[a.id]);
  $('placeNamed').innerHTML=focus.map(format).join('');
  $('placeRefs').innerHTML=sources.map(([title,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>').join('');
  function choose(i){
   nav.innerHTML=stops.map((s,n)=>'<button type="button" data-zone="'+n+'" aria-pressed="'+(n===i)+'">'+s.id+' '+s.name+'站</button>').join('');
   const z=stops[i],next=stops[(i+1)%8],prev=stops[(i+7)%8];
   const [title,body,key,label]=notes[i];
   highlight(i);
   $('zoneStory').textContent=body;
   const b=$('zoneWalk');b.textContent=label+'　›';b.onclick=()=>{host.open=false;trail.follow(key)};
   $('zoneRide').textContent='导航至'+z.name+'站';
   $('zoneRide').onclick=()=>{host.open=false;trail.follow('station'+z.id)};
   $('placeAbout').textContent=z.id+' 区 · '+title+'　/　'+z.blocks.length+' 个游戏点位　·　邻站 '+prev.name+'、'+next.name;
   region.innerHTML=z.blocks.map(format).join('');
   const numbers=z.blocks.map(a=>a.id).filter(k=>listed.has(k));
   $('placeNote').textContent=numbers.length?numbers.join('、')+' 在赛事日程中出现，楼宇专名待核。':'';
  }
  host.onclick=e=>{
   const btn=e.target.closest?.('button');
   if(!btn)return;
   if(btn.dataset.zone!==undefined){
    const i=Number(btn.dataset.zone);choose(i);
    return
   }
   const a=allBuildings.find(b=>b.id===btn.dataset.place);
   if(a){lead(a);if(destination?.a===a)host.open=false;else $('placeNote').textContent='暂时无法定位该入口，请先移动附近车辆。'}
  };
  choose(1)
 }
 return Object.freeze({names,stationNames:Object.freeze(stationNames),placename,mount})
})();

