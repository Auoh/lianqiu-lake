// Movable, jointed people and lane-following traffic. One draw per rigid human joint.
const living=(()=>{
 const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const chromePaint=finish(0xffffff,.38,.28);chromePaint.vertexColors=true;
 const egg=new T.SphereGeometry(1,11,8),disc=new T.CylinderGeometry(1,1,1,16);
 function batch(){
  let points=[],normals=[],colors=[],ids=[];
  const v=V(),mat=new T.Matrix4(),nmat=new T.Matrix3(),q=new T.Quaternion(),s=V();
  function add(g,c,m){
   nmat.getNormalMatrix(m);const i0=points.length/3,k=C(c),a=g.attributes;
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i).applyMatrix4(m);points.push(v.x,v.y,v.z);
    v.fromBufferAttribute(a.normal,i).applyMatrix3(nmat).normalize();normals.push(v.x,v.y,v.z);if(a.color)colors.push(a.color.getX(i)*k.r,a.color.getY(i)*k.g,a.color.getZ(i)*k.b);else colors.push(k.r,k.g,k.b)
   }
   if(g.index)for(const id of g.index.array)ids.push(i0+id);
   else for(let i=0;i<a.position.count;i++)ids.push(i0+i)
  }
  function shape(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   q.setFromEuler(eul.set(rx,ry,rz));mat.compose(v.set(x,y,z),q,s.set(w,h,d));add(g,c,mat)
  }
  function rod(c,p,b,r){
   let a=V(...p),end=V(...b),l=end.distanceTo(a);
   q.setFromUnitVectors(unit,end.clone().sub(a).normalize());
   mat.compose(a.lerp(end,.5),q,s.set(r,l,r));add(cyl,c,mat)
  }
  function lathe(c,rows,steps=14){
   let vs=[],ix=[];
   for(let [i,[h,w,d,z=0]] of rows.entries())for(let j=0;j<steps;j++){
    let k=vs.length/3,a=j*2*pi/steps,n=k+(j+1<steps?1:1-steps);
    vs.push(w*sin(a),h,z+d*cos(a));if(i)ix.push(k-steps,n-steps,k,n-steps,n,k)
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();add(g,c,new T.Matrix4())
  }
  function finishMesh(m=fabric){
   let g=new T.BufferGeometry();
   for(let [name,data] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
   g.setIndex(ids);g.computeBoundingSphere();return new T.Mesh(g,m)
  }
  return {add,hasPoints:()=>points.length>0,oval:(...a)=>shape(egg,...a),box:(...a)=>shape(cube,...a),disc:(...a)=>shape(disc,...a),rod,lathe,finishMesh}
 }
 const boneCache=new Map();
 function rigid(parent,key,build){
  if(!boneCache.has(key)){let b=batch();build(b);boneCache.set(key,b.finishMesh())}
  let o=boneCache.get(key).clone();o.receiveShadow=true;o.castShadow=true;parent.add(o);return o
 }
 const skins=[0xe3ac85,0xf1c7a2,0xd3986e,0xffcc9d],pants=0x263950,sole=0xecebdc,trimColor=0x142938;
 function outfit(h,id,color,cycling=false){
  const hero=id===0,coat=color,hat=hero?0xb93229:cycling?0xffdd79:0x24445b,skin=skins[id%4],hair=id%2?0x392524:0x242222;
  const key='outfit'+id;
  const root=h.o;
  // Keep actor transform, contact shadows and collision target owned by gameplay.
  if(root.children[0]?.isGroup)root.remove(root.children[0]);
  const pelvis=group(root),upper=group(pelvis),head=group(upper,0,.754,.025);
  rigid(upper,key,b=>{
   b.lathe(coat,[[.015,.177,.123],[.04,.20,.139],[.15,.20,.135],[.30,.186,.143],[.435,.22,.142],[.496,.208,.125],[.557,.108,.099],[.546,.055,.05]]);
   b.oval(pants,0,.003,0,.176,.091,.128);
   b.lathe(skin,[[.517,.069,.07],[.654,.067,.066]]);
   b.lathe(hat,[[.50,.129,.11],[.57,.111,.11],[.58,.099,.092]]);
   b.rod(trimColor,[0,.044,.136],[0,.523,.137],.006);
   // Tailored storm flap, shoulder seams, cuffs and hem rather than a bare lathed coat.
   b.lathe(0x25313b,[[.025,.19,.138],[.031,.2,.14],[.049,.202,.141]]);
   for(let side of [-1,1]){
    b.rod(0x35424c,[side*.103,.232,.123],[side*.166,.128,.089],.005);
    b.rod(0x38434a,[side*.109,.536,-.051],[side*.208,.481,-.024],.005);
    b.rod(0x443d37,[side*.087,.524,.077],[side*.037,.391,.137],.004);
    if(!hero&&!cycling){
     b.rod(0x34474f,[side*.076,.557,.08],[0,.322,.153],.006);
     b.box(0xe9e5d8,0,.288,.156,.072,.078,.005);
     b.box(0x376861,0,.30,.16,.056,.016,.004)
    }
   }
   if(hero){
    b.oval(0xdb8027,0,.504,-.079,.222,.095,.145);
    const teal=0x14525a,edge=0x122e34;
    b.lathe(teal,[[.072,.123,.07,-.176],[.095,.166,.098,-.176],[.19,.169,.103,-.176],[.401,.168,.104,-.171],[.472,.144,.082,-.166],[.498,.083,.069,-.166]]);
    b.box(edge,0,.196,-.274,.269,.14,.051);
    b.box(0x327177,0,.2,-.287,.255,.13,.039);
    b.box(0xc5e4cd,0,.241,-.311,.234,.012,.012);
    b.box(0xbb9055,0,.383,-.279,.093,.059,.011);
    for(let t of [-1,1]){
     b.rod(0x1c4145,[t*.117,.116,-.262],[t*.116,.4,-.248],.007);
     b.rod(0x294349,[t*.137,.087,-.236],[t*.141,.298,-.235],.011);
     b.box(0x294349,t*.152,.169,-.191,.062,.117,.095);
     b.disc(0x22363a,t*.157,.26,-.179,.038,.161,.04);
     b.disc(0x7d918c,t*.157,.347,-.179,.031,.021,.032);
     b.box(0x879f98,t*.121,.159,-.302,.014,.08,.004);
     b.rod(0x7c6746,[t*.093,.226,-.317],[t*.093,.245,-.316],.004)
    }
    b.box(edge,0,.383,-.286,.055,.009,.005);
    for(let s of [-1,1]){
     b.rod(edge,[s*.131,.471,-.152],[s*.131,.544,.019],.034);
     b.rod(edge,[s*.131,.544,.019],[s*.137,.39,.112],.029);
     b.rod(edge,[s*.137,.39,.112],[s*.155,.148,.087],.028);
     b.rod(teal,[s*.155,.148,.087],[s*.152,.159,-.179],.022);
     b.box(0xbbc9be,s*.135,.346,.129,.045,.025,.012);
     b.rod(0x17454b,[s*.073,.563,.087],[0,.274,.15],.008)
    }
    b.box(sole,0,.234,.151,.08,.101,.009);b.box(0x317579,0,.258,.158,.066,.016,.008)
   }
  });
  rigid(head,key+'face',b=>{
   b.lathe(skin,[[-.134,.028,.043,.059],[-.127,.047,.062,.047],[-.108,.073,.081,.029],[-.079,.087,.091,.021],[-.051,.099,.103,.012],[-.018,.109,.115,.003],[.009,.108,.112,.002],[.028,.11,.12],[.062,.111,.118],[.092,.098,.107],[.119,.077,.078],[.145,.009,.011]],24);
   b.oval(hair,0,.048,-.044,.122,.128,.102);
   b.oval(hair,0,.098,0,.119,.072,.125);
   if(id===7||id===31){
    for(let s of [-1,1]){
     b.rod(0x373637,[s*.014,.02,.13],[s*.069,.021,.123],.0022);
     b.rod(0x40372b,[s*.069,.021,.123],[s*.068,-.014,.123],.002);
     b.rod(0x40372b,[s*.068,-.014,.123],[s*.015,-.016,.13],.0017);
     b.rod(0x40372b,[s*.014,.019,.13],[s*.015,-.016,.13],.0017);
     b.rod(0x40372b,[s*.069,.014,.123],[s*.115,.009,.015],.0024)
    }
    b.rod(0x40372b,[-.014,.011,.13],[.014,.011,.13],.002)
   }
   for(let s of [-1,1]){
    b.oval(skin,s*.11,-.006,.003,.021,.034,.023);
    b.oval(hair,s*.106,.04,.037,.014,.044,.041);
    b.oval(0x794e3f,s*.044,.006,.111,.024,.0095,.004);
    b.oval(0xdbc4a8,s*.044,.004,.113,.019,.006,.004);
    b.oval(0x33221c,s*.044,.004,.117,.0065,.0068,.0025);
    b.oval(0xcac4a7,s*.044-.002,.006,.119,.0018,.0018,.001);
    b.rod(hair,[s*.026,.01,.116],[s*.062,.011,.108],.0017);
    b.oval(skin,s*.103,-.006,.013,.013,.023,.011);
    b.oval(0x855949,s*.115,-.009,.014,.006,.017,.008);
    b.rod(hair,[s*.023,.031,.117],[s*.064,.034,.101],.005)
   }
   b.oval(skin,0,-.011,.118,.0125,.032,.013);
   b.oval(skin,0,-.031,.124,.016,.011,.012);
   for(let s of [-1,1])b.oval(0x694232,s*.009,-.038,.128,.004,.002,.004);
   b.oval(0xbb7866,0,-.067,.112,.024,.006,.004);
   for(let s of [-1,1]){
    b.rod(0x764034,[0,-.063,.115],[s*.023,-.061,.109],.0025);
    b.rod(hair,[s*.063,.034,.101],[s*.076,.026,.088],.003);
    b.oval(hair,s*.099,.017,.038,.009,.029,.012);
   }
   if(!hero&&!cycling&&id%3!==1)for(let n=-4;n<=4;n++){
    b.oval(hair,n*.019,.134-.0018*n*n,.052,.029,.036,.068,-.27,.36,.24)
   }
   if(hero||cycling||id%3===1){
    b.oval(hat,0,.108,-.003,.137,.087,.148);
    b.oval(hat,0,.077,.121,.135,.014,.106);
    b.oval(trimColor,0,.084,-.135,.064,.025,.013);
    b.box(sole,0,.083,-.149,.066,.012,.006);
    if(!cycling)b.oval(hat,0,.194,0,.013,.009,.013)
   }else if(id%2===0)b.oval(hair,0,.028,-.164,.063,.121,.064,.48)
  });
  let joints=[];
  for(let sign of [-1,1]){
   const leg=group(pelvis,.093*sign,0,0),calf=group(leg,0,-.396,0),foot=group(calf,0,-.382,0),arm=group(upper,.219*sign,.453,0),fore=group(arm,0,-.304,0);
   rigid(leg,'thigh',b=>b.lathe(pants,[[-.401,.066,.07],[-.293,.076,.079],[-.145,.095,.099],[.02,.089,.104]]));
   rigid(calf,'calf',b=>{b.lathe(pants,[[-.355,.052,.056],[-.338,.06,.064],[-.22,.063,.066],[-.115,.075,.083],[-.043,.069,.072],[.02,.066,.066]]);b.oval(pants,0,0,0,.068,.074,.074)});
   rigid(foot,'trainer',b=>{
    b.oval(trimColor,0,-.015,.042,.071,.062,.13);
    b.oval(sole,0,-.058,.043,.077,.027,.139);
    b.box(0xc36e34,0,-.026,-.082,.085,.023,.011);
    b.oval(0x434849,0,-.077,.042,.073,.009,.132);
    b.oval(0xa1abaf,0,.023,.017,.059,.04,.054);
    b.disc(0x9d9c8e,0,.052,0,.043,.05,.045);
    for(let side of [-1,1]){
     b.rod(0xabb2ae,[side*.062,-.021,.079],[side*.064,.009,-.001],.008);
     b.rod(0x758592,[side*.06,-.022,.096],[side*.069,-.006,.054],.006);
     for(let k=0;k<4;k++)b.rod(sole,[side*.032,.049-k*.005,.027+.017*k],[-side*.032,.045-k*.005,.047+.017*k],.003)
    }
   });
   rigid(arm,key+'arm',b=>{
    b.lathe(coat,[[-.313,.058,.061],[-.238,.064,.069],[-.072,.078,.082],[.018,.069,.069],[.05,.04,.037],[.055,.006,.005]]);
    b.oval(coat,0,-.302,0,.061,.066,.064)
   });
   rigid(fore,key+'fore'+sign,b=>{
    b.lathe(coat,[[-.256,.045,.044],[-.223,.056,.052],[-.211,.051,.051],[-.166,.06,.059],[-.101,.059,.062],[-.072,.065,.069],[-.061,.061,.062],[-.043,.068,.069],[0,.058,.06]]);
    b.disc(0x4d5451,0,-.239,0,.051,.013,.051);
    b.disc(hat,0,-.247,0,.05,.035,.05);
    b.oval(skin,0,-.283,.003,.029,.045,.032);
    b.oval(skin,0,-.317,.002,.024,.048,.042);
    for(let i=0;i<4;i++){
     const z=.029-i*.019,len=[.059,.065,.061,.047][i],y=-.336-len*.57;
     b.rod(skin,[0,-.328,z],[-sign*.006,y,z+.005],.0102);
     b.rod(skin,[-sign*.006,y,z+.005],[-sign*.021,y-len*.36,z+.009],.009);
     b.oval(skin,-sign*.021,y-len*.36,z+.009,.009,.01,.009)
    }
    b.oval(skin,-sign*.012,-.312,.035,.016,.031,.017,.06,0,-sign*.51);
    b.rod(skin,[-sign*.021,-.325,.047],[-sign*.034,-.35,.041],.012);
    if(sign<0){
     b.box(0x242c2e,-.048,-.249,.007,.012,.036,.034);
     b.box(0x568383,-.055,-.249,.007,.003,.026,.024)
    }
   });
   joints.push({sign,leg,calf,foot,arm,fore})
  }
  h.armature={upper,pelvis,head,joints};
  h.pose=function(phase,speed=0,jump=false,riding=false){
   const t=time.value,f=min(speed/1.52,1),run=clamp((speed-2.2)/3.1,0,1),bounce=sin(phase),swing=cos(phase);
   const reach=(.274+.12*run)*f;
   const hip=riding?.999:jump?.857:.841-(.054+.055*run)*f*swing*swing+.046*run*bounce*bounce;
   pelvis.position.x=riding?0:.021*f*bounce;
   pelvis.rotation.y=riding?0:-.062*swing*f;
   pelvis.position.y=hip;
   upper.rotation.set(riding?.474:.015+.093*f+.133*run, .169*swing*f, .039*f*bounce+.011*sin(t*1.43+id)*(1-f));
   upper.position.y=.0035*sin(t*2.1+id);
   head.rotation.set(-.84*upper.rotation.x+.018*sin(t*2.44),-.67*upper.rotation.y+.103*(1-f)*sin(t*1.21+id),.009*sin(t*1.08));
   for(let {sign,leg,calf,foot,arm,fore} of joints){
    const d=sign*swing,rise=max(0,-sign*bounce);
    const step=rise>0?d:Math.asin(clamp(d,-1,1))*2/pi;
    const y=riding?hip-.39-.138*d:hip-.061-f*rise*(.123+.233*run),z=riding?.231+.14*sign*bounce:step*reach-rise*(.041+.118*run);
    const knee=Math.acos(clamp((y*y+z*z-.396**2-.382**2)/(2*.396*.382),-.99,1));
    leg.rotation.x=jump?sign*.46-.54:-Math.atan2(z,y)-Math.atan2(.382*sin(knee),.396+.382*cos(knee));
    calf.rotation.x=jump?.93:knee;
    foot.rotation.x=-leg.rotation.x-calf.rotation.x+(riding?.12:rise*f*(.39+.54*run)-d*f*.094);
    leg.rotation.z=.024*sign*(1-f);
    foot.rotation.y=.084*sign;
    arm.rotation.set(riding?-.811:jump?.635*sign:d*(.403+.216*run)*f+.135+.222*run,0,(.105+.034*f+.013*sin(t+id))*sign);
    fore.rotation.x=riding?-.538:jump?-.66:-.245-.209*f-.743*run+.142*d*f
   }
  };
  h.pose(0,0,false,cycling)
 }
 outfit(avatar,0,0xb77636);
 npc.forEach(({h},i)=>outfit(h,i+1,[0x339187,0xb65137,0xe5af78,0x4875a6,0xda7846,0xe1b147,0x51848c][i]));

 // Bake the commuter body shell, tyres, glazing and alloy inserts into one indexed draw.
 const sedans=[],lampMat=new T.MeshBasicMaterial({vertexColors:true});
 const paints=[0xcfcac3,0x364957,0x722537,0x9caaae,0x395957];
 function shellOf(id){
  if(sedans[id])return sedans[id];
  const b=batch(),l=batch(),tint=paints[id],black=0x161e26,chrome=0xabb3b5;
  const longRoof=id%2;
  function sweep(rows,color){
   const v=[],ix=[];
   for(let i=0;i<rows.length;i++){
    let [z,w,bottom,top]=rows[i],d=top-bottom;
    for(let [x,h] of [[-.86,0],[-1,.32],[-.986,.74],[-.82,.95],[0,1],[.82,.95],[.986,.74],[1,.32],[.86,0],[0,0],[-.86,0]]){
     const k=v.length/3;v.push(w*x,bottom+h*d,z);
     if(i&&k%11)ix.push(k-12,k-1,k,k-12,k,k-11)
    }
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
   b.add(g,color,new T.Matrix4())
  }
  sweep([[-2.27,.03,.55,.57],[-2.251,.69,.35,.82],[-2.08,.883,.21,.928],[-1.45,.925,.182,.94],[0,.93,.157,.903],[1.45,.931,.18,.86],[2.12,.877,.227,.73],[2.26,.715,.31,.67],[2.27,.01,.485,.491]],tint);
  const h=longRoof?1.545:1.44;
  sweep([[-1.98,.624,.806,.84],[longRoof?-1.53:-1.04,.789,.769,h-.063],[-.57,.79,.768,h],[.32,.782,.787,h-.027],[1.31,.77,.755,.801]],0x233845);
  b.oval(tint,0,h-.042,longRoof?-.59:-.352,.678,.065,longRoof?1.02:.773);
  b.box(black,0,.37,2.241,1.32,.157,.036);
  b.box(0x315676,0,.492,2.269,.39,.12,.024);
  b.box(0x315676,0,.512,-2.274,.39,.12,.024);
  l.box(0xfb3e29,0,.73,-2.259,1.39,.048,.021);
  l.box(0xe9fcff,0,.62,2.256,1.394,.029,.018);
  for(const s of [-1,1]){
   b.oval(tint,s*.97,.97,.761,.143,.055,.087);
   b.rod(black,[s*.78,.9,-.25],[s*.69,h-.056,-.317],.037);
   b.rod(chrome,[s*.778,.914,1.092],[s*.778,.922,-1.557],.013);
   for(let z of [-1,.25])b.box(chrome,.915*s,.736,z,.026,.025,.189);
   l.box(0xea2b1f,s*.669,.717,-2.228,.302,.101,.056);
   l.box(0xfdfae1,s*.635,.611,2.223,.321,.068,.074);
   for(let z of [-1.425,1.385]){
    b.disc(black,s*.829,.326,z,.329,.24,.329,0,0,pi/2);
    b.disc(chrome,s*.955,.326,z,.231,.018,.231,0,0,pi/2);
    b.disc(0x323940,s*.97,.326,z,.207,.012,.207,0,0,pi/2);
    for(let k=0;k<5;k++)b.box(chrome,s*.98,.326,z,.019,.425,.025,k*pi/5)
   }
  }
  const o=new T.Group();o.add(b.finishMesh(chromePaint),l.finishMesh(lampMat));shadow(o,3.2,5.98,.041);
  return sedans[id]=o
 }
 // Merge the existing bicycle in local space, preserving separate spinning wheels.
 function cyclePrototype(){
  const frame=batch(),hubs=bikeWheels.map(()=>batch());
  function visit(obj,mat,b){
   obj.updateMatrix();const m=new T.Matrix4().multiplyMatrices(mat,obj.matrix);
   if(obj.isMesh&&!obj.material.transparent)b.add(obj.geometry,obj.material.color,m);
   for(const ch of obj.children)visit(ch,m,b)
  }
  for(const o of bike.children){
   let k=bikeWheels.indexOf(o);
   if(k<0)visit(o,new T.Matrix4(),frame);
   else for(const c of o.children)visit(c,new T.Matrix4(),hubs[k])
  }
  const assembly=new T.Group();assembly.add(frame.finishMesh());
  hubs.forEach((b,k)=>{let w=b.finishMesh();w.position.copy(bikeWheels[k].position);assembly.add(w)});
  shadow(assembly,.75,2.31,.04);return assembly
 }
 // Build one shared shell per paint from already decoded preview geometry. No extra network transfer.
 const fleetCache=new Map();
 function detailedTraffic(id){
  let slot=(id%2===1||!modelCache.get(0)?.levels?.[0]?.length)?2:0;
  let pkg=modelCache.get(slot)?.levels?.[0];
  if(!pkg?.length)return null;
  const key=slot*10+id%5;
  if(!fleetCache.has(key)){
   const b=batch(),l=batch(),rims=new Map();
   for(let part of pkg){
    const mesh=part.mesh,shader=mesh.material.uniforms;
    const q=shader.tint.value,kind=q.w;
    const tint=kind===1?C(paints[id%5]):kind===2?C(0x213847):kind===3?C(0x233642):C(0).setRGB(q.x,q.y,q.z);
    if(kind===4)continue;
    const shift=part.part.startsWith('Wheel ')?mesh.parent.parent.position:part.part==='body'?V():mesh.parent.position;
    if(part.part.startsWith('Wheel ')){
     if(!rims.has(part.part))rims.set(part.part,{center:shift,b:batch()});
     rims.get(part.part).b.add(mesh.geometry,tint,new T.Matrix4());continue
    }
    const transform=new T.Matrix4().makeTranslation(shift.x,shift.y,shift.z);
    if(kind===10||shader.props.value.z>0)l.add(mesh.geometry,kind===10?0xe6faff:0xe22f28,transform);
    else b.add(mesh.geometry,tint,transform)
   }
   b.box(0x204537,0,.413,2.582,.445,.129,.019);
   b.box(0x203633,0,.542,-2.582,.45,.134,.018);
   for(let s of [-1,1]) {
    l.rod(0xe5f6ff,[s*.11,.743,2.55],[s*.674,.773,2.44],.011);
    l.rod(0xb92e20,[s*.019,.922,-2.57],[s*.63,.94,-2.517],.014)
   }
   const out=new T.Group();
   const surface=b.finishMesh(roadCoat);surface.castShadow=true;surface.receiveShadow=true;out.add(surface);
   if(l.hasPoints())out.add(l.finishMesh(lampMat));
   for(let {center,b} of rims.values()){
    const hub=b.finishMesh(roadCoat);hub.name='rolling';hub.position.copy(center);out.add(hub)
   }
   out.scale.set(.977,.995,.958);
   fleetCache.set(key,out)
  }
  return fleetCache.get(key).clone()
 }
 function chooseTraffic(a){
  const q=cam.position.distanceToSquared(a.node.position);
  const limit=[19,31,45,56][tier]+(a.close?.visible?4:0);
  if(!a.close&&q<limit*limit){
   a.close=detailedTraffic(a.id);
   if(a.close)a.node.add(a.close)
  }
  if(!a.close)return;
  a.close.visible=q<limit*limit;
  a.body.children[0].visible=a.body.children[1].visible=!a.close.visible
 }

 const cycle=cyclePrototype();
 const flow=[];
 function route(w,north,south,offset,sense){
  // Straight lanes connected by tangent quarter circles, parameterized by metres.
  const R=7-offset*sense,half=w-7,lo=north+7,hi=south-7;
  const corners=[[half,lo],[half,hi],[-half,hi],[-half,lo]];
  const sides=[2*half,hi-lo,2*half,hi-lo],corner=R*pi/2;
  const length=4*corner+4*half+2*(hi-lo);
  function at(u,v){
   let d=sense===1?u:length-u;
   for(let j=0;j<4;j++){
    if(d<=sides[j]+corner||j===3){
     const [x,z]=corners[j],a=j*pi/2+max(0,d-sides[j])/R,remaining=min(0,d-sides[j]);
     v.x=x+R*sin(a)+remaining*cos(a);v.z=z-R*cos(a)+remaining*sin(a);
     v.angle=pi/2-a+(sense<0?pi:0);v.turn=remaining===0;return
    }
    d-=sides[j]+corner
   }
  }
  return {length,at}
 }
 function populate(w,lo,hi,direction,count,cycling=false){
  let path=route(w,lo,hi,cycling?3.5:1.93,direction);
  for(let i=0;i<count;i++){
   const id=flow.length,node=group(scene),body=cycling?cycle.clone():shellOf(id%5).clone();node.add(body);
   const a={id,node,path,body,cycling,s:path.length*(i+(direction>0?.47:.19))/count,phase:0,v:0,x:0,z:0,angle:0,turn:false,base:cycling?4.54:9.9};
   if(cycling){
    a.rider={o:group(node,0,0,-.30)};outfit(a.rider,20+id%3,[0x2e959f,0xc65e48,0xe1c596][id%3],true)
   }
   path.at(a.s,a);node.visible=false;flow.push(a)
  }
 }
 populate(40,-58,0,1,2);populate(40,58,178,-1,2);
 populate(40,-58,0,1,2,true);
 for(let [lo,hi] of [[-480,-178],[58,480]]){
  populate(40,lo,hi,1,4);populate(40,lo,hi,-1,2,true)
 }
 populate(161,-300,300,-1,8);
 populate(161,-480,480,1,11);populate(288,-480,480,-1,14);
 populate(161,-480,-300,-1,3,true);populate(161,300,480,-1,3,true);
 // Timetabled walkers and passengers reuse cached clothes. Static seated outfits
 // are baked into one mesh each instead of drawing every hand and shoe separately.
 const commuterColors=[0x376969,0x826350,0x455978,0x726065,0xb07c49,0x546758];
 const passengers=[],walkers=[];
 function commuter(parent,index){
  const c={o:group(parent)};
  outfit(c,40+index%6,commuterColors[index%6]);
  c.o.scale.setScalar(.935+.028*(index%4));
  c.o.visible=false;return c
 }
 for(const [i,s,z] of [[0,1,4.78],[1,-1,-5.25],[2,1,-1.97],[3,-1,1.27],[4,1,-5.25]]){
  const h=commuter(train,i),rig=h.armature;
  rig.pelvis.position.y=.59;rig.upper.rotation.x=-.123;
  rig.head.rotation.set(.139,.18*sin(i*4.3),0);
  for(let j of rig.joints){
   j.leg.rotation.x=-1.169;j.calf.rotation.x=1.032;j.foot.rotation.x=.137;
   j.arm.rotation.x=-.343;j.fore.rotation.x=-1.17
  }
  rig.pelvis.updateMatrixWorld(true);
  const body=batch();
  rig.pelvis.traverse(o=>{
   if(!o.isMesh)return;
   body.add(o.geometry,0xffffff,o.matrixWorld)
  });
  train.remove(h.o);
  const o=body.finishMesh();o.scale.setScalar(.94);o.position.set(s*.874,1.179,z+.041);
  o.visible=false;train.add(o);passengers.push(o)
 }
 for(let i=0;i<9;i++){
  const h=commuter(scene,i);shadow(h.o,.87,.94);walkers.push(h)
 }
 function cityLife(t,rush,lunch,day){
  const onBoard=mode==='rail'||cam.position.distanceToSquared(train.position)<[21,32,46,62][tier]**2;
  const count=rush?5:lunch?3:day?2:1;
  for(let i=0;i<passengers.length;i++){
   const o=passengers[i];o.visible=onBoard&&i<count&&i<([2,3,5,5][tier]);
   if(o.visible)o.rotation.z=.014*sin(t*1.6+.371*i)
  }
  let dist2=Infinity,near=stops[0];
  for(let st of stops){
   const d=(st.s*109-cam.position.x)**2+(st.z-cam.position.z)**2;
   if(d<dist2){near=st;dist2=d}
  }
  const limit=[24,38,57,68][tier]**2;
  const dwell=trainIndex===near.index&&station();
  const phase=clock%legTime;
  for(let i=0;i<walkers.length;i++){
   const h=walkers[i],o=h.o,rail=i<5;
   const maxWalk=rail?(rush?5:lunch?3:day?2:0):(lunch?4:rush?2:day?1:0);
   let n=rail?i:i-5;
   if(n>=maxWalk||n>=[2,3,5,5][tier]||rail&&dist2>limit){o.visible=false;continue}
   const direction=i%2?1:-1;
   if(rail&&i<2){
    // The queue advances to the platform edge when the doors open.
    const reach=dwell?clamp(min(phase-.6,5.47-phase),0,1):0;
    // Commuter origins are at their soles. On every grade the boarding
    // areas remain level with the station paving, above the running rails.
    o.position.set(near.s*(110.59+reach*.518),boardingHeight+.019,near.z+direction*3.282);
    o.rotation.y=near.s*pi*.5;
    h.pose(4.98*reach,reach>.01&&reach<.99?.62:0)
   }else{
    const a=t*(.127+.003*i)+i*2.238,d=cos(a);
    const len=rail?12.65:11.75,x=rail?near.s*(108.863+(i-2)*.584):direction*(i===5||i===8?34.93:34.12);
    const z=(rail?near.z:i<7?22:-24)+len*sin(a);
    o.position.set(x,rail?boardingHeight+.021:G+.021,z);
    o.rotation.y=pi*(1-Math.tanh(d*8))/2;
    if(cam.position.distanceToSquared(o.position)<limit)h.pose((d<0?2-sin(a):sin(a))*len*4.77+i,abs(d)*len*(.127+.003*i))
   }
   o.visible=cam.position.distanceToSquared(o.position)<limit
  }
 }
 const brakeLight=new T.MeshBasicMaterial({color:0xff250e});
 let previousHour=-1;
 function tick(dt,night=0,wet=0){
  const p=veh().position,far=[61,92,142,190][tier],bikeFar=[31,46,58,71][tier];
  const hour=climate.hour??10,rush=(hour>=7.4&&hour<9.45)||(hour>=16.9&&hour<19.4),lunch=hour>=11.45&&hour<13.6,day=hour>=6&&hour<22;
  cityLife(time.value,rush,lunch,day);
  lampMat.color.setScalar(.72+night*1.6+wet*.29);
  // Changing the time manually applies immediately. For the automatic day
  // cycle, cars enter and leave traffic beyond the edge of the visible street.
  const jump=previousHour<0||abs(previousHour-hour)>.2;
  previousHour=hour;
  const spacing=day?(lunch?3:2):4;
  for(const a of flow){
   const wanted=rush||a.id%spacing===0||a.id<2;
   if(jump||a.active===undefined||(cam.position.x-a.x)**2+(cam.position.z-a.z)**2>far*far)a.active=wanted;
   a.dx=sin(a.angle);a.dz=cos(a.angle)
  }
  for(const a of flow){
   if(!a.active){a.node.visible=false;continue}
   const {node,path,cycling,body,dx,dz}=a;
   let speed=a.base*(1-.16*wet)*(a.turn&&!cycling?.49:1);
   function yieldTo(x,z,r){
    const u=x-a.x,v=z-a.z,f=u*dx+v*dz;
    if(f<0||f>21||abs(u*dz-v*dx)>(cycling?.49:.97)+r)return;
    speed=min(speed,max(0,(f-(cycling?1.5:3.5)-r)*.78))
   }
   if(mode!=='rail')yieldTo(p.x,p.z,mode==='car'?1.68:.62);
   if(mode!=='car')yieldTo(car.position.x,car.position.z,1.52);
   if(mode!=='bike')yieldTo(bike.position.x,bike.position.z,.48);
   for(const b of flow){
    if(!b.active||b===a)continue;
    const ux=b.x-a.x,uz=b.z-a.z;
    if(abs(ux)>23||abs(uz)>23)continue;
    const align=dx*b.dx+dz*b.dz;
    if(b.path===path||align>.7)yieldTo(b.x,b.z,b.cycling?.43:1.21);
    else if(abs(align)<.4&&b.id<a.id){
     // Intersect the two local lane tangents and yield to the earlier route.
     const det=dx*b.dz-dz*b.dx;
     const ahead=(ux*b.dz-uz*b.dx)/det,other=(ux*dz-uz*dx)/det;
     if(ahead>0&&ahead<19&&other> -2.6&&other<18&&abs(ahead/max(2,a.v)-other/max(2,b.v))<1.76)
      speed=min(speed,max(0,(ahead-(cycling?2.82:4.91))*.83))
    }
   }
   const braking=a.v>speed+.27||speed<.48;
   a.v+=clamp(speed-a.v,-9*dt,2.75*dt);
   a.s=(a.s+a.v*dt)%path.length;path.at(a.s,a);
   const reach=cycling?bikeFar:far;
   node.visible=(a.x-cam.position.x)**2+(a.z-cam.position.z)**2<reach*reach;
   if(!node.visible)continue;
   node.position.set(a.x,G+.038,a.z);node.rotation.y=a.angle;
   if(!cycling){
    chooseTraffic(a);
    if(a.close?.visible)for(const o of a.close.children)if(o.name==='rolling')o.rotation.x=a.s/.363;
    if(braking&&!a.stop){
     a.stop=mesh(node,cube,brakeLight);a.stop.scale.set(1.268,.038,.032)
    }
    if(a.stop){
     a.stop.visible=braking;
     a.stop.position.set(0,a.close?.visible?.927:.732,a.close?.visible?-2.475:-2.281)
    }
   }
   if(cycling){
    a.phase+=a.v*dt*1.45;a.rider.pose(a.phase,0,false,true);
    for(let j=1;j<=2;j++)body.children[j].rotation.x+=a.v*dt/.36
   }
  }
 }
 return {tick,traffic:flow,walkers,staff(h){outfit(h,31,0x34645c)}}
})();

