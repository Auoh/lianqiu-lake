// Temporary HIMA courtyard between F1 and F2. See motorshow.md for trim references.
// This is part of the walkable world. Only the regular garage changes the car.
const motorShow=(()=>{
 const X=71,Z=-365.23,span=22.68,back=-4.58;
 const targets=[{id:'hima',name:'鸿蒙智行车展',x:X,z:-360.4,r:9.8,
  desc:'从广场站往练秋阁走，在银色长廊下绕车参观。走近展车，按 E 进入车库看细节。'}];
 const bays=[
  {id:3,shade:0,x:-8.16,a:.26,line:'纯电 Max  ·  单电机后驱',fact:'电池容量  81 kWh',accent:'#98d2ff'},
  {id:0,shade:4,x:-2.72,a:.18,line:'纯电 Ultra  ·  五座轿车',fact:'后备箱容积  375 L',accent:'#ffa9a6'},
  {id:2,shade:3,x:2.72,a:-.18,line:'纯电 Ultra  ·  五座旅行车',fact:'后备箱容积  729–1677 L',accent:'#89efce'},
  {id:1,shade:1,x:8.16,a:-.26,line:'2026 款享六座  ·  纯电 Ultra',fact:'冷藏和保温双用车载冰箱',accent:'#f8cf91'}
 ];
 let hall,built=false,clock=0,queued=false;
 function near(p=person.position){return abs(p.x-X)<=11.31&&p.z>=Z-4.22&&p.z<=Z+6.21}
 function closest(p){
  const x=p.x-X;
  return bays.reduce((a,b)=>abs(x-a.x)<abs(x-b.x)?a:b)
 }
 function label(p=person.position){return models[closest(p).id].name}
 function enter(){
  if(mode!=='foot'||studio||!near()||!s9Loaded)return false;
  const b=closest(person.position);
  garage(true);
  if(!studio)return false;
  selectModel(b.id,b.shade);
  return true
 }
 function init(){
  if(hall)return;
  hall=group(scene,X,G,Z);hall.name='F · HIMA courtyard';hall.visible=false;
  // Walk behind each exhibit. The piers are on the rear wall, with no rail at the front.
  block(X,Z+back,span,.38,4.15);
  for(const b of bays){
   const {L,W,H}=models[b.id],sa=sin(b.a),ca=cos(b.a),length=L/5;
   b.sign=b.x+Math.sign(b.x)*1.27;
   block(X+b.sign,Z+3.02,1.24,.26,1.38);
   for(let i=-2;i<=2;i++)block(X+b.x+sa*i*length,Z+ca*i*length,
    W*ca+length*abs(sa),length*ca+W*abs(sa),H+.05)
  }
 }
 function copy(c,str,x,y,size,color,weight=500,align='left'){
  c.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';c.textBaseline='middle';
  c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)
 }
 function panel(parent,x,y,z,w,h,map,yaw=0){
  const o=mesh(parent,new T.PlaneGeometry(w,h),basic(0xffffff,{map,toneMapped:false}),x,y,z);
  o.rotation.y=yaw;return o
 }
 function fascia(){
  return texture(3072,256,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,w,h);
   for(const [p,v] of [[0,'#0e2941'],[.35,'#102438'],[.68,'#152536'],[1,'#395259']])grad.addColorStop(p,v);
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   // A fine, embossed lake wave at either end keeps the middle high-contrast.
   for(let i=0;i<23;i++){
    c.lineWidth=1.55;c.strokeStyle='rgba(254,216,162,'+(.15+.016*i)+')';
    for(const flip of [-1,1]){
     const origin=flip>0?0:w;
     c.beginPath();c.moveTo(origin,194-i*7);
     c.bezierCurveTo(origin+flip*337,302-i*14,origin+flip*430,-139+i*23,origin+flip*915,292-i*1.8);c.stroke()
    }
   }
   copy(c,'H I M A',261,119,73,'#ffffff',650);
   copy(c,'鸿蒙智行',1252,122,122,'#fff9eb',650,'center');
   c.fillStyle='#dcc299';c.fillRect(1554,63,3,122);
   copy(c,'湖畔车展',1835,125,103,'#eac891',500,'center');
   copy(c,'练 秋 湖     /     广 场 站',2800,120,44,'#ffffff',500,'right');
   c.fillStyle='#eccf99';c.fillRect(0,h-5,w,5)
  })
 }
 function card(b,i){
  const m=models[b.id];
  return texture(768,576,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,w,h);
   grad.addColorStop(0,'#142639');grad.addColorStop(1,'#192126');c.fillStyle=grad;c.fillRect(0,0,w,h);
   c.fillStyle=b.accent;c.fillRect(0,0,w,9);
   copy(c,m.mark.split('').join(' '),41,61,29,b.accent,650);
   copy(c,'0'+(i+1),w-41,61,34,b.accent,600,'right');
   copy(c,m.name,38,157,91,'#fafafa',650);
   copy(c,b.line,43,252,37,'#e5ecf5');
   c.fillStyle='#506271';c.fillRect(43,301,w-86,2);
   copy(c,'车长 '+Math.round(m.L*1000)+' mm    轴距 '+Math.round(m.B*1000)+' mm',43,353,36,'#dceaf3');
   copy(c,b.fact,43,417,38,'#f6f0e4');
   c.fillStyle='#273948';c.fillRect(0,484,w,92);
   copy(c,'E   进车库看细节',42,529,36,b.accent,650);
   copy(c,'样车为游戏示意',w-42,529,29,'#ccdae4',400,'right')
  })
 }
 function stage(){
  built=true;
  const groups=new Map(),d=new T.Object3D();
  const metal=paint(0xffffff,{metalness:.32,roughness:.35}),stone=paint(0xffffff,{roughness:.79}),lamp=basic(0xffffff);
  function slab(x,y,z,w,h,l,k,m=metal,angle=0){
   d.position.set(x,y,z);d.rotation.y=angle;d.scale.set(w,h,l);d.updateMatrix();
   if(!groups.has(m))groups.set(m,[]);
   groups.get(m).push([d.matrix.clone(),C(k)])
  }
  const bone=0xe8e5dc,ink=0x233447,silver=0xbcc4c9,brass=0xc9ad7e;
  slab(0,-.023,.292,span,.08,10.12,0xb3b4b0,stone);
  // Joint lines are above the floor by 1 mm. The path at z=-357 stays clear.
  for(let j=-8;j<=8;j++)slab(j*1.36,.017,.31,.015,.002,10.04,0x7f8584,stone);
  for(let j=-3;j<=3;j++)slab(0,.017,j*1.36,span,.002,.015,0x838b8c,stone);
  slab(0,.019,5.24,span,.004,.032,brass);
  slab(0,1.457,back,span,2.878,.208,0x364758);
  for(let i=-75;i<=75;i++)slab(i*.15,1.48,back+.129,.064,2.847,.09,i%4?0x69777c:0x9e9c91);
  slab(0,.139,back+.209,span,.246,.09,ink);
  slab(0,.275,back+.242,span,.027,.029,0xffe0a4,lamp);
  slab(0,3.445,back,span,1.321,.293,ink);
  const map=fascia();
  for(const f of [-1,1])panel(hall,0,3.445,back+f*.151,22.55,1.299,map,f<0?pi:0);
  for(let s of [-1,1]){
   const x=s*11.13;
   slab(x,2.121,back,.36,4.21,.43,silver);
   slab(x,2.043,back+.22,.113,4.04,.033,0xffdfa8,lamp);
   // End returns run along the high fascia, leaving the side aisles unobstructed.
   slab(x,4.07,-1.94,.27,.262,5.55,bone);
   slab(x,3.9,-1.94,.103,.078,5.51,0xffeccc,lamp)
  }
  slab(0,4.176,back,span,.139,.58,bone);
  slab(0,4.131,.78,span,.147,.184,bone);
  for(let j=-2;j<=2;j++)slab(j*5.44,4.125,-1.902,.126,.154,5.28,silver);
  const contact=texture(256,512,(c,w,h)=>{
   c.save();c.scale(w/2,h/2);c.translate(1,1);
   const g=c.createRadialGradient(0,0,.1,0,0,1);
   g.addColorStop(0,'rgba(8,12,14,.94)');g.addColorStop(.57,'rgba(8,12,14,.77)');
   g.addColorStop(.82,'rgba(8,12,14,.33)');g.addColorStop(1,'rgba(8,12,14,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  });
  const shade=basic(0xffffff,{map:contact,transparent:true,depthWrite:false});
  const oval=new T.CylinderGeometry(1,1,1,80);
  const plinth=paint(0x555e64,{metalness:.23,roughness:.37});
  for(const [i,b] of bays.entries()){
   const x=b.x;
   b.rig=group(hall,x,.043,0);b.rig.rotation.y=b.a;b.rig.name='HIMA · '+models[b.id].name;
   b.well=mesh(b.rig,oval,plinth,0,-.013,0);b.well.scale.set(1.85,.023,3.112);b.well.receiveShadow=true;
   const rim=mesh(b.rig,new T.RingGeometry(.985,1,80),basic(0xe3d1aa),0,-.001,0);
   rim.rotation.x=-pi/2;rim.scale.set(1.846,3.103,1);b.ring=rim.material;
   b.accentColor=C(b.accent);
   mesh(b.rig,new T.PlaneGeometry(3.221,6.07),shade,0,.0002,0).rotation.x=-pi/2;
   for(const s of [-1,1]){
    slab(x+s*1.18,4.029,-1.946,.129,.118,5.128,ink);
    slab(x+s*1.18,3.963,-1.946,.085,.022,5.109,0xfff2d8,lamp);
    slab(x+s*1.976,1.493,back+.207,.027,2.153,.021,0xd3e9ea,lamp)
   }
   slab(b.sign,.071,3.02,.804,.102,.333,ink);
   slab(b.sign,.295,3.02,.215,.534,.121,silver);
   slab(b.sign,.901,3.02,1.232,.946,.098,ink);
   slab(b.sign,1.38,3.019,1.202,.015,.061,brass);
   panel(hall,b.sign,.902,3.072,1.188,.891,card(b,i));
   const end=texture(896,192,(c,w,h)=>{
    c.fillStyle='#1d2b39';c.fillRect(0,0,w,h);copy(c,models[b.id].name,w/2,h/2,99,'#ffefd0',500,'center')
   });
   slab(x,2.378,back+.234,2.441,.553,.043,ink);
   panel(hall,x,2.38,back+.257,2.398,.514,end)
  }
  for(const [m,list] of groups){
   const o=new T.InstancedMesh(cube,m,list.length);
   list.forEach(([matrix,col],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,col)});
   o.castShadow=m===metal;o.receiveShadow=m!==lamp;hall.add(o)
  }
 }
 // Build a missing crossover in the existing garage cache once. Restore the
 // player's exact live references, including a steering pose or a brake state.
 function warm(b){
  if(modelCache.has(b.id)||executive(b.id))return;
  const saved=[garageModel,paintColor,shell,wheels,bodyMat,brakeMat],visible=shell.visible;
  try{assemble(b.id,b.shade)}
  finally{
   if(shell!==saved[2])shell.visible=false;
   [garageModel,paintColor,shell,wheels,bodyMat,brakeMat]=saved;shell.visible=visible
  }
 }
 function prepare(distance){
  // A scripted cut or recovered save can put the camera inside the venue
  // before either idle task ran. No empty plinths on that first frame.
  if(distance<62){
   for(const b of bays)warm(b);
   return
  }
  if(queued)return;
  const next=bays.find(b=>!executive(b.id)&&!modelCache.has(b.id));
  if(!next)return;
  if(typeof window.requestIdleCallback==='function'){
   queued=true;
   window.requestIdleCallback(()=>{
    queued=false;
    if(!studio&&!arrival.active&&hall.visible)warm(next)
   },{timeout:325})
  }else warm(next)
 }
 // Bind existing S9 buffers to the exhibit, not to the player's cabin or camera.
 // The wheel, brake, and steering offsets below are the local rest positions.
 function executiveModel(b,cache){
  const setup=new T.Vector4(1,b.a,1,-1),eye=V(),pos=V(X+b.x,G+.043,Z);
  const common={eye:{value:eye},setup:{value:setup},speedK:{value:0},
   worldCar:{value:pos},lacquer:{value:C(colorsCar[b.shade][1])}};
  const poses=new Map();
  for(const {part,mesh:o} of cache.levels[1]){
   if(!poses.has(part)){
    const p=part==='body'?V():part.startsWith('Wheel ')?o.parent.parent.position:o.parent.position;
    poses.set(part,new T.Matrix4().makeTranslation(p.x,p.y,p.z))
   }
   const localCar=poses.get(part),m=o.material;
   const uniforms={...m.uniforms,...common,localCar:{value:localCar},props:{value:m.uniforms.props.value.clone()}};
   if(o.name.endsWith('/ Scarlet'))uniforms.props.value.z=1;
   const mat=new T.RawShaderMaterial({glslVersion:m.glslVersion,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,
    side:m.side,transparent:m.transparent,depthWrite:m.depthWrite,uniforms});
   mat.forceSinglePass=true;
   const item=mesh(b.close,o.geometry,mat);
   item.name=o.name;item.position.setFromMatrixPosition(localCar)
  }
  b.update=()=>{
   const p=cam.position,dx=p.x-pos.x,dz=p.z-pos.z;
   eye.set(dx*cos(b.a)-dz*sin(b.a),p.y-pos.y,dz*cos(b.a)+dx*sin(b.a));
   setup.x=lightMode?2:1
  }
 }
 function crossover(b,cache){
  const coating=cache.bodyMat.clone(),stop=cache.brakeMat.clone();
  coating.color.set(colorsCar[b.shade][1]);stop.color.set(0xd12b28);
  const doors=new Set(cache.hinges.map(v=>v.p)),rims=new Set(cache.wheels.flatMap(v=>[v.pivot,v.hub]));
  function rest(base,parent){
   for(const o of base.children){
    if(!o.isMesh&&!o.isGroup)continue;
    const m=o.material===cache.bodyMat?coating:o.material===cache.brakeMat?stop:o.material;
    const item=o.isMesh?mesh(parent,o.geometry,m):group(parent);
    item.position.copy(o.position);item.scale.copy(o.scale);
    if(!doors.has(o)&&!rims.has(o))item.quaternion.copy(o.quaternion);
    item.name=o.name;
    if(o.children.length)rest(o,item)
   }
  }
  rest(cache.shell,b.close);
  b.update=()=>{}
 }
 // From the station or tram, each car gets one opaque draw. Reuse the far
 // S9 buffers and closed SUV body panels, omit cabins, light covers and badges.
 function distant(b,cache){
  const list=[],coat=C(colorsCar[b.shade][1]);
  let verts=0,count=0;
  function add(g,m,color){
   list.push({g,m,color});
   verts+=g.attributes.position.count;count+=g.index.count
  }
  if(cache.levels){
   for(const {part,mesh:o} of cache.levels[0]){
    const q=o.material.uniforms.tint.value;
    if(q.w===4)continue;
    const col=q.w===1?coat:q.w===2||q.w===3?C(0x243d52):C(0).setRGB(q.x,q.y,q.z);
    const p=part==='body'?V():part.startsWith('Wheel ')?o.parent.parent.position:o.parent.position;
    add(o.geometry,new T.Matrix4().makeTranslation(p.x,p.y,p.z),col)
   }
  }else{
   b.close.updateMatrixWorld(true);
   const inv=b.close.matrixWorld.clone().invert();
   b.close.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material,g=o.geometry;
    if(m.map||!g.index||m===tire)return;
    const wheel=o.parent.parent?.parent===b.close;
    // Retain the dark front grille and number-plate recess at mid distance.
    if(m===chrome&&!wheel)return;
    if(!wheel&&m.isMeshStandardMaterial&&m.roughness>.69)return;
    const col=m.transparent?C(0x243d52):m.color;
    add(g,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),col)
   })
  }
  const v=V(),norm=new T.Matrix3(),p=new Float32Array(verts*3),n=new Float32Array(verts*3),
    c=new Uint8Array(verts*3),idx=verts<65536?new Uint16Array(count):new Uint32Array(count);
  // Build a second, compact index for views from the tram. Only weld points
  // within an individual panel (never join two materials, two wheels or an
  // adjacent window). Both index sets use the same GPU vertex attributes.
  const tiny=[],remap=new Uint32Array(verts),clusters=new Map();
  let k=0,j=0;
  for(const {g,m,color} of list){
   const {position,normal,visibility}=g.attributes;
   norm.getNormalMatrix(m);
   const offset=k;
   clusters.clear();
   for(let i=0;i<position.count;i++,k++){
    v.fromBufferAttribute(position,i).applyMatrix4(m).toArray(p,k*3);
    const key=Math.round(v.x*16)*65536+Math.round(v.y*16)*256+Math.round(v.z*16);
    if(!clusters.has(key))clusters.set(key,k);
    remap[k]=clusters.get(key);
    v.fromBufferAttribute(normal,i).applyNormalMatrix(norm).toArray(n,k*3);
    const ao=visibility?.getX(i)??1;
    c[k*3]=255*min(1,color.r*ao);c[k*3+1]=255*min(1,color.g*ao);c[k*3+2]=255*min(1,color.b*ao)
   }
   const listIndex=g.index.array;
   for(let i=0;i<listIndex.length;i+=3){
    const a=offset+listIndex[i],b=offset+listIndex[i+1],c=offset+listIndex[i+2];
    idx[j++]=a;idx[j++]=b;idx[j++]=c;
    const A=remap[a],B=remap[b],D=remap[c];
    if(A!==B&&B!==D&&A!==D)tiny.push(A,B,D)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('color',new T.BufferAttribute(c,3,true));
  const both=new idx.constructor(count+tiny.length);
  both.set(idx);both.set(tiny,count);g.setIndex(new T.BufferAttribute(both,1));
  b.count=count;b.tiny=tiny.length;
  b.far=mesh(b.rig,g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x33434d,shininess:30}));
  b.far.name='HIMA · '+models[b.id].name+' · approach'
 }
 const plain=C(0xe3d1aa);
 function tick(dt){
  if(!hall)init();
  const p=cam.position,dist=Math.hypot(p.x-X,p.z-Z,p.y-G);
  if(!(hall.visible=dist<148))return;
  if(!built)stage();
  if(!s9Loaded)return;
  clock+=dt||0;
  prepare(dist);
  const chosen=mode==='foot'&&near()?closest(person.position):null;
  const reach=[6.15,7.25,8.65,10.3][tier]||7.25;
  for(const b of bays){
   const cache=modelCache.get(b.id);
   if(!cache)continue;
   if(!b.close){
    b.close=group(b.rig);b.close.name='HIMA · '+models[b.id].name+' · display';
    if(executive(b.id))executiveModel(b,cache);else crossover(b,cache);
    distant(b,cache)
   }
   const d=Math.hypot(p.x-X-b.x,p.z-Z,p.y-G);
   b.close.visible=d<reach+(b.close.visible ? .86 : 0);
   b.far.visible=!b.close.visible;
   if(b.far.visible){
    const small=d>(tier<2?22:30);
    b.far.geometry.setDrawRange(small?b.count:0,small?b.tiny:b.count)
   }
   if(b.close.visible)b.update();
   b.ring.color.copy(plain).lerp(b.accentColor,b===chosen ? .85+.15*sin(clock*3) : .035)
  }
 }
 return Object.freeze({init,tick,targets,enter,near,label})
})();
// This must run before tour.js indexes the world's static obstacles.
motorShow.init();
