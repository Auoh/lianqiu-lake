// Campus EMU · fresh end cars, real cab point of view, manual and automatic services.
const conductor=(()=>{
 const red=0xed271e,coal=0x20282b,alloy=0xc6c8c3,cream=0xffe5a7,ivory=0xf5e7d2;
 const cab=articulated.find(o=>o.offset>0).o;
 const lastRoot=root;
 let lever;
 const readout=texture(640,160,()=>{}),gaugeMat=basic(0xffffff,{map:readout});
 const roofSide=new T.CylinderGeometry(1,1,1,16,1,false,-pi/2,pi);
 roofSide.rotateX(-pi/2);
 const lightSteel=new T.MeshPhongMaterial({specular:0x787672,shininess:29});
 const windshield=basic(0x7db9c5,{transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide});
 const outerPane=new T.MeshPhongMaterial({color:0x7494a1,transparent:true,opacity:.41,depthWrite:false,specular:0xaccdd4,shininess:46});
 // Narrow laminated panes with a dark edge seal and a brighter reflected sky.
 // Keep tint in object coordinates so the highlights do not swim on bends.
 const pane=new T.BoxGeometry(1,1,1,1,6,7),panePos=pane.attributes.position,colors=[];
 const paleGlass=new T.MeshPhongMaterial({vertexColors:true,specular:0x837f78,shininess:54});
 for(let k=0;k<panePos.count;k++){
  const y=panePos.getY(k)+.5,u=panePos.getZ(k)+.5;
  const edge=(u<.04||u>.96)?.34:1;
  const sky=.24+y+.67*Math.exp(-((y-.73+.24*u)**2)*51);
  const value=sky*edge*(.98+.17*sin(u*11-y*5)+.124*cos(u*17+y*7));
  colors.push(value*.91,value,value*1.05)
 }
 pane.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 // The curved grey roof and triple cab windows follow reference photographs 016 and 018.
 for(let {o,offset:z} of articulated){
  const dir=Math.sign(z),front=z+dir*6.23;
  root=o;underframe(z);
  box(0,.815,z,2.51,.474,12.38,coal);
  box(0,1.302,z,2.71,.735,12.46,red,trainPaint);
  box(0,3.145,z,2.71,.235,12.46,red,trainPaint);
  box(0,3.282,z,2.726,.063,12.5,alloy,lightSteel);
  draw(roofSide,0,3.297,z,1.36,.46,12.45,alloy,lightSteel);
  box(0,3.788,z,1.17,.154,8.12,0x444d53);
  for(let j=-2;j<=2;j++){
   box(0,3.906,z+j*1.62,1.23,.127,1.38,0x606667);
   for(let h=-3;h<=3;h++)box(0,3.98,z+j*1.62+h*.15,.99,.035,.074,coal)
  }
  for(let side of [-1,1]){
   box(side*.651,3.838,z,.078,.142,8.1,0x61696a);
   for(let q=-2;q<=2;q++){
    box(side*.695,3.83,z+q*1.619,.019,.095,1.394,0x19272d);
    for(let t=-2;t<=2;t++)box(side*.714,3.831,z+q*1.619+t*.271,.024,.118,.041,0x919998)
   }
   // Separate equipment covers on the curved canopy.
   for(let q of [-4.37,4.47]){
    for(let t=0;t<4;t++){
     let angle=.26+t*.347;
     beam([side*1.37*sin(angle),3.297+.463*cos(angle),z+q],[side*1.37*sin(angle+.347),3.297+.463*cos(angle+.347),z+q],.013,.021,0x6b7372);
    }
   }
  }
  box(0,2.368,z+dir*4.285,2.66,1.55,.069,0x463830);
  box(0,2.15,z-dir*6.39,2.41,2.32,.43,coal);
  for(let k=-2;k<=2;k++)box(0,2.16,z-dir*6.39+k*.072,2.51,2.43,.034,0x414245);
  for(let s of [-1,1]){
   const x=s*1.32;
   box(x,2.335,z,.07,1.43,12.449,red,trainPaint);
   // The opposing bright red body panel was visible through the windshield.
   // Face the cab with a recessed side liner, glazed inset and rubber seals.
   box(s*1.28,2.32,front-dir*.969,.023,1.457,1.922,0x263538);
   box(s*1.263,2.384,front-dir*.863,.015,1.108,1.086,0x182325);
   box(s*1.247,2.39,front-dir*.863,.018,1.003,1.012,0x41535a,glass);
   for(const v of [1.79,2.969])box(s*1.218,v,front-dir*.97,.107,.064,1.851,0x586260);
   box(x,.71,z,.065,.48,12.31,coal);
   box(x,1.008,z,.08,.056,12.4,0x8e8780);
   for(let i=-2;i<=2;i++)box(x+s*.037,.726+i*.078,z,.017,.022,9.59,0x56595b);
   // Layered exterior frames and reflected sky bands.
   for(let [u,w] of [[-5.12,1.72],[-3.08,1.855],[-1.04,1.84],[.96,1.73],[2.42,.54],[3.22,.54],[4.08,.57],[5.37,1.13]]){
    const k=z+dir*u,door=u===2.42||u===3.22;
    if(door){
     box(s*1.359,2.059,k,.015,2.12,.79,0x93241f);
     box(s*1.371,2.044,k,.013,2.052,.743,red);
    }
    box(s*1.38,2.373,k,.028,1.117,w-.064,0x191e23);
    draw(trainSeal,s*1.412,2.373,k,w,1.19,.051,0x141b21,stone,s*pi/2);
    draw(pane,s*1.403,2.373,k,.027,1.064,w-.098,u>4?0x665753:([0x52646b,0x675d59,0x435967,0x555d60,0x425663][Math.floor((u+6)*3+(s+1)+dir+1)%5]),paleGlass);
    if(door)box(s*1.421,2.477,k,.021,.019,w-.111,coal);
    box(s*1.409,1.776,k,.047,.033,w+.049,0x928a74);
    if(u<1.1)for(let t of [-1,1]){
     const seat=k+t*.377;
     box(s*1.423,1.962,seat,.014,.213,.367,0x364343);
     box(s*1.424,2.057,seat,.019,.042,.347,0x818579);
     box(s*1.421,2.813,seat,.014,.028,.102,0xc7bd99);
     box(s*1.419,2.862,seat,.01,.084,.015,0xb4b39d)
    }
   }
   // As in LQ-016 the panels have an uninterrupted vermilion waist.
   for(let u of [-5.953,-1.937,1.918,3.706]){
    box(s*1.363,1.297,z+dir*u,.018,.533,.017,0x991e18)
   }
   for(let j of [-1,1]){
    box(s*1.396,1.593,z+dir*(2.823+j*.065),.047,.245,.022,0xc5bcac);
    box(s*1.393,2.019,z+dir*(2.823+j*.027),.014,2.04,.032,0x3b2521)
   }
   box(s*1.369,1.372,z-1.038*dir,.022,.19,.41,0x7d291c);
   box(s*1.389,1.387,z-1.038*dir,.018,.036,.312,0xd8ba72);
   box(s*1.389,1.325,z-1.038*dir,.018,.017,.279,0xc0995b);
   for(let h of [-1,1])box(s*1.276,1.695,z-dir*5.756+h*.05,.171,.028,.041,alloy);
   box(s*1.27,2.39,front,.173,1.48,.074,red,trainPaint);
   box(s*.252,2.39,front,.106,1.49,.078,red);
   draw(trainSeal,s*.749,2.37,front+dir*.052,.97,1.222,.061,0x11191d);
   box(s*.748,2.365,front,.92,1.177,.024,dir>0?0x86b1ba:0x3e3637,dir>0?windshield:glass);
   // Outside-only reflections retain the clear view from the driving seat.
   if(dir>0)mesh(o,new T.PlaneGeometry(.89,1.14),outerPane,s*.748,2.365,front+.027);
   box(s*.701,2.987,front+dir*.084,.107,.07,.058,0x221e21);
   beam([s*.719,2.958,front+dir*.073],[s*.95,2.531,front+dir*.073],.022,.019,coal);
   beam([s*.876,2.72,front+dir*.084],[s*1.092,2.219,front+dir*.084],.023,.025,coal);
   box(s*.973,1.379,front+dir*.031,.456,.266,.058,alloy);
   box(s*.973,1.379,front+dir*.063,.411,.226,.039,coal);
   box(s*1.217,1.384,front+dir*.028,.019,.54,.022,0x981916);
   box(s*.752,1.709,front+dir*.065,.886,.035,.057,alloy);
   box(s*1.348,1.016,z,.069,.084,12.447,0x262c31);
   for(let yy of [1.58,3.079])box(s*1.361,yy,z,.023,.028,12.46,0x91241f);
   box(s*1.333,.611,z,.058,.09,12.417,0x14181a);
   for(let h of [-4.91,-3.42,3.42,4.91]){
    box(s*1.375,.645,z+h,.062,.167,.392,0x232d2f);
    box(s*1.409,.645,z+h,.023,.081,.271,0x808383);
   }
   // Deep stamped lamp buckets, bezel, coloured optics, ridged outer lens.
   for(let t of [-1,1]){
    const lx=s*(.973+t*.091),tint=dir>0?(t===1?0xffbd50:cream):(t===1?0xa7130f:0xff3622);
    draw(cyl,lx,1.38,front+dir*.092,.083,.039,.083,0x65625c,stone,lampAxis);
    draw(cyl,lx,1.38,front+dir*.115,.069,.014,.069,tint,lit,lampAxis);
    for(let k=-1;k<=1;k++)box(lx+k*.031,1.38,front+dir*.124,.007,.104,.009,t===1?0xce7f33:0xcaa58c)
   }
   draw(cyl,s*.803,3.386,front+dir*.05,.095,.091,.095,coal,stone,lampAxis);
   draw(cyl,s*.803,3.386,front+dir*.102,.062,.02,.062,dir>0?0xffc457:0xf44329,lit,lampAxis);
   // Coupling hoses loop below the cab sill and return to the service sockets.
   const hose=[[.47,1.471,.07],[.48,1.382,.173],[.57,1.167,.243],[.54,1.018,.273],[.436,.969,.259],[.344,1.039,.164],[.351,1.188,.074]];
   for(let i=1;i<hose.length;i++){
    let p=hose[i-1],q=hose[i];
    beam([s*p[0],p[1],front+dir*p[2]],[s*q[0],q[1],front+dir*q[2]],.032,.035,0x1a1b1e)
   }
   draw(cyl,s*.47,1.47,front+dir*.058,.063,.093,.063,0x968570,stone,lampAxis);
   draw(cyl,s*.47,1.47,front+dir*.119,.041,.042,.041,0x332d2a,stone,lampAxis);
   box(s*.614,1.501,front+dir*.057,.113,.102,.085,0x826953);
   box(s*.6,1.537,front+dir*.118,.093,.053,.043,0x282928);
   for(let a of [-1,1])box(s*(.482+a*.08),1.406,front+dir*.047,.033,.06,.084,alloy);
   beam([s*.599,1.411,front+dir*.046],[s*.786,.737,front+dir*.176],.036,.031,coal);
   beam([s*1.294,2.877,front],[s*1.554,2.926,front+dir*.254],.031,.035,coal);
   box(s*1.555,2.764,front+dir*.26,.111,.359,.09,coal);
  }
  box(0,2.352,front,.425,1.523,.047,red);
  draw(trainSeal,0,2.374,front+dir*.041,.415,1.158,.051,0x1b1417);
  box(0,2.374,front+dir*.055,.377,1.095,.014,0x443e37,glass);
  box(0,1.204,front+dir*.049,.584,.57,.08,alloy,lightSteel);
  box(0,.621,front+dir*.076,2.53,.514,.142,coal);
  for(let t of [-1,1]){
   box(t*.719,.634,front+dir*.149,.739,.276,.016,0x0e181c);
   for(let n=-2;n<=2;n++)box(t*.719,.634+n*.055,front+dir*.179,.668,.019,.057,0x3d4548);
   box(t*.273,.537,front+dir*.24,.109,.255,.12,0x212222);
   box(t*.228,.675,front+dir*.25,.068,.066,.105,0xb3a37c)
  }
  box(0,.312,front+dir*.072,2.57,.055,.182,alloy,lightSteel);
  box(0,.618,front+dir*.227,.434,.211,.314,0x47453f);
  draw(trainSeal,0,3.594,front+dir*.031,.397,.173,.095,0x22262c);
  box(0,3.592,front+dir*.038,.366,.151,.039,dir>0?0xffedc5:0x575755,dir>0?lit:stone);
  for(let h of [-1,1]){
   box(h*.19,.62,front+dir*.31,.074,.155,.153,0x161b1d);
   box(h*.22,.699,front+dir*.183,.047,.081,.122,0x8a8270);
   draw(cyl,h*.124,.618,front+dir*.395,.038,.033,.038,0x242427,stone,lampAxis);
   box(h*.25,1.18,front+dir*.101,.033,.531,.044,0x787e7a)
  }
  box(0,.634,front+dir*.404,.175,.096,.077,0x171b1d);
  // The front and side destination displays are filled by wayfinding.tick.
  box(0,3.335,front+dir*.03,1.264,.288,.086,coal);
  box(0,3.341,front+dir*.076,1.219,.255,.019,0xba9b70);
  for(let s of [-1,1]){
   const where=z-dir*3.08;
   box(s*1.371,1.352,where,.039,.329,1.602,coal);
   box(s*1.394,1.352,where,.016,.296,1.557,0xcab587);
   for(let y of [1.58,3.088])box(s*1.38,y,z-dir*2.01,.017,.029,7.88,0xecbd7e);
   for(let t of [-1,1]){
    const k=z+dir*(2.821+t*.888);
    box(s*1.411,1.624,k,.036,.596,.043,alloy,lightSteel);
    for(let j of [-1,1])box(s*1.394,1.624+j*.299,k,.081,.076,.077,coal);
   }
  }
  if(dir>0){
   // Driver sits left of the central door, looking through the leading window.
   box(0,1.69,front-.294,2.505,.155,.648,0x21353b);
   box(0,1.778,front-.508,2.504,.043,.206,0x34494e);
   // Recessed instrument cluster just below the windscreen. The driver's
   // eye is at y=2.36, z=front-1.31, with a horizontal sightline to the track.
   box(.699,1.789,front-.603,.776,.266,.101,coal);
   box(.699,1.937,front-.633,.795,.027,.143,0x304348);
   box(.699,1.91,front-.692,.752,.021,.028,0x172326);
   box(.699,1.684,front-.661,.762,.022,.063,0x46565a);
   const screen=mesh(o,new T.PlaneGeometry(.712,.178),gaugeMat,.699,1.807,front-.658);
   screen.rotation.y=pi;
   for(let s of [-1,1]){
    const k=.699+.368*s;
    box(k,1.806,front-.66,.021,.215,.013,0x546567);
    for(let d of [-1,1])draw(cyl,k,1.803+d*.089,front-.67,.005,.005,.005,0xb2af9d,stone,lampAxis)
   }
   // Controller, indexed detents and the guarded switch bank.
   box(.158,1.819,front-.57,.278,.071,.224,0x202b2d);
   for(let n=0;n<4;n++){
    const k=.063+n*.061;
    box(k,1.855,front-.627,.052,.025,.066,0x526466);
    box(k,1.873,front-.627,.038,.016,.043,[0xff8d5d,0xd8b773,0xb5d6da,0x6dc891][n],lit);
    box(k,1.861,front-.549,.037,.008,.014,0xc0c2ba)
   }
   box(1.171,1.819,front-.531,.129,.076,.235,0x273336);
   box(1.171,1.861,front-.531,.035,.012,.207,0x101a1e);
   for(let n=-3;n<=3;n++)box(1.217,1.868,front-.53+n*.029,.02,.008,.003,cream);
   lever=group(o,1.171,1.86,front-.537);root=lever;
   pole(0,.056,0,.014,.124,alloy);
   box(0,.126,0,.069,.041,.057,coal);
   box(0,.149,0,.046,.006,.025,0x9b6e38);root=o
  }
  flush();o.traverse(m=>m.castShadow=false)
 }

 // Raised boarding platforms, anti-slip markings, canopy strips and benches.
 root=scene;
 for(const a of stops){
  let z=a.z,s=a.s;
  for(let k=-14;k<=14;k+=2){
   const edge=111.457-platformInset(a,k+Math.sign(k));
   box(s*(edge-.61),boardingHeight+.006,z+s*k,.099,.015,1.13,cream);
   box(s*109.95,10.417,z+k,.14,.05,1.64,0xffedd4,lit)
  }
  for(let k of [-12,-6,6,12]){
   for(let j=-1;j<=1;j++)box(s*(108.55+j*.17),boardingHeight+.488,z+k,.154,.055,2.43,0xae7647,timber);
   for(let t of [-1,1])box(s*108.55,boardingHeight+.24,z+k+t*.83,.34,.45,.087,coal);
   box(s*108.32,boardingHeight+.725,z+k,.059,.35,2.43,0xa7673b,timber)
  }
 }
 flush();root=lastRoot;
 const frontZ=articulated.find(a=>a.o===cab).offset+6.23;
 let active=false,voice=false,base=0,index=0,points=0,count=0,elapsed=0;
 let dwell=0,going=false,covered=0,v=0,assisted=false,passengerCue='',lastReadout='';
 const gap=()=>max(0,legLength(index)-covered),next=()=>stops[(index+1)%8].name;
 const brakingDist=()=>v*v/6;
 function announce(message){
  if(!voice)return;
  const nextMsg=message.startsWith('下一站，');
  const i=stops.findIndex(st=>nextMsg?message.endsWith(st.name):message.startsWith(st.name+'站'));
  const key=i<0?'on':(nextMsg?'next':message.includes('下一站')?'route':'arr')+i;
  if(lakeVoice.play('rail',key))return;
  if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)return;
  try{
   let line=new SpeechSynthesisUtterance(message);
   line.lang='zh-CN';line.rate=1.06;speechSynthesis.speak(line)
  }catch{}
 }
 function controls(){
  $('boost').hidden=false;$('boost').textContent='加速';
  $('jump').hidden=false;$('jump').textContent='制动';
  $('turn').textContent=['司机席','跟车','窗边'][rideView];
  $('unit').textContent=' km/h';
  $('hint').innerHTML='<span><kbd>W</kbd> 加速</span><span><kbd>S</kbd> 制动</span><span><kbd>C</kbd> 换视角</span><span><kbd>F</kbd> 到站下车</span>'
 }
 function start(){
  if(!s9Loaded)return;
  const p=veh().position;
  let nearest=stops.reduce((a,b)=>p.distanceToSquared(V(a.x,p.y,a.z))<=p.distanceToSquared(V(b.x,p.y,b.z))?a:b);
  if(active)stop();
  if(!gateNear(p)||mode!=='foot')return;takeTrain();
  index=nearest.index;base=clock-clock%legTime;
  active=true;rideView=1;lookDown=lookAround=0;
  v=elapsed=covered=points=count=0;going=assisted=false;dwell=stopTime-1;
  clock=base+dwell;prevMap=-1;runTrain(clock);rideAnimation(clock);
  stopInputs();refresh();announce(nearest.name+'站，下一站，'+next());
  say('环湖司机 · W 加速，S 制动，到站自动开门',3)
 }
 function stop(){
  lakeVoice.stop('rail');active=false;v=0;passengerCue='';lever.rotation.x=0;
  $('boost').textContent='奔跑';stopInputs();refresh()
 }
 function title(){return (going?'开往 '+next():stops[index].name+'站')+'  ·  '+count+' / 8'}
 function caption(){
  if(!going)return (dwell<stopTime-1?'停站 '+Math.ceil(stopTime-1-dwell)+' 秒':'按 W 发车')+'  ·  '+points+' 分';
  let tip=assisted?'辅助制动':v<.1?'按 W 继续':gap()<brakingDist()+v*1.3+4?'按 S 制动':'松开 W 滑行';
  return Math.ceil(gap())+' m  ·  '+tip+'  ·  '+points+' 分'
 }
 function tick(dt){
  if(!active){
   const cue=mode==='rail'?(station()?stops[trainIndex].name+'站到了':'下一站，'+railNext(stops[trainIndex]).name):'';
   if(cue&&cue!==passengerCue)announce(cue);
   if(!cue&&passengerCue)lakeVoice.stop('rail');
   passengerCue=cue;return clock+dt
  }
  elapsed+=dt;
  const power=keys.w||keys.arrowup||runner;
  const brake=keys.s||keys.arrowdown||keys[' ']||braking;
  const request=brake||assisted?-.43:power?.39:0;
  lever.rotation.x+=(request-lever.rotation.x)*(1-Math.exp(-12*dt));
  if(!going){
   if(dwell<stopTime-1)dwell=min(stopTime-1,dwell+dt*1.55);
   else if(dwell>stopTime-1||power&&!brake)dwell+=dt;
   if(dwell<stopTime)return base+dwell;
   going=true;announce('下一站，'+next())
  }
  let before=v;
  v=clamp(v+dt*(brake?-3:power?2.8:-.18),0,18);
  // Capture the final metres at walking pace; excessive approach speed costs points.
  const cap=Math.sqrt(6*gap());
  if(v>cap+.00001&&!brake)assisted=true;
  v=min(v,cap);
  covered+=(v+before)*.5*dt;
  if(gap()<.22||gap()<3.5&&v<.38){
   points+=assisted?55:100;count++;
   index=(index+1)%8;base+=legTime;
   say(stops[index].name+'站 · '+(assisted?'辅助停车 +55':'平稳停车 +100'),2.3);
   announce(stops[index].name+'站到了');
   going=assisted=false;v=covered=dwell=0;
   if(count===8){
    stop();rideView=0;lookAround=lookDown=0;refresh();
    say('全程完成 · '+points+' 分 · '+Math.round(elapsed)+' 秒',5);
    globalThis.onRailComplete?.(points,elapsed)
   }
   return base
  }
  // Invert runTrain's smoothstep to preserve physical speed on all eight legs.
  const u=.5-Math.sin(Math.asin(1-2*clamp(covered/legLength(index),0,1))/3);
  return base+stopTime+u*(legTime-stopTime)
 }
 function camera(){
  const heading=clamp(lookAround,-.75,.75),pitch=.185+clamp(lookDown,-.38,.62);
  const gaze=V(sin(heading)*cos(pitch),-sin(pitch),cos(heading)*cos(pitch)).applyQuaternion(cab.getWorldQuaternion(new T.Quaternion()));
  yaw=Math.atan2(gaze.x,gaze.z);
  cam.fov=innerWidth<innerHeight?86:76;
  cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);
  cam.position.copy(cab.localToWorld(V(.71,2.36+.004*sin(elapsed*8)*v/18,frontZ-1.31)));
  cam.lookAt(cam.position.clone().add(gaze));
  cam.updateMatrixWorld();
  const digits=Math.round(v*3.6),remain=going?Math.ceil(gap()):0;
  const status=!going?(dwell<stopTime-1?'停站':'待发'):assisted?'辅助制动':gap()<brakingDist()+v*1.3+4?'制动':'行驶';
  const text=digits+' '+remain+' '+index+' '+status;
  if(lastReadout!==text){
   lastReadout=text;
   let c=readout.image.getContext('2d');
   c.fillStyle='#091b25';c.fillRect(0,0,640,160);
   c.fillStyle='#95efcd';c.font='bold 90px Arial';c.fillText(digits+'',24,112);
   c.font='bold 36px Arial';c.fillText('km/h',154,110);
   c.fillStyle='#ffe4ab';c.font='bold 50px Microsoft YaHei';c.fillText(going?next()+'站':stops[index].name+'站',307,68,316);
   c.font='bold 39px Arial';c.fillText(remain+' m',307,124,146);
   c.font='bold 32px Microsoft YaHei';c.fillStyle=status.includes('制动')?'#ff9e80':'#9ad9d8';c.fillText(status,469,124,146);
   c.fillStyle='#34565e';c.fillRect(22,140,594,7);
   c.fillStyle=assisted?'#f9ad80':'#a0f2d8';c.fillRect(22,140,594*v/18,7);readout.needsUpdate=true
  }
 }
 return {start,stop,tick,camera,controls,title,caption,get active(){return active},get kmh(){return Math.round(v*3.6)},get score(){return points},get voice(){return voice},set voice(on){voice=!!on;if(voice)announce('已开启环湖列车报站');else lakeVoice.stop('rail')}}
})();

