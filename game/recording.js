// Local gameplay recording. Only the optional HUD mode opens the browser's tab picker.
const gameRecorder=(()=>{
 document.body.insertAdjacentHTML?.('beforeend',[/*RECORDER_UI*/][0]||'');
 $('performanceButton').before?.($('recOpen'));
 const panel=$('recPanel'),strip=$('recStrip'),player=$('recPlayer'),link=$('recDownload');
 // Ask for encoder capabilities without recording any audio or screen content.
 // On first use, hardware discovery can block the delivery of the first few frames.
 if(typeof VideoEncoder!=='undefined'&&VideoEncoder.isConfigSupported){
  VideoEncoder.isConfigSupported({codec:'avc1.42002a',width:1920,height:1080,bitrate:9000000,framerate:30,hardwareAcceleration:'prefer-hardware'}).catch(()=>{})
 }
 const cleanHint=$('recExplain').textContent,tabSupported=typeof navigator!=='undefined'&&!!navigator.mediaDevices?.getDisplayMedia;
 const pad=n=>String(n).padStart(2,'0');
 const elapsed=ms=>pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60);
 let active=null,withUI=false,lastURL='',hideResult;
 function filename(){
  const values=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23',minute:'2-digit',second:'2-digit'}).formatToParts(new Date());
  const d=Object.fromEntries(values.map(p=>[p.type,p.value]));
  return '练秋湖-'+d.year+d.month+d.day+'-'+d.hour+d.minute+d.second
 }
 function showResult(text,review=false){
  $('recNotice').textContent=text;$('recResult').hidden=false;$('recReview').hidden=!review;
  clearTimeout(hideResult);hideResult=setTimeout(()=>{$('recResult').hidden=true},6500)
 }
 function setError(text){
  $('recError').textContent=text;$('recError').hidden=!text
 }
 function open(){
  if(active||panel.open||!s9Loaded)return;
  stopInputs(true);setError('');$('recResult').hidden=true;panel.showModal()
 }
 function selectTab(value){
  withUI=value;
  $('recScene').setAttribute('aria-pressed',String(!value));
  $('recTab').setAttribute('aria-pressed',String(value));
  $('recSoundRow').hidden=value;
  $('recExplain').textContent=!value?cleanHint:tabSupported?
   '选当前游戏标签页，菜单和计时条也会录入。需要声音请勾选共享标签页音频。环境声可在 N → 光影开启。':
   '此环境不支持标签页共享。可切回纯画面，或用 Chrome、Edge 打开本机预览地址。';
  $('recStart').disabled=value&&!tabSupported;
  setError('')
 }
 function release(s){
  if(s.tap){s.tap.release();s.tap=null}
  for(const track of s.stream?.getTracks()||[])if(track.readyState!=='ended')track.stop();
  s.ctx=null;s.stream=null;
  if(active===s){
   active=null;strip.hidden=true;document.body.classList.toggle('isRecording',false);
   $('recStart').disabled=false;$('recStop').disabled=false
  }
 }
 function complete(s){
  if(active!==s)return;
  release(s);
  if(!s.chunks.length){showResult('没有录到画面，请稍后重试');return}
  const type=s.chunks[0].type||s.writer.mimeType;
  const ext=type.startsWith('video/mp4')?'mp4':'webm';
  const clip=new Blob(s.chunks,{type:'video/'+ext});
  s.chunks.length=0;
  const href=URL.createObjectURL(clip);
  if(typeof filmFocus!=='undefined')filmFocus.bind(player);
  player.src=href;link.href=href;link.download=s.name+'.'+ext;
  if(lastURL)URL.revokeObjectURL(lastURL);
  lastURL=href;
  $('recLast').hidden=false;
  $('recMeta').textContent=elapsed(s.duration)+' · '+ext.toUpperCase()+' · '+(clip.size/1048576).toFixed(1)+' MB';
  let message=s.error?'录制中断，已尝试导出可用片段':'已发起下载 · '+elapsed(s.duration);
  try{link.click()}catch{message='请在回看中点击重新下载'}
  showResult(message,true)
 }
 function ms(s,now){return s.duration+(s.writer.state==='recording'?now-s.from:0)}
 function stop(){
  const s=active;
  if(!s||s.stopping||!s.writer)return;
  s.stopping=true;s.duration=ms(s,performance.now());
  $('recState').textContent='正在保存';$('recStop').disabled=true;
  // Wait for the final dataavailable event before releasing the stream.
  if(s.writer.state!=='inactive')s.writer.stop()
 }
 function encode(s){
  const audio=s.stream.getAudioTracks().length>0;
  const codecs=['video/mp4;codecs=avc1.42002a'+(audio?',mp4a.40.2':''),
                'video/webm;codecs=vp9'+(audio?',opus':''),
                'video/webm;codecs=vp8'+(audio?',opus':''),''];
  const options={videoBitsPerSecond:9000000};
  if(audio)options.audioBitsPerSecond=160000;
  for(const mimeType of codecs){
   if(mimeType&&!MediaRecorder.isTypeSupported?.(mimeType))continue;
   try{
    const w=new MediaRecorder(s.stream,mimeType?{...options,mimeType}:options);
    w.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};
    w.onerror=()=>{s.error=true;if(active===s)stop()};
    w.onstop=()=>complete(s);
    s.writer=w;w.start(1000);return
   }catch{if(!mimeType)throw Error('浏览器无法启动编码器，请尝试使用 Chrome 或 Edge。')}
  }
 }
 function sceneStream(s){
  // Always use even dimensions. Dynamic game quality must not reset the encoder.
  const target=document.createElement('canvas');
  if(!target.captureStream)throw Error('此浏览器不支持画面录制，请使用新版 Chrome 或 Edge。');
  const ratio=Math.min(1,1920/canvas.width,1080/canvas.height);
  s.width=target.width=Math.max(2,2*Math.floor(canvas.width*ratio/2));
  s.height=target.height=Math.max(2,2*Math.floor(canvas.height*ratio/2));
  s.ctx=target.getContext('2d',{alpha:false});
  if(!s.ctx)throw Error('无法创建录屏画面，请降低画质再试。');
  // The draw cadence below is the only throttle. A second 30 Hz clock can skip frames.
  s.stream=target.captureStream();
  if($('recSound').checked){
   try{s.tap=soundscape.tap();s.stream.addTrack(s.tap.track)}
   catch{throw Error('无法连接游戏环境声，请取消勾选后重试。')}
  }
 }
 async function start(){
  if(active||!s9Loaded)return;
  if(typeof MediaRecorder==='undefined'||(withUI&&!tabSupported)){
   open();setError('当前浏览器不支持这种录制方式。请尝试新版 Chrome 或 Edge。');return
  }
  const s={tab:withUI,chunks:[],name:filename(),duration:0,limit:(Number($('recLength').value)||0)*1000,next:0};
  active=s;$('recStart').disabled=true;$('recResult').hidden=true;
  if(panel.open)panel.close();
  try{
   if(s.tab){
    s.stream=await navigator.mediaDevices.getDisplayMedia({
     video:{displaySurface:'browser',frameRate:{ideal:30,max:30}},audio:true,
     preferCurrentTab:true,monitorTypeSurfaces:'exclude',surfaceSwitching:'exclude',systemAudio:'exclude'
    });
    if(s.stream.getVideoTracks()[0]?.getSettings().displaySurface!=='browser')
     throw Error('已停止共享。含界面模式只支持标签页，请选当前游戏标签页。')
   }else sceneStream(s);
   const video=s.stream.getVideoTracks()[0];
   video.onended=()=>{if(active===s)stop()};
   encode(s);
   s.from=performance.now();s.next=s.from;
   document.body.classList.toggle('isRecording',true);
   strip.hidden=false;strip.classList.toggle('hold',false);
   $('recState').textContent='录制中';
   sync(false)
  }catch(e){
   release(s);
   const msg=['NotAllowedError','AbortError'].includes(e.name)?'未共享标签页，录制没有开始。':e.message||'未能开始录制，请稍后重试。';
   if(!paused()){open();setError(msg)}else showResult(msg)
  }
 }
 function sync(blocked){
  const s=active;
  if(!s?.writer||s.stopping||s.writer.state==='inactive')return;
  const now=performance.now(),hold=!!document.hidden||(!s.tab&&blocked);
  if(hold!==(s.writer.state==='paused')){
   if(hold){s.duration=ms(s,now);s.writer.pause()}
   else{s.writer.resume();s.from=s.next=now}
   $('recState').textContent=hold?'已暂停':'录制中';
   strip.classList.toggle('hold',hold)
  }
  const t=ms(s,now);
  if(s.limit&&t>=s.limit){stop();return}
  const label=elapsed(t)+(s.limit?' / '+elapsed(s.limit):'');
  if(s.label!==label){$('recTime').textContent=s.label=label}
 }
 // Capture only at render exits, before WebGL discards its back buffer.
 function frame(){
  const s=active;
  if(!s?.ctx||s.stopping||s.writer?.state!=='recording')return;
  const now=performance.now();
  if(now<s.next)return;
  s.next+=1000/30;
  if(s.next<=now)s.next=now+1000/30;
  const c=s.ctx,w=s.width,h=s.height;
  const scale=Math.min(w/canvas.width,h/canvas.height),dw=canvas.width*scale,dh=canvas.height*scale;
  const mirror=canvas.style.transform==='scaleX(-1)';
  try{
   c.setTransform(mirror?-1:1,0,0,1,mirror?w:0,0);
   if(w-dw>.01||h-dh>.01){c.fillStyle='#000';c.fillRect(0,0,w,h)}
   c.drawImage(canvas,(w-dw)/2,(h-dh)/2,dw,dh)
  }catch{s.error=true;stop()}
 }
 function hotkey(e){
  if(e.key!=='F9'||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing)return false;
  if(!active&&!panel.open&&(paused()||e.target?.matches?.('input,textarea,select,[contenteditable]')))return false;
  e.preventDefault();
  if(!e.repeat){if(active)stop();else start()}
  return true
 }
 $('recOpen').onclick=$('recReview').onclick=open;
 $('recStart').onclick=start;$('recStop').onclick=stop;
 $('recScene').onclick=()=>selectTab(false);$('recTab').onclick=()=>selectTab(true);
 panel.onclose=()=>player.pause?.();
 document.addEventListener?.('visibilitychange',()=>{if(active)sync(paused())});
 addEventListener('beforeunload',e=>{if(active?.writer){e.preventDefault();e.returnValue=true}});
 return {frame,hotkey,sync,get opened(){return !!panel.open},get active(){return !!active}}
})();
