const settings=$('graphics'),presets=['流畅','均衡','高清','极致'],prefKey='lakebound.graphics.1';
let repaintWorld=true,choice=-1,displayFPS=true;
try{
 const prefs=JSON.parse(localStorage.getItem(prefKey));
 if(Number.isInteger(prefs?.choice)&&prefs.choice>=-1&&prefs.choice<=3)choice=prefs.choice;
 displayFPS=prefs?.fps!==false
}catch{}
const touchStart=matchMedia('(pointer: coarse)').matches||innerWidth<=760;
const startTier=touchStart?1:2;
let tier=choice<0?startTier:choice,scaleFactor=1,reportedFPS=0,slow=0,fast=0,settle=1;
function size(){
 repaintWorld=true;let w=max(1,innerWidth),h=max(1,innerHeight);
 cam.aspect=w/h;cam.fov=w<h?72:58;cam.updateProjectionMatrix();mirror.projectionMatrix.copy(cam.projectionMatrix);
 const r=scaleFactor*min(devicePixelRatio,[1,1.15,1.45,1.8][tier],Math.sqrt([580000,1050000,1650000,2380000][tier]/(w*h)));
 renderer.setPixelRatio(r);renderer.setSize(w,h,false);
 const k=r*[0,.23,.34,.48][tier];
 tex.setSize(max(8,Math.round(w*k)),max(8,Math.round(h*k)));water.material.uniforms.liveLake.value=0;
 $('graphicsSummary').textContent=(choice<0?'自动 · ':'')+presets[tier]+'　'+Math.floor(w*r)+' × '+Math.floor(h*r);
}
function refreshPanel(){
 $('perfName').textContent=choice<0?'自动':presets[tier];
 $('framerate').textContent=displayFPS?(reportedFPS||'–')+' FPS':'画质';
 $('fpsSwitch').checked=displayFPS;
 for(let i=-1;i<4;i++){
  let el=$(i<0?'adaptive':'level'+i);
  el.classList.toggle('active',choice===i);el.setAttribute?.('aria-pressed',String(choice===i))
 }
}
function configure(){
 const res=[0,1024,1536,2048][tier];
 if(sun.shadow.map&&sun.shadow.mapSize.x!==res){sun.shadow.map.dispose();sun.shadow.map=null}
 sun.shadow.mapSize.set(res||512,res||512);
 renderer.shadowMap.enabled=sun.castShadow=tier>0;
 renderer.shadowMap.needsUpdate=true;lastProbe.set(5000,0,0);streamMode=-1;
 slow=fast=0;settle=2;size();refreshPanel()
}
function saveGraphics(){
 try{localStorage.setItem(prefKey,JSON.stringify({choice,fps:displayFPS}))}catch{}
}
function chooseTier(value){
 choice=value;tier=value<0?startTier:value;scaleFactor=1;configure();saveGraphics()
}
function toggleSettings(){
 stopInputs();
 if(settings.open)settings.close();else{refreshPanel();settings.showModal()}
}
$('performanceButton').onclick=toggleSettings;
$('fpsSwitch').onchange=()=>{displayFPS=$('fpsSwitch').checked;refreshPanel();saveGraphics()};
for(let i=-1;i<=3;i++)$(i<0?'adaptive':'level'+i).onclick=()=>chooseTier(i);
function sampleFPS(now){
 if(document.hidden||now<mark){mark=now;num=slow=fast=0;return}
 num++;if(now-mark<1050)return;
 const rate=num*1000/(now-mark);
 reportedFPS=Math.round(rate);mark=now;num=0;
 if(displayFPS)$('framerate').textContent=reportedFPS+' FPS';
 if(choice>=0)return;
 if(settle>0){settle--;return}
 slow=rate<29?slow+1:0;fast=rate>51?fast+1:0;
 if(slow>=2){
  if(tier>0)tier--;
  else if(scaleFactor>.7)scaleFactor=max(.68,scaleFactor*.84);else return;
  configure()
 }else if(fast>=7){
  if(scaleFactor<1)scaleFactor=scaleFactor>=.839?1:min(1,scaleFactor/.84);
  else if(tier<3)tier++;else return;
  configure()
 }
}
document.addEventListener?.('visibilitychange',()=>{mark=last=performance.now();num=slow=fast=0;settle=1});
