// Label centres read from Huawei's public G2 wayfinding sheet, page 2,
// rendered at 1800 px width. Image space only, never real-world navigation.
const atlas=(()=>{
 const stations=[[1243,507],[1403,677],[955,674],[660,604],[333,682],[151,466],[763,444],[1094,525]];
 // Only legible labels are indexed. A blank slot does not mean a missing building.
 const labels={
  A:{3:[1356,456],4:[1337,370],5:[1284,370],6:[1227,365],7:[1159,369],8:[1135,399],9:[1179,431]},
  B:{1:[1443,579],2:[1482,644],4:[1381,728],5:[1302,755],6:[1333,796],7:[1374,796],8:[1508,807],9:[1534,741],10:[1616,691],11:[1614,616],12:[1510,563],13:[1633,741],14:[1755,801],15:[1375,610]},
  C:{1:[956,774],2:[1025,828],3:[1156,795],5:[1038,730]},
  D:{1:[813,793],2:[858,733],4:[756,638],6:[617,604],7:[567,722],8:[637,727],9:[547,742],10:[617,793],11:[691,795],12:[755,795],14:[696,735]},
  E:{3:[278,695],4:[280,743],6:[205,691],7:[160,740],8:[183,804],9:[261,816],10:[330,815],11:[390,815],12:[411,748]},
  F:{2:[188,501],3:[225,475],4:[303,497],5:[263,532],6:[317,563],7:[362,550],8:[409,451],9:[389,363],10:[350,362],11:[329,427],13:[218,317],14:[218,381]},
  G:{1:[730,515],2:[814,510],4:[917,517],6:[965,485],7:[921,465],9:[823,461],10:[815,402],11:[866,415],12:[924,383],13:[878,361],14:[814,345],15:[761,369],16:[715,346],17:[648,356],18:[579,363],19:[604,399],20:[660,400],22:[747,472],23:[697,471],24:[590,507],25:[681,495]},
  H:{1:[1037,546],2:[1003,559],3:[986,620],4:[1087,601],5:[1126,601],6:[1194,599],7:[1128,550]}
 };
 const marks=Object.entries(labels).flatMap(([zone,list])=>Object.entries(list).map(([num,p])=>[zone+num,p]));
 // Sketch the bends as eight independent legs so the selected station can
 // illuminate its departing section without changing the in-game track.
 const legs=[
  'C1390 507 1456 560 1403 677',
  'C1366 749 1312 774 1254 712 Q1235 696 1207 696 L1043 696 Q980 696 955 674',
  'C866 580 803 625 660 604',
  'C588 538 547 653 475 697 Q408 718 333 682',
  'C292 668 172 567 151 466',
  'Q165 330 275 330 H382 Q476 330 556 408 Q591 441 655 441 L763 444',
  'H864 Q934 437 981 489 Q1029 537 1094 525',
  'Q1134 495 1170 500 L1243 507'
 ];
 const lake='M297 451 Q470 485 520 392 L623 482 Q679 551 747 546 H826 Q903 550 964 613 Q1027 678 1112 636 Q1164 636 1190 604 L1266 526 Q1310 589 1434 513 L1453 531 Q1368 581 1428 671 L1304 752 Q1250 707 1165 700 L994 704 Q890 617 814 611 L674 612 Q623 545 563 592 L480 676 Q433 718 385 669 L313 626 L389 540 Z';
 const project=(x,z)=>[Math.round(900+z*1.51),Math.round(574-x*.94)];
 function layout(live){
  if(!live)return {points:stations,buildings:marks,edges:legs,water:lake};
  const water=[];
  for(const s of [1,-1])for(let k=-550;k<=550;k+=10)water.push(project(s*bank(s,k*s),k*s));
  return {
   points:stops.map(a=>project(a.x,a.z)),
   buildings:allBuildings.map(a=>[a.id,project(a.x,a.z)]),
   edges:stops.map((_,i)=>'L'+Array.from({length:56},(_,j)=>project(...track(i,(j+1)/56))).join(' ')),
   water:'M'+water.join(' L')+' Z'
  }
 }
 function mount(host){
  let live=false,index=1;
  const km=(stops.reduce((total,_,i)=>total+legLength(i),0)/1000).toFixed(2);
  const reference=$('atlasPublic'),game=$('atlasGame');
  function render(){
   const {points,buildings,edges,water}=layout(live);
   const dots=buildings.map(([id,[x,y]])=>
    '<circle data-mark="'+id+'" cx="'+x+'" cy="'+y+'" r="9" class="atlasMark"><title>'+id+(live?' · 游戏点位':' · 导览图楼号')+'</title></circle>').join('');
   const lines=edges.map((edge,i)=>'<path data-leg="'+i+'" d="M'+points[i]+' '+edge+'"/>').join('');
   const anchors=points.map(([x,y],i)=>{
    const dy=i>0&&i<5?1:-1;
    const dx=live?0:[58,49,7,0,0,35,0,-37][i];
    return [Math.max(103,Math.min(1697,x+dx)),y+dy*89]
   });
   const stopsSVG=points.map(([x,y],i)=>
    '<path d="M'+x+' '+y+'L'+anchors[i]+'" fill="none" stroke="#f7edd6" stroke-width="3"/>'+
    '<circle data-stop="'+i+'" cx="'+x+'" cy="'+y+'" r="13" fill="#133d40" stroke="#fff6e5" stroke-width="5"/>').join('');
   const bridge=live?spans.map(z=>{const x=project(0,z)[0];return 'M'+x+' 532v84'}).join(' '):'M898 846 C890 719 935 631 997 535 Q1038 485 1034 302';
   host.innerHTML='<svg aria-hidden="true" viewBox="0 250 1800 648" preserveAspectRatio="none">'+
    '<path d="'+water+'" fill="#286466"/><path d="'+bridge+'" fill="none" stroke="#84bbb2" opacity=".55" stroke-width="17"/>'+
    dots+'<g stroke="#e7ad6a" fill="none" stroke-linejoin="round" stroke-width="7">'+lines+'</g>'+stopsSVG+'</svg>'+
    anchors.map(([x,y],i)=>'<button type="button" data-zone="'+i+'" style="left:'+x/18+'%;top:'+(y-250)/6.48+'%"><b>'+stops[i].id+'</b> '+stops[i].name+'</button>').join('');
   reference.setAttribute?.('aria-pressed',String(!live));game.setAttribute?.('aria-pressed',String(live));
   $('atlasScale').textContent=live?'游戏轨道　'+km+' 公里':'公开线路　4.23 公里';
   $('atlasLegend').textContent=live?'按游戏坐标绘制 · '+buildings.length+' 个导航点':'导览图示意 · 已辨认 '+buildings.length+' 个楼号';
   highlight(index)
  }
  function highlight(i){
   index=i;
   for(const button of host.querySelectorAll?.('button')||[])button.setAttribute('aria-pressed',String(+button.dataset.zone===i));
   for(const dot of host.querySelectorAll?.('[data-mark]')||[])dot.classList.toggle('chosen',dot.dataset.mark[0]===stops[i].id);
   for(const path of host.querySelectorAll?.('[data-leg]')||[])path.classList.toggle('chosen',+path.dataset.leg===i);
   for(const pin of host.querySelectorAll?.('[data-stop]')||[])pin.classList.toggle('chosen',+pin.dataset.stop===i);
   const s=stops[i],total=Object.keys(labels[s.id]).length;
   $('atlasCount').textContent=s.id+' 区　'+total+' 个可辨楼号 / '+s.blocks.length+' 个游戏点位';
  }
  reference.onclick=()=>{if(live){live=false;render()}};
  game.onclick=()=>{if(!live){live=true;render()}};
  render();
  return highlight
 }
 return {mount,layout,labels}
})();
