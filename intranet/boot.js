'use strict';
(()=>{
 const el=id=>document.getElementById(id),pending=new Map();
 let failed=false;
 function stage(n,s){
  if(failed)return;
  el('railText').textContent=s;el('railFill').style.width=n+'%'
 }
 function fail(s){
  if(failed)return;
  stage(100,s);failed=true;
  el('loading').hidden=false;el('retryLake').hidden=false;
  el('retryLake').onclick=()=>location.reload()
 }
 async function download(path){
  const res=await fetch(path,{signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const u=new Uint8Array(await res.arrayBuffer());
  if(u[0]!==31||u[1]!==139||u[2]!==8)throw Error('模型文件不完整');
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 function bytes(path){
  const current=pending.get(path);if(current)return current;
  const task=download(path).finally(()=>pending.delete(path));pending.set(path,task);return task
 }
 globalThis.lakeBoot={bytes,stage,fail,rooms:document.documentElement.dataset.rooms==='on'};
 let touchUI=false;
 try{touchUI=matchMedia('(pointer: coarse)').matches||innerWidth<=760}catch{}
 const native=typeof Capacitor!=='undefined'&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform();
 if(touchUI){
  const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch{return false}};
  let wakeLock=null,tried=false;
  const lockLandscape=()=>{try{const o=screen.orientation;if(o&&o.lock)Promise.resolve(o.lock('landscape')).catch(()=>{})}catch{}};
  const wake=()=>{
   try{
    if(document.hidden||wakeLock||!navigator.wakeLock||!navigator.wakeLock.request)return;
    navigator.wakeLock.request('screen').then(lock=>{wakeLock=lock;lock.addEventListener('release',()=>{wakeLock=null})}).catch(()=>{})
   }catch{}
  };
  const immersive=()=>{
   if(native||standalone()){wake();return}
   const root=document.documentElement;
   if(document.fullscreenElement||document.webkitFullscreenElement){lockLandscape();wake();return}
   const request=root.requestFullscreen||root.webkitRequestFullscreen;
   if(request){
    try{
     const task=request.call(root,{navigationUI:'hide'});
     if(task&&task.then)task.then(()=>{lockLandscape();wake()}).catch(()=>{});
     else{wake()}
    }catch{wake()}
   }else{wake()}
  };
  addEventListener('pointerdown',()=>{if(tried)return;tried=true;immersive()},{capture:true,passive:true});
  addEventListener('contextmenu',e=>{const t=e.target;if(t&&t.closest&&t.closest('input,textarea,a'))return;e.preventDefault()});
  addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
  document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)lockLandscape()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 }
 if(!native&&typeof navigator!=='undefined'&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})});
 }
 addEventListener('error',e=>{
  if(!el('loading').hidden)fail(e.target?.tagName==='SCRIPT'?'资源加载失败，请检查内网连接后重试。':'启动失败，请使用启用硬件加速的 Chrome 或 Edge。')
 },true);
 if(location.protocol==='file:'){fail('这是内网部署版。请从服务器提供的网址进入。');return}
 if(!globalThis.DecompressionStream||!globalThis.WebGL2RenderingContext){fail('需要支持 WebGL 2 及数据解压的新版浏览器。');return}
 stage(28,'正在加载练秋湖街区…');
})();
