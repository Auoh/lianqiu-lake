// Logic tests only. The browser supplies real frames, encoders and download policy.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/recording.js','utf8');

function setup({fail=false,surface}={}){
 const recorders=[],tracks=[],downloads=[],taps=[],frames=[],urls=new Map(),nodes=new Map();
 const timers=new Set();
 let now=1000,serial=0;
 class Track {
  constructor(kind){this.kind=kind;this.readyState='live';tracks.push(this)}
  stop(){this.readyState='ended'}
  requestFrame(){}
 }
 class MediaStream {
  constructor(list=[]){this.tracks=[...list]}
  getTracks(){return [...this.tracks]}
  getVideoTracks(){return this.tracks.filter(t=>t.kind==='video')}
  getAudioTracks(){return this.tracks.filter(t=>t.kind==='audio')}
  addTrack(t){this.tracks.push(t)}
 }
 class MediaRecorder {
  static isTypeSupported(type){return type.startsWith('video/webm')}
  constructor(stream,opts={}){
   this.stream=stream;this.mimeType=opts.mimeType||'video/webm';this.state='inactive';recorders.push(this)
  }
  start(){if(fail)throw new Error('mock encoder unavailable');this.state='recording'}
  pause(){assert.equal(this.state,'recording');this.state='paused'}
  resume(){assert.equal(this.state,'paused');this.state='recording'}
  stop(){assert.notEqual(this.state,'inactive');this.state='inactive'}
  chunk(s){this.ondataavailable({data:new Blob([s],{type:this.mimeType})})}
  // A stop request changes state synchronously. Final bytes and stop arrive later.
  finish(){assert.equal(this.state,'inactive');this.chunk('tail');this.onstop()}
 }
 class Node {
  constructor(id){Object.assign(this,{id,style:{},dataset:{},classList:{toggle(){}},open:false,hidden:false})}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose?.()}
  setAttribute(name,value){this[name]=value}
  removeAttribute(name){delete this[name]}
  click(){if(this.download)downloads.push({name:this.download,url:this.href,blob:urls.get(this.href)});this.onclick?.()}
  focus(){}
  blur(){}
  append(){}
  remove(){}
  pause(){}
  load(){}
  captureStream(){return new MediaStream([new Track('video')])}
  getContext(){
   let sx=1;const stack=[],out=this;
   return {save(){stack.push(sx)},restore(){sx=stack.pop()},fillRect(){},translate(){},
    scale(x){sx*=x},setTransform(x){sx=x},resetTransform(){sx=1},
    drawImage(image){if(image===canvas)frames.push([sx,out.width,out.height])}}
  }
 }
 const $=id=>{if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id)};
 const canvas=Object.assign($('world'),{width:1919,height:1079});
 for(const id of ['recStrip','recResult','recError','recLast'])$(id).hidden=true;
 $('recLength').value='0';$('recSound').checked=true;
 const env={
  $,canvas,MediaRecorder,MediaStream,Blob,console,performance:{now:()=>now},
  URL:{createObjectURL(b){const u='blob:game/'+(++serial);urls.set(u,b);return u},revokeObjectURL(u){urls.delete(u)}},
  document:{body:$('body'),createElement:tag=>new Node(tag),getElementById:$,addEventListener(){},querySelector(){return null}},
  soundscape:{tap(){const link={track:new Track('audio'),released:0,release(){this.track.stop();this.released++}};taps.push(link);return link}},
  addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(f){timers.add(f);return f},clearInterval(f){timers.delete(f)},
  say(){},stopInputs(){},paused:()=>false,s9Loaded:true,innerWidth:1920,innerHeight:1080,
  min:Math.min,max:Math.max,abs:Math.abs,clamp:(x,l,h)=>Math.min(Math.max(x,l),h)
 };
 env.window=env;
 if(surface)env.navigator={mediaDevices:{async getDisplayMedia(){
  if(surface==='deny')throw Object.assign(Error(),{name:'NotAllowedError'});
  const t=new Track('video');
  t.getSettings=()=>({displaySurface:surface});
  return new MediaStream([t,new Track('audio')])
 }}};
 const game=vm.runInNewContext(source+'\n;gameRecorder',env,{filename:'game/recording.js'});
 function advance(ms=100,blocked=false){
  now+=ms;game.sync(blocked);if(!blocked)game.frame();
  for(const f of timers)f()
 }
 function hotkey(opts={}){game.hotkey({key:'F9',code:'F9',preventDefault(){},...opts})}
 function released(){
  assert(tracks.length>0&&tracks.every(t=>t.readyState==='ended'),'leaked recording track');
  for(const tap of taps)assert.equal(tap.released,1,'audio tap must be released exactly once')
 }
 return {$,canvas,game,advance,hotkey,released,recorders,downloads,taps,frames}
}

