'use strict';
let keys={},jx=0,jz=0,runner=false,braking=false,mode='foot',yaw=pi/2,pitch=.196,zoom=1,orbit=0,head=pi/2,velocity=0,walk=0,stride=0,lift=0,vY=0,steering=0,toastTime=0,goalIndex=0,lightMode=0,clock=0,saveOK=true;
let playCar=2,playPaint=3;
let eyeWalk=false;
let studio=false,orbitY=.71,orbitH=.19,orbitScale=1,orbitHold=0;
const person=avatar.o,veh=()=>mode==='boat'?lakeTrip.hull:mode==='heli'?heli.air:mode==='car'?car:mode==='bike'?bike:mode==='rail'?train:person;
const info=$('help'),mapPane=$('mapPanel'),paused=()=>gameRecorder.opened||trail.opened||post.opened||journal.opened||settings.open||info.open||mapPane.open,coarse=()=>matchMedia('(pointer: coarse)').matches||innerWidth<=760;
const dist=(p,x,z)=>Math.hypot(p.x-x,p.z-z),angleDiff=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
function say(v,d=3){$('toast').textContent=v;$('toast').hidden=false;toastTime=d}
function loadLocal(){try{let v=JSON.parse(localStorage.getItem('lakebound.play.touring.v1'));if(!v){let old=JSON.parse(localStorage.getItem('lakebound.play.v1'));if(Number.isInteger(old?.goal))goalIndex=clamp(old.goal,0,5);return}if(models[v.car]&&colorsCar[v.paint]){playCar=v.car;playPaint=v.paint}if(Number.isInteger(v.goal))goalIndex=clamp(v.goal,0,5)}catch{}}
function save(){try{localStorage.setItem('lakebound.play.touring.v1',JSON.stringify({goal:goalIndex,car:playCar,paint:playPaint}))}catch{saveOK=false}}
loadLocal();
function milestone(i,text){if(i===goalIndex+1){goalIndex=i;save();say(text+(saveOK?'':' · 仅本次有效'),3.8)}}
function stopInputs(keepParking=false){if(valet.active&&keepParking!==true)valet.cancel();keys={};braking=runner=false;jx=jz=0;$('thumb').style.transform=''}
function reset(){lineHeading(1);silk.reset();workPass.reset();trail.clear();lakeTrip.resetBoat();arrival.cancel();if(heli.active)heli.idle();drive.reset();eyeWalk=false;if(journal.id>=0)journal.end();destination=null;aerial=false;cockpit=false;straighten();
 mode='foot';stopInputs();person.visible=true;person.position.set(-48.4,G+.02,2.37);person.rotation.y=head=yaw=pi/2;pitch=.186;zoom=1;steering=velocity=walk=lift=vY=0;
 car.position.set(-30.5,G+.036,2.36);car.rotation.set(0,pi/2,0);bike.position.set(-37,G+.026,5.33);bike.rotation.set(0,pi/2,0);refresh()
}
function refresh(){if(silk.active){
 $('hint').innerHTML='<span><kbd>A D</kbd>转向</span><span><kbd>空格</kbd>按住出丝，松开抛飞</span><span><kbd>W</kbd>收丝</span><span><kbd>Shift</kbd>俯冲</span><span><kbd>X</kbd>着陆</span>';
 $('jump').hidden=$('boost').hidden=false;$('turn').hidden=true;$('jump').textContent='按住出丝';$('boost').textContent='俯冲';return
 }if(mode==='boat')return lakeTrip.controls();if(heli.active)return heli.controls();
 const carMode=mode==='car',bikeMode=mode==='bike',ride=mode==='rail';
 $('hint').innerHTML=(ride?[['拖动','环视'],['C','座位 / 车外'],['V','俯瞰'],['F','到站下车']]:carMode||bikeMode?[['W S','前进 / 倒车'],['A D','方向'],['空格','刹车'],['F','下车'],['C',carMode&&executive(playCar)?'驾驶舱 / 追车':'视角']]:[['WASD','移动'],['Shift','奔跑'],['空格','跳跃'],['拖动','环视'],['C','视角'],['M','地图']]).map(([k,v])=>'<span><kbd>'+k+'</kbd>'+v+'</span>').join('');
 $('vehicle').textContent=carMode?models[playCar].name:bikeMode?'湖畔单车':ride?'环湖列车':'';
 $('unit').textContent=carMode||bikeMode?' km/h':'';
 $('boost').textContent='奔跑';$('boost').hidden=mode!=='foot';$('jump').textContent=mode==='foot'?'跳跃':'刹车';$('jump').hidden=ride;
 $('turn').textContent=ride?['向前看','车外','靠窗坐'][rideView]:carMode&&executive(playCar)?(cockpit?'追车':'座舱'):mode==='foot'?(eyeWalk?'跟随':'第一人称'):'视角';$('stick').hidden=ride;if(ride&&conductor.active)conductor.controls();
}
const showScene=new T.Scene(),showCamera=new T.PerspectiveCamera(37,1,.05,80),showKey=new T.DirectionalLight(0xfff4da,2.65),fill=new T.DirectionalLight(0xc5e6ff,1.8);
showScene.background=texture(16,512,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#193448');g.addColorStop(.56,'#7797a4');g.addColorStop(1,'#293f4d');c.fillStyle=g;c.fillRect(0,0,w,h)});
showKey.position.set(-3,4,2);fill.position.set(3,4,-3);showScene.add(showKey,fill,new T.HemisphereLight(0xffffff,0x9ac1ce,1.74));
const disc=radial(showScene,0,-.13,0,4.32,.25,paint(0x607d89,{roughness:.6}),'y',96);let rim=mesh(showScene,new T.TorusGeometry(4.19,.014,8,128),basic(0xb4ffe4),0,.001,0);rim.rotation.x=pi/2;
let carSlot;
function selectModel(id,col=models[id].shade){
 if(id!==garageModel){coachwork.reset();badgeView(0)}$('cwOpen').hidden=!executive(id);$('badge').hidden=!executive(id);assemble(id,col);let m=models[id];$('carName').textContent=m.name;$('spec').textContent=m.desc+'　·　车长 '+m.L.toFixed(3)+' m　·　轴距 '+m.B.toFixed(3)+' m';
 models.forEach((v,i)=>$('mo'+i).classList.toggle('selected',i===id));
 colorsCar.forEach((v,i)=>$('co'+i).classList.toggle('selected',i===col));$('tone').textContent=colorsCar[col][0]
}
models.forEach((m,i)=>{let b=document.createElement('button');b.textContent=m.name;b.id='mo'+i;b.onclick=()=>selectModel(i);$('options').append(b)});
colorsCar.forEach(([label,c],i)=>{let b=document.createElement('button');b.style.background='#'+c.toString(16).padStart(6,'0');b.title=b.ariaLabel=label;b.id='co'+i;b.onclick=()=>selectModel(garageModel,i);$('paints').append(b)});
let labelColor=document.createElement('span');labelColor.id='tone';$('paints').append(labelColor);
function garage(on,commit=false){if(silk.active)return say('先按 X 着陆');if(lakeTrip.active)return say('请先结束垂钓并靠岸');if(on&&heli.active)return say('请先返航再选车');if(on&&drive.active()){say('倒车时请先切回前进挡');return}if(on&&(journal.id===2||journal.id===8)){say("计时中不能切换车辆");return}
 if(!s9Loaded||on===studio||arrival.active)return;arrival.cancel();straighten();steering=0;badgeView(0);
 coachwork.reset();stopInputs();studio=on;$('ui').hidden=on;$('garage').hidden=!on;
 if(on){car.visible=true;carSlot=[car.position.clone(),car.rotation.y];velocity=0;showScene.add(car);car.position.set(0,0,0);car.rotation.set(0,0,0);orbitY=.73;orbitH=.235;orbitScale=1;orbitHold=1;selectModel(playCar,playPaint)}
 else{
 if(commit){playCar=garageModel;playPaint=paintColor;save()}else assemble(playCar,playPaint);
 if(!executive(playCar))cockpit=false;scene.add(car);car.position.copy(carSlot[0]);car.rotation.y=carSlot[1];
 if(commit){if(mode==='foot'&&dist(person.position,car.position.x,car.position.z)>8)say('已换为'+models[playCar].name+'，车辆仍在原来的停车位置');else say('已选择 '+models[playCar].name+' · '+colorsCar[playPaint][0],1.9)}
 refresh()
 }
}
function showroom(dt){
 coachwork.step(dt);
 orbitHold-=dt;if(orbitHold<0)orbitY+=dt*.18;let a=innerWidth/innerHeight;
 showCamera.aspect=a;showCamera.updateProjectionMatrix();let d=max(innerHeight<650?9.2:8.35,9.65/a)*orbitScale;
 showCamera.position.set(d*sin(orbitY)*cos(orbitH),.86+d*sin(orbitH),d*cos(orbitY)*cos(orbitH));showCamera.lookAt(0,.83-d*(innerHeight<650?.053:.038),0);renderGarage();gameRecorder.frame()
}
$('open').onclick=()=>garage(true);$('accept').onclick=()=>garage(false,true);$('cancel').onclick=()=>garage(false);

function applyLight(){
 let f=gold.value=lightMode;lastProbe.set(5000,1,1);waterTick=0;sun.color.set(f?0xff9857:0xffebce);sun.intensity=f?2.61:2.06;sunOffset.set(-54,f?32:80,f?-76:45);sun.position.copy(sun.target.position).add(sunOffset);
 hemi.color.set(f?0xe5daf2:0xfffcf6);hemi.intensity=f?1.09:1.73;scene.fog.color.set(f?0xf6bfa3:0xb7dbea);renderer.shadowMap.needsUpdate=true
}
function mapToggle(){if(silk.active)return say('先按 X 着陆');if(lakeTrip.active)return say('请先按 F 收竿或靠岸');if(heli.active)return say('观光飞行中，按 F 返回湖西停机坪');if(mapPane.open)mapPane.close();else if(!info.open){stopInputs();mapPane.showModal()}}
$('info').onclick=()=>{stopInputs();info.showModal()};$('mapbtn').onclick=mapToggle;
for(let b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
$('restart').onclick=()=>{goalIndex=0;save();info.close();reset();say('新的一天开始了')};
$('recover').onclick=()=>{reset();say('已返回湖西起点，任务进度保留')};
function free(x,z,r,ignore=null){if(heli.blocks(x,z,r))return false;
 if(abs(x)>315-r||abs(z)>521-r)return false;
 if(!onSpan(z,r)){
  if(abs(x)<bank(Math.sign(x),z)+r+.4&&!isOnDeck(x,z,r))return false;
  if(abs(abs(x)-channel(z))<9.5+r)return false
 }
 for(let [bx,bz,w,d] of obstacles(x,z))if(abs(x-bx)<w+r&&abs(z-bz)<d+r)return false;
 if(ignore!==car){
 let a=car.rotation.y,u=x-car.position.x,v=z-car.position.z;
 if(abs(u*sin(a)+v*cos(a))<models[playCar].L*.5+r&&abs(u*cos(a)-v*sin(a))<1.03+r)return false
 }
 return true
}
function allowed(x,z,a,biking){
 if(bridgeWalk.vehicleBlocked(x,z,biking?.94:2.7))return false;
 if(abs(x)>48&&inHall(x,z,1.7))return false;
 if(x< -50.5&&x> -61&&abs(z+35)<8)return false;
 if(x>53.15&&x<71.49&&Math.abs(z)<9.4)return false;
 let k=biking?.61:models[playCar].L*.5-.88;
 for(let f of [-k,0,k])if(!free(x+f*sin(a),z+f*cos(a),biking?.38:1.057,biking?bike:car))return false;return true
}
function boardVehicle(o){drive.reset();eyeWalk=false;
 mode=o===car?'car':'bike';head=yaw=o.rotation.y;velocity=0;pitch=.221;orbit=0;walk=0;lift=vY=0;
 person.visible=mode!=='car';stopInputs();refresh();if(o===car&&journal.id<0)milestone(1,'向前开过双拱桥，到湖畔咖啡停车。')
}
function leaveVehicle(){
 let o=veh(),p=o.position;
 if(abs(velocity)>1.2){say('先刹车停稳再下车',1.6);return}
 for(let offset of [pi/2,-pi/2,pi,0])for(let d of [1.72,2.25,3.25,3.9]){
 let x=p.x+sin(head+offset)*d,z=p.z+cos(head+offset)*d;
 if(free(x,z,.35)){drive.reset();cockpit=false;straighten();person.visible=true;mode='foot';person.position.set(x,G+.02,z);person.rotation.y=yaw=head;velocity=0;pitch=.19;refresh();return}
 }
 say('旁边空间不够，换个位置停车')
}
function action(){if(silk.active||workPass.pending)return null;if(workPass.prompt())return workPass.prompt();if(arrival.active)return null;if(lakeTrip.prompt())return lakeTrip.prompt();if(heli.active)return heli.prompt();if(valet.active)return null;const event=journal.actionHere();if(event)return event;
 const p=person.position;
 if(mode==='rail')return station()?['F','下车','exitTrain']:null;
 if(mode==='car'||mode==='bike')return abs(velocity)<1.2?['F','下车','out']:null;
 if(trail.prompt())return trail.prompt();
 if(journal.id<0&&dist(p,64,0)<3.18&&goalIndex===2)return ['E',goalIndex===2?'领取咖啡':'咖啡柜台','coffee'];
 if(journal.id<0&&dist(p,-57.4,-35)<2.55&&goalIndex===3)return ['E','研发楼前台','deliver'];
 if(post.postal(passport.venue()))return ['E','时光邮局 · 盖章收信','letter'];
 if(passport.venue())return festival.prompt(passport.venue())||passport.prompt();
 if(dist(p,-29,-44)<3.1)return ['E','摸摸橘猫','kitty'];
 let st=gateNear(p);if(st&&(trail.wantsRail||dist(p,car.position.x,car.position.z)>4.45))return ['F',st.name+'站 · 搭乘小火车','tram'];
 let c=dist(p,car.position.x,car.position.z),b=dist(p,bike.position.x,bike.position.z);
 if(c<4.6&&(b>=2.35||c<b))return ['F','驾驶 '+models[playCar].name,'car'];
 if(b<2.6)return ['F','骑自行车','bike'];
 if(heli.prompt())return heli.prompt();
 return null
}
function interact(k){if(silk.active)return;if(k==='E'&&lakeTrip.prompt())return lakeTrip.input();if(arrival.active)return arrival.finish();
 let a=action();
 if(k==='F'&&trail.tracking==='pilot'&&a?.[2]==='experience'&&gateNear(person.position)){trail.clear();takeTrain();return}
 if(!a||k&&a[0]!==k)return;
 if(['coffee','deliver','outing'].includes(a[2]))passport.stamp(passport.venue());
 switch(a[2]){case 'swipe':workPass.tap();break;case 'experience':trail.enter();break;case 'dock':lakeTrip.interact();break;case 'flight':heli.board();break;case 'land':heli.returnToPad();break;case 'letter':post.enter();break;case 'exhibit':festival.enter();break;case 'stamp':say(passport.stamp(passport.venue()));break;case 'outing':journal.act();break;
 case 'car':arrival.start(true);break;
 case 'bike':boardVehicle(bike);break;
 case 'out':if(mode==='car')arrival.start(false);else leaveVehicle();break;
 case 'tram':takeTrain();break;
 case 'exitTrain':disembark();break;
 case 'coffee':if(goalIndex===2)service.action('coffee');if(goalIndex===2)milestone(3,'已取单，送往湖西 D3 研发楼');else say(goalIndex<2?'请先驾驶汽车从双拱桥过来':'你的咖啡已取走');break;
 case 'deliver':if(goalIndex===3)service.action('deliver');if(goalIndex===3)milestone(4,'送达！去湖边找那只爱晒太阳的橘猫。');else say('这里是 D3 研发楼');break;
 case 'kitty':trail.kitty();service.action('kitty');if(goalIndex===4){goalIndex=5;save();say('橘猫蹭了蹭你。任务完成，继续自由探索吧！',5)}else say('喵～');break
 }}
$('prompt').onclick=()=>interact();
function jump(){if(lakeTrip.active||silk.active)return;if(mode==='foot'&&lift<=.001){vY=5.16;lift=.01}}
function changeView(){if(silk.active)return;if(lakeTrip.active){if(!lakeTrip.fishing)lakeTrip.next();return}if(arrival.active)return;if(heli.active)return heli.next();if(valet.viewSwitch())return;if(mode==='rail'){railView();return}if(aerial){toggleAerial();return}if(mode==='foot'){eyeWalk=!eyeWalk;pitch=eyeWalk?.041:.19;zoom=1;refresh();return}if(mode==='car'&&executive(playCar)){cockpit=!cockpit;orbit=0;yaw=head;pitch=cockpit?.232:.221;zoom=1;refresh();return}zoom=zoom===1?.72:zoom<1?1.32:1;orbit=0;yaw=mode==='rail'?0:head;pitch=.193}
$('turn').onclick=changeView;
for(let k of ['boost','jump']){
 let node=$(k);node.onpointerdown=e=>{node.setPointerCapture(e.pointerId);if(k==='boost')runner=true;else if(silk.active)silk.hold(true);else{jump();braking=true}};
 node.onlostpointercapture=()=>{if(k==='jump'){if(silk.active)silk.hold(false);braking=false}else runner=false}
}
function target(){
 const poi=trail.goal();if(poi)return poi;
 const q=journal.point();if(q&&!(destination&&journal.id===6))return [q[0],q[1],q[2],q[2],q[3]];
 if(destination&&mode!=='rail')return [...destination.pos,destination.a.id+' · '+campusPlaces.placename(destination.a),'前往 '+destination.a.id+' · '+campusPlaces.placename(destination.a),'跟随路标，抵达楼旁即可点亮'];
 let o=veh(),x=o.position.x,z=o.position.z;
 if(goalIndex===0)return [car.position.x,car.position.z,models[playCar].name,'找到你的座驾','走近按 F 上车 · 车侧点 ＋ 开门'];
 if(goalIndex===1)return mode==='car'?[27,1.6,'双拱桥','驾车经过双拱桥','穿过白色拱桥，驶向湖东']:[car.position.x,car.position.z,models[playCar].name,'回到车旁','驾驶汽车穿过双拱桥'];
 if(goalIndex===2)return mode==='car'||mode==='bike'?[48,1.5,'停车区','停在咖啡厅门前','刹车停稳，再下车取单']:[63,0,'咖啡柜台','进店领取咖啡','从遮阳篷中间走进店内'];
 if(goalIndex===3)return [-57.4,-35,'D3 研发楼','送咖啡到 D3','前往湖西，按 E 刷工卡，进楼后在前台交付'];
 if(goalIndex===4)return [-29,-44,'橘猫','寻找湖边的橘猫','靠近它，打个招呼'];
 return [x,z,'','假日自由行','可以换车、骑行或乘坐小火车']
}
function move(dt){if(!(dt>0&&Number.isFinite(dt)))return;if(silk.active)return silk.step(dt);workPass.step(dt);if(lakeTrip.active)return lakeTrip.tick(dt);if(arrival.active){arrival.step(dt);return}if(heli.active)return heli.tick(dt);
 let dx=+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft)+jx,dz=+!!(keys.w||keys.arrowup)-!!(keys.s||keys.arrowdown)+jz;
 if(mode==='foot'){
 let v=Math.hypot(dx,dz),run=runner||keys.shift,speed=min(1,v)*(run?5.6:1.78);
 walk+=(speed-walk)*(1-Math.exp(-dt*14));
 if(v>.04){
 let a=yaw-Math.atan2(dx,dz);head+=clamp(angleDiff(a,head)*(1-Math.exp(-dt*14)),-8.7*dt,8.7*dt);
 let p=person.position,xx=p.x+sin(a)*walk*dt,zz=p.z+cos(a)*walk*dt;
 if(free(xx,p.z,.32)&&workPass.permits(xx,p.z))p.x=xx;if(free(p.x,zz,.32)&&workPass.permits(p.x,zz))p.z=zz
 }
 bridgeWalk.step(dt);person.rotation.y=head;stride+=dt*walk*(walk>4?2.22:3.11);avatar.pose(stride,walk,lift>.03,false,dt);bridgeWalk.pose()
 }else if(mode==='rail'){head=train.rotation.y+(travelSign<0?pi:0);orbit-=dt;if(orbit<=0)yaw+=angleDiff(head+.88,yaw)*(1-Math.exp(-dt*3.1))}
 else{
 let biking=mode==='bike',o=veh(),p=o.position,brake=keys[' ']||braking;
 dx=clamp(dx,-1,1);dz=clamp(dz,-1,1);
 let initialSpeed=velocity;
 let angle=0;
 if(biking){
  if(brake||!dz)velocity=Math.sign(velocity)*max(0,abs(velocity)-dt*(brake?12:3.6));
  else velocity+=dt*dz*(dz*velocity<0?15:4.4);
  velocity=clamp(velocity,-3,10);steering+=(dx-steering)*(1-Math.exp(-dt*(dx?7.6:11.8)));
  let a=head-velocity*dt*.38*steering,xx=p.x+sin(a)*velocity*dt,zz=p.z+cos(a)*velocity*dt;
  if(allowed(xx,zz,a,true)){p.x=xx;p.z=zz;head=a}else{velocity=0;steering=0}
 }else angle=drive.step(dt,dx,dz,brake);
 o.rotation.y=head;
 if(!biking){
 brake=drive.braking;
 brakeMat.color.set(brake?0xff7051:0xc8281e);let sprung=shell;if(executive(playCar)){let v=modelCache.get(playCar);sprung=v.body;v.helm.setRotationFromAxisAngle(steeringAxis,-angle*2.68)}suspend(sprung,initialSpeed,dt,angle);
 if(goalIndex===1&&p.x>=24&&abs(p.z)<6.3)milestone(2,'已到湖东。咖啡厅就在正前方。')
 }else{
 for(let hub of bikeWheels)hub.rotation.x+=velocity*dt/.36;
 person.position.set(p.x-.3*sin(head),p.y,p.z-.3*cos(head));person.rotation.y=head;feet.position.y=.055;stride+=velocity*dt*1.27;avatar.pose(stride,0,false,true)
 }
 orbit-=dt;if(cockpit&&orbit<=0)yaw=head;else if(orbit<=0)yaw+=angleDiff(head,yaw)*(1-Math.exp(-dt*5.6))
 }
}

const pointers=new Map();
addEventListener('keydown',e=>{if(!s9Loaded||gameRecorder.hotkey(e)||gameRecorder.opened||post.opened)return;
 if(trail.opened){if(e.key.toLowerCase()==='j'&&!e.repeat&&!trail.shopOpen)trail.close();return}
 if(e.altKey||e.metaKey||e.ctrlKey)return;let k=e.key.toLowerCase();if(arrival.active){if(!e.repeat)arrival.key(k);e.preventDefault();return}
 if(lakeTrip.active&&!journal.shooting&&!paused()){
  if(k===' ')e.preventDefault();keys[k]=true;if(e.repeat)return;
  if(k==='e')lakeTrip.input();if(k==='f'||k==='escape')lakeTrip.interact();
  if(k==='c')changeView();if(k==='h'&&!lakeTrip.fishing)journal.cameraOpen();if(k==='r')reset();
  if(k==='p')toggleSettings();return
 }
 if(reel.active){if(k==='h'&&!e.repeat)reel.clean();if(k==='escape'||k==='k')reel.end();if(k==='arrowright')reel.seek(reel.index+1);if(k==='arrowleft')reel.seek(reel.index-1);return}
 if(!paused()&&!studio&&!journal.shooting&&!roadTest.active){
  if(k==='x'&&!e.repeat){silk.toggle();return}
  if(k==='t'&&!e.repeat&&trail.unlocked&&mode==='foot'&&!silk.active){silk.toggle(true);return}
  if(silk.active){if(k==='escape'&&!silk.landing)silk.toggle();if(k==='r')reset();if(k===' '){e.preventDefault();if(!e.repeat)silk.hold(true)}if(silk.active)keys[k]=true;return}
 }
 if(k==='k'&&!e.repeat&&!paused()&&!roadTest.active&&!studio&&!journal.shooting){reel.begin();return}
 if(roadTest.active){if(k==='escape')roadTest.stop();return}
 if(studio){if(k==='escape'&&coachwork.open)coachwork.reset();else if(k==='escape')garage(false);else if(!e.repeat&&['1','2','3','4'].includes(k))selectModel(+k-1);return}
 if(journal.shooting){if(!e.repeat&&k==='enter')journal.capture();if(k==='escape'||k==='h')journal.cameraClose();return}
 if(k==='j'&&!e.repeat&&(!paused()||journal.opened)){if(journal.opened)$('book').close();trail.open();return}
 if(k==='n'&&!e.repeat&&(!paused()||journal.opened)){journal.show();return}
 if(journal.opened)return;
 if(k==='h'&&!e.repeat&&!paused()){journal.cameraOpen();return}
 if(k==='p'&&!e.repeat&&!mapPane.open&&!info.open){toggleSettings();return}
 if(paused()){if(k==='m'&&mapPane.open)mapToggle();return}
 if(k==='q'&&mode==='foot'&&!e.repeat){trail.faceRoute();return}
 if(k==='b'&&!e.repeat){valet.activate();return}
 if(k==='escape'&&valet.active){valet.cancel();return}
 if(k==='v'&&valet.active)valet.cancel();
 if(k===' ')e.preventDefault();keys[k]=true;if(e.repeat)return;
 if(k==='v')toggleAerial();if(k==='g')garage(true);if(k==='c')changeView();if(k==='f'||k==='e')interact(k.toUpperCase());if(k==='m')mapToggle();if(k==='r')reset();if(k===' ')jump()
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key===' '&&silk.active)silk.hold(false)});addEventListener('blur',()=>{if(silk.active)silk.relax();stopInputs();pointers.clear()});
canvas.onpointerdown=e=>{if(arrival.active)return;if(roadTest.active||reel.active)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onpointermove=e=>{let p=pointers.get(e.pointerId);if(!p)return;let x=e.clientX-p[0],y=e.clientY-p[1];pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(lakeTrip.active)return lakeTrip.pan(x,y);if(journal.guide){journal.pan(x,y);return}if(heli.active)return heli.pan(x,y);if(aerial&&!studio){flyAngle-=x*.006;flyTilt=clamp(flyTilt+y*.004,.19,1.39)}else if(studio){orbitY-=x*.008;orbitH=clamp(orbitH+y*.006,.017,.79);orbitHold=4}
 else if(mode==='rail'&&rideView!==2){lookAround-=x*.0044;lookDown=clamp(lookDown+y*.004,-1.11,1.03)}
 else{yaw-=x*.0043;pitch=clamp(pitch+y*.004,-.15,cockpit?.71:1.03);if(cockpit)yaw=head+clamp(angleDiff(yaw,head),-1.18,1.18);orbit=cockpit?1.2:2.4}
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.onwheel=e=>{if(arrival.active)return;if(roadTest.active||reel.active)return;e.preventDefault();if(heli.active)return heli.wheel(e.deltaY);if(aerial&&!studio)flyDist=clamp(flyDist+e.deltaY*.09,26,245);else if(studio)orbitScale=clamp(orbitScale+e.deltaY*.0008,.68,1.32);else zoom=clamp(zoom+e.deltaY*.001,.59,1.58)};
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);$('stick').onpointermove(e)};
$('stick').onpointermove=e=>{let node=$('stick');if(!node.hasPointerCapture(e.pointerId))return;let b=node.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,n=max(31,Math.hypot(x,z));jx=x/n;jz=-z/n;$('thumb').style.transform='translate('+jx*31+'px,'+jz*31+'px)'};
$('stick').onlostpointercapture=()=>{jx=jz=0;$('thumb').style.transform=''};
function chase(dt=.016){if(silk.active)return silk.camera(dt);if(lakeTrip.camera())return;if(arrival.camera())return;if(heli.active)return heli.camera();if(valet.camera())return;
 if(aerial){flycam();return}
 if(mode==='rail'&&rideView!==2){if(conductor.active&&rideView===1)conductor.camera();else seatCamera();return}
 const first=eyeWalk&&mode==='foot';
 let fov=first?(innerWidth<innerHeight?90:72):drive.active()?(innerWidth<innerHeight?102:80):cockpit?(innerWidth<innerHeight?88:78):innerWidth<innerHeight?72:58;
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix)}
 if(mode==='foot'&&bridgeWalk.camera(dt,first))return;
 if(first){
  const p=person.position,d=clamp(walk/4,0,1);
  person.visible=false;cam.position.set(p.x,p.y+1.596+.021*d*sin(stride*2),p.z);
  cam.lookAt(p.x+sin(yaw)*cos(pitch),cam.position.y-sin(pitch),p.z+cos(yaw)*cos(pitch));cam.updateMatrixWorld();return
 }
 if(drive.active()){drive.camera();return}
 if(cockpit){
  cam.position.copy(car.localToWorld(V(.354,1.217,-.037)));
  cam.lookAt(cam.position.clone().add(V(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch))));
  cam.updateMatrixWorld();return
 }
 let p=veh().position,carView=mode==='car',rail=mode==='rail',h=rail?3:carView?1.26:mode==='bike'?1.38:1.27;
 let indoor=mode==='foot'&&(inHall(p.x,p.z,.5)||p.x>55.1&&p.x<70&&abs(p.z)<8.7||p.x< -52&&p.x> -61&&abs(p.z+35)<8.1);
 let dst=zoom*(rail?24:carView?6.85:indoor?3.05:mode==='bike'?5.2:4.15)*(innerWidth<innerHeight?1.17:1);
 let targetY=p.y+h,dy=sin(pitch)*dst,dx=-sin(yaw)*cos(pitch),dz=-cos(yaw)*cos(pitch);
 for(let d=.24;d<=dst;d+=.14){
 let x=p.x+dx*d,z=p.z+dz*d,y=targetY+dy*d/dst;
 if(obstacles(x,z).some(([a,b,w,l,H])=>abs(x-a)<w+.12&&abs(z-b)<l+.12&&y<G+H+.23)||y>G+3.1&&inHall(x,z)||x< -52.8&&x> -61&&abs(z+35)<8.1&&y>G+3.15||x>55.5&&x<70&&abs(z)<8.7&&y>5.94){dst=max(.18,d-.24);break}
 }
 const side=indoor?min(.76,dst*.25):0;
 const xcam=p.x+dx*dst,zcam=p.z+dz*dst;
 let slide=side;
 for(let d=.075;side>0&&d<=side+.075;d+=.075){
  let x=xcam-cos(yaw)*d,z=zcam+sin(yaw)*d;
  if(obstacles(x,z).some(([a,b,w,l,H])=>abs(x-a)<w+.14&&abs(z-b)<l+.14&&targetY+dst*sin(pitch)<G+H+.23)){
   slide=max(0,d-.09);break
  }
 }
 cam.position.set(xcam-cos(yaw)*slide,max(G+.42,targetY+dst*sin(pitch)),zcam+sin(yaw)*slide);
 cam.lookAt(p.x-cos(yaw)*slide,targetY+side*.13,p.z+sin(yaw)*slide);
 cam.updateMatrixWorld();if(mode==='foot')person.visible=dst>.85;
}
let lastAction='',prevMap=-1;
function hud(dt){drive.hud();
 if(toastTime>0&&(toastTime-=dt)<=0)$('toast').hidden=true;
 let a=action(),str=a?a[0]+a[1]:'';
 if(str!==lastAction){$('prompt').hidden=!a;if(a)$('prompt').innerHTML='<kbd>'+a[0]+'</kbd>'+a[1];lastAction=str}
 let p=veh().position,t=target(),r=Math.round(dist(p,t[0],t[1]));
 $('chapter').textContent=mode==='rail'?'环湖列车':goalIndex===5?'自由探索':goalIndex===0?'湖西 · 出发':goalIndex<3?'湖东 · 取单':goalIndex===3?'湖西 · 配送':'湖西 · 彩蛋';
 $('task').textContent=mode==='rail'?(station()?stops[trainIndex].name+'站 · 停靠中':'下一站 · '+railNext(stops[trainIndex]).name+'站'):t[3];$('detail').textContent=mode==='rail'?(station()?'停稳可下车 · '+Math.ceil(stopTime-clock%legTime)+' 秒后发车':'正在行驶 · '+Math.ceil(legTime-clock%legTime)+' 秒后到站'):t[4];
 if(destination&&mode!=='rail')$('chapter').textContent='全园探索 · '+arrivals.size+' / 104';$('meters').textContent=mode==='rail'?(trainIndex+1)+' / 8':goalIndex<5||destination?r+' m':'';$('speed').textContent=mode==='bike'||mode==='car'?Math.round(abs(velocity)*3.6):'';
 for(let i=1;i<=4;i++)$('p'+i).classList.toggle('on',i<=goalIndex);
 let tag=$('marker'),q=V(t[0],G+(goalIndex===0?2.44:2),t[1]),a1=angleDiff(Math.atan2(t[0]-p.x,t[1]-p.z),yaw);q.project(cam);
 tag.hidden=!trail.hasGoal()||mode==='rail'||r<3||!!lakeTrip.active||heli.active;
 let behind=q.z>1||q.z< -1,ux=behind?(a1>=0?.07:.93):(q.x+1)*.5,uy=behind?.52:(1-q.y)*.5;
 tag.style.left=clamp(ux,.11,.89)*100+'%';tag.style.top=clamp(uy,.33,.69)*100+'%';
 $('goal').textContent=behind?(a1>=0?'左后方':'右后方'):t[2];
 if(clock-prevMap>.08||prevMap<0){drawMap(false,t);prevMap=clock}if(heli.active)heli.hud();
 valet.hud();lakeTrip.hud();
}
addEventListener('resize',size);
let lastMapDraw=-500,last=performance.now(),mark=last,num=0;
function renderWorld(){workPass.draw();if(reel.active||roadTest.active||trail.shopOpen||journal.shooting)pathGuide.hide();lakeTrip.ambient();arrival.marks();
 canvas.style.transform=drive.active()?'scaleX(-1)':'';repaintWorld=false;
 water.material.uniforms.hazeLevel.value=scene.fog.density;
 if(waterDue())reflect();
 updateS9(cam);sky.position.copy(cam.position);optics();gameRecorder.frame()
}
function frame(now){
 if(gameRecorder.active)gameRecorder.sync(paused()&&!trail.shopOpen);
 if(document.hidden){last=mark=now;requestAnimationFrame(frame);return}

 let dt=clamp((now-last)*.001,0,.08);last=now;
 if(trail.shopOpen){mark=now;num=0;trail.studio(dt)}else if(reel.active){reel.draw(dt)}else if(roadTest.active){roadTest.draw(now,dt)}else if(studio){mark=now;num=0;showroom(dt)}
 else if(paused()){
  mark=now;num=0;
  if(mapPane.open&&now-lastMapDraw>=140){drawMap(true,target());lastMapDraw=now}
  if(repaintWorld){chase();parkFrame(0);renderWorld()}
 }
 else{
 clock=conductor.tick(dt);time.value+=dt;environment(clock);
 let n=max(1,Math.ceil(dt*75));for(let i=0;i<n;i++)move(dt/n);
 arrival.progress(dt);if(!silk.active)discover();rideAnimation(clock);wayfinding.tick(dt);journal.tick(dt);trail.tick(dt);if(!silk.active)trail.turnStep(dt);chase(dt);motorShow.tick(dt);journal.lens();hud(dt);journal.hud();trail.hud(dt);silk.hud();actionCue.update(dt);parkFrame(dt);
 climate.tick(dt);moveBeams();living.tick(dt,climate.night,climate.wet);crew.tick(dt);service.tick(dt);festival.tick();
 renderWorld();
 sampleFPS(now);
 }
 soundscape.tick(dt);requestAnimationFrame(frame)
}
journal.init();festival.init();loadLocal();trail.init();actionCue.init();workPass.init();silk.init();wayfinding.init();
const ready=Promise.all([loadS9(2),loadS9(0)]).then(()=>{s9Loaded=true;assemble(playCar,playPaint);reset();applyLight();configure();
 const tour=typeof URLSearchParams==='function'?new URLSearchParams(location.search).get('tour'):null;
 if(tour==='film')trail.feature();
 if(tour==='films')trail.open('cinema');
 if(tour==='atlas'){mapToggle();$('campusGuide').open=true}
 if(tour==='harmony-teaser')trail.preview('harmony',true);
 if(tour?.endsWith('-film'))trail.preview(tour.slice(0,-5));
 if(['ride','swipe','expo','hima','canal','jiangnan','waterisle','lakewalk','induction','parking','fish','boat','air','pilot'].includes(tour)||sights.targets.some(b=>b.id===tour)||booths.targets.some(b=>b.id===tour))trail.follow(tour);
 last=mark=performance.now();frame(last);$('loading').hidden=true}).catch(e=>{$('loading').hidden=true;$('err').hidden=false;$('err').textContent='请使用启用硬件加速的新版 Chrome 或 Edge 打开。'+e.message;throw e})

