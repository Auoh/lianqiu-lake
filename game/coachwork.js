// Car coordinates stay in the source model's metres (+X driver side, +Z nose).
// Build the moving surfaces lazily, retain the original meshes for driving.
const coachwork=(()=>{
 const labels=['主驾','副驾','左后','右后'],dials=['整车','主驾视角','前排全景','双充电位','后排空间','前灯细节','轮毂特写','行李架'];
 const cache=new WeakMap(),angles=[0,0,0,0],wants=[0,0,0,0];
 let state=null,view=0,show=false,drag=null;
 const handle=i=>V((i%2?-1:1)*(i<2?.985:1.006),i<2?.83:.857,i<2?.008:-1.075);
 const back=y=>max(-1.323,-1.11-(y-.47)*.464,-1.036-(y-.272)*.375,-.97-(y-.233)*1.654);
 const split=y=>-.214-.042*clamp((.6-y)/.37,0,1);
 const nose=y=>min(.947,.861+(y-.233)*1.133,.926+(y-.29)*.096);
 const curve=t=>t*t*(3-2*t);
 const transitions=()=>angles.some((a,i)=>a!==wants[i]);
 function classify(name,inside,x,y,z,X,Y,Z){
  // Grids in sculpt.py and cabin.py have disjoint index ranges. Keep seat shells,
  // the roof, A/B/C pillars, fixed quarter glass, and wheel wells on the body.
  if((x<.618&&X>-.618)||z>1.02||Z< -1.341)return 0;
  let a=min(abs(x),abs(X)),b=max(abs(x),abs(X));
  if(inside)return a>.643&&Y<.906&&y>.30&&Z<1.14&&y<.83?1:0;
  if(name==='Glazing')return z>-.16&&Z<1.02?2:z> -1.24&&Z<-.25?3:0;
  if(a>.889&&z>.64&&Z<.9&&Y>.94)return 2;
  if(a>.91&&y>.799&&Y<.89&&Z-z<.2)return z>-.25?4:5;
  if(name==='Lunar Silver')return a>.891&&y<.192&&Y>.88?1:0;
  if(name==='Gasket'||name==='Brightwork')return a>.89&&Y>.899&&Y<.985&&Z-z>.39?1:0;
  return 0
 }
 function geometry(orig,d,model){
  const g=orig.mesh.geometry,A=g.attributes,P=A.position.array,N=A.normal.array,O=A.visibility.array,I=g.index.array;
  const name=orig.mesh.name.split(' / ')[1],bins=[[],[],[],[],[],[],[],[],[]];
  let p=[],n=[],o=[];
  const xyz=id=>id*3;
  function coord(i,k){return i<O.length?P[xyz(i)+k]:p[xyz(i-O.length)+k]}
  function interpolate(i,j,t){
   const ii=(i-O.length)*3,jj=(j-O.length)*3,id=O.length+o.length;
   for(let k=0;k<3;k++){
    p.push(coord(i,k)*(1-t)+coord(j,k)*t);
    n.push((ii<0?N[xyz(i)+k]:n[ii+k])*(1-t)+(jj<0?N[xyz(j)+k]:n[jj+k])*t)
   }
   o.push(Math.round((i<O.length?O[i]:o[i-O.length])*(1-t)+(j<O.length?O[j]:o[j-O.length])*t));return id
  }
  // Exact intersections on continuous shell triangles. Both pieces share the
  // new vertex, normal and cavity value. Closed geometry has no missing strip.
  function cut(poly,f){
   const yes=[],no=[];let a=poly.at(-1),qa=f(a);
   for(let b of poly){
    let qb=f(b);
    if((qa<0)!==(qb<0)){
     const v=qa===0?a:qb===0?b:interpolate(a,b,qa/(qa-qb));
     yes.push(v);no.push(v)
    }
    (qb>=0?yes:no).push(b);qa=qb;a=b
   }return [yes,no]
  }
  function emit(bin,poly){
   for(let k=1;k+1<poly.length;k++){
    const i=poly[0],j=poly[k],l=poly[k+1];
    if(i!==j&&j!==l&&l!==i)bins[bin].push(i,j,l)
   }
  }
  const keep=[i=>coord(i,1)-.233,i=>coord(i,2)-back(coord(i,1)),i=>nose(coord(i,1))-coord(i,2)];
  let first=0,hi=-1;
  for(let j=0;j<=I.length;j+=3){
   if(j>0&&(j===I.length||min(I[j],I[j+1],I[j+2])>hi)){
    let x=6,y=6,z=6,X=-6,Y=-6,Z=-6;
    for(let k=first;k<j;k++){
     let a=I[k]*3;x=min(x,P[a]);X=max(X,P[a]);y=min(y,P[a+1]);Y=max(Y,P[a+1]);z=min(z,P[a+2]);Z=max(Z,P[a+2])
    }
    let type=classify(name,orig.inside,x,y,z,X,Y,Z),left=x>0?1:2;
    if(type!==1){
     let bin=type?left+2*(type-2):0;
     for(let k=first;k<j;k++)bins[bin].push(I[k])
    }else for(let k=first;k<j;k+=3){
     let poly=[I[k],I[k+1],I[k+2]];
     for(let plane of keep){
      let [a,b]=cut(poly,plane);emit(0,b);poly=a;if(!a.length)break
     }
     if(poly.length){
      const [a,b]=cut(poly,i=>coord(i,2)-split(coord(i,1)));emit(left,a);emit(left+2,b)
     }
    }
    first=j
   }
   if(j<I.length)hi=max(hi,I[j],I[j+1],I[j+2])
  }
  if(!bins.slice(1).some(b=>b.length))return;
  d.mask.push(orig.mesh);
  const attrs={};
  for(let [key,extra] of [['position',p],['normal',n],['visibility',o]]){
   const base=A[key],a=new base.array.constructor(base.array.length+extra.length);
   a.set(base.array);a.set(extra,base.array.length);attrs[key]=new T.BufferAttribute(a,base.itemSize,base.normalized)
  }
  for(let i=0;i<bins.length;i++){
   const indices=bins[i];if(!indices.length)continue;
   const geom=new T.BufferGeometry();
   for(const [k,a] of Object.entries(attrs))geom.setAttribute(k,a);
   geom.setIndex(indices);
   const node=i===0?d.shell:i<5?d.doors[i-1].leaf:d.doors[i-5].grip;
   if(!model.nodes.has(node))model.nodes.set(node,new T.Matrix4());
   const src=orig.mesh.material;
   const mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:src.vertexShader,fragmentShader:src.fragmentShader,
    side:T.DoubleSide,transparent:src.transparent,depthWrite:src.depthWrite,uniforms:{...src.uniforms,localCar:{value:model.nodes.get(node)}}});
   mat.forceSinglePass=true;
   const q=mesh(node,geom,mat,0,0,0);q.name='Coach '+i+' / '+name;
   if(i&&i<=4&&name==='Glazing')d.doors[i-1].glass=q
  }
 }
 function panelFor(model,lod){
  const versions=cache.get(model)||[];
  if(!versions[lod]){versions[lod]=build(model,lod);cache.set(model,versions)}
  return versions[lod]
 }
 function build(model,lod){
  const shell=group(model.body),doors=[],mask=[];
  for(let i=0;i<4;i++){
   const s=i%2?-1:1,z=i<2?.948:-.212;
   const hinge=group(shell,s*.935,.408,z),leaf=group(hinge,-s*.935,-.408,-z),grip=group(leaf);
   doors.push({hinge,leaf,grip,s})
  }
  const d={shell,doors,mask,lod,model};
  for(let o of model.levels[lod])if(o.part==='body')geometry(o,d,model);
  const seal=paint(0x171717,{roughness:.82,side:T.DoubleSide}),ivory=paint(0xc49b78,{roughness:.61,side:T.DoubleSide});
  const satin=finish(0xc1ae8f,.55,.34),lining=paint(0x45352f,{roughness:.87,side:T.DoubleSide});
  const amber=basic(0xffda99),light=basic(0xd4fcf8);
  for(let i=0;i<4;i++){
   const {s,leaf,grip}=doors[i],front=i<2,range=y=>front?[split(y),nose(y)]:[back(y),split(y)];
   const levels=[.234,.28,.401,.55,.671,.796,.844,.883,.909];
   const depth=y=>y<.34?.939:y<.61?.946:y<.85?.973:.939;
   // Rolled end returns and moulded inner trim, sill and rubber seal.
   for(let k of [0,1]){
    patch(leaf,levels.map(y=>{
     const z=range(y)[k];return [[s*.792,y,z],[s*.889,y,z],[s*depth(y),y,z]]
    }),lining);
    line3(leaf,levels.map(y=>[s*.895,y,range(y)[k]]),.009,seal)
   }
   patch(leaf,levels.slice(0,4).map(y=>range(y).map(z=>[s*.79,y,z])),lining);
   const z=front?.33:-.636,w=front?.9:.65;
   part(leaf,s*.786,.437,z,.036,.136,w,lining);
   part(leaf,s*.756,.478,z-.071,.041,.038,w*.61,ivory);
   part(leaf,s*.734,.466,z-.071,.016,.011,w*.608,satin);
   radial(leaf,s*.755,.444,z+w*.314,.073,.019,seal);
   radial(leaf,s*.742,.444,z+w*.314,.056,.012,satin);
   radial(leaf,s*.733,.444,z+w*.314,.049,.01,ink);
   part(leaf,s*.883,.238,front?.343:-.602,.177,.027,front?1.077:.685,seal);
   const h=handle(i);part(grip,h.x-s*.03,h.y,h.z,.06,.014,.093,ink);
   // The cap, gasket and return spring ride with the actual handle. The
   // projected switch centre below is also the screen-space hit target.
   const rim=radial(grip,h.x+s*.005,h.y,h.z+.049,.012,.009,satin,'x',20);
   const cap=radial(grip,h.x+s*.011,h.y,h.z+.049,.009,.005,ink,'x',20);
   const beacon=part(grip,h.x+s*.014,h.y,h.z+.049,.0018,.002,.010,light);
   const brake=part(leaf,s*.897,.368,front?-.215:-1.07,.052,.016,.009,basic(0xf54b37));
   Object.assign(doors[i],{rim,cap,beacon,brake});brake.visible=false;
   part(leaf,s*.887,.34,front?-.214:-1.063,.064,.028,.016,amber);
   if(front){
    part(shell,s*.859,.537,-.228,.103,.604,.067,seal);
    part(shell,s*.786,.812,-.229,.065,.751,.078,lining);
    part(shell,s*.811,.624,-.201,.035,.068,.047,satin);
    part(shell,s*.868,.244,-.049,.159,.125,1.983,seal);
    part(shell,s*.88,.311,-.014,.074,.014,1.779,satin);
    part(shell,s*.878,.321,.329,.036,.008,.388,light);
   }
  }
  for(let s of [-1,1]){
   part(shell,s*.065,.688,.52,.083,.009,.143,ink);
   part(shell,s*.065,.695,.521,.066,.004,.119,black);
   part(shell,s*.065,.699,.47,.019,.003,.005,light);
   const face=texture(208,422,(ctx,w,h)=>{
    ctx.fillStyle='#091421';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#253e4b';ctx.lineWidth=9;ctx.beginPath();ctx.arc(104,176,71,0,2*pi);ctx.stroke();
    ctx.strokeStyle='#7afcc7';ctx.beginPath();ctx.arc(104,176,71,-pi*.5,pi*(s<0?1.17:.66));ctx.stroke();
    ctx.fillStyle='#effffe';ctx.textAlign='center';ctx.font='bold 40px Arial';ctx.fillText(s<0?'84%':'58%',104,189);
    ctx.font='22px Arial';ctx.fillStyle='#7afcc7';ctx.fillText('无线充电中',104,307)
   });
   const phone=mesh(shell,new T.PlaneGeometry(.066,.119),basic(0xffffff,{map:face}),s*.065,.699,.521);
   phone.rotation.order='YXZ';phone.rotation.y=pi;phone.rotation.x=-pi/2;

   part(shell,s*.414,.594,-.181,.321,.227,.032,lining);
   part(shell,s*.414,.690,-.205,.284,.021,.022,satin);
   part(shell,s*.413,.827,-.203,.271,.027,.048,ivory);
  }
  if(model===modelCache.get(2)&&lod===2)enrichDoors(d);
  return d
 }
 // Door-side hardware is attached to the animated leaf. Sill plates
 // and the receiving striker stay behind when the door swings outward.
 function enrichDoors(d){
  const glow=texture(256,256,(c,w,h)=>{
   const g=c.createRadialGradient(128,128,1,128,128,128)||c.createLinearGradient(0,0,w,h);
   g.addColorStop(0,'#e6f9ffde');g.addColorStop(.38,'#bfd9ff8c');g.addColorStop(1,'#acd4ff00');
   c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  const stamp=texture(512,64,c=>{
   c.fillStyle='#24303a';c.fillRect(0,0,512,64);c.fillStyle='#e9fafb';
   c.font='bold 44px Arial';c.textAlign='center';c.fillText('S T E L A T O',256,49);
   c.fillStyle='#abdbdf';c.fillRect(12,29,75,4);c.fillRect(424,29,75,4)
  });
  const bezel=finish(0xd3c1a1,.55,.28);
  for(let i=0;i<4;i++){
   const door=d.doors[i],{leaf,s}=door,front=i<2;
   const y=.444,z=front?.33+.9*.314:-.636+.65*.314,trim=touringDetail.surfaces();
   const local=(a,r,x)=>[s*x,y+r*cos(a),z+r*sin(a)];
   // Dome and perforated annulus. Concentric grooves continue to the rim.
   trim.strip(44,t=>[[.006,.713],[.016,.715],[.033,.718],[.052,.722],[.057,.727],[.062,.73]].map(([r,x])=>local(t*2*pi,r,x)),[0x6c6052,0xc4ac8f,0xbfae95,0x726350,0xe0c0a1]);
   for(let j=0;j<6;j++){
    const n=12+5*j,r=.011+j*.0074,x=.713+(r-.006)*.19;
    for(let k=0;k<n;k++){
     const a=(k+j*.25)*2*pi/n;
     trim.face(0x272b32,local(a-.0018/r,r,x),local(a,r-.0024,x-.0004),local(a+.0018/r,r,x),local(a,r+.0024,x+.0004))
    }
   }
   const edge=front?split:back;
   const latch=group(leaf,s*.857,.55,edge(.55));
   latch.rotation.x=Math.atan((edge(.59)-edge(.51))/.08);
   part(latch,0,0,-.003,.077,.113,.016,bezel);
   part(latch,-s*.005,.001,-.013,.052,.035,.008,ink);
   for(const h of [-.039,.039])radial(latch,0,h,-.013,.005,.004,ink,'z',10);
   const handleZ=front?.24:-.706;
   // Narrow stitched border along the inner pad.
   for(let k=0;k<40;k++){
    const a=handleZ+(k-20)*.009;
    trim.face(0xe3d4bf,[s*.671,.606,a],[s*.671,.6075,a],[s*.671,.6075,a+.005],[s*.671,.606,a+.005])
   }
   trim.bake(leaf,'acoustic grille '+i);
   if(front){
    line3(d.shell,[[s*.79,.56,-.202],[s*.81,.56,-.166],[s*.839,.56,-.166],[s*.839,.56,-.202]],.0047,bezel);
    const tread=mesh(d.shell,new T.PlaneGeometry(.372,.046),basic(0xffffff,{map:stamp}),s*.878,.326,.329);
    tread.rotation.order='YXZ';tread.rotation.y=s*pi/2;tread.rotation.x=-pi/2;
    tread.name='S9T / sill plate'
   }
   const wash=mesh(leaf,new T.PlaneGeometry(.95,front?1.4:1.06),basic(0xffffff,{map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),s*.797,.005,front?.12:-.799);
   wash.rotation.x=-pi/2;wash.name='S9T / courtesy light';
   door.wash=wash;wash.visible=false;
   const bead=part(leaf,s*.858,.406,edge(.406)-.009,.018,.061,.007,basic(0xff4834));
   bead.rotation.x=Math.atan((edge(.436)-edge(.376))/.06);
   door.edgeLight=bead;bead.visible=false
  }
 }
 function reset(){salon.reset();
  if(state){state.shell.visible=false;for(const mesh of state.mask)mesh.visible=true}
  if(show)badgeView(0);
  state=null;view=0;show=false;drag=null;angles.fill(0);wants.fill(0);
  $('cwBar').hidden=true;$('garage').classList.toggle('coach',false);
  for(let i=0;i<4;i++)$('cwGrip'+i).hidden=true
 }
 function refresh(){
  const moving=transitions();
  $('cwSkip').hidden=!moving;
  $('cwAll').textContent=wants.some(Boolean)?'全部关闭':'四门全开';
  $('cwRead').textContent=dials[view]+'　·　'+(moving?'电动门演示':view===0?'点击门把手或拖动环视':'点击切换其他视角');
  for(let i=0;i<4;i++){
   $('cwDoor'+i).textContent=labels[i]+(wants[i]?' · 关':' · 开');
   $('cwDoor'+i).classList.toggle('selected',!!wants[i]);
   $('cwGrip'+i).ariaLabel=labels[i]+(wants[i]?'关闭':'打开')
  }
  $('cwView').textContent='看'+dials[(view+1)%(garageModel===2?8:7)]
 }
 function start(i=-1){
  if(!studio||!executive(garageModel))return;
  if(!show){
   badgeView(0);show=true;salon.reset();$('cwFilm').hidden=$('cwWelcome').hidden=$('cwCharge').hidden=garageModel!==2;orbitHold=600;view=0;
   if(i===-1){orbitY=1.806;orbitH=.187;orbitScale=.851}
   $('garage').classList.toggle('coach',true);$('cwBar').hidden=false;
   $('cwRead').textContent='正在准备座舱和车门…'
  }
  if(i>=0){salon.stop();wants[i]=1-wants[i];if(matchMedia('(prefers-reduced-motion: reduce)').matches)angles[i]=wants[i]}
  refresh()
 }
 function skip(){if(salon.active==='cwWelcome'){wants.fill(0);salon.stop()}
  for(let i=0;i<4;i++)angles[i]=wants[i];
  refresh()
 }
 function buttonAt(panel,i){
   const b=panel.doors[i].cap;
   return b.localToWorld(V())
 }
 function poseDoor(panel,i,a,ready=0,press=0){
   const {s,hinge,grip,glass}=panel.doors[i];
   const d=panel.doors[i],ext=curve(min(1,a/.21)),t=curve(clamp((a-.116)/.884,0,1));
   grip.position.x=s*.029*max(ext,ready);
   d.cap.position.x=d.rim.position.x+s*(.006-.004*press);
   d.beacon.position.x=d.cap.position.x+s*.003;
   d.brake.visible=t>.03;
   if(d.wash){
    d.wash.visible=t>.035;
    d.wash.material.opacity=curve(clamp(t*2,0,1))*(studio?.51:.31+.55*worldNight.value);
    d.edgeLight.visible=d.brake.visible;
    d.edgeLight.material.color.setRGB(1,.033+.056*abs(sin(time.value*4)),.009)
   }
   if(glass)glass.position.y=-.015*ext;
   hinge.rotation.y=-s*t*(i<2?1.088:1.006)
 }
 function step(dt){
  if(!show)return;
  orbitHold=4;
  if(!state)return;
  salon.tick(dt);
  if(salon.active==='cwWelcome'){
   if(salon.elapsed>=3.4&&wants[0]){wants[0]=0;refresh()}
   if(salon.elapsed>=4.5){salon.stop();refresh()}
  }
  let moving=transitions();
  for(let i=0;i<4;i++){
   const dir=Math.sign(wants[i]-angles[i]),a=clamp(angles[i]+dir*dt/(dir===1?1.17:.98),0,1);
   angles[i]=a;
   poseDoor(state,i,a)
  }
  if(moving&&!transitions())refresh()
 }
 function before(v){
  if(!show||!studio)return;
  if(!state){
   if(!v.levels[1].length&&!v.levels[2].length){
    $('cwRead').textContent=v.errors?.[1]?'车门模型加载失败，稍后自动重试':'正在加载车门和座舱…';return
   }
   state=panelFor(v,tier>0&&v.levels[2].length?2:v.levels[1].length?1:2);
   state.shell.visible=true;refresh();step(0)
  }
  if(state.lod===1&&tier>0&&v.levels[2].length&&!salon.active&&!transitions()){
   state.shell.visible=false;
   state=panelFor(v,2);state.shell.visible=true;step(0)
  }
  v.lod=state.lod
 }
 function sync(){
  if(state)for(let mesh of state.mask)mesh.visible=false
 }
 function camera(c){
  if(!show||!state)return;if(salon.active)return salon.pose(c);if(!view)return;
  const pose=[
   [],[.404,1.17,.12,.321,.856,.911,74],[.023,1.21,-.434,.025,.805,.786,68],
   [-.19,1.041,.169,.01,.675,.475,42],[-1.843,1.092,-.286,.132,.714,-.883,48],
   [1.543,1.044,3.247,.639,.705,2.424,28],[2.698,.493,1.785,.869,.368,1.555,34],
   [1.831,2.297,-2.641,.66,1.426,-.731,38]
  ][view];
  c.position.set(...pose.slice(0,3));c.lookAt(...pose.slice(3,6));
  c.fov=min(112,360/pi*Math.atan(Math.tan(pose[6]*pi/360)*max(1,1.38/c.aspect)))
 }
 function project(i){
  let point=state?buttonAt(state,i):handle(i);
  const s=i%2?-1:1;
  if((showCamera.position.x-point.x)*s<.056&&angles[i]<.15||showCamera.position.x*s<-.12)return null;
  point.project(showCamera);if(abs(point.z)>1||abs(point.x)>.993||abs(point.y)>.990)return null;
  return [(point.x+1)*.5*innerWidth,(1-point.y)*.5*innerHeight]
 }
 function marks(){
  if(!show)return;
  showCamera.updateMatrixWorld();
  for(let i=0;i<4;i++){
   let p=state&&!view&&!salon.active&&project(i),b=$('cwGrip'+i);b.hidden=!p;
   if(p){b.style.left=p[0].toFixed(2)+'px';b.style.top=p[1].toFixed(2)+'px';const mark=wants[i]?'−':'+';if(b.textContent!==mark)b.textContent=mark}
  }
 }
 function buttonView(n){if(!state)return;salon.stop();view=n;refresh()}
 function all(){
  if(!state)return;salon.stop();view=0;wants.fill(wants.some(Boolean)?0:1);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)skip();else refresh()
 }
 for(const k of ['cwFilm','cwCharge','cwWelcome'])$(k).onclick=()=>{
  if(!state){$('cwRead').textContent='正在加载座舱，请稍候';return}
  if(salon.active===k){salon.stop();view=0;wants.fill(0);refresh();return}
  view=k==='cwCharge'?3:0;wants.fill(0);
  if(k==='cwWelcome'){angles.fill(0);wants[0]=1;soundscape.door(true)}
  salon.use(k);refresh()
 };
 $('cwOpen').onclick=()=>start();
 $('cwView').onclick=()=>buttonView((view+1)%(garageModel===2?8:7));
 $('cwWide').onclick=()=>buttonView(0);
 $('cwAll').onclick=all;
 $('cwBack').onclick=reset;
 $('cwSkip').onclick=skip;
 for(let i=0;i<4;i++){
  $('cwDoor'+i).onclick=()=>{if(!show)return;buttonView(0);if((i%2?-1:1)*sin(orbitY)<.374)orbitY=(i%2?-1:1)*1.875;start(i)};
  $('cwGrip'+i).onclick=()=>start(i)
 }
 canvas.addEventListener?.('pointerdown',e=>{
  if(studio&&!salon.active&&!view&&!inspect&&executive(garageModel))drag=[e.clientX,e.clientY,e.pointerId]
 });
 canvas.addEventListener?.('pointercancel',()=>{drag=null});
 canvas.addEventListener?.('pointerup',e=>{
  const p=drag;drag=null;
  if(!p||!studio||view||inspect||e.pointerId!==p[2]||Math.hypot(p[0]-e.clientX,p[1]-e.clientY)>7)return;
  let nearest=-1,px=coarse()?29:18;
  for(let i=0;i<4;i++){
   let pt=project(i);if(!pt)continue;
   let len=Math.hypot(pt[0]-e.clientX,pt[1]-e.clientY);
   if(len<px){nearest=i;px=len}
  }
  if(nearest>=0)start(nearest)
 });
 return {poseDoor,buttonAt,road:panelFor,reset,start,step,before,sync,camera,marks,skip,all,buttonView,project,get open(){return show},
         get data(){return state},get progress(){return angles.slice()},get moving(){return transitions()}}
})();