async function test(){
 const {$,canvas,game,advance,hotkey,released,recorders,downloads,taps,frames}=setup();
 hotkey({repeat:true});hotkey({ctrlKey:true});hotkey({key:'r',code:'KeyR'});
 assert.equal(recorders.length,0);
 $('recOpen').click();assert($('recPanel').open);$('recStart').click();
 assert.equal(recorders.length,1);const r=recorders[0];
 assert.equal(r.state,'recording');assert.equal(r.stream.getAudioTracks().length,1);
 assert.equal(r.stream.getVideoTracks().length,1);
 advance();assert(frames.length);
 const [sx,w,h]=frames.at(-1);
 assert(sx>0&&w>0&&h>0&&w%2===0&&h%2===0);
 canvas.width=1280;canvas.height=720;canvas.style.transform='scaleX(-1)';advance();
 assert.deepEqual(frames.at(-1),[-sx,w,h],'reversing must mirror the frame without resizing the recording');
 canvas.style.transform='';advance();assert.deepEqual(frames.at(-1),[sx,w,h]);
 game.sync(true);game.sync(true);assert.equal(r.state,'paused');
 advance();assert.equal(r.state,'recording');
 r.chunk('first');r.chunk('');$('recStop').click();$('recStop').click();hotkey();
 assert.equal(recorders.length,1,'a new session started before the first flush');
 assert.equal(downloads.length,0);r.finish();assert.equal(downloads.length,1);
 assert.equal(await downloads[0].blob.text(),'firsttail');
 assert.match(downloads[0].name,/\.webm$/i);
 assert.equal($('recDownload').href,downloads[0].url);released();
 $('recSound').checked=false;hotkey();advance();hotkey({repeat:true});
 assert.equal(recorders.length,2);const second=recorders[1];
 assert.equal(second.state,'recording');assert.equal(second.stream.getAudioTracks().length,0);assert.equal(taps.length,1);
 hotkey();second.finish();assert.equal(downloads.length,2);
 assert.equal(await downloads[1].blob.text(),'tail');released();
 const timed=setup();
 timed.$('recLength').value='15';timed.hotkey();timed.advance(5000);
 timed.game.sync(true);timed.advance(30000,true);timed.advance(1);
 const timer=timed.recorders[0];
 timed.advance(9000);assert.equal(timer.state,'recording','paused time counted toward duration');
 timed.advance(1500);timer.finish();assert.equal(timed.downloads.length,1);timed.released();
 const broken=setup({fail:true});broken.hotkey();broken.released();assert.equal(broken.downloads.length,0);
 const tab=setup({surface:'browser'});
 tab.$('recTab').click();await tab.$('recStart').onclick();
 assert.equal(tab.taps.length,0);
 const share=tab.recorders[0];
 tab.game.sync(true);assert.equal(share.state,'recording','menus should be captured with the HUD');
 share.stream.getVideoTracks()[0].onended();share.finish();tab.released();
 assert.equal(tab.downloads.length,1);
 for(const surface of ['monitor','window','deny']){
  const wrong=setup({surface});wrong.$('recTab').click();await wrong.$('recStart').onclick();
  assert.equal(wrong.recorders.length,0);assert.equal(wrong.game.active,false);
  assert(!wrong.$('recError').hidden);
  if(surface!=='deny')wrong.released()
 }
 console.log('PASS fixed canvas, mirror, active-time limit, final chunk, silent retry, tab selection, share rejection and track cleanup')
}
test().catch(e=>{console.error(e);process.exitCode=1});
