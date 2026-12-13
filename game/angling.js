// Rig local +Z points out along the blank. The same arm targets drive
// shore and skiff fishing, after the seat and boat roll are resolved.
function makeAngling(rod,cork,coords,fish,tail,body,fin,gold,carbon){
 const silver=finish(0xe1ded2,.6,.26),wrap=paint(0xbb8354),red=paint(0xae3c22);
 const ferrules=[],eyelets=[],waves=[],drops=[];
 function shaft(parent,y,z,r,h,mat){return radial(parent,0,y,z,r,h,mat,'z',14)}
 shaft(rod,0,.014,.021,.42,wrap);
 for(const [z,m] of [[-.193,gold],[-.18,carbon],[-.087,carbon],[.068,carbon],[.18,red],[.21,gold]])
  shaft(rod,0,z,.022,.012,m);
 // Fixed spool reel with bail, line winding and a rotating side crank.
 const reel=group(rod,0,-.093,-.032),crank=group(reel,-.055,0,0);
 line3(rod,[[0,-.016,.016],[0,-.062,-.034],[0,-.082,-.04]],.01,silver);
 oval(reel,0,0,0,.041,.04,.057,carbon);
 for(const [z,r,h,m] of [[.042,.039,.044,gold],[.061,.031,.042,carbon],[.085,.036,.027,wrap],[.101,.039,.007,silver]])
  shaft(reel,0,z,r,h,m);
 const bail=mesh(reel,new T.TorusGeometry(.05,.003,5,20,pi),silver,0,0,.067);bail.rotation.y=.38;
 radial(reel,-.046,0,0,.013,.041,gold);
 line3(crank,[[0,0,0],[-.014,.012,.024],[-.022,.047,.045]],.007,silver);
 radial(crank,-.043,.047,.045,.014,.048,carbon);
 for(let i=0;i<10;i++){
  const radius=.014-.00094*i,j=group(rod);
  const segment=mesh(j,new T.CylinderGeometry(radius-.00094,radius,.203,9),carbon,0,0,.1);
  segment.rotation.x=pi/2;
  ferrules.push(j);
  if(i%2||!i){
   shaft(j,0,.187,radius+.001,.016,i%4===1?red:gold);
   const eye=mesh(j,new T.TorusGeometry(.009,.0022,5,10),silver,0,-radius-.011,.194);
   eyelets.push(eye)
  }
 }
 // High-visibility float with a weighted keel, striped stem and stopper.
 const vermilion=basic(0xff4521),bone=basic(0xfff4cf);
 oval(cork,0,-.006,0,.033,.081,.033,vermilion);
 radial(cork,0,.005,0,.035,.01,bone,'y',14);
 radial(cork,0,-.11,0,.006,.14,carbon,'y',8);
 radial(cork,0,.173,0,.009,.233,bone,'y',10);
 for(let i=0;i<5;i++)radial(cork,0,.09+.045*i,0,.0105,.028,i%2?carbon:vermilion,'y',9);
 oval(cork,0,.286,0,.012,.019,.012,vermilion);
 const foam=group(scene),bead=basic(0xd1eeed,{transparent:true,opacity:.76,depthWrite:false});
 const ripple=texture(256,256,c=>{
  c.translate(128,128);
  for(let n=0;n<7;n++){
   c.lineWidth=1+n%3;
   c.strokeStyle=n%2?'#17435476':'#ecffffb6';
   for(let j=0;j<5;j++){
    const a=1.257*j+n*.73;
    c.beginPath();c.arc(0,0,122-n*1.9,a,a+1+.21*cos(j+n));c.stroke()
   }
  }
 });
 const shadow=mesh(foam,new T.PlaneGeometry(.54,.16),basic(0x17322f,{map:texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)
 }),transparent:true,depthWrite:false}));
 shadow.rotation.x=-pi/2;
 for(let i=0;i<3;i++){
  const wave=mesh(foam,new T.RingGeometry(.8,1,56),basic(0xffffff,{map:ripple,transparent:true,depthWrite:false,side:T.DoubleSide}));
  wave.rotation.x=-pi/2;waves.push(wave)
 }
 for(let k=0;k<14;k++)drops.push(oval(foam,0,0,0,.009,.017,.009,bead));
 const geom=body.geometry,p=geom.attributes.position,col=geom.attributes.color;
 const fins=[];
 for(const s of [-1,1]){
  line3(fish,[[.074,.028,s*.016],[.082,.012,s*.024],[.084,-.01,s*.024],[.079,-.029,s*.016]],.0013,carbon);
  line3(fish,[[.123,-.01,s*.015],[.143,-.005,s*.007],[.149,-.002,0]],.0011,red);
  oval(fish,.106,.011,s*.025,.0013,.0013,.0013,bone);
  fins.push(patch(fish,[[[-.03,-.025,s*.011],[.011,-.04,s*.003]],[[-.052,-.051,s*.027],[-.04,-.043,s*.014]]],fin));
 }
 for(let n=0;n<3;n++){
  const y=.011*(n-1);
  line3(tail,[[-.009,y,0],[-.035,1.83*y,0],[-.04-.024*abs(n-1),2.95*y,0]],.0009,gold)
 }
 // Use the body coordinates to place scales, flanks and specimen markings.
 const uv=[];
 for(let i=0;i<p.count;i++)uv.push((p.getX(i)+.113)/.26,i%25/24);
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 body.material.map=texture(512,256,(c,w,h)=>{
  c.fillStyle='#f9f6e9';c.fillRect(0,0,w,h);
  c.lineWidth=1.5;
  for(let row=0;row<16;row++)for(let k=0;k<21;k++){
   c.beginPath();c.arc(k*19+9*(row%2),row*16,10,pi*.58,pi*1.42);
   c.strokeStyle='#4d514938';c.stroke()
  }
 });
 body.material.needsUpdate=true;
 function colour(kind){
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),a=i%25*pi/12,side=cos(a);
   const wave=sin(83*x+1.9*a)+cos(151*x-3*a)+sin(a*4);
   const light=.84-.34*side;
   const koi=kind===4&&wave>.45,dark=kind===3&&wave>.92||kind===4&&wave< -2.06;
   col.setXYZ(i,dark?.24:light,koi?.18:dark?.22:light,koi?.09:dark?.23:light*.92)
  }
  col.needsUpdate=true
 }
 const axis=V(),elbow=V(),q=new T.Quaternion(),down=V(0,-1,0);
 function reach(r,j,target){
  // Aim the centre of the closed fist, accounting for the tapered sleeve.
  const local=r.upper.worldToLocal(target).sub(j.arm.position),a=.304,b=.323;
  const d=clamp(local.length(),.065,a+b-.001),along=(d*d+a*a-b*b)/(2*d);
  axis.copy(local).normalize();
  elbow.set(j.sign*.65,-1,-.48);
  elbow.addScaledVector(axis,-axis.dot(elbow)).setLength(Math.sqrt(max(0,a*a-along*along))).addScaledVector(axis,along);
  const wrist=axis.multiplyScalar(d).sub(elbow);
  j.arm.quaternion.setFromUnitVectors(down,elbow.normalize());
  wrist.applyQuaternion(q.copy(j.arm.quaternion).invert()).divide(j.arm.scale);
  j.fore.quaternion.setFromUnitVectors(down,wrist.normalize())
 }
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function draw({status,age,phi,tension,gain,afloat,bob}){
  const cast=status==='cast',bite=status==='bite',reelIn=status==='reel',landed=status==='catch',miss=status==='miss';
  const backswing=cast?sin(pi*min(1,age/.43))**2:0;
  const lift=reelIn?smooth(age/.19)*(.33+.49*tension+.12*sin(age*5.1)):
    landed?.57*(1-smooth(age/1.93)):0;
  const pull=reelIn?tension:0,breath=.012*sin(3*clock);
  if(!afloat)avatar.pose(stride,0);
  const r=avatar.armature;
  r.upper.rotation.set(.105+.085*sin(5*age)*pull-.19*backswing-.125*lift,-.086-.09*pull,0);
  r.head.rotation.set(.12+.1*pull,-.04,0);
  rod.position.copy(person.localToWorld(V(.024,r.pelvis.position.y+.302+.185*backswing+.084*lift+breath,.444-.161*backswing-.072*lift)));
  rod.rotation.set(-.227-1.08*backswing-lift+breath+.09*(cast?sin(4*pi*age/.78):0),phi+.08*pull*sin(5*age),-.103,'YXZ');
  crank.rotation.x=gain*12*pi;
  reach(r,r.joints[1],rod.localToWorld(V(.025,0,.016)));
  reach(r,r.joints[0],crank.localToWorld(V(-.051,.047,.045)));
  avatar.grasp(1.27,1.44);avatar.refitPose();
  let y=0,z=.207;
  for(let i=0;i<ferrules.length;i++){
   const u=(i+.5)/10,flex=u*u*(.064+pull*.78+lift*.194+backswing*.64+(cast?.26*sin(age*15):0));
   ferrules[i].position.set(0,y,z);ferrules[i].rotation.x=flex;
   z+=.2*cos(flex);y-=.2*sin(flex)
  }
  const tip=eyelets.at(-1).getWorldPosition(V());
  if(cast){
   const u=clamp((age-.232)/.548,0,1);
   cork.position.lerpVectors(tip,bob,u);
   cork.position.y+=1.77*u*(1-u)-.298*(1-u);
  }
  cork.rotation.set((bite?.36:reelIn?.63:.08)*sin(clock*5),phi,cast?.46*sin(12*age):.08*cos(clock*3),'YXZ');
  const point=cork.localToWorld(V(0,.016,0));
  const source=reel.localToWorld(V(0,.027,.104));
  coords.setXYZ(0,source.x,source.y,source.z);
  for(let i=0;i<eyelets.length;i++){
   const pt=eyelets[i].getWorldPosition(V());coords.setXYZ(i+1,pt.x,pt.y,pt.z)
  }
  const slack=cast?.015:reelIn?.116*(1-tension):bite?.086:.245;
  for(let i=1;i<=16;i++){
   const u=i/16,pt=tip.clone().lerp(point,u);
   coords.setXYZ(i+eyelets.length,pt.x,pt.y-4*slack*u*(1-u),pt.z)
  }
  coords.needsUpdate=true;
  foam.visible=!cast&&(!miss||age<.7)&&(!landed||age<3.4);
  foam.position.set(cork.position.x,.018,cork.position.z);
  for(let i=0;i<3;i++){
   const wave=waves[i],f=(age*(bite?1.66:reelIn?1.23:.56)+i/3)%1;
   wave.rotation.z=i*.64+clock*.18;
   wave.scale.setScalar(.045+f*(bite||reelIn||landed?.59:.41));
   wave.material.opacity=(1-f)**1.38*(bite||reelIn||landed?.87:.46)
  }
  const burst=landed&&age>1.44?age-1.44:reelIn?age%.83:age;
  for(let i=0;i<drops.length;i++){
   const t=burst-i*.008,o=drops[i],a=i*2.4,d=t*(.37+.16*(i%5));
   o.visible=t>=0&&t<.32;
   if(o.visible)o.position.set(d*sin(a),t*(1.23+.14*(i%4)-4.9*t),d*cos(a))
  }
  shadow.visible=fish.visible;
  if(fish.visible){
   const f=clock*13;
   tail.rotation.y=.47*sin(f);fish.rotation.x=.18*sin(f*.64);
   fish.rotation.y=phi+.28*sin(f*.53);
   // Run the float ahead of the mouth, then let the fish break free.
   const off=V(-.17*fish.scale.x,0,-.044).applyQuaternion(fish.quaternion);
   const follow=landed?1-smooth(age/.73):1;
   fish.position.x=cork.position.x+off.x*follow;
   fish.position.z=cork.position.z+off.z*follow;
   for(const [i,o] of fins.entries())o.rotation.x=(i?1:-1)*.24*sin(f);
   if(landed){
    const t=smooth((age-.12)/1.48);
    fish.position.y=.064+.43*sin(pi*t)-.68*max(0,age-1.56);
    fish.rotation.z=.62*cos(pi*t)+.09*sin(f)
   }
   shadow.position.set(fish.position.x-cork.position.x,-.004,fish.position.z-cork.position.z);
   shadow.rotation.z=phi;
   shadow.material.opacity=.49-.55*max(0,fish.position.y);
   shadow.scale.setScalar(fish.scale.x)
  }
 }
 return {draw,colour,hide(){foam.visible=false}}
}
