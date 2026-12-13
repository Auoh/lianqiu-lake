// Two landings on one navigable reach. A catch is always released.
const lakeTrip=(()=>{
 const hull=group(scene),dock=group(scene),rig=group(hull),p=hull.position;
 const teal=finish(0x114840,.18,.26),pine=timber.clone(),gold=finish(0xddb66e,.69,.25);
 pine.onBeforeCompile=timber.onBeforeCompile;pine.customProgramCacheKey=timber.customProgramCacheKey;
 pine.color.set(0xa86d42);
 teal.side=pine.side=T.DoubleSide;
 const craft=skiff(hull,rig);
 const E=9.42,Z=-28,hookWindow=3.5;
 const targets=[-1,1].map(s=>({id:s<0?'westDock':'eastDock',name:(s<0?'西':'东')+'岸木舟码头',x:14.38*s,z:Z,r:1.3,desc:'步行至栈台，按 E 岸钓或按 F 登船'}));
 const waterway=()=>mode==='boat',close=()=>abs(abs(person.position.x)-14.01)<1.63&&abs(person.position.z-Z)<2.9;
 for(const s of [-1,1]){
  // Steps leading down from deck height to the floating pontoon.
  for(let j=0;j<5;j++)part(dock,s*(13.05-j*.253),G-.086-j*.175,Z,.275,.173,1.86,pine);
  for(let j=0;j<17;j++)part(dock,s*11.889,.438,Z-2+j*.25,.758,.154,.241,pine);
  for(const k of [-1,1]){
   radial(dock,s*12.03,.362,Z+k*1.962,.089,1.39,teal,'y');
   radial(dock,s*12.03,1.028,Z+k*1.962,.094,.06,gold,'y');
   line3(dock,[[13.09*s,G+.82,Z+k*.963],[12.04*s,1.36,Z+k*.963],[12.04*s,.44,Z+k*.963]],.031,gold)
  }
  const title=texture(640,208,(c,w,h)=>{
   c.fillStyle='#113536';c.fillRect(0,0,w,h);c.strokeStyle='#d2b783';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16);
   c.fillStyle='#fff0cd';c.textAlign='center';c.font='600 60px "Microsoft YaHei"';c.fillText(s<0?'西岸　木舟码头':'东岸　木舟码头',320,88);
   c.font='500 42px "Microsoft YaHei"';c.fillStyle='#a5eed6';c.fillText('E  岸钓     /     F  登船',320,158)
  });
  const sx=s*13.148,sz=Z-2.58;
  for(let n of [-1,1])part(dock,sx,G+.55,sz+n*.63,.074,1.25,.074,teal);
  part(dock,sx,G+1.28,sz,.085,.608,1.806,pine);
  const ink=basic(0xffffff,{map:title});
  for(let n of [-1,1])mesh(dock,new T.PlaneGeometry(1.75,.566),ink,sx+.045*n,G+1.28,sz).rotation.y=n*pi/2
 }
 rig.traverse(q=>{if(q.isMesh){q.layers.enable(1);q.castShadow=true}});
 dock.traverse(q=>{if(q.isMesh)q.layers.enable(1)});
 const rod=group(scene),cork=group(scene);
 const carbon=paint(0x1a2c32);
 const nylon=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(23*3),3);nylon.setAttribute('position',coords);
 const cord=new T.Line(nylon,new T.LineBasicMaterial({color:0xd4f5e7,transparent:true,opacity:.79}));cord.frustumCulled=false;scene.add(cord);
 let tackle;
 const species=[['银鲫',0xbac6a8,14],['青鱼',0x627b83,23],['红鲤',0xf48831,27],['鳜鱼',0xc1ad67,19],['锦鲤',0xf8d59a,34]];
 let record={};try{const j=JSON.parse(localStorage.getItem('lb.release.v1'));for(const [name,,low] of species)if(Number.isInteger(j?.[name])&&j[name]>=low&&j[name]<=low+21)record[name]=j[name]}catch{}
 const fish=group(scene),tail=group(fish,-.102,0,0),scales=finish(0xa8b691,.32,.39),fin=finish(0xc7b080,.16,.42);
 // Tapered section rings, forked caudal fin and paired pectorals. The full model is 32 cm before scaling.
 const rings=[[-.113,.007,.004],[-.087,.014,.011],[-.051,.029,.020],[.003,.041,.026],[.047,.043,.027],[.078,.038,.025],[.107,.029,.020],[.131,.015,.012],[.146,.003,.004],[.147,.001,.001]];
 const body=patch(fish,rings.map(([x,y,z])=>Array.from({length:25},(_,i)=>[x,y*cos(i*pi/12),z*sin(i*pi/12)])),scales);
 body.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(body.geometry.attributes.position.count*3),3));scales.vertexColors=true;
 patch(tail,[[[-.001,.012,0],[-.009,0,0],[-.001,-.011,0]],[[-.032,.021,.002],[-.031,.001,.003],[-.029,-.02,.002]],[[-.072,.04,0],[-.043,0,0],[-.07,-.037,0]]],fin);
 patch(fish,[[[-.076,.014,0],[.037,.035,0]],[[-.054,.039,0],[.012,.059,0]]],fin);
 for(let s of [-1,1]){
  oval(fish,.105,.01,s*.019,.006,.006,.004,gold);
  oval(fish,.105,.01,s*.022,.004,.004,.003,carbon);
  patch(fish,[[[.024,-.014,s*.024],[.061,-.01,s*.024]],[[-.011,-.033,s*.037],[.024,-.034,s*.039]]],fin)
 }
 const state=$('lakeCast'),bar=$('fishPower'),tip=$('fishTip'),read=$('catchLog');
 let personal=false,first=false,weight=0,count=Object.keys(record).length,saved=true;
 const bestGrams={};
 try{
  const data=JSON.parse(localStorage.getItem('lb.creel.v2'));
  if(Number.isSafeInteger(data?.count)&&data.count>=count)count=data.count;
  for(let [n] of species)if(record[n]&&Number.isInteger(data?.grams?.[n])&&data.grams[n]>0&&data.grams[n]<10000)bestGrams[n]=data.grams[n]
 }catch{}
 let rowed=0,rewardedRow=false,pointer=null,wasReeling=false,firstPull=false,easeOff=false,strain=0,failure='',prior='',lastBook='';
 let status='',age=0,wait=0,held=false,tension=.31,gain=0,kind=0,len=0,theta=0,dir=pi/2,pan=0,view=0,v=0,swing=0,effort=0,returning=0,waterTime=0;
 const bob=V(),base=V();let phi;
 const active=()=>waterway()||!!status;
 const ui=$('ui'),hudBox=$('lakeHud'),book=$('fishBook'),moor=$('moor');
 function visibility(show=false){
  hudBox.hidden=!show;
  ui.classList.toggle('lakeReady',show);ui.classList.toggle('lakeFishing',show&&!!status);
  if(!show){book.open=false;const cue=$('lakeBite');if(cue)cue.hidden=true}
 }
 function releasePointer(){
  if(pointer!==null&&state.hasPointerCapture?.(pointer))state.releasePointerCapture?.(pointer);
  held=false;pointer=null
 }
 addEventListener('blur',releasePointer);
 function stash(){
  fish.visible=rod.visible=cord.visible=cork.visible=false;tackle?.hide();
  book.hidden=bar.hidden=tip.hidden=state.hidden=read.hidden=moor.hidden=true;
  releasePointer();visibility();status=prior='';gain=age=strain=0;firstPull=easeOff=false
 }
 function resetBoat(side=-1,landed=false){
  stash();p.set(side*E,0,Z);dir=-side*pi/2;pan=v=effort=swing=view=returning=waterTime=0;
  if(!landed){rowed=0;rewardedRow=false}
  theta=0;hull.rotation.y=dir;hull.visible=true;craft.reset()
 }
 resetBoat();
 function visit(){
  if(mapPane.open)mapPane.close();
  if(journal.id>=0||crew.room)return say('请结束挑战或退出同游后再体验码头');
  if(active())return;
  const target=targets[veh().position.x>0?1:0];
  if(window.lakeNavigate)window.lakeNavigate(target);
  else say(target.name+'在双拱桥北侧，步行至码头后按 E 岸钓、F 登船。',4)
 }
 function prompt(){
  if(status)return ['F','结束垂钓','dock'];
  if(waterway())return ['F',abs(abs(p.x)-E)<1.95&&abs(p.z-Z)<2.5?'靠岸下船':'返航靠岸','dock'];
  if(mode==='foot'&&close()&&journal.id<0&&!crew.room)return ['F','登船 · E 岸钓','dock'];
  return null
 }
 function land(s){
  let landing=null;
  for(let offset of [0,1,-1,2,-2])for(let step of [14.306,13.72,15.36])if(!landing&&free(step*s,Z+offset,.36))landing=[step*s,G+.022,Z+offset];
  if(!landing){returning=0;v=effort=velocity=0;say('栈台暂时被占用，请转向对岸。');return}
  mode='foot';resetBoat(s,true);person.visible=true;person.position.set(...landing);avatar.pose(stride,0);
  head=yaw=person.rotation.y=s*pi/2;pitch=.24;zoom=1;stopInputs();refresh();say('已靠岸 · 向前走即可离开码头',1.9)
 }
 function interact(){
  if(status){
   stash();stopInputs();avatar.pose(stride,0);
   if(!waterway()){head=yaw=person.rotation.y=Math.sign(person.position.x)*pi/2;pitch=.19}
   refresh();return
  }
  if(waterway()){
   const s=p.x>=0?1:-1;
   if(abs(abs(p.x)-E)<1.95&&abs(p.z-Z)<2.5)return land(s);
   returning=s;say('返回'+(s>0?'东':'西')+'岸 · 方向键可接管');return
  }
  if(!prompt())return;
  resetBoat(Math.sign(person.position.x));mode='boat';person.visible=true;eyeWalk=cockpit=aerial=false;
  velocity=lift=walk=vY=0;zoom=1;pitch=.27;head=yaw=dir;stopInputs();refresh()
 }
 function controls(){
  $('vehicle').textContent='木舟 08';$('turn').textContent=view?'跟随':'船头';$('unit').textContent=' km/h';
  $('boost').hidden=true;$('jump').textContent='停桨';$('stick').hidden=!!status;$('jump').hidden=!!status;
  $('hint').innerHTML='<kbd>W S</kbd>划桨　<kbd>A D</kbd>转向　<kbd>E</kbd>抛竿　<kbd>F</kbd>靠岸'
 }
 function cast(){
  if(status==='bite'){status='reel';age=0;tension=.415;gain=0;firstPull=false;strain=0;return}
  if(status==='miss'||status==='catch')stash();
  if(status||(!waterway()&&!(mode==='foot'&&close()&&journal.id<0&&!crew.room)))return;
  stopInputs();arrival.cancel();aerial=eyeWalk=false;v=returning=lift=vY=walk=0;book.open=false;
  // Cast diagonally from land so the hooked fish clears the moored boat and steps.
  phi=waterway()?dir:-Math.sign(person.position.x)*pi/2+.49;
  base.copy(waterway()?p:person.position);
  if(!waterway()){
   const side=Math.sign(base.x);base.y=G+.022;
   if(free(side*13.67,Z,.36))base.set(side*13.67,G+.022,Z);
   person.visible=true;person.position.copy(base);person.rotation.y=head=yaw=phi;avatar.pose(0,0)
  }
  for(const a of [0,.64,-.64,1.34,-1.34,pi,2.21,-2.21]){
   const q=phi+a;bob.set(base.x+sin(q)*6.68,0,base.z+cos(q)*6.68);
   if(abs(bob.x)<9.7&&abs(bob.z-Z)<17.55){phi=q;break}
  }
  if(waterway()){velocity=effort=0;pan=0}
  status='cast';failure='';age=0;wait=1.9+Math.random()*1.8;kind=Math.floor(Math.random()*species.length);
  const zone=waterway()?(p.z<-34?4:p.x>0?2:1):0;
  if(Math.random()<.44)kind=zone;
  len=species[kind][2]+Math.floor(Math.random()*22);scales.color.setHex(species[kind][1]);gain=0;
  fin.color.copy(scales.color).multiplyScalar(.86);
  tackle??=makeAngling(rod,cork,coords,fish,tail,body,fin,gold,carbon);
  tackle.colour(kind);
  // Fictional game weights. Never estimate measurements for earlier length-only saves.
  weight=Math.round(len**3*[.018,.012,.015,.016,.014][kind]*(.91+.18*Math.random()));
  rod.visible=cork.visible=cord.visible=true;refresh()
 }
 function miss(reason){
  status='miss';age=0;failure=reason;held=false
 }
 function caughtFish(){
  status='catch';age=0;gain=1;held=false;
  const name=species[kind][0];first=!record[name];personal=!first&&len>record[name];
  if(first||personal||len===record[name]&&weight>(bestGrams[name]||0)){record[name]=len;bestGrams[name]=weight}
  count++;lastBook='';
  try{
   localStorage.setItem('lb.release.v1',JSON.stringify(record));
   localStorage.setItem('lb.creel.v2',JSON.stringify({count,grams:bestGrams}));saved=true
  }catch{saved=false}
  window.lakeCatch?.({kind:name,weight})
 }
 function fishTick(dt){
  age+=dt;
  if(status==='cast'&&age>.78){status='wait';age=0}
  else if(status==='wait'&&age>wait){status='bite';age=0}
  else if(status==='bite'&&age>hookWindow)miss('late');
  else if(status==='reel'){
   const pulling=held||keys[' ']||braking;
   if(pulling)firstPull=true;
   // A brief reading pause and an edge grace period make first casts playable on a phone.
   if(firstPull||age>2.6){
    tension=clamp(tension+dt*((pulling?.375:-.348)+.127*sin(5.6*age+kind)+.069*cos(8.74*age)),0,1);
    if(tension>=.76)easeOff=true;else if(tension<.48)easeOff=false;
    strain=tension>=.995||tension<=.005?strain+dt:0;
    if(pulling&&tension<.91)gain+=dt*(tension>=.22&&tension<=.76?.38:.22);
    if(strain>.8)miss(tension>.5?'snap':'slack');
    else if(gain>=1)caughtFish()
   }
  }
  const caught=status==='catch',lost=status==='miss',reel=status==='reel',bite=status==='bite';
  // Leave enough water for the landing shot between the fish and the bow or pier.
  const pull=(caught?1:reel?gain:0)*(waterway()?.405:.346);
  cork.position.copy(bob).lerp(base,pull);
  cork.position.y=.011+.021*sin(clock*3.17)+(bite?min(1,age*7)*(-.182+.089*sin(17*age)):reel?-.088:0);
  if(reel){const f=.34*sin(age*4.1)*(1-gain);cork.position.x+=f*cos(phi);cork.position.z-=f*sin(phi)}
  cork.visible=cord.visible=!(caught||lost);
  fish.visible=caught&&age<2.1||reel;fish.position.copy(cork.position);
  fish.rotation.z=sin(age*8)*.29;fish.position.y=.012+sin(9*age)*.064;
  fish.scale.set(len/32,len/32*[1.25,.87,1,.96,1.03][kind],len/32);
 }
 function fishingPose(){tackle.draw({status,age,phi,tension,gain,afloat:waterway(),bob})}
 function tick(dt){
  if(status){fishTick(dt);return}
  if(!waterway())return;
  const x=+!!(keys.a||keys.arrowleft)-!!(keys.d||keys.arrowright)-jx;
  const z=+!!(keys.w||keys.arrowup)-!!(keys.s||keys.arrowdown)+jz;
  if(abs(x)+abs(z)>.02||keys[' ']||braking)returning=0;
  const delta=angleDiff(Math.atan2(returning*E-p.x,Z-p.z),dir);
  const turn=returning?clamp(delta*2,-1,1):clamp(x,-1,1);
  dir+=turn*dt*1.36;head=dir;
  let power=returning?clamp(cos(delta),0,1):keys[' ']||braking?0:clamp(z,-1,1);
  effort+=(power-effort)*(1-Math.exp(-dt*4.6));swing+=(turn-swing)*(1-Math.exp(-dt*5));
  theta+=dt*(abs(effort)*3.68+abs(swing)*1.8);
  v+=(effort*(effort>0?3.17:1.65)*(.92+.23*sin(theta))-v)*(1-Math.exp(-dt*(keys[' ']||braking?6:1.42)));
  const x0=p.x,z0=p.z;
  p.x=clamp(p.x+sin(dir)*dt*v,-E,E);p.z=clamp(p.z+cos(dir)*dt*v,-47,-9);
  if(!returning&&abs(z)>.02){
   rowed+=Math.hypot(p.x-x0,p.z-z0);
   if(rowed>=8&&!rewardedRow){rewardedRow=true;window.lakeRow?.({distance:rowed})}
  }
  if(returning&&dist(p,returning*E,Z)<.83)return land(returning);
  if((abs(p.x)>=E||p.z<=-47||p.z>=-9)&&abs(v)>.3)v*=.82;
  velocity=v;waterTime+=dt
 }
 function ambient(){
  const active=waterway();
  hull.visible=active||cam.position.distanceToSquared(p)<110*110;
  dock.visible=abs(cam.position.x)<105&&abs(cam.position.z-Z)<105;
  rig.rotation.z=.019*sin(2.017*clock)+.014*sin(theta)*effort;
  rig.rotation.x=.014*cos(clock*1.44)+.023*cos(theta)*effort;
  rig.position.y=.021*sin(clock*2.47);hull.rotation.y=dir;
  if(active){
   const r=avatar.armature;person.visible=!view||!!status;
   person.position.copy(rig.localToWorld(V(0,0,0)));person.rotation.set(0,status?phi:dir+pi,0);
   avatar.pose(stride,0);r.pelvis.position.y=.427;r.upper.rotation.x=.035+.213*sin(theta)*effort;
   for(const j of r.joints){
    j.leg.rotation.x=-1.191;j.calf.rotation.x=1.274;
    if(status){j.arm.rotation.x=-.62;j.fore.rotation.x=-1.018;j.arm.rotation.z=0;j.fore.rotation.z=-j.sign*.51}
   }
   feet.visible=false
  }else feet.visible=true
  craft.animate(active&&!status,theta,effort,swing,v,clock);
  if(status)fishingPose()
 }
 function camera(){
  if(!active())return false;
  if(status){
   const q=cork.position,u=status==='cast'?0:status==='wait'?min(age/1.24,1):status==='catch'?clamp((3.56-age)/1.6,0,1):status==='miss'?clamp(1-age/1.7,0,1):1,h=u*u*(3-2*u);
   const wide=V(base.x-2.47*sin(phi)+1.22*cos(phi),base.y+2.12,base.z-2.47*cos(phi)-1.22*sin(phi));
   const over=V(base.x+2.66*sin(phi),base.y+.906,base.z+2.66*cos(phi));
   const focus=status==='reel'?min(1,gain):status==='catch'?1:0,d=2.15-.95*focus,side=.77-.46*focus;
   cam.position.copy(wide.lerp(V(q.x-d*sin(phi)+side*cos(phi),1.16-.43*focus,q.z-d*cos(phi)-side*sin(phi)),h));
   cam.lookAt(over.lerp(V(q.x,status==='catch'?.26:.11,q.z),h));cam.fov=(innerWidth>innerHeight?41:54)+12*(1-h)
  }else{
   let a=dir+pan;yaw=a;
   if(view){cam.position.copy(rig.localToWorld(V(0,1.21,.23)));cam.lookAt(cam.position.x+sin(a),cam.position.y-.105,cam.position.z+cos(a))}
   else{let d=5.92*zoom;const rise=clamp((abs(p.x-d*sin(a))-10.75)/2,0,1);cam.position.set(p.x-d*sin(a),1.26+d*sin(pitch)+rise*1.96,p.z-d*cos(a));cam.lookAt(p.x,.64,p.z)}
   cam.fov=view?77:56
  }
  cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);cam.updateMatrixWorld();return true
 }
 // The same controls work at both piers and aboard the skiff.
 function panelNode(id,parent=hudBox,tag='div'){
  const el=document.createElement(tag);el.id=id;parent.append(el);return el
 }
 const kicker=panelNode('lakeKicker'),line=panelNode('lakeGuide'),progress=panelNode('lakeProgress'),fill=panelNode('lakeFill',progress),bubble=panelNode('lakeBite',ui),summary=book.querySelector?.('summary');
 const touchUI=matchMedia('(pointer: coarse)');
 const style=panelNode('lakeStyle',document.body,'style');
 bubble.hidden=true;bubble.textContent='咬钩了！现在提竿';bubble.setAttribute?.('role','alert');
 tip.setAttribute?.('aria-live','polite');
 state.setAttribute?.('aria-describedby','lakeGuide catchLog');
 progress.setAttribute?.('aria-hidden','true');
 style.textContent=`
 #ui.lakeReady #dock,#ui.lakeReady #mode,#ui.lakeFishing :is(#stick,#pad,#mapbtn,#launch,#timeTag,#area){display:none!important}
 #ui #lakeHud{--accent:#9df4d1;width:260px;max-width:40vw;max-height:calc(100dvh - 205px);overflow:auto;overscroll-behavior:contain;top:auto;bottom:var(--g);right:var(--g);z-index:8;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:7px 8px;align-content:start;padding:15px;text-align:left;border:1px solid #d8fff729;box-shadow:0 12px 40px #041b2d38;background:linear-gradient(145deg,#092e36f5,#0f2533ef);border-radius:19px;pointer-events:auto;touch-action:pan-y;font:500 13px/1.5 "Microsoft YaHei","PingFang SC",system-ui,sans-serif;font-variant-numeric:tabular-nums;backdrop-filter:blur(15px)}
 #ui #lakeHud>*{grid-column:1/-1}
 #ui #lakeHud #lakeKicker{order:1;color:var(--accent);font-size:12px;font-weight:650;letter-spacing:.025em}
 #ui #lakeHud #fishTip{order:2;font-size:19px;line-height:1.28;letter-spacing:.015em;color:#fff}
 #ui #lakeGuide{order:3;line-height:1.55;color:#d1e7e7}
 #ui #lakeHud #fishPower{order:4;height:10px;margin:6px 3px 2px;background:linear-gradient(90deg,#fb865d 0% 12%,#ffd384 12% 22%,#77deac 22% 76%,#ffd384 76% 89%,#fb865d 89%)}
 #ui #fishPower:after{margin-left:-2.5px;width:5px;height:18px;box-shadow:0 0 0 2px #0e2b31a8,0 0 8px #143046}
 #ui #catchLog{order:5;color:#c2ddd9;opacity:1;font-size:12px;line-height:1.6}
 #ui #lakeProgress{order:6;height:6px;border-radius:5px;overflow:hidden;background:#ffffff26;margin:0 0 3px}
 #ui #lakeFill{height:100%;background:var(--accent);transform-origin:left center;will-change:transform}
 #ui #lakeHud button{order:7;padding:0 5px;min-height:45px;border-radius:12px;white-space:nowrap;font-size:14px;touch-action:none;user-select:none}
 #ui #lakeHud #lakeCast{grid-column:1;transition:background .15s,color .15s;transform:none;background:var(--accent);color:#103136;font-weight:750}
 #ui #lakeHud #lakeCast:disabled{background:#b6d7d41c;color:#c2e3db;cursor:wait}
 #ui #lakeHud #moor{grid-column:2;display:inline-flex;color:#e4f6f5;background:#ffffff14;border:1px solid #c6e7e429}
 #ui #lakeCast:hover:not(:disabled),#ui #lakeHud #moor:hover{filter:brightness(1.1)}
 #ui #lakeHud #fishBook{order:8;margin:3px 0 -4px;font-size:12px;color:#ecfaf7}
 #ui #fishBook summary{width:max-content;max-width:100%;padding:3px 0;color:#beded5;cursor:pointer}
 #ui #fishPages{line-height:1.95;border-top:1px solid #ffffff21;padding:5px 0}
 #ui #lakeHud.lbAlert{--accent:#ffcf76;border-color:#ffcc786e}
 #ui #lakeHud.lbDanger{--accent:#ffad8b;border-color:#ff927999}
 #ui #lakeHud.lbDanger #fishTip,#ui #lakeHud.lbAlert #fishTip{color:var(--accent)}
 #ui #lakeHud.lbSuccess{border-color:#9ef7c968;background:radial-gradient(ellipse at 100% 0%,#1b705a90,transparent 70%),#092935f7}
 #ui #lakeHud.lbSuccess #fishTip{font-size:20px;color:#f7ffed}
 #ui #lakeHud.lbSuccess #lakeKicker{color:#ffe1a1}
 #ui #lakeBite{position:absolute;left:50%;top:40%;translate:-50% -50%;z-index:7;pointer-events:none;padding:8px 16px;border-radius:999px;background:#ffda89;color:#21353a;font-size:16px;font-weight:800;box-shadow:0 5px 20px #08243445;white-space:nowrap}
 #ui #lakeBite.lbLanded{background:#b1f4d8;color:#103e38;animation:none}
 @media(prefers-reduced-motion:no-preference){
  #ui #lakeBite{animation:lakeBeat 1s ease-in-out infinite}
  #ui #lakeHud.lbSuccess{animation:lakeWin .35s ease-out}
  @keyframes lakeBeat{50%{transform:translateY(-4px);box-shadow:0 0 0 7px #ffda8933}}
  @keyframes lakeWin{from{opacity:.35;transform:translateY(8px)}}
 }
 @media(pointer:coarse),(max-width:760px){
  #ui #lakeHud{width:min(230px,calc(100vw - 149px));max-width:none;bottom:94px;right:14px;max-height:calc(100dvh - 265px);font-size:12px;padding:11px;gap:5px}
  #ui #lakeHud #fishTip{font-size:16px}
  #ui #lakeHud button{font-size:13px}
  #ui.lakeFishing #lakeHud{bottom:max(13px,env(safe-area-inset-bottom));width:min(380px,calc(100vw - 28px));max-height:calc(100dvh - 210px)}
  #ui #lakeBite{top:39%}
 }
 @media(max-width:369px){
  #ui.lakeReady #mapbtn{display:none!important}
  #ui #lakeHud{width:calc(100vw - 28px)}
 }
 @media(max-height:575px){
  #ui.lakeReady :is(#launch,#timeTag){display:none!important}
  #ui #lakeHud,#ui.lakeFishing #lakeHud{max-height:calc(100dvh - 166px);padding:9px 12px;gap:4px 6px;width:min(248px,45vw);font-size:12px}
  #ui.lakeFishing #lakeHud{max-height:calc(100dvh - 82px)}
  #ui #lakeHud #fishTip,#ui #lakeHud.lbSuccess #fishTip{font-size:16px}
  #ui #lakeHud button{min-height:39px;font-size:13px}
  #ui #lakeBite{font-size:14px;top:68%;left:36%}
 }
 @media(max-width:560px) and (max-height:575px){
  #ui #lakeBite{display:none}
  #ui #lakeHud,#ui.lakeFishing #lakeHud{width:min(275px,calc(100vw - 30px));max-height:48dvh}
  #ui.lakeReady #mapbtn{display:none!important}
 }
 `;
 function guide(){
  if(touchUI.matches){
   if(!status)return waterway()?(returning?'自动靠岸中，拨动摇杆可接管':'拖动摇杆划桨和转向，点返航靠岸'):'点抛竿或登船，拨动摇杆离开';
   if(status==='cast'||status==='wait')return '等咬钩提示出现，再点提竿';
   if(status==='bite')return '现在点下方提竿';
   if(status==='reel')return easeOff?'松手，等张力降到一半再按住':'按住下方收线键，偏右就松手';
   if(failure==='slack'&&status==='miss')return '指针太靠左，记得按住收线键'
  }
  if(!status)return waterway()?(returning?'自动靠岸中，划桨可接管':'W / S 划桨，A / D 转向，F 靠岸'):'E 岸钓，F 登船，移动离开码头';
  if(status==='cast')return '等浮漂下沉，再按 E 提竿';
  if(status==='wait')return '等咬钩提示亮起，再按 E 或点提竿';
  if(status==='bite')return '现在按 E 或点下方提竿';
  if(status==='reel')return easeOff?'松开，等张力降到一半再按住':tension<.22?'鱼线太松，立即按住空格或收线键':'按住空格或收线键，偏右就松开';
  if(status==='miss')return failure==='late'?'下次看到咬钩提示，在 3.5 秒内提竿':failure==='snap'?'张力偏右就松手，回到绿区再收线':'指针太靠左，记得按住空格或收线键';
  return '已成功钓获并放流'+(saved?'，鱼谱已更新':'，本次记录未保存')
 }
 function put(el,msg){if(el&&el.textContent!==msg)el.textContent=msg}
 function weightText(w){return w>=1000?(w/1000).toFixed(2)+' kg':w+' g'}
 function hud(){
  const show=active()||mode==='foot'&&close()&&journal.id<0&&!crew.room;
  if(!show){if(!hudBox.hidden)visibility();return}
  const boat=waterway(),caught=status==='catch',missed=status==='miss',biting=status==='bite',reeling=status==='reel';
  if(hudBox.hidden||prior!==status){
   visibility(true);prior=status;
   state.hidden=tip.hidden=read.hidden=moor.hidden=false;
   book.hidden=!!status&&!caught&&!missed;bar.hidden=!reeling;
   progress.hidden=!biting&&!reeling&&!caught;
   bubble.hidden=!biting&&!caught;bubble.classList.toggle('lbLanded',caught);
   put(bubble,caught?'钓到了！　'+species[kind][0]+' · '+weightText(weight):'咬钩了！现在提竿');
   state.disabled=status==='wait'||status==='cast';
   hudBox.classList.toggle('lbSuccess',caught)
  }
  hudBox.classList.toggle('lbAlert',biting);hudBox.classList.toggle('lbDanger',missed||reeling&&(tension>.76||tension<.22));
  if(active())$('marker').hidden=true;
  if(boat){
   $('chapter').textContent='练秋湖 · 08 号木舟';$('task').textContent=returning?'自动靠岸':'镜桥水湾';$('detail').textContent='两岸木栈台间自由划行 · E 垂钓';
   $('speed').textContent=(3.6*abs(v)).toFixed(1);$('meters').textContent=Math.round(Math.hypot(E-abs(p.x),p.z-Z))+' m'
  }
  const total=Object.keys(record).length;
  if(!book.hidden&&lastBook!==String(count)){
   lastBook=String(count);
   put(summary,'水湾鱼谱　'+total+' / '+species.length+(total===species.length?'　已集齐':''));
   put($('fishPages'),species.map(([name])=>name+'　'+(record[name]?record[name]+' cm'+(bestGrams[name]?'　'+weightText(bestGrams[name]):''):'待发现')).join('\n')+'\n最长纪录 · 游戏模拟数据')
  }
  const pier=person.position.x<0?'西岸木舟码头':'东岸木舟码头';
  const left=max(0,hookWindow-age),percent=Math.floor(100*gain);
  const stage=!status?(boat?'镜桥水湾　/　08 号木舟':pier):caught?'✓　钓到了！'+(first?'　新鱼种':personal?'　长度新纪录':''):missed?'本次未钓到':reeling?'03　/　收线至 100%':biting?'02　/　提竿':'01　/　抛竿等候';
  const name=!status?(boat?(returning?'正在返回码头':'已划行 '+Math.floor(rowed)+' m'):'岸钓或划船'):caught?species[kind][0]+'　'+len+' cm · '+weightText(weight):missed?({late:'错过了咬钩时机',snap:'鱼线绷断了',slack:'鱼脱钩了'})[failure]:reeling?(easeOff?'松开卸力':tension<.22?'马上收线':'按住收线')+'　'+percent+'%':biting?'有鱼咬钩！':status==='wait'?'等待浮漂下沉':'正在抛竿';
  const detail=reeling?'张力 '+Math.round(100*tension)+'%　左松 · 绿区安全 · 右紧':biting?'提竿剩余 '+(Math.ceil(left*10)/10).toFixed(1)+' 秒':status==='wait'||status==='cast'?'提竿后交替按住、松开即可收线':missed?'按 E 或点下方按钮重新抛竿':caught?'本机累计 '+count+' 尾 · 游戏模拟数据':'已放流 '+count+' 尾 · 可收集 5 种鱼';
  put(kicker,stage);put(tip,name);put(line,guide());put(read,detail);
  put(state,({cast:'抛竿中',wait:'等待咬钩',bite:'E　提竿',miss:'E　重试',catch:'E　再钓一尾'})[status]||(reeling?(easeOff?'松开卸力':'按住收线'):'E　抛竿'));
  put(moor,status?'F　收竿':boat?(abs(abs(p.x)-E)<1.95&&abs(p.z-Z)<2.5?'F　下船':'F　返航'):'F　登船');
  if(reeling)bar.style.setProperty?.('--t',(100*tension).toFixed(1)+'%');
  if(caught&&age>2.2&&!bubble.hidden)bubble.hidden=true;
  if(reeling||biting||caught)fill.style.transform='scaleX('+(biting?left/hookWindow:gain).toFixed(3)+')'
 }
 function input(){cast()}
 state.onpointerdown=e=>{
  if(e.button>0||e.isPrimary===false)return;
  wasReeling=status==='reel';
  if(wasReeling){held=true;pointer=e.pointerId;state.setPointerCapture?.(e.pointerId)}
 };
 state.onlostpointercapture=state.onpointerup=state.onpointercancel=e=>{
  if(!e||pointer===e.pointerId){held=false;pointer=null}
 };
 state.oncontextmenu=e=>e.preventDefault();
 // A pointer released after landing a fish must not click through to the next cast.
 state.onclick=e=>{
  if(wasReeling){wasReeling=false;return}
  if(status!=='reel'&&!state.disabled)input()
 };
 moor.onclick=interact;$('dockWalk').onclick=visit;
 return {
  hull,ambient,resetBoat,visit,tick,prompt,interact,controls,camera,hud,input,targets,
  pan(x,y){pan-=x*.0045;pitch=clamp(pitch+y*.004,.1,.93)},next(){view=1-view;controls()},
  get active(){return active()},get afloat(){return waterway()},get fishing(){return status},
  get tension(){return tension},get record(){return record},get near(){return close()},
  get progress(){return status==='catch'?1:min(.99,gain)},get count(){return count},get guide(){return guide()},get rowed(){return rowed}
 }
})();
