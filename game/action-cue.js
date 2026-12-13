// One position for the contextual action and the parking controls above it.
const actionCue=(()=>{
 let ui,button,tip,parking,active='',elapsed=0,lastW=0,lastH=0,lastView='',hover=false;
 let hintStart=null,hintKey='',lastX=null,lastY=null;
 const blocks=['quest','launch','timeTag','trainGuide','mode','mapbtn','dock','stick','pad','clearance','unlockBadge','toast','marker','roadGrip0','roadGrip1','roadGrip2','roadGrip3'];
 const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function init(){
  if(button)return;
  ui=$('ui');button=$('prompt');tip=$('hint');parking=$('valetTools');
  const style=document.createElement('style');style.textContent=[/*CUECSS*/][0]||'';
  (document.head||document.body).append(style);
  // #dock has a transform and moves to the screen edge on phones, so fixed positioning within it is unreliable.
  ui.append(button);ui.classList.toggle('cueLayout',true);
  button.type='button';button.setAttribute?.('aria-live','polite');
  button.setAttribute?.('aria-atomic','true');
  for(const node of [button,parking]){
   node.addEventListener?.('pointerenter',e=>{if(e.pointerType==='mouse')hover=true});
   node.addEventListener?.('pointerleave',()=>{hover=false});
   node.addEventListener?.('pointercancel',()=>{hover=false});
  }
 }
 function caption(a){
  if(a[2]==='car')return '上车 · '+models[playCar].name;
  if(a[2]==='exitTrain')return '在'+stops[trainIndex].name+'站下车';
  if(a[2]==='out'&&mode==='bike')return '下自行车';
  return a[1]
 }
 function dedupe(key){
  if(hintStart===tip.firstElementChild&&hintKey===key)return;
  hintStart=tip.firstElementChild;hintKey=key;
  for(const span of tip.querySelectorAll?.('span')||[]){
   const shortcut=span.querySelector('kbd')?.textContent;
   span.classList.toggle('cueRepeated',!!key&&shortcut===key)
  }
 }
 function rect(el){
  if(!el||el.hidden)return null;
  const r=el.getBoundingClientRect?.();
  return r&&r.width>0&&r.height>0?r:null
 }
 // Each UI rectangle excludes an interval of candidate button centres. Select the nearest free centre.
 function place(w,h,changed){
  // Keep the pair as a single collision box, including when F disappears at speed.
  const b=rect(button),p=rect(parking);
  const bw=max(p?.width||0,b?.width||0)||min(w-24,196);
  const bh=b?.height||(button.hidden?0:54),ph=p?.height||0,gap=bh&&ph?8:0;
  const total=bh+ph+gap||54;
  const dx=bw/2+9,dy=total/2+9;
  let left=dx,right=max(dx,w-dx),top=max(dy+52,h*.22),bottom=max(top,min(h*.78,h-dy));
  const occupied=[];
  for(const id of blocks){
   const r=rect($(id));if(!r)continue;
   const soft=id==='marker'||id==='toast'||id==='unlockBadge';
   occupied.push({l:r.left-dx,r:r.right+dx,t:r.top-dy,b:r.bottom+dy,penalty:soft?2:40})
  }
  let tx=w*.5,ty=h*.39;
  if(mode==='foot'&&!aerial&&!eyeWalk&&person.visible){
   const q=person.position.clone();q.y+=1.86;q.project(cam);
   if(q.z>-1&&q.z<1&&abs(q.x)<.6&&abs(q.y)<.85){
    tx=w*(1+q.x)*.5;ty=clamp(h*(1-q.y)*.5-dy,h*.25,h*.47)
   }
  }else if(p){
   // Keep F near its regular anchor while the approach notice becomes actionable.
   tx=w>=740?w*.7:w-dx-6;
   ty=h*.59-(bh?(ph+gap)/2:0)
  }else if(mode==='rail'){
   const r=rect($('trainGuide'));ty=r?min(h*.66,r.top-dy-3):h*.43
  }else if(mode==='heli'||mode==='car'||mode==='bike'){
   tx=w*(w>=740?.7:.5);ty=h*(mode==='heli'?.40:.59)
  }
  const clipX=x=>clamp(x,left,right),clipY=y=>clamp(y,top,bottom);
  let best=Infinity,bx=clipX(tx),by=clipY(ty);
  function tryAt(x,y){
   let cost=((x-tx)/w)**2+1.6*((y-ty)/h)**2;
   if(!changed&&lastX!=null)cost+=.026*(abs(x-lastX)/w+abs(y-lastY)/h);
   if(cost>=best)return;
   for(const r of occupied)if(x>r.l&&x<r.r&&y>r.t&&y<r.b){
    cost+=r.penalty*(1+min(x-r.l,r.r-x,y-r.t,r.b-y)/total);
    if(cost>=best)return
   }
   if(cost<best){bx=x;by=y;best=cost}
  }
  const ys=[clipY(ty),clipY(.5*h),top,bottom];
  for(const r of occupied){if(r.t>=top&&r.t<=bottom)ys.push(r.t);if(r.b>=top&&r.b<=bottom)ys.push(r.b)}
  for(const y of ys){
   tryAt(clipX(tx),y);
   if(best===0)break;
   for(const r of occupied)if(r.t<y&&r.b>y){
    if(r.l>=left&&r.l<=right)tryAt(r.l,y);
    if(r.r>=left&&r.r<=right)tryAt(r.r,y)
   }
  }
  // Maintain a steady click target while walking or moving the camera.
  if(changed||lastX===null||abs(bx-lastX)>4||abs(by-lastY)>4){
   lastX=Math.round(bx);lastY=Math.round(by);
   if(p){
    parking.style.left=lastX+'px';parking.style.top=(lastY-(bh+gap)/2)+'px'
   }
   if(bh){
    button.style.left=lastX+'px';button.style.top=(lastY+(ph+gap)/2)+'px'
   }
  }
 }
 function update(dt=0){
  if(!button)return;
  ui.classList.toggle('cueRail',mode==='rail');
  // Fishing has its own two-button panel and a press-and-hold control. Never duplicate it here.
  const silent=ui.hidden||silk.active||journal.shooting||arrival.active||lakeTrip.active||studio||roadTest.active||reel.active||paused();
  if(silent||mode!=='car')parking.hidden=true;
  const phase=parking.hidden?'':parking.dataset?.phase||'park';
  ui.classList.toggle('cueParking',!!phase);
  const a=!silent&&lastAction?action():null;
  if(!a||a[2]==='dock'){
   if(!button.hidden)button.hidden=true;
   if(active){active='';lastX=lastY=null;hover=false;dedupe('')}
   if(!phase){lastView='';return}
  }else{
   const [key,,kind]=a,name=caption(a),id=key+'|'+kind+'|'+name;
   if(id!==active||button.hidden){
    active=id;button.hidden=false;hover=false;lastView='';
    button.innerHTML='<kbd>'+esc(key)+'</kbd><span>'+esc(name)+'</span>';
    button.setAttribute?.('aria-keyshortcuts',key);
    button.setAttribute?.('aria-label',name+'，按 '+key+' 或点击');
    button.classList.toggle('cueUse',key==='E');
   }
   dedupe(key);
  }
  const w=innerWidth,h=innerHeight,view=mode+'-'+eyeWalk+'-'+aerial+'-'+cockpit+'-'+phase+'-'+active;
  const changed=w!==lastW||h!==lastH||view!==lastView;
  elapsed+=dt;if(!changed&&(hover||elapsed<.16))return;
  elapsed=0;lastW=w;lastH=h;lastView=view;
  place(w,h,changed)
 }
 return {init,update}
})();
