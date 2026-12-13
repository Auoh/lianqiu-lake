// LQ-03 sightseeing helicopter. All dimensions in metres, local +Z is the nose.
// Bake small parts by finish, leaving the rotors, pilot and glass independent.
const heli=(()=>{
 const X=-138,Z=20,baseY=G+.084,limit=85,heading0=pi/2;
 const pad=group(scene,X,baseY,Z),air=group(scene,X,baseY,Z),body=group(air),pilot=group(body),hub=group(body,0,2.977,-.14),fan=group(body,0,1.795,-6.503);
 const cream=0xf1eee4,teal=0x006a70,jade=0x00b7a2,blue=0x143743,dark=0x16272d,silver=0x9da9ac,amber=0xfaa341;
 const shell=new T.MeshPhongMaterial({vertexColors:true,shininess:55,specular:0x585b55,side:T.DoubleSide});
 const satin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const emissive=basic(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const glazing=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.59,depthWrite:false,shininess:127,specular:0xaedbf5,side:T.DoubleSide});
 const sheets=new Map();
 function add(parent,g,c,m=shell,x=0,y=0,z=0,sx=1,sy=1,sz=1,q=new T.Quaternion()){
  const k=parent.id+' '+m.id;
  if(!sheets.has(k))sheets.set(k,{parent,m,pos:[],norm:[],col:[],idx:[]});
  const {pos,norm,col,idx}=sheets.get(k),offset=pos.length/3,mat=new T.Matrix4().compose(V(x,y,z),q,V(sx,sy,sz)),normal=new T.Matrix3().getNormalMatrix(mat),rgb=C(c);
  const {position:p,normal:n}=g.attributes,v=V();
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(mat);pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,j).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);col.push(rgb.r,rgb.g,rgb.b)
  }
  for(let j=0;j<(g.index?.count||p.count);j++)idx.push(offset+(g.index?g.index.getX(j):j))
 }
 const bulb=new T.SphereGeometry(1,14,9),rod=new T.CylinderGeometry(1,1,1,9);
 const block=(o,c,x,y,z,w,h,d,m=shell,rx=0,ry=0,rz=0)=>add(o,cube,c,m,x,y,z,w,h,d,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)));
 const egg=(o,c,x,y,z,w,h,d,m=shell)=>add(o,bulb,c,m,x,y,z,w,h,d);
 function link(o,c,a,b,r,m=shell){
  let d=V(...b).sub(V(...a)),p=V(...a).lerp(V(...b),.5);
  add(o,rod,c,m,p.x,p.y,p.z,r,d.length(),r,new T.Quaternion().setFromUnitVectors(unit,d.normalize()))
 }
 function ring(o,c,y,r,w,m=satin,tail=false){
  const g=new T.RingGeometry(r-w,r,80);
  g.rotateX(-pi/2);if(tail)g.rotateZ(pi/2);
  add(o,g,c,m,0,y,tail?-6.503:0)
 }
 const base=new T.CylinderGeometry(8.3,8.4,.145,72);
 add(pad,base,0x596466,satin,0,-.073,0);
 ring(pad,cream,.006,7.93,.19);ring(pad,amber,.008,5.41,.157);
 block(pad,cream,0,.008,0,.56,.014,3.16,satin);
 for(let s of [-1,1]){
  block(pad,cream,0,.008,s*1.41,4.16,.014,.54,satin);
  for(let i=-1;i<=1;i++)block(pad,0x364848,2.63*i,.002,s*4, .015,.002,7.1,satin);
 }
 for(let i=0;i<24;i++){
  let a=i*pi/12,x=sin(a)*8.08,z=cos(a)*8.08;
  block(pad,dark,x,.035,z,.23,.067,.136,satin,0,a);
  block(pad,0x80ffbd,x,.08,z,.134,.034,.083,emissive,0,a);
  block(pad,amber,sin(a)*6.93,.009,cos(a)*6.93,.45,.012,.115,satin,0,a)
 }
 // A rounded fuselage is lofted through curved longitudinal stations. The
 // cabin windows and chin glazing occupy cutouts in the shell, not decals.
 const hull=[
  [-2.68,1.51,.18,.207],[-2.26,1.49,.45,.39],[-1.83,1.434,.695,.696],
  [-1.47,1.39,.81,.842],[-1.02,1.341,.88,.935],[-.34,1.32,.91,.981],
  [.32,1.32,.928,.99],[.95,1.316,.894,.96],[1.39,1.268,.817,.853],
  [1.72,1.209,.692,.695],[2,1.118,.522,.516],[2.178,1.011,.285,.316],[2.24,.98,.042,.083]
 ];
 const arc=(row,a)=>{let [z,y,w,h]=row;return [w*sin(a),y-h*cos(a),z]};
 function loft(from,to,low,high,c,m,rows=hull){
  const v=[],ix=[],n=max(3,Math.ceil((high-low)*24/pi));
  for(let j=from;j<=to;j++)for(let k=0;k<=n;k++){
   v.push(...arc(rows[j],low+(high-low)*k/n));
   if(j>from&&k>0){let i=v.length/3-1;ix.push(i-n-2,i-n-1,i,i-n-2,i,i-1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();add(body,g,c,m)
 }
 for(let s of [-1,1]){
  const section=(a,b,u,v,c,m)=>loft(a,b,s<0?-v:u,s<0?-u:v,c,m);
  section(0,12,0,.70,teal);section(0,12,.70,.795,jade);section(0,12,.795,1.16,cream);
  section(0,3,1.16,pi,cream);
  section(3,11,1.16,2.64,0x23526b,glazing);
  section(3,7,2.64,pi,cream);section(7,11,2.64,pi,0x29617a,glazing);section(11,12,1.16,pi,0x23526b,glazing);
  const hoop=(i,lo,hi,r,c)=>{
   for(let j=0;j<10;j++)link(body,c,arc(hull[i],s*(lo+(hi-lo)*j/10)),arc(hull[i],s*(lo+(hi-lo)*(j+1)/10)),r)
  };
  for(let j of [3,5,7])hoop(j,1.14,j>=7?pi:2.65,j===5?.049:.034,dark);
  for(let j of [3,5,7])hoop(j,.71,1.16,.009,blue);
  for(let a of [1.16,2.64])for(let j=3;j<(a>2?7:11);j++)link(body,dark,arc(hull[j],s*a),arc(hull[j+1],s*a),.027);
  for(let j of [4,6])block(body,dark,s*(j===4?.813:.86),.869,hull[j][0],.043,.043,.178,satin);
  // Sled runners, suspension arches, foot step and cowling access ports.
  link(body,dark,[s*.92,.051,-1.75],[s*.92,.051,1.59],.059);
  link(body,dark,[s*.92,.051,1.59],[s*.92,.119,1.87],.059);
  link(body,dark,[s*.92,.119,1.87],[s*.92,.247,2.05],.054);
  for(let z of [-.98,.97]){
   link(body,silver,[s*.92,.103,z],[s*.461,.572,z-.11],.056);
   block(body,dark,s*.92,.106,z,.141,.12,.183);
   link(body,blue,[s*.74,.286,z],[s*1.104,.286,z],.021)
  }
  link(body,dark,[s*1.104,.286,-.98],[s*1.104,.286,.97],.036);
  for(let i=0;i<6;i++)block(body,dark,s*.551,2.266,-1.22+i*.104,.066,.22,.042,satin,-.21);
  link(body,silver,[s*.38,2.17,-1.364],[s*.4,2.23,-2.036],.156);
  link(body,dark,[s*.4,2.23,-2.018],[s*.4,2.24,-2.057],.123);
  for(let z of [-.849,.564]){
   block(body,blue,s*.395,.742,z,.54,.173,.489,satin);block(body,0x273842,s*.395,1.04,z-.278,.513,.72,.139,satin,-.156);
   egg(body,0x455362,s*.395,1.476,z-.35,.174,.144,.092,satin)
  }
  block(body,0x19303b,s*.75,1.35,-.307,.036,.788,.087);
  egg(body,s>0?0xff4c38:0x42ffad,s*.878,1.34,-1.018,.052,.046,.064,emissive)
 }
 for(let j=7;j<12;j++)link(body,dark,arc(hull[j],pi),arc(hull[j+1],pi),.029);
 egg(body,cream,0,.91,2.155,.234,.098,.092);
 egg(body,blue,0,.537,1.374,.202,.181,.188);egg(body,silver,0,.518,1.51,.14,.121,.069);
 egg(body,teal,0,2.144,-.546,.62,.489,1.38);
 block(body,dark,0,.758,1.432,1.17,.704,.425,satin);
 for(let s of [-1,1]){
  block(body,0x102429,s*.286,1.048,1.327,.542,.374,.219,satin,-.279);
  block(body,0x16324b,s*.286,1.033,1.197,.41,.272,.019,emissive,-.279);
  for(let j=0;j<6;j++)block(body,j===3?amber:j<3?0x65ded9:0x86bcea,s*.286,1.04+(j-2.5)*.035,1.177-(j-2.5)*.01,.134+.093*sin(1.34*j),.009,.006,emissive,-.279)
 }
 egg(pilot,0x345156,.39,1.143,.515,.226,.31,.176,satin);egg(pilot,0xd79b70,.39,1.559,.544,.122,.155,.135,satin);
 egg(pilot,dark,.39,1.637,.511,.139,.119,.147,satin);
 for(let s of [-1,1]){link(pilot,blue,[.39+s*.17,1.284,.57],[.39+s*.199,1.069,.944],.069);egg(pilot,teal,.39+s*.132,1.569,.523,.041,.081,.077)}
 // Tapered boom and enclosed fan.
 const boom=[[-6.04,1.8,.135,.149],[-4.72,1.703,.165,.187],[-3.24,1.579,.217,.232],[-1.87,1.499,.353,.376]];
 loft(0,3,-pi,pi,teal,shell,boom);
 for(let s of [-1,1])link(body,jade,[s*.34,1.53,-1.876],[s*.134,1.826,-6.023],.031);
 block(body,cream,0,1.74,-4.919,2.41,.084,.469,shell,.028);
 for(let s of [-1,1])block(body,teal,s*1.165,1.865,-4.919,.062,.356,.495,shell,-.33);
 const duct=new T.TorusGeometry(.563,.119,11,42);duct.rotateY(pi/2);add(body,duct,cream,shell,0,1.795,-6.503);
 block(body,teal,0,2.62,-6.791,.148,1.23,.531,shell,-.338);
 block(body,jade,0,3.077,-6.951,.156,.149,.549,shell,-.338);
 block(body,blue,0,1.036,-6.518,.103,.676,.337,shell,.25);
 egg(body,0xff3822,0,3.253,-7.01,.074,.066,.073,emissive);
 egg(fan,blue,0,0,0,.155,.104,.104);
 for(let i=0;i<9;i++){let a=i*2*pi/9;block(fan,silver,0,.267*cos(a),.267*sin(a),.039,.377,.071,satin,a)}
 link(body,silver,[0,2.502,-.14],[0,2.972,-.14],.082);
 egg(body,dark,0,2.779,-.14,.204,.062,.199);
 egg(hub,silver,0,0,0,.244,.116,.238);
 for(let i=0;i<4;i++){
  const a=i*pi*.5,x=sin(a),z=cos(a);
  link(hub,silver,[x*.15,0,z*.15],[x*.682,0,z*.682],.048);
  block(hub,dark,x*2.75,.025,z*2.75,.232,.037,4.343,satin,0,a);
  block(hub,amber,x*4.982,.024,z*4.982,.231,.038,.152,satin,0,a)
 }
 const blurMat=basic(0xbeced5,{transparent:true,opacity:.107,side:T.DoubleSide,depthWrite:false});
 const blur=mesh(body,new T.RingGeometry(.63,5.058,80),blurMat,0,3.006,-.14);blur.rotation.x=-pi/2;
 const shadowMat=basic(0x101d29,{transparent:true,opacity:.42,depthWrite:false,map:texture(128,128,c=>{let k=c.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'#fff');k.addColorStop(.46,'#ffffffaa');k.addColorStop(1,'#ffffff00');c.fillStyle=k;c.fillRect(0,0,128,128)})});
 const shade=mesh(pad,new T.PlaneGeometry(7.4,4.86),shadowMat,0,.023,0);shade.rotation.x=-pi/2;
 for(let {parent,m,pos,norm,col,idx} of sheets.values()){
  const g=new T.BufferGeometry();
  for(let [k,a] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);g.computeBoundingSphere();
  const o=mesh(parent,g,m);o.castShadow=m===satin||m===shell;o.receiveShadow=o.castShadow;o.name='LQ-03'
 }
 sheets.clear();
 // A live flight display drawn only in the pilot view. Screen-space updates
 // are limited to 8 Hz independent of the rendering frame rate.
 let lastGauge=-1;
 const screen=texture(512,172,()=>{}),display=mesh(body,new T.PlaneGeometry(.99,.323),basic(0xffffff,{map:screen}),0,1.043,1.142);
 display.rotation.set(-.279,pi,0);display.visible=false;screen.generateMipmaps=false;screen.minFilter=T.LinearFilter;
 function gauge(){
  display.visible=view===2;
  if(!display.visible||elapsed>=lastGauge&&elapsed-lastGauge<.125)return;
  lastGauge=elapsed;
  const c=screen.image.getContext('2d'),a=-body.rotation.z;
  c.fillStyle='#142026';c.fillRect(0,0,512,172);
  c.fillStyle='#071920';c.fillRect(3,2,244,168);c.fillRect(265,2,244,168);
  c.save();c.beginPath();c.arc(128,94,59,0,pi*2);c.clip();c.translate(128,94);c.rotate(a);
  c.fillStyle='#527c94';c.fillRect(-74,-74,148,148);c.fillStyle='#8b6549';c.fillRect(-74,-body.rotation.x*130,148,92);
  c.fillStyle='#f4eddf';
  for(let i=-4;i<=4;i++){let w=i===0?119:i%2===0?42:19;c.fillRect(-w/2,11*i-body.rotation.x*130,w,2)}
  c.restore();
  c.fillStyle='#ffca5b';c.fillRect(86,93,23,4);c.fillRect(149,93,23,4);c.fillRect(125,91,6,6);
  c.fillStyle='#98eee4';c.font='bold 15px monospace';c.textAlign='center';c.textBaseline='middle';
  c.fillText('HDG  '+String(Math.round((180-heading*180/pi)%360+360)%360).padStart(3,'0')+'°',128,17);
  for(let [x,v,label] of [[36,abs(speed)*3.6,'KM/H'],[215,alt,'M']]){
   c.fillText(label,x,59);c.fillText(Math.round(v),x,95);
   for(let i=0;i<4;i++)c.fillRect(x-8,118+9*i,i%2?17:9,1)
  }
  c.textAlign='left';c.fillText('LQ-03    /    SYSTEM',282,19);
  let n=0;
  for(let [label,val] of [['RPM',rpm],['RNG',max(0,1-range/930)],['TIME',max(0,1-elapsed/limit)]]){
   let y=53+n++*37;c.fillStyle='#ccd6db';c.fillText(label,282,y);
   for(let i=0;i<17;i++){c.fillStyle=val*17>i?(val<.2?'#eeb553':'#39bdaa'):'#263740';c.fillRect(328+7*i,y-7,5,14)}
   c.fillStyle='#fbf1d7';c.fillText(Math.round(val*100)+'%',454,y)
  }
  screen.needsUpdate=true
 }
 let phase='idle',age=0,elapsed=0,view=0,rpm=0,speed=0,turn=0,range=0,cruise=true,heading=heading0,alt=0,goal=67,offset=0,down=.32,zoomLevel=1,home=false,from,returnTime,startYaw,startSpeed;
 const active=()=>phase!=='idle';
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const p=air.position;
 function idle(){
  display.visible=false;lastGauge=-1;phase='idle';view=age=elapsed=turn=speed=range=alt=rpm=0;heading=heading0;cruise=true;home=false;goal=67;
  air.visible=body.visible=pilot.visible=true;p.set(X,baseY,Z);air.rotation.set(0,heading,0);body.rotation.set(0,0,0);
  hub.rotation.y=.53;fan.rotation.x=0;blur.visible=false;shadowMat.opacity=.42;glazing.opacity=.59
 }
 idle();
 function walkToPad(){
  if(mapPane.open)mapPane.close();
  if(!s9Loaded||active())return;
  if(journal.id>=0||crew.room){say('请先结束挑战并退出同游，再体验单人航拍');return}
  trail.follow('air')
 }
 function prompt(){
  if(active())return home?null:['F','返回停机坪','land'];
  if(mode==='foot'&&dist(person.position,X,Z)<6.8)return ['F','搭乘观光直升机','flight'];
  return null
 }
 function board(){
  if(active()||!prompt()||journal.id>=0||crew.room){say('请先结束挑战并退出同游，再体验单人航拍');return}
  stopInputs();eyeWalk=cockpit=false;mode='heli';aerial=true;person.visible=false;head=yaw=heading;velocity=walk=vY=lift=0;phase='rise';setView(0);
  say('自动升空后飞向湖心 · WASD 接管 · C 航拍 · H 拍照 · F 返航',5)
 }
 function setView(i){
  view=i;offset=i===0?-.49:0;down=[.254,.676,.215][i];zoomLevel=1;refresh()
 }
 function next(){setView((view+1)%3)}
 function toggle(){setView(view===1?0:1)}
 function pan(dx,dy){
  offset-=dx*.0041;if(view===2)offset=clamp(offset,-1.31,1.31);
  down=clamp(down+dy*.004,view===0?.055:-.28,view===0?1.32:view===2?.8:1.566)
 }
 function wheel(delta){zoomLevel=clamp(zoomLevel+delta*.00081,.62,1.47)}
 function controls(){
  $('hint').innerHTML=[['W S','前进 / 后退'],['A D','转向'],['Q E','降低 / 升高'],['空格','悬停'],['C','切视角'],['H','拍照'],['F','返航']].map(([k,v])=>'<span><kbd>'+k+'</kbd>'+v+'</span>').join('');
  $('vehicle').textContent='LQ-03';$('unit').textContent=' km/h';$('boost').hidden=true;$('stick').hidden=false;$('jump').hidden=false;
  $('jump').textContent='悬停';$('turn').textContent=['航拍','座舱','机外'][view]
 }
 function returnToPad(){
  if(!active()||home)return;home=true;stopInputs();startYaw=heading;startSpeed=speed;from=p.clone();
  returnTime=clamp(dist(p,X,Z)/17,3.5,20);
  if(phase==='rise'){phase='land';from=V(X,baseY+alt,Z);returnTime=max(1.3,7*alt/67);startSpeed=rpm}
  else phase='return';
  age=0;say('已开始自动返航 · 落地后回到原停机坪',3)
 }
 function finish(){
  if(journal.shooting)journal.cameraClose();
  idle();mode='foot';aerial=eyeWalk=false;person.visible=true;person.position.set(X+1.36,G+.02,Z-5.66);
  person.rotation.y=head=yaw=-.218;pitch=.169;zoom=1;velocity=walk=0;stopInputs();prevMap=-1;refresh();say('已降落 · 可再次搭乘，也可以继续地面探索',3)
 }
 function tick(dt){
  if(!active())return;
  age+=dt;elapsed+=dt;
  const blend=k=>1-Math.exp(-k*dt);
  if(phase==='rise'){
   rpm=ease(age/2.6);alt=goal*ease((age-1.96)/7.5);
   if(age>=9.46){phase='fly';age=0}
  }else if(phase==='fly'){
   const steer=clamp(+!!(keys.a||keys.arrowleft)-!!(keys.d||keys.arrowright)-jx,-1,1);
   const forward=clamp(+!!(keys.w||keys.arrowup)-!!(keys.s||keys.arrowdown)+jz,-1,1);
   if(abs(steer)+abs(forward)>.06||keys[' ']||braking||journal.shooting)cruise=false;
   turn+=((journal.shooting?0:steer)*.93-turn)*blend(4.6);heading+=turn*dt;
   const want=journal.shooting||keys[' ']||braking?0:cruise?min(14,max(0,dist(p,0,Z)-3)*.84):forward*(forward<0?9:21);
   speed+=(want-speed)*blend(2.25);
   const dh=(+!!keys.e-!!keys.q)*dt*14;
   goal=clamp(goal+dh,60,117);alt+=(goal-alt)*blend(2.24);
   p.x+=sin(heading)*speed*dt;p.z+=cos(heading)*speed*dt;range+=abs(speed)*dt;
   if(elapsed>=limit||range>=930||dist(p,X,Z)>351||p.x< -267||p.x>267)returnToPad()
  }else if(phase==='return'){
   const u=clamp(age/returnTime,0,1),s=ease(u),d=dist(from,X,Z),target=Math.atan2(X-from.x,Z-from.z);
   const tangent=startSpeed*min(2,returnTime)*u*(1-u)**2;
   p.x=from.x+(X-from.x)*s+sin(startYaw)*tangent;p.z=from.z+(Z-from.z)*s+cos(startYaw)*tangent;
   const a=startYaw+angleDiff(target,startYaw)*ease(u*4);
   heading=a+angleDiff(heading0,a)*ease((u-.74)/.26);
   speed=d*6*u*(1-u)/returnTime;turn*=1-blend(3);alt=from.y-baseY+(64+baseY-from.y)*s;
   if(u===1){phase='land';age=0;from=V(X,baseY+64,Z);returnTime=7.6;startSpeed=1}
  }else if(phase==='land'){
   alt=(from.y-baseY)*(1-ease(age/returnTime));rpm=startSpeed*(1-ease((age-returnTime)/1.87));
   if(age>=returnTime+1.87){finish();return}
  }
  const airborne=ease(alt/3);
  p.y=baseY+alt+airborne*.096*sin(elapsed*2.35);air.rotation.y=head=heading;yaw=head+offset;
  body.rotation.x=airborne*(speed*.003+.005*sin(elapsed*1.57));body.rotation.z=airborne*(turn*.112+.007*sin(elapsed*.86));
  hub.rotation.y=(hub.rotation.y+rpm*36.2*dt)%(pi*2);fan.rotation.x=(fan.rotation.x-rpm*96.2*dt)%(pi*2);
  blur.visible=rpm>.21;blurMat.opacity=.086*rpm;shadowMat.opacity=.425*(1-ease(alt/11));velocity=speed
 }
 function camera(){
  gauge();body.visible=view!==1;pilot.visible=view===0;glazing.opacity=view===2?.081:.59;
  const fov=clamp((view===2?82:view===1?61:54)*(innerWidth<innerHeight?1.23:1)*(view===0?1:zoomLevel),27,108);
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix)}
  let a=heading+offset;
  if(view===0){
   let d=zoomLevel*(innerWidth<innerHeight?16:12),b=down;
   cam.position.set(p.x-d*sin(a)*cos(b),p.y+1.66+d*sin(b),p.z-d*cos(a)*cos(b));
   cam.lookAt(p.x,p.y+1.41,p.z)
  }else{
   if(view===2)cam.position.copy(body.localToWorld(V(.389,1.583,.654)));
   else cam.position.set(p.x+1.989*sin(heading),p.y+.61,p.z+1.989*cos(heading));
   cam.lookAt(cam.position.x+sin(a)*cos(down),cam.position.y-sin(down),cam.position.z+cos(a)*cos(down))
  }
  cam.updateMatrixWorld()
 }
 function hud(){
  $('marker').hidden=true;$('chapter').textContent='湖西观光 · '+['机外跟随','航拍云台','飞行座舱'][view];
  $('task').textContent=({rise:'自动起飞',fly:cruise?(speed<.25&&age>2?'湖心悬停':'飞向湖心'):'自由飞行',return:'自动返航',land:'降落中'})[phase]+'　高度 '+Math.round(alt)+' m';
  $('detail').textContent=home?'返回湖西停机坪':coarse()?'摇杆接管 · 拖动环视 · 点手记拍照':'WASD 接管 · C 切换机位 · H 拍照';
  $('meters').textContent=home?Math.round(dist(p,X,Z))+' m':Math.ceil(max(0,limit-elapsed))+' s';$('speed').textContent=Math.round(abs(speed)*3.6)
 }
 $('helipad').onclick=walkToPad;
 return {air,pad,controls,board,walkToPad,prompt,tick,camera,hud,pan,wheel,returnToPad,idle,next,toggle,
  get phase(){return phase},get view(){return view},get rpm(){return rpm},get active(){return active()},
  blocks(x,z,r){return abs(x-X)<r+2.24&&abs(z-Z)<r+1.08||x<X-2&&x>X-7.24-r&&abs(z-Z)<r+.45},
  cull(){pad.visible=cam.position.distanceToSquared(pad.position)<16900;air.visible=active()||pad.visible}
 }
})();

