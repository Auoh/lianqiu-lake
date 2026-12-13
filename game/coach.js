// Centre coach. Clear openings between posts, sliding platform doors, seats in train coordinates.
let rideView=0,lookAround=0,lookDown=0,doorsOpen=0;
const doors=[],cranberry=0xe7281d,railGold=0xc3a16c,railInk=0x1b393c,walnutRail=0x90542f;
const cabinGlass=basic(0x91c6dd,{transparent:true,opacity:.074,depthWrite:false,side:T.DoubleSide});
const cabinSage=paint(0x285855,{roughness:.82}),seatTrim=paint(0xbd8548),seatBase=paint(0x2e3738);
// A single shared round-over patch provides curved piping and soft upholstery.
// Widths scale with each cushion but normals follow the same rounded edges.
function coachPadding(){
 const g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const v=V().fromBufferAttribute(p,i),k=v.clone().clampScalar(-.1,.1),dir=v.sub(k).normalize();
  k.multiplyScalar(4.16).addScaledVector(dir,.084);
  p.setXYZ(i,k.x,k.y,k.z);n.setXYZ(i,dir.x,dir.y,dir.z)
 }
 return g
}
function makeCoach(){
 const cushion=coachPadding();
 const color=[],p=cushion.attributes.position,n=cushion.attributes.normal;
 for(let i=0;i<p.count;i++){
  const v=.91+.27*p.getY(i)+.071*n.getY(i)-.16*Math.abs(n.getX(i));
  color.push(v,v,v)
 }
 cushion.setAttribute('color',new T.Float32BufferAttribute(color,3));
 const upholstery=new T.MeshPhongMaterial({vertexColors:true,specular:0x24231e,shininess:23});
 const pad=(x,y,z,w,h,d,c,r)=>draw(cushion,x,y,z,w,h,d,c,upholstery,r);
 const handle=new T.TorusGeometry(.077,.012,6,16);
 const lean=new T.Quaternion().setFromAxisAngle(V(1,0,0),-.103);
 const patina=0xae8547;
 root=train;
 box(0,1.064,0,2.7,.128,12.46,0x583b30);
 for(let i=-10;i<=10;i++)box(i*.125,1.131,0,.12,.015,12.41,i%3?0x966849:0x815437);
 box(0,1.147,0,.66,.019,12.46,0x384b4c);
 for(let s of [-1,1]){
  box(s*.314,1.158,0,.018,.012,12.4,railGold);
  box(s*1.32,3.33,0,.137,.38,12.46,cranberry);
  box(s*1.226,3.292,0,.063,.275,12.42,0xf4deb1);
  box(s*1.18,3.182,0,.092,.072,12.33,walnutRail);
  box(s*1.397,3.207,0,.037,.055,12.44,railGold);
  box(s*.671,3.357,0,.237,.065,12.17,0x8c7d6b);
  for(let k=-3;k<=3;k++){
   box(s*.671,3.322,k*1.731,.169,.025,1.647,0xffe7b7,lit);
   box(s*.837,3.359,k*1.731,.036,.033,1.64,0x5f5341);
   for(let t=0;t<3;t++)box(s*(.956+.041*t),3.376,k*1.731,.019,.044,1.594,0x716555)
  }
  box(s*.514,3.165,0,.041,.047,10.72,railGold);
  box(s*1.379,1.14,0,.036,.062,12.46,railGold);
  for(let i=-4;i<=4;i++){
   let z=i*1.32;
   box(s*.501,3.295,z,.035,.254,.039,railGold);
   box(s*.505,3.042,z,.034,.226,.038,0x714d2c);
   box(s*.505,3.141,z,.046,.076,.075,0xbd8e4e);
   box(s*.505,2.964,z,.041,.057,.056,0x543923);
   draw(handle,s*.505,2.863,z,1,1,1,0xbd8a4a,stone,.3*sin(i*1.143+s))
  }
  for(let z of [-6.1,6.1,-4.1,4.1,-2.46,2.46,-.82,.82]){
   box(s*1.318,2.176,z,.145,2.54,.151,cranberry);
   box(s*1.22,2.213,z,.099,2.21,.149,walnutRail);
   box(s*1.156,2.462,z,.043,1.48,.021,railGold);
   for(let k of [-1,1])box(s*1.202,2.429,z+k*.069,.054,1.467,.024,0x34291e);
   for(let h of [1.849,2.917])box(s*1.127,h,z,.015,.043,.038,0xc3a26b)
  }
  for(let j=-3;j<=3;j++){
   let z=j*1.64;
   if(abs(j)===2){
    for(let h of [-1,1]){
     const panel=group(train,1.355*s,0,z+h*.397);
     doors.push({panel,h,s,z:panel.position.z});
     root=panel;
     box(0,1.462,0,.074,.71,.795,cranberry);
     for(let k of [-1,1])box(0,2.44,k*.363,.058,1.48,.069,cranberry);
     box(0,3.092,0,.088,.188,.79,cranberry);
     box(0,2.36,0,.024,1.19,.684,0xb1c6c8,cabinGlass);
     box(-s*.046,1.523,0,.02,.47,.67,0xbd9469);
     box(-s*.053,2.158,-h*.369,.035,2.091,.052,0x2a2424);
     box(-s*.056,2.358,0,.019,.037,.716,0xc6974e);
     box(-s*.057,1.789,0,.026,.047,.685,0x343237);
     box(-s*.058,2.979,0,.026,.04,.699,0x343237);
     root=train
    }
    box(s*1.2,1.135,z,.28,.043,1.62,0xeabe50);
    for(let h of [-1,1])pole(s*.945,2.18,z+h*.76,.031,2.1,railGold);
    continue
   }
   let size=abs(j)===3?1.96:1.587;
   if(abs(j)===3)z+=Math.sign(j)*.197;
   box(s*1.32,1.35,z,.14,.782,size,cranberry,trainPaint);
   box(s*1.21,1.437,z,.116,.595,size,0xa57147);
   box(s*1.27,2.43,z,.022,1.432,size,0x86b0c7,cabinGlass);
   for(let [y,w] of [[1.75,.091],[3.122,.071],[2.941,.033]])box(s*1.263,y,z,.156,w,size,0x2a3034);
   box(s*1.123,1.745,z,.235,.052,size,0x855536);
   box(s*1.12,1.777,z,.244,.017,size,railGold);
   box(s*1.397,1.65,z,.028,.036,size,0xbf2d20);
   box(s*1.19,1.807,z,.092,.043,size-.074,0x443d37);
   box(s*1.132,1.795,z,.015,.027,size-.02,0xf4d597);
   // Recessed latches and a clamp in the opening transom.
   box(s*1.162,1.847,z,.089,.062,.237,0x806c50);
   box(s*1.146,1.891,z+.04,.032,.024,.154,0xc7b891);
   box(s*1.246,2.925,z-.281,.086,.067,.17,0x49473c);
   box(s*1.179,2.921,z-.272,.064,.027,.151,railGold);
   box(s*1.403,1.118,z,.021,.028,size,0x9a231c);
   for(let end of [-1,1]){
    box(s*1.222,2.359,z+end*(size*.5-.086),.052,1.135,.03,0x21282b);
    box(s*1.195,2.361,z+end*(size*.5-.105),.014,1.135,.017,0xcdad7d)
   }
   box(s*1.161,3.026,z,.154,.131,size-.125,0xbea97c);
   box(s*1.101,2.957,z,.047,.032,size-.081,0x5e4232);
   box(s*1.088,2.974,z,.034,.029,size-.13,0xe6ce91);
   for(let end of [-1,1]){
    const k=z+end*(size*.5-.166);
    box(s*1.139,3.034,k,.172,.154,.037,0x6a4d2e);
    box(s*1.119,1.895,k,.058,.142,.024,0xab885a)
   }
  }
  box(0,2.224,s*6.177,2.64,2.33,.133,0xe3ceac);
  box(0,2.175,s*6.086,1.18,2.26,.083,railInk);
  box(0,2.454,s*6.039,.97,.99,.048,0x334852,glass);
  box(0,3.094,s*6.01,1.31,.242,.09,0x182328);
  for(let k=-3;k<=3;k++)box(k*.127,3.084,s*5.949,.045,.06,.026,0xffd897,lit);
  for(let z of [-5.25,-1.97,-.41,1.27,4.78]){
   let X=s*.874;
   box(X,1.346,z,.47,.415,.43,0x303838);
   box(X,1.162,z,.53,.057,.476,0x19252a);
   box(X,1.527,z,.647,.108,.58,0x1d3835);
   pad(X,1.607,z,.664,.134,.597,0x365c53);
   pad(X,1.891,z-.294,.676,.75,.123,0x23413c,lean);
   pad(X,1.896,z-.362,.639,.702,.041,0x845436,lean);
   pad(X,1.901,z-.396,.566,.531,.027,0x593928,lean);
   pad(X,2.141,z-.245,.485,.182,.095,0xe2d2b5,lean);
   for(let k=-2;k<=2;k++){
    box(X+k*.111,1.872,z-.235,.01,.375,.017,0x172f2b,stone,lean);
    box(X+k*.109,1.898,z-.41,.011,.437,.018,0x845636,stone,lean)
   }
   // Brass luggage hook, tubular hand grip and retaining straps on the rear shell.
   for(let e of [-1,1]){
    box(X+e*.204,2.167,z-.456,.023,.031,.106,patina);
    box(X+e*.194,1.804,z-.424,.025,.224,.028,0x382f24,stone,lean)
   }
   box(X,2.167,z-.497,.432,.024,.029,railGold);
   pad(X,1.794,z-.438,.371,.198,.017,0x293937,lean);
   box(X,1.889,z-.46,.401,.019,.022,patina);
   if(s>0&&z===1.27){
    box(X+.023,1.937,z-.437,.221,.134,.012,0xcabfa4,stone,lean);
    box(X+.023,1.975,z-.452,.19,.018,.006,0x387370)
   }
   for(let side of [-1,1]){
    box(X+side*.33,1.755,z-.081,.035,.34,.049,railGold);
    box(X+side*.33,1.894,z-.018,.061,.053,.43,walnutRail)
   }
  }
 }
 box(0,3.445,0,2.63,.11,12.47,0xeadbc4);
 for(let t of [-1,1]){
  for(let c of [-1,1]){
   box(c*.632,2.22,t*6.058,.04,2.081,.065,0x674528);
   box(c*.669,2.227,t*6.077,.017,2.09,.046,0xae945d);
   box(c*.443,1.793,t*6.013,.049,.266,.047,0xb59155);
  }
  for(let i=-3;i<=3;i++)box(0,1.579+i*.024,t*6.027,.63,.012,.033,0x111d20);
  box(0,1.311,t*6.024,1.081,.215,.053,0x65746f)
 }
 for(let k=-5;k<=5;k++)box(0,3.371,k,.61,.027,.066,0xa99671);
 flush();root=scene;
 const signMap=texture(768,144,(c,w,h)=>{
  c.fillStyle='#132b2a';c.fillRect(0,0,w,h);c.textBaseline='middle';c.textAlign='center';
  c.fillStyle='#ffe0a5';c.font='600 57px "Microsoft YaHei",sans-serif';c.fillText('练 秋 湖   ·   环 线',w/2,h/2)
 });
 for(let s of [-1,1]){
  let o=mesh(train,new T.PlaneGeometry(1.42,.258),basic(0xffffff,{map:signMap,side:T.DoubleSide}),0,3.087,5.916*s);
  o.rotation.y=s>0?pi:0;o.userData.plate={str:"练 秋 湖  ·  环 线",bg:"#132b2a",fg:"#ffe0a5"}
 }
}
makeCoach();
function trainSeats(){
 let rider=human(train,0xffaa22,0xd74832);
 rider.seated();rider.o.position.set(-.874,1.194,-.46);rider.o.scale.setScalar(.744);
 return rider.o
}
const rider=trainSeats();
function rideAnimation(t){
 let phase=t%legTime,open=clamp(min(phase,stopTime-phase)*1.3,0,1);
 doorsOpen=open*open*(3-2*open);
 for(let {panel,h,s,z} of doors){
  if(s>0)continue;panel.position.z=z+h*.76*doorsOpen;panel.position.x=s*(1.355+doorsOpen*.102)
 }
 rider.visible=mode==='rail'&&(aerial||rideView===2);
}
function seatCamera(){
 let t=clock%legTime,drive=sin(pi*clamp((t-stopTime)/(legTime-stopTime),0,1));
 let right=rideView===0,base=right?-1.29:travelSign===1?.02:pi-.02;
 const age=clock-railBoardedAt;
 const ease=right&&age>=0&&age<1.05&&abs(lookAround)+abs(lookDown)<.002?(1-age/1.05)**2:0;
 const heading=base+lookAround+.23*ease,h=(right?.106:.076)+lookDown;
 // Express the gaze in the coach, then inherit the grade and yaw together.
 const gaze=V(sin(heading)*cos(h),-sin(h),cos(heading)*cos(h)).applyQuaternion(train.quaternion);
 yaw=Math.atan2(gaze.x,gaze.z);
 cam.fov=innerWidth<innerHeight?87:right?71:75;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);
 let eye=V(-.816+.012*sin(3*clock)*drive,2.235+.009*sin(clock*7)*drive,-.35+.018*cos(clock*2.4)*drive);
 cam.position.copy(train.localToWorld(eye));
 cam.lookAt(cam.position.clone().add(gaze));
 cam.updateMatrixWorld()
}
function railView(){
 railBoardedAt=-Infinity;
 aerial=false;rideView=(rideView+1)%3;lookAround=lookDown=orbit=0;pitch=.275;yaw=train.rotation.y+(travelSign<0?pi:0)+.88;
 refresh();say(['靠窗座位','车厢前方','车外跟随'][rideView],1.3)
}
