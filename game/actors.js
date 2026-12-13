const charcoal=paint(0x232b3b),tan=paint(0xf3bb8f),jeans=paint(0x2e4661),cream=paint(0xfff2d6),bag=paint(0x204f54),ochre=paint(0xf6a326);
function human(parent,jacketColor,capColor,detailed=false){
 const o=group(parent);
 // Walkers receive a jointed outfit in living.js. Train riders can use a
 // baked pose. The S9 and S9T use people.driver for steering and head motion.
 function seated(){o.clear();people.seated(o,parent!==train)}
 return {o,pose(){},seated}
}
const avatar=human(scene,0xffaa22,0xd74832,true);
let npc=[];
for(let j=0;j<7;j++){
 let h=human(scene,[0x339187,0xb65137,0xe5af78,0x4875a6,0xda7846,0xe1b147,0x51848c][j],0x213f55);let loc=[[-28.14,-23,12],[28.18,-30,18],[-34.13,21,10],[28.22,21,10],[-46,-34,11],[47,21,10],[66.14,0,0]][j];npc.push({h,loc})
}
let bike=group(),frameMat=paint(0xff922c),bikeWheels=[];
for(let z of [-.61,.61]){
 let hub=group(bike,0,.364,z);bikeWheels.push(hub);
 for(let rad of [.324,.295]){let r=mesh(hub,new T.TorusGeometry(rad,rad>.3?.036:.011,8,38),rad>.3?tire:chrome);r.rotation.y=pi/2}
 for(let k=0;k<9;k++)part(hub,0,0,0,.009,.588,.009,chrome).rotation.x=k*pi/9;
 radial(hub,0,0,0,.063,.108,ink);
}
for(let seg of [[[0,.364,-.61],[0,.31,0],[0,.85,.34],[0,.81,-.268],[0,.364,-.61]],[[0,.31,0],[0,.928,-.302]],[[0,.364,.61],[0,.97,.31]]]){
 for(let j=1;j<seg.length;j++)line3(bike,seg.slice(j-1,j+1),.032,frameMat)
}
oval(bike,0,.948,-.301,.12,.047,.166,ink);part(bike,0,1.02,.31,.66,.035,.055,ink);
for(let s of [-1,1])part(bike,.266*s,1,.27,.132,.042,.11,tire);
bike.position.set(-37,G,5.33);bike.rotation.y=pi/2;
const cat=group(scene,-29,G,-44),ginger=paint(0xf29946);
oval(cat,0,.284,0,.167,.224,.31,ginger);oval(cat,0,.45,.218,.198,.193,.185,ginger);
for(let s of [-1,1]){mesh(cat,new T.ConeGeometry(.094,.163,4),ginger,s*.12,.624,.196);oval(cat,s*.074,.468,.389,.019,.029,.016,black);oval(cat,s*.106,.114,.148,.061,.129,.072,cream);oval(cat,s*.039,.418,.389,.05,.038,.026,cream)}
const catTail=group(cat,0,.247,-.24);line3(catTail,[[0,0,0],[.04,.12,-.19],[.122,.39,-.194],[.17,.411,-.098]],.044,ginger);cat.rotation.y=pi*.66;
const carShadow=texture(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#111827be');g.addColorStop(.59,'#11182798');g.addColorStop(1,'#11182700');c.fillStyle=g;c.fillRect(0,0,128,128)});
function shadow(p,w,d,offset=.055){let o=mesh(p,new T.PlaneGeometry(w,d),basic(0xffffff,{map:carShadow,transparent:true,depthWrite:false}),0,offset,0);o.rotation.x=-pi/2;return o}
// Bake the S9T tyre footprints into the existing shadow plane. Its top edge is -Z.
const carFloor=shadow(car,3.33,6.95);
const touringShadow=texture(192,384,(c,w,h)=>{
 c.drawImage(carShadow.image,0,0,w,h);
 for(const z of [1.555,-1.495])for(const x of [-.849,.849]){
  const u=w*(.5+x/3.33),v=h*(.5+z/6.95);
  const shade=c.createRadialGradient(u,v,2,u,v,22);
  shade.addColorStop(0,'#02060afa');shade.addColorStop(.31,'#03060bec');
  shade.addColorStop(.59,'#05091177');shade.addColorStop(1,'#05091100');
  c.fillStyle=shade;c.fillRect(u-22,v-22,44,44)
 }
});
let feet=shadow(avatar.o,1.04,1.15);shadow(bike,.71,2.18);shadow(cat,.74,.93);for(let n of npc)shadow(n.h.o,1,1);
train.rotation.y=pi/2;train.position.set(-44,1.43,42);
// The staff member at the bridge greets a passing visitor once. The gesture
// uses existing joints and follows the visitor only inside a forward cone.
let greeted=false,greetingAt=-10;
function bridgeGreeting(h,t){
 const dx=h.o.position.x-avatar.o.position.x,dz=avatar.o.position.z-h.o.position.z;
 const distance=Math.hypot(dx,dz);
 if(!avatar.o.visible||distance>6.5||dx<-.4){greeted=false;return}
 if(!greeted&&distance<4.7&&dx>.16&&t-greetingAt>5){greetingAt=t;greeted=true}
 const elapsed=t-greetingAt;
 const turn=clamp(Math.atan2(dz,max(.6,dx)),-.74,.74)*clamp(6.5-distance,0,1);
 const {upper,head,joints}=h.armature;
 head.rotation.y+=turn*.72;upper.rotation.y+=turn*.28;
 if(elapsed<0||elapsed>1.91)return;
 const amount=sin(pi*elapsed/1.91)**2;
 head.rotation.x+=.126*amount*sin(4.6*elapsed);
 const hand=joints[1];hand.arm.rotation.z+=.44*amount;
 hand.arm.rotation.x-=.51*amount;
 hand.fore.rotation.x-=1.98*amount;
 hand.fore.rotation.z+=.31*amount*sin(9.3*elapsed)
}
function environment(t){
 runTrain(t);
 for(let o of streams)o.scale.y=.94+.09*sin(t*2.43+o.position.x);
 const hr=climate.hour??10;
 const commute=(hr>=7.4&&hr<9.45)||(hr>=16.9&&hr<19.4);
 const lunch=hr>=11.45&&hr<13.6;
 for(let j=0;j<npc.length;j++){
  const {h,loc:[x,z,range]}=npc[j];
  if(!range){
   h.o.position.set(x,G+.028,z);h.o.rotation.y=-pi/2;
   h.o.visible=cam.position.distanceToSquared(h.o.position)<64**2;
   if(h.o.visible){h.pose(0,0);bridgeGreeting(h,time.value)}
   continue
  }
  const a=t*(1.16+.057*j)/range+j*1.87,d=cos(a);
  h.o.position.set(x,G+.028,z+range*sin(a));
  const active=hr<6||hr>=22?1:commute||lunch?6:4;
  h.o.visible=j<active&&cam.position.distanceToSquared(h.o.position)<[24,39,51,66][tier]**2;
  if(!h.o.visible)continue;
  h.o.rotation.y=pi*(1-Math.tanh(d*7))/2;
  h.pose((d<0?2*range-range*sin(a):range*sin(a))*4.93+j,abs(d)*(1.16+.057*j))
 }
 catTail.rotation.z=sin(t*2.8)*.37
}

