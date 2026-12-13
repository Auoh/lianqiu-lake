// Train-local detailing and passenger information. No DOM or network dependency.
// The timetable and direction always come from runTrain, including the driver's
// variable-speed mode and a passenger jumping ahead to a platform departure.
const wayfinding=(()=>{
 let ready=false,last='',display,litDoors,displayGroup,routePanel;
 const english=a=>railEnglish[a.id],next=railNext;
 const gold=0xc39757,dark=0x193233,ivory=0xf2deba;
 function init(){
  if(ready)return;
  ready=true;display=texture(960,192,()=>{});
  const material=basic(0xffffff,{map:display});
  litDoors=basic(0xd5a447);
  displayGroup=group(train);displayGroup.name='Passenger information and cabin fittings';
  const saved=root;root=displayGroup;
  // All six outward-facing signs share one texture. Each rigid car follows
  // its own track tangent, so the signs live in its local reference frame.
  routePanel=texture(704,144,()=>{});
  const routeMat=basic(0xffffff,{map:routePanel});
  for(const {o,offset} of articulated){
   const d=Math.sign(offset);
   function outside(w,h,x,y,z,angle){
    const m=mesh(o,new T.PlaneGeometry(w,h),routeMat,x,y,z);
    m.rotation.y=angle;m.name='Train / destination';
   }
   outside(1.195,.233,0,3.341,offset+d*6.32,d>0?0:pi);
   for(const s of [-1,1])outside(1.532,.271,1.406*s,1.352,offset-d*3.08,s*pi/2);
  }
  // Travel direction is +Z. Only the -X doors open at the platforms.
  const monitor=(x,y,z,width,height,angle)=>{
   const screen=mesh(displayGroup,new T.PlaneGeometry(width,height),material,x,y,z);
   screen.rotation.y=angle;screen.name='Live stop display';return screen
  };
  for(const k of [-1,1]){
   // Suspended double-sided displays. Adjacent loops hang at ±2.64.
   const z=k*2.236;
   box(0,2.992,z,1.308,.297,.084,dark);
   box(0,3.15,z,1.332,.035,.10,gold);
   for(const side of [-1,1]){
    box(.431*side,3.252,z,.034,.211,.034,gold);
    box(.431*side,3.319,z,.095,.051,.081,dark);
    box(.431*side,3.309,z,.132,.011,.113,gold);
    monitor(0,2.991,z+side*.046,1.26,.252,side<0?pi:0);
   }
   // Recessed bi-colour pilot lights, wood casings and stainless grab rails.
   const doorZ=k*3.28;
   for(const s of [-1,1]){
    box(1.14*s,3.232,doorZ,.066,.178,1.457,0x3b3026);
    box(1.096*s,3.232,doorZ,.025,.122,1.354,dark);
    monitor(1.079*s,3.232,doorZ,1.323,.243,-s*pi/2);
    box(1.147*s,3.119,doorZ,.091,.043,1.468,gold);
    for(const d of [-1,1]){
     const frameZ=doorZ+.742*d;
     for(const h of [1.216,1.294,2.412,2.955,3.138])pole(.945*s,h,frameZ,.043,.042,0x6f5536);
     box(.947*s,1.382,frameZ,.112,.159,.081,0x564331);
     box(.947*s,1.383,frameZ,.117,.081,.086,0xcaa868);
     box(.946*s,2.711,frameZ,.055,.486,.066,0x805232);
     box(1.021*s,1.143,doorZ+d*.79,.655,.024,.046,0xe3b654);
    }
    // Non-slip threshold and clear aisle markings, clear of the moving leaf.
    for(let i=-4;i<5;i++){
     box(1.222*s,1.164,doorZ+i*.169,.196,.012,.021,0x533a26);
     if(s<0)box(1.095*s,3.123,doorZ+i*.116,.03,.021,.088,0xffffff,litDoors)
    }
    for(const row of [0,1])for(const d of [-1,1]){
     const u=.45+.219*row;
     beam([s*u,1.157,doorZ+d*.164],[s*(u+.121),1.157,doorZ],.023,.029,0xe0c599)
    }
   }
   // Glazed exterior vehicle number plaques either side of the passageway.
   for(let s of [-1,1]){
    const pz=4.957*k;
    box(1.404*s,1.433,pz,.028,.175,.47,dark);
    box(1.422*s,1.433,pz,.011,.159,.444,gold);
    box(1.431*s,1.433,pz,.008,.139,.425,0x2d4141);
    for(let j=-2;j<=2;j++)box(1.438*s,1.436,pz+j*.057,.006,.053,.031,ivory)
   }
  }
  for(const s of [-1,1]){
   // Oak parcel shelves with brass tubing above non-door windows. No glass
   // geometry crosses the seated camera or the clear width of the aisle.
   for(const [z,len] of [[0,4.64],[-5.105,1.67],[5.105,1.67]]){
    box(s*.918,3.093,z,.056,.059,len,gold);
    box(s*1.051,3.085,z,.246,.037,len,0x7d5133);
    box(s*.923,3.129,z,.038,.038,len,0xe7c480);
    for(let end of [-1,1]){
     const v=z+(len*.5-.082)*end;
     beam([1.173*s,3.281,v],[.918*s,3.104,v],.032,.034,0x91632d);
     box(s*.978,3.121,v,.156,.089,.029,gold)
    }
   }
   // Luggage tag and a folded fabric holdall on a shelf, away from doors.
   const u=.994*s,v=s===1?1.319:4.868;
   box(u,3.183,v,.172,.154,.435,s>0?0x7b5b42:0x455653);
   for(const d of [-1,1]){
    box(u,3.186,v+d*.135,.182,.163,.029,0x573822);
    box(u-s*.096,3.204,v+d*.135,.012,.036,.036,0xbd9459);
    box(u,3.262,v+d*.071,.028,.059,.027,0x463526)
   }
   box(u,3.301,v,.031,.027,.166,0x463526);
   box(u-s*.096,3.183,v+.055,.011,.078,.048,ivory)
  }
  flush();root=saved;
  displayGroup.traverse(o=>{o.castShadow=false});
  tick(0)
 }
 function tick(){
  if(!ready)return;
  // Moving material is only visible close to the centre coach. No ticking
  // wall clock, no repaint while the train is on a different part of the map.
  displayGroup.visible=mode==='rail'||cam.position.distanceToSquared(train.position)<58*58;
  const a=stops[trainIndex],b=next(a),at=station(),t=clock%legTime;
  // A platform observer can see a cab before the cabin interior is loaded.
  // Refresh only on station / departure changes, including reverse trips.
  const title=(at?'停靠 ':'开往 ')+(at?a:b).name+'站';
  if(title!==routePanel.name){
   const p=routePanel.image.getContext('2d');
   p.fillStyle='#101c1e';p.fillRect(0,0,704,144);
   p.textAlign='center';p.textBaseline='middle';p.font='bold 107px "Microsoft YaHei",sans-serif';
   p.fillStyle=at?'#ffe196':'#c1ffdb';p.fillText(title,352,75,652);
   routePanel.name=title;routePanel.needsUpdate=true;
  }
  if(!displayGroup.visible)return;
  const closing=at&&(t>stopTime-.92);
  const phase=clamp((t-stopTime)/(legTime-stopTime),0,1);
  const progress=phase*phase*(3-2*phase),step=Math.floor(progress*20);
  const key=[a.id,at,closing,step,travelSign].join('/');
  if(key===last)return;
  last=key;
  const c=display.image.getContext('2d'),s=at?a:b;
  const mint='#a6f5ca',amber='#ffd692',paper='#fff6e0';
  const marker=closing?'#ff9072':at?mint:amber;
  function text(str,x,y,px,maxW,col=paper){
   c.fillStyle=col;c.font='600 '+px+'px "Microsoft YaHei",sans-serif';c.fillText(str,x,y,maxW)
  }
  c.fillStyle='#0c2428';c.fillRect(0,0,960,192);
  c.textAlign='left';c.textBaseline='middle';
  text(closing?'即将关门':at?'停靠':'下一站',25,53,48,211,marker);
  text(s.id+'  '+s.name+'站',268,51,64,420);
  text(english(s)+' Station',269,112,32,400,marker);
  text(at?'下一站 '+b.name:travelSign>0?'左侧开门':'右侧开门',688,54,39,257,marker);
  text(at?'停稳按 F 下车':'环湖小火车',690,108,30,249);
  const x=i=>55+i*121;
  c.fillStyle='#678686';c.fillRect(55,156,847,5);
  // Rotate the eight-stop strip so the current and next letter remain
  // neighbours even at H → A. No extra stop appears at the seam.
  for(let i=0;i<8;i++){
   const st=stops[(trainIndex+i*travelSign+8)%8],col=i===0?mint:i===1?amber:'#9fbbbb';
   c.fillStyle='#0c2428';c.fillRect(x(i)-18,140,36,42);
   text(st.id,x(i)-12,159,34,29,col)
  }
  c.fillStyle=marker;c.fillRect(x(0)+18,155,step/20*85,7);
  c.beginPath();c.arc(x(0)+18+step/20*85,158,8,0,2*pi);c.fill();
  display.needsUpdate=true;litDoors.color.set(at?marker:'#815637');
  displayGroup.userData.railState={current:a.id,next:b.id,stopped:at,closing}
 }
 return {init,tick,english,next,get status(){return displayGroup?.userData.railState}}
})();

