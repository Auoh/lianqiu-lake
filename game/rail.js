// Bidirectional eight-stop alignment. Station platforms are level.
const stopTime=6,legTime=24;
// Latin names are the spellings on LQ-104, not automatic transliterations.
const railEnglish=Object.freeze({A:'Kongqiao',B:'Watertown',C:'Central',D:'Rainbow',E:'Chunsun',F:'Plaza',G:'Hongdou',H:'Shell'});
// A bidirectional shuttle uses the same physical track and platform doors.
// Clock always advances. Reflect the leg index around the boarding station on reverse trips.
let travelSign=1,turnAt=0;
const railNext=a=>stops[(a.index+travelSign+8)%8];
function lineHeading(sign){
 if(sign===travelSign)return;
 if(travelSign<0){
  const physical=Math.floor(clock/legTime)%8;
  clock+=((trainIndex-physical+8)%8)*legTime
 }
 turnAt=trainIndex;travelSign=sign;prevMap=-1
}
function shortWay(from,to){const target=stops.find(a=>a.id===to);return target&&(target.index+8-from.index)%8>4?-1:1}

// Keep LQ-104's station adjacency and opposite banks. The control points below
// fit the actual clearance corridors in this game, not surveyed coordinates.
// Horizontal and vertical coordinates are resampled by 3D arc length.
const railProfile=(()=>{
 const sections=[],N=768;
 const bump=(v,c,r)=>abs(v-c)>=r?0:.5+.5*cos(pi*(v-c)/r);
 function position(i,u){
  const a=stops[i],b=stops[(i+1)%8];
  if(u===0||u===1){
   const k=u===0?a:b;return [k.x,k.z,6.54]
  }
  if(a.s!==b.s){
   // Preserve the first 23 m of the station return so the boarding edge
   // remains parallel to the coach ends, then shift and vary the return radii.
   const k=u*pi,h=sin(k),w=clamp((h-.21)/.75,0,1),m=w*w*(3-2*w);
   const radius=113+m*(i===0?-17-6*cos(k):6+6*cos(k));
   return [a.x*cos(k),a.z+a.s*h*radius,6.54+m*(i===0?.48:.79)]
  }
  const z=a.z+(b.z-a.z)*u,v=abs(z);
  let dx=0,y=6.54;
  switch(i){
   case 1:dx=1.16*bump(z,326,29)-3.02*bump(z,249,76)+.97*bump(z,196,43);break;
   case 2:dx=5.44*bump(z,63,46)-4.65*bump(z,-19,63)+2.44*bump(z,-76,36);break;
   case 3:dx=-1.21*bump(z,-219,67)+1.83*bump(z,-292,59);break;
   case 5:dx=-4.12*bump(z,-301,55)+4.59*bump(z,-222,68);break;
   case 6:dx=2.32*bump(z,-69,43)-5.29*bump(z,2,64)+3.28*bump(z,74,37);break;
   case 7:dx=2.17*bump(z,244,91)-1.47*bump(z,305,49);break
  }
  if(i===3||i===7){
   // Leave 10 m level either side of each crossing. Rounded 9 m transitions
   // between a constant gradient and the level vegetated crown of the berm.
   const p=clamp((51-abs(v-239))/47,0,1),m=.19;
   const e=p<m?p*p/(2*m*(1-m)):p>1-m?1-(1-p)**2/(2*m*(1-m)):(p-m*.5)/(1-m);
   y-=2.61*e
  }else if(i===1||i===5)y+=.428*bump(v,227,56);
  else y+=.557*bump(z,i===2?-18:21,66);
  return [a.s*(113+dx),z,y]
 }
 for(let i=0;i<8;i++){
  const samples=[],s=new Float64Array(N+1);
  for(let j=0;j<=N;j++){
   const p=position(i,j/N);samples.push(p);
   if(!j)continue;
   const q=samples[j-1];s[j]=s[j-1]+Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
  }
  for(let j=0;j<=N;j++){
   const p=samples[j],prev=samples[max(0,j-1)],next=samples[min(N,j+1)];
   if(j===0||j===N)p.push(0,stops[(i+(j===N?1:0))%8].s);
   else{
    const dx=next[0]-prev[0],dz=next[1]-prev[1],length=Math.hypot(dx,dz);
    p.push(dx/length,dz/length)
   }
  }
  sections.push({s,samples,length:s[N]})
 }
 function sample(i,d){
  if(d<0){i=(i+7)%8;d+=sections[i].length}
  else if(d>sections[i].length){d-=sections[i].length;i=(i+1)%8}
  const {s,samples}=sections[i];
  let l=0,r=N;
  while(r-l>1){const m=(l+r)>>1;if(s[m]>d)r=m;else l=m}
  const f=(d-s[l])/(s[r]-s[l]),a=samples[l],b=samples[r],mix=j=>a[j]+(b[j]-a[j])*f;
  return [mix(0),mix(1),Math.atan2(mix(3),mix(4)),mix(2)]
 }
 function pose(i,d){
  const p=sample(i,d),front=sample(i,d+4.15),rear=sample(i,d-4.15);
  // A rigid coach spans its two bogies instead of following the local slope
  // of one sample. At a crest the axle centres therefore stay on the rails.
  p[3]=(rear[3]+front[3])*.5;p[4]=Math.atan2(rear[3]-front[3],8.30);
  return p
 }
 return {sections,sample,pose}
})();
const legLength=i=>railProfile.sections[i].length;
function track(index,u){return railProfile.sample(index,u*legLength(index))}
function coachesAlongTrack(i,d){
 const inv=train.quaternion.clone().invert();
 for(const {o,offset} of articulated){
  const [x,z,dir,y,pitch]=railProfile.pose(i,d+offset);
  o.rotation.set(pitch,dir,0,'YXZ');
  o.quaternion.premultiply(inv);
  o.position.set(x,y,z).sub(train.position).applyQuaternion(inv);
  o.position.sub(V(0,0,offset).applyQuaternion(o.quaternion))
 }
}
let trainIndex=0;
function runTrain(t){
 const phase=t%legTime;
 const index=Math.floor(t/legTime)%8;
 trainIndex=travelSign===1?index:(turnAt*2-index+8)%8;
 let u=clamp((phase-stopTime)/(legTime-stopTime),0,1);
 const leg=travelSign>0?trainIndex:(trainIndex+7)%8;
 const f=u*u*(3-2*u),q=travelSign>0?f:1-f;
 const d=legLength(leg)*q,[x,z,a,y,pitch]=railProfile.pose(leg,d);
 train.position.set(x,y,z);train.rotation.set(pitch,a,0,'YXZ');coachesAlongTrack(leg,d)
}
function station(){return clock%legTime<stopTime}
function gateNear(p){
 return stops.find(a=>Math.hypot(p.x-a.s*108,p.z-a.z)<6.4)
}
// Short camera exposure change when crossing the station concourse. The
// input state changes immediately and the transition never blocks controls.
let railBoardedAt=-Infinity,railCurtain=null;
function railCrossing(on){
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 railBoardedAt=on&&!reduce?clock:-Infinity;
 railCurtain?.cancel?.();
 if(!reduce&&typeof canvas.animate==='function'){
  railCurtain=canvas.animate([{opacity:.32},{opacity:.84,offset:.42},{opacity:1}],{duration:on?455:352,easing:'ease-out'})
 }
}
function takeTrain(){if(conductor.active)journal.end();
 let dest=gateNear(person.position);if(!dest)return;
 if(trainIndex!==dest.index||!station()||clock%legTime>4.5){
  let cycle=8*legTime;clock+=((dest.index*legTime+3-clock)%cycle+cycle)%cycle;
  environment(clock)
 }
 stopInputs();trail.board(dest);mode='rail';rideView=0;lookAround=lookDown=0;aerial=false;person.visible=false;velocity=0;pitch=.287;orbit=0;head=train.rotation.y+(travelSign<0?pi:0);yaw=head+.88;railCrossing(true);refresh();say(dest.name+'站 · 下一站 '+railNext(dest).name+'站 · 点站名预约下车')
}
function disembark(){if(conductor.active)journal.end();
 let a=stops[trainIndex];lineHeading(1);aerial=false;mode='foot';person.visible=true;
 // A parked vehicle can occupy the street-side spawn. Keep the exit inside
 // this station's F zone and move along the same kerb before crossing it.
 let exit=[108,0];
 findExit:for(const u of [108,106,104])for(const dz of [0,1.7,-1.7,3.4,-3.4,4.8,-4.8]){
  if(free(a.s*u,a.z+dz,.39)){exit=[u,dz];break findExit}
 }
 person.position.set(a.s*exit[0],G+.03,a.z+exit[1]);
 person.rotation.y=yaw=head=-a.s*pi/2;pitch=.19;railCrossing(false);refresh();trail.exit(a);say(a.id+' 区 · '+a.title)
}
// Boarding faces share one physical datum. The coach floor is at 6.54 + 1.147.
const boardingHeight=7.66;
function platformInset(a,v){
 // v increases toward the front of the train. End stations meet a tangent return.
 const q=abs(a.z)>300?max(0,v*a.s*Math.sign(a.z)):0;
 return 111.45-Math.sqrt(max(0,111.45*111.45-q*q))
}
const railBerm=(()=>{
 const g=new T.BoxGeometry(),a=g.attributes.position;
 for(let i=0;i<a.count;i++)if(a.getY(i)<0)a.setX(i,a.getX(i)*1.46);
 g.computeVertexNormals();return g
})();
function makeLoop(){
 for(let i=0;i<8;i++){
  const a=stops[i],s=a.s,z=a.z,steps=Math.ceil(legLength(i)/3.28);
  let lastPier=-30;
  for(let j=0;j<steps;j++){
   const d=j*legLength(i)/steps;
   const p=track(i,j/steps),q=track(i,(j+1)/steps);
   const y=(p[3]+q[3])*.5,cx=(p[0]+q[0])*.5,cz=(p[1]+q[1])*.5;
   const onBerm=(i===3||i===7)&&abs(abs(cz)-239)<34.4;
   const nearStop=min(d,legLength(i)-d)<24;
   // Build a chord between the actual offset rail heads. Keeping pitch
   // separate from yaw avoids twisting the slab around a vertical curve.
   function strip(dx,dy,w,h,c,m=stone){
    const x0=p[0]+dx*cos(p[2]),z0=p[1]-dx*sin(p[2]);
    const x1=q[0]+dx*cos(q[2]),z1=q[1]-dx*sin(q[2]);
    const X=x1-x0,Z=z1-z0,H=q[3]-p[3];
    const rot=new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(H,Math.hypot(X,Z)),Math.atan2(X,Z),0,'YXZ'));
    box((x0+x1)*.5,y+dy,(z0+z1)*.5,w,h,Math.hypot(X,Z,H)+.063,c,m,rot)
   }
   if(onBerm){
    // Rail in grass, flanked by tapered planted shoulders and retaining kerbs.
    // Local road elevation is unchanged. The grass is actual raised terrain.
    const dz=q[1]-p[1],dx=q[0]-p[0],height=y-G+.13;
    draw(railBerm,cx,G+height*.5-.32,cz,4.42,height,Math.hypot(dx,dz)+.372,0x69824e,meadow,Math.atan2(dx,dz));
    strip(0,-.221,4.52,.306,0x748f4f,meadow);
    for(let e of [-1,1]){
     strip(e*2.244,-.265,.229,.323,0x9e957b);
     strip(e*.77,-.172,.342,.093,0x4d5441);
     for(let k=0;k<3;k++){
      const f=(k+.5)/3,u=1.764+.136*sin(k*13.4+j*1.67);
      const xx=p[0]+dx*f+e*u*cos(p[2]),zz=p[1]+dz*f-e*u*sin(p[2]);
      draw(leaf,xx,p[3]+(q[3]-p[3])*f-.028,zz,.341,.146+.054*cos(j*4),.486,k===0?0x94a85b:0x5e874b,foliage,j*.35)
     }
    }
    block(cx,cz,6.51+abs(dx),abs(dz)+.36,y-G-.063);
   }else{
    strip(0,-.6,4.12,.71,0xbcb8ab);
    strip(0,-1.037,2.144,.25,0x868780);
    strip(0,-.22,3.28,.13,0x686d67);
    for(let e of [-1,1]){
     strip(e*2.051,-.694,.038,.093,0x777b78);
     strip(e*1.936,-1.004,.257,.111,0x8a8c89);
     if(e===1||!nearStop){
      strip(e*1.979,-.07,.134,.541,0x667579);
      strip(e*1.979,.237,.164,.074,0xabc0bf)
     }
    }
   }
   for(let e of [-1,1]){
    strip(e*.77,-.092,.126,.151,0x664e3c);
    strip(e*.77,-.004,.092,.042,0xb2b3b1)
   }
   const aboveRoad=onSpan(p[1],-1.53)||abs(abs(p[0])-104)<3.61||
    avenues.some(v=>abs(abs(p[0])-v)<6.59);
   const abutment=(i===3||i===7)&&abs(abs(p[1])-239)<36.21;
   const occupied=solids.some(([X,Z,w,D])=>abs(p[0]-X)<w+.79&&abs(p[1]-Z)<D+.79);
   if(d-lastPier>15.35&&!onBerm&&!abutment&&!aboveRoad&&!occupied){
    lastPier=d;
    const top=p[3]-1.378;
    pole(p[0],top*.5,p[1],.597,top+.048,0xbebcaf);
    pole(p[0],1.372,p[1],.654,.351,0x777971);
    pole(p[0],1.582,p[1],.642,.079,0x9d9f94);
    for(let yy=2.54;yy<top-.29;yy+=1.16)pole(p[0],yy,p[1],.603,.026,0x858782);
    box(p[0],top,p[1],3.57,.375,1.23,0xa29f94,stone,p[2]);
    for(let e of [-1,1]){
     const X=d=>p[0]+e*d*cos(p[2]),Z=d=>p[1]-e*d*sin(p[2]);
     beam([X(.181),top-.81,Z(.181)],[X(1.574),top,Z(1.574)],.465,.981,0xadaea1);
     box(X(1.406),top+.297,Z(1.406),.544,.24,.855,0x5b6661,stone,p[2]);
     box(X(2.06),top+.757,Z(2.06),.025,.694,.053,0x62685f,stone,p[2])
    }
    block(p[0],p[1],1.28,1.28,top-G+.2)
   }
  }
  curveBox(s*108,z,11.8,28,0xc6b799);
  // Segment the edge around the bend, leaving room for the end cars to swing.
  for(let v=-15;v<16;v+=2){
   const inset=platformInset(a,v+Math.sign(v)),edge=111.457-inset,near=107.16,w=edge-near;
   const segment=(u,y,width,height,co,m=stone)=>box(s*u,y,z+s*v,width,height,2,co,m);
   segment(near+w*.5,7.415,w,.41,0xc7c1b2);
   segment(near+w*.5,7.631,w,.058,0xc8bdac,pavers);
   segment(edge-.13,7.673,.253,.039,0xe3b454);
   segment(edge-.013,7.44,.042,.223,0x54585a);
   segment(edge-.365,7.667,.05,.019,0xf7efe0);
  }
  box(s*108.92,5.983,z,3.52,.446,31.98,0xb9b5a8);
  for(let dx of [107.412,109.825]){
   box(s*dx,6.718,z,.296,1.162,31.91,0xa6a194);
   box(s*dx,6.312,z,.458,.159,31.93,0x776f60);
   box(s*dx,7.083,z,.466,.26,31.96,0xd2ccbb);
  }
  for(let j=-3;j<=3;j++){
   pole(s*108.3,9.025,z+j*4.5,.129,2.81,green);
   for(let dir of [-1,1]){
    if(j===0){
     // On the centre post, send the braces longitudinally behind the platform sign.
     beam([s*108.225,9.19,z],[s*108.225,10.33,z+1.87*dir],.129,.12,green)
    }else beam([s*108.3,9.19,z+j*4.5],[s*108.3+1.82*dir,10.33,z+j*4.5],.14,.15,green)
   }
  }
  // Keep the return-end gutter outside the swept envelope of rooftop HVAC.
  const roofMid=abs(z)>300?108.743:109.2;
  box(s*roofMid,10.57,z,2*(roofMid-106.57),.23,31.8,green);
  for(let k=-2;k<=2;k++)box(s*(roofMid+k*.94),10.73,z,.076,.15,31.7,0x7c938c);
  for(let t of [-1,1]){
   box(s*110.3,3.56,z+t*9,2.31,4.35,3.49,steel);
   block(s*110.3,z+t*9,2.31,3.49,5);
   box(s*109.05,3.05,z+t*9,.25,3.41,2.6,0x86a3a7,glazed)
  }
  box(s*110.6,3.6,z,1.25,4.67,6.63,green);block(s*110.6,z,1.25,6.63,5);
  box(s*109.91,2.68,z,.15,2.75,3.32,0x5a6a68,glazed);
  // The bilingual hall sign and arrow sit on the apron in station-life.js.
  box(s*106.574,9.7,z,.188,1.38,5.47,green);
  box(s*106.587,9.7,z,.196,.074,5.54,0xb69960);
  // The track-side and street-side names share the same station directory.
  box(s*107.87,5.87,z,4.25,.18,7.32,0xf2d5a4)
 }
 flush()
}
makeLoop();
