// The humpback bridge in B is a pedestrian crossing. The geometry, route arrows,
// character support and camera share one metric profile. See coverage.md.
const bridgeWalk=(()=>{
 const {x:X,z:Z,half:H,rail:R}=sights.arch;
 const N=18,run=.3,span=N*run,rise=2.06,paving=.06,grade=rise/(.75*span);
 const side=[-1,1],rails=new Set(),base=0xb9ae9b,pale=0xddd4c2,rock=0x948d7e,edge=0x726d62;
 const q=V(0,0,1),ax=V(0,1,0);
 const soft=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 // A quartic shoulder meets the central landing with a horizontal tangent.
 function arch(d){
  const t=clamp((H-abs(d))/span,0,1);
  return paving+grade*span*t*(1-.25*t*t*t)
 }
 function gradeAt(d){
  const t=clamp((H-abs(d))/span,0,1);
  return -Math.sign(d)*grade*(1-t*t*t)*soft((H+.085-abs(d))/.39)
 }
 function treadHeight(d){
  if(abs(d)>=H)return paving;
  const i=Math.floor((H-abs(d))/run);
  return arch(i>=N?0:H-(i+.5)*run)
 }
 const inside=(x,z)=>abs(z-Z)<R&&abs(x-X)<H+.64;
 function height(x,z){
  if(!inside(x,z))return 0;
  const d=x-X;
  if(abs(d)>=H)return paving*soft((H+.64-abs(d))/.64);
  // Keep the body on a smooth ramp; distribute the individual risers to the
  // feet in pose(). This avoids the full camera stepping 14 cm in a frame.
  return arch(d)
 }
 function vehicleBlocked(x,z,r){return abs(x-X)<H+r&&abs(z-Z)<R+r}
 function marker(m,x,z){
  if(!inside(x,z))return m.setPosition(x,G+.123,z);
  m.premultiply(slopeMatrix.makeRotationZ(Math.atan(gradeAt(x-X))));
  return m.setPosition(x,G+.168+height(x,z),z)
 }
 const slopeMatrix=new T.Matrix4();
 function build(){
  const saved=root;root=scene;
  // A separate finish avoids projecting horizontal paving joints vertically
  // through the arch, risers and posts. Granite speckles use a metric scale.
  materialCode.bridgeGranite=`
    vec3 normalB=abs(normalize(wn));
    vec2 faceB=normalB.y>.66?wp.xz:vec2(normalB.x>normalB.z?wp.z:wp.x,wp.y);
    float fineB=1.-smoothstep(.004,.028,length(fwidth(faceB)));
    float cloudB=n(faceB*2.1);
    float seamB=n(faceB*vec2(5.3,8.6)+.83*cloudB);
    float grainsB=hash(floor(faceB*178.6))-.5;
    float waterB=1.-smoothstep(1.33,1.85,wp.y+.17*seamB);
    float splashB=smoothstep(.23,.68,cloudB)*waterB;
    diffuseColor.rgb*=(.722+.211*cloudB+.145*seamB+.181*grainsB*fineB)*(1.-damp*.276);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.413,.518,.445),splashB);
    diffuseColor.rgb+=vec3(.037,.033,.026)*fineB*smoothstep(.24,.46,grainsB);
  `;
  const granite=surface('bridgeGranite');
  const B=(d,h,v,w,y,l,c,m=granite)=>box(X+d,G+h,Z+v,w,y,l,c,m);
  const rim=(a,b,v,h,w,c)=>beam([X+a,G+arch(a)+h,Z+v],[X+b,G+arch(b)+h,Z+v],w,w,c,granite);
  // The stone barrel only spans the canal. Shoulders run onto the paved banks.
  const radius=4.225;
  const under=d=>abs(d)>=radius?.026:.072+1.47*Math.sqrt(max(0,1-(d/radius)**2));
  function stepBlock(d,w,k){
   const top=treadHeight(d),low=under(max(0,abs(d)-w*.41)),fill=top-low;
   if(fill>.092)B(d,low+(fill-.085)/2,0,w+.008,fill-.085,R*2-.048,k%3?base:0xafa695);
   B(d,top-.056,0,w+.008,.107,R*2+.187,rock);
   B(d,top-.037,0,w-.003,.076,R*2+.208,k%5?pale:0xd8cebb);
   B(d,top+.001,((k%3)-1)*.314,.873*w,.004,.017,rock);
   if(k<N)B(d+.107*Math.sign(d),top+.001,0,.016,.004,1.996,0xa69a83);
  }
  for(let s of side){
   for(let i=0;i<N;i++)stepBlock(s*(H-(i+.5)*run),run,i);
   for(let a of side){
    B(s*4.422,.221,a*R,.693,.54,.376,rock);
    B(s*4.399,.489,a*R,.771,.094,.415,base)
   }
   B(s*(H+.283),.024,0,.565,.091,2*R+.22,base);
   for(let k=-1;k<=1;k++)B(s*(H+.279),.071,k*.704,.527,.009,.019,edge)
  }
  for(let i=-1;i<=1;i++)stepBlock(i*(H-span)*2/3,(H-span)*2/3,N);
  // Carry a continuous stone lining under the arch. Each slab follows the
  // tangent of the elliptical barrel, independently of the stair risers.
  for(let j=0;j<41;j++){
   const a=pi*j/41,b=pi*(j+1)/41;
   const u=radius*cos(a),v=radius*cos(b),h=.087+1.47*sin(a),k=.087+1.47*sin(b);
   const tilt=new T.Quaternion().setFromAxisAngle(q,Math.atan2(k-h,v-u));
   draw(cube,X+(u+v)/2,G+(h+k)/2,Z,Math.hypot(k-h,v-u)+.027,.178,2*R-.012,j%3?rock:0x9a9287,granite,tilt)
  }
  // Alternating cut voussoirs, deep soffit, darker joints and a projecting
  // keystone. Every rail is solid all the way to its end post.
  for(let a of side){
   const v=a*R;
   for(let j=0;j<41;j++){
    const p=(t,r=0,z=0)=>[X+(radius+r)*cos(t*pi/41),G+.061+(1.47+r)*sin(t*pi/41),Z+v+a*z];
    const c=j===20?pale:j%4===0?0xbcb4a2:0xccc3af;
    beam(p(j),p(j+1),.169,.23,edge,granite);
    beam(p(j+.048,.093,.061),p(j+.952,.093,.061),j===20?.27:.21,j===20?.32:.189,c,granite);
    beam(p(j,.214,.039),p(j+1,.214,.039),.043,.141,rock,granite)
   }
   for(let n=-8;n<=8;n++){
    // Keep the handrail continuous but leave the view from the crest open.
    const d=n*(H-.062)/8,y=arch(d),end=abs(n)===8;
    B(d,y+.517,v,end?.178:.127,1.092,end?.193:.134,pale);
    B(d,y+.171,v,.207,.267,.224,base);
    B(d,y+.993,v,.181,.138,.189,base);
    if(end){
     B(d,y+1.107,v,.229,.109,.242,pale);
     B(d,y+1.181,v,.184,.054,.193,rock);
     pole(X+d,G+y+1.228,Z+v,.109,.058,pale,granite);
     for(let petal=0;petal<7;petal++){
      const t=petal*2*pi/7;
      draw(leaf,X+d+.05*cos(t),G+y+1.291,Z+v+.05*sin(t),.059,.083,.054,base,granite,t)
     }
     ball(X+d,G+y+1.354,Z+v,.069,.107,.069,pale,granite);
     for(let sign of side){
      B(d,y+.624,v+sign*.097,.123,.511,.016,rock);
      B(d,y+.624,v+sign*.107,.088,.471,.016,base)
     }
    }
    if(n===8)continue;
    const b=(n+1)*(H-.062)/8;
    for(let [h,w,c] of [[.096,.178,base],[.312,.065,pale],[.945,.103,rock],[1.022,.088,pale]])rim(d,b,v,h,w,c);
    for(let sign of side){
     let u=(d+b)*.5+sign*.127;
     B(u,arch(u)+.621,v,.051,.61,.069,pale);
     rim(u,(d+b)*.5,v,.761,.043,base)
    }
    const start=X+(d+b)*.5;
    block(start,Z+v,b-d+.11,.218,arch((b+d)*.5)+1.103);
    rails.add(solids.at(-1))
   }
  }
  flush();root=saved
 }
 let lastX=NaN,lastZ=NaN,tilted=false;
 function step(dt){
  const p=person.position,floor=height(p.x,p.z);
  // Integrate airborne height in world space. The deck can rise under the
  // player or fall away during flight; landing occurs on the new tread.
  if(lift>0||vY>0){
   const oldBase=Math.hypot(p.x-lastX,p.z-lastZ)<.81?height(lastX,lastZ):floor;
   vY-=14*dt;
   lift=max(0,oldBase+lift+vY*dt-floor);
   if(!lift)vY=0
  }else vY=0;
  p.y=G+.022+floor+lift;feet.position.y=.045-lift;
  if(floor>0){
   const m=gradeAt(p.x-X);
   ax.set(-m*cos(head),1,-m*sin(head)).normalize();
   feet.quaternion.setFromUnitVectors(q,ax);tilted=true
  }else if(tilted){feet.rotation.set(-pi/2,0,0);tilted=false}
  lastX=p.x;lastZ=p.z
 }
 function pose(){
  const p=person.position,r=avatar.armature;
  if(!inside(p.x,p.z)||lift>.025||!r||!r.joints.every(j=>Number.isFinite(j.level)))return;
  const y=height(p.x,p.z),a=head+r.pelvis.rotation.y;
  let hip=r.pelvis.position.y;
  for(let j of r.joints){
   const d=p.x-X+(j.leg.position.x+r.pelvis.position.x)*cos(a)+j.forward*sin(a);
   const f=clamp((H+.18-abs(d))/.24,0,1);
   // Blend toe contact at a riser boundary without double-counting the
   // swing height already in the source walk animation.
   const floor=.6*treadHeight(d)+.2*(treadHeight(d+.062)+treadHeight(d-.062));
   j.tread=j.level+f*(floor-y+.008);
   hip=min(hip,j.tread+Math.sqrt(max(.01,.772**2-j.forward**2)))
  }
  r.pelvis.position.y=hip;
  for(let j of r.joints){
   const v=hip-j.tread,u=j.forward;
   const k=Math.acos(clamp((v*v+u*u-.396**2-.382**2)/(.792*.382),-.985,1));
   j.leg.rotation.x=-Math.atan2(u,v)-Math.atan2(.382*sin(k),.396+.382*cos(k));
   j.calf.rotation.x=k;j.foot.rotation.x=j.roll-k-j.leg.rotation.x
  }
 }
 let previous=0,cx=NaN,cz=NaN;
 function camera(dt,first){
  const p=person.position,dx=p.x-X,dz=p.z-Z;
  if(abs(dx)>H+4.36||abs(dz)>5.41){previous=0;return false}
  const slope=inside(p.x,p.z)?gradeAt(dx):0;
  const facing=sin(yaw),forward=cos(yaw);
  if(first){
   previous=0;
   const tilt=pitch-.58*Math.atan(slope*facing);
   person.visible=false;
   cam.position.set(p.x,p.y+1.596+.021*clamp(walk/4,0,1)*sin(stride*2),p.z);
   cam.lookAt(p.x+facing*cos(tilt),cam.position.y-sin(tilt),p.z+forward*cos(tilt));
   cam.updateMatrixWorld();return true
  }
  const target=p.y+1.27,want=4.15*zoom*(innerWidth<innerHeight?1.17:1);
  const nx=-facing*cos(pitch),nz=-forward*cos(pitch);
  let desired=want,tilt=sin(pitch);
  // Lift the view over the crest on descent. Collapsing the camera to the
  // next stair would otherwise hide the avatar at every second railing post.
  for(let d=.21;d<=want+.01;d+=.1){
   const x=p.x+nx*d,z=p.z+nz*d,u=abs(x-X),v=abs(z-Z);
   if(u<H+.21&&v<R+.256){
    const lip=soft(1-abs(v-R)/.285);
    tilt=max(tilt,(G+arch(x-X)+.219+lip*1.115-target)/d)
   }
   const y=target+d*tilt;
   if(obstacles(x,z).some(b=>!rails.has(b)&&abs(x-b[0])<b[2]+.14&&abs(z-b[1])<b[3]+.14&&y<G+b[4]+.23)){
    desired=max(.18,d-.24);break
   }
  }
  if(previous&&Math.hypot(cx-p.x,cz-p.z)<.99&&desired>previous)
   desired=previous+(desired-previous)*(1-Math.exp(-dt*7));
  previous=desired;cx=p.x;cz=p.z;
  cam.position.set(p.x+nx*desired,max(G+.42,target+tilt*desired),p.z+nz*desired);
  cam.lookAt(p.x,target,p.z);cam.updateMatrixWorld();
  person.visible=desired>.85;return true
 }
 build();
 return {height,step,pose,camera,marker,vehicleBlocked}
})();


