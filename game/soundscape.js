// Opt-in sound, local generation only. All gains are relative to the tab.
const soundscape=(()=>{
 let audio,bus,wind,rail,tyre,engine,synth,room,pace=0,bird=0,beat=0,live=false;
 let speaker,recorder,screening=false;
 function level(a,x,lag=.15){a.gain.setTargetAtTime(x,audio.currentTime,lag)}
 function source(type,frequency,q=1){
  const gain=audio.createGain();gain.gain.value=0;gain.connect(bus);
  if(type==='noise'){
   let src=audio.createBufferSource(),filter=audio.createBiquadFilter();
   src.buffer=room;src.loop=true;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q;
   src.connect(filter);filter.connect(gain);src.start(0,Math.random()*2)
  }else{
   synth=audio.createOscillator();synth.type=type;synth.frequency.value=frequency;synth.connect(gain);synth.start()
  }
  return gain
 }
 function pip(p,q,span,g,delay=0){
  let at=audio.currentTime+delay,osc=audio.createOscillator(),vol=audio.createGain();
  osc.frequency.setValueAtTime(p,at);osc.frequency.exponentialRampToValueAtTime(q,at+span);
  vol.gain.setValueAtTime(.00001,at);vol.gain.linearRampToValueAtTime(g,at+.018);vol.gain.exponentialRampToValueAtTime(.00001,at+span);
  osc.connect(vol);vol.connect(bus);osc.start(at);osc.stop(at+span+.01)
 }
 function initSound(){
   if(!audio){
    audio=new AudioContext();bus=audio.createGain();bus.gain.value=.44;
    speaker=audio.createGain();speaker.gain.value=0;bus.connect(speaker);speaker.connect(audio.destination);
    room=audio.createBuffer(2,3*audio.sampleRate,audio.sampleRate);
    for(let k=0;k<2;k++){const a=room.getChannelData(k);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
    wind=source('noise',360,.52);rail=source('noise',160,1.26);tyre=source('noise',3600,.6);engine=source('sine',87)
   }
 }
 function syncSound(){
   if(!audio)return;
   speaker.gain.value=live&&!screening?1:0;
   return (live||recorder)&&!document.hidden?audio.resume():audio.suspend()
 }
 // The recorder has its own output. A silent tab remains silent while filming.
 function tap(){
  initSound();
  const gain=audio.createGain(),limit=audio.createDynamicsCompressor();
  gain.gain.value=4.5;
  limit.threshold.value=-6;limit.knee.value=5;limit.ratio.value=14;
  limit.attack.value=.002;limit.release.value=.14;
  const out=audio.createMediaStreamDestination();
  const track=out.stream.getAudioTracks()[0];
  function release(){
   if(recorder!==out)return;
   recorder=null;bus.disconnect(gain);gain.disconnect();limit.disconnect();
   track.stop();syncSound()?.catch(()=>{})
  }
  recorder=out;bus.connect(gain);gain.connect(limit);limit.connect(out);bird=.5;
  syncSound()?.catch(()=>{if(recorder===out)release()});
  return {track,release}
 }
 async function toggle(){
  try{
   live=$('ambience').checked;
   if(live)initSound();
   await syncSound();bird=.5
  }catch{live=false;$('ambience').checked=false;say('当前浏览器无法启动环境声')}
 }
 $('ambience').onchange=toggle;
 document.addEventListener?.('visibilitychange',()=>syncSound()?.catch(()=>{}));
 function tick(dt){
  if((!live&&!recorder)||!audio||audio.state!=='running')return;
  const cabin=mode==='car'&&cockpit,indoors=cam.position.y<G+4&&!!inHall(cam.position.x,cam.position.z);
  const damp=studio?.035:cabin||indoors?.24:1,near=Math.exp(-cam.position.distanceTo(train.position)/22);
  const speed=mode==='car'?min(1,abs(velocity)/26):0,rolling=clock%legTime>stopTime;
  level(wind,(.097+.13*speed+(silk.active?.26*min(1,silk.speed/33):0))*damp);level(rail,.27*near*(rolling?1:.16));level(tyre,(.084*climate.wet+.046*speed)*damp);
  level(engine,speed*.046);synth.frequency.setTargetAtTime(60+speed*222,audio.currentTime,.11);
  if(mode==='foot'&&walk>.64&&!aerial&&!reel.active&&lift<.01&&(pace+=dt*walk)>1.18){pace=0;pip(135,48,.135,.093)}
  if(near>.12&&rolling&&(beat-=dt)<0){beat=.59;pip(147,65,.12,.131*near);pip(170,75,.16,.105*near,.111)}
  if((bird-=dt)<0&&damp>.5&&climate.hour>5&&climate.hour<18&&climate.wet<.2){
   bird=3+Math.random()*5;let f=1820+Math.random()*940;pip(f,f*1.28,.18,.031);pip(f*1.17,f*.94,.29,.024,.17)
  }
 }
 function door(open){
  if((!live&&!recorder)||!audio||audio.state!=='running')return;
  if(open){pip(1040,490,.058,.046);pip(179,95,.09,.093,.044);pip(590,795,.39,.019,.076)}
  else {pip(117,39,.174,.19);pip(620,231,.047,.045,.026);pip(151,49,.18,.058,.049)}
 }
 function swing(s){
  if((!live&&!recorder)||!audio||audio.state!=='running')return;
  if(s==='cast'){pip(1520,255,.119,.031);pip(375,860,.067,.021,.04)}
  if(s==='catch')pip(160,65,.112,.072);
  if(s==='release')pip(380,760,.083,.022);
  if(s==='perfect'||s==='gate'){pip(550,660,.12,.03);pip(825,990,.14,.028,.08)}
  if(s==='finish')[440,554,659,880].forEach((f,i)=>pip(f,f*1.01,.23,.035,i*.095))
 }
 function screeningMode(on){
  screening=on;
  if(speaker)speaker.gain.setTargetAtTime(live&&!on?1:0,audio.currentTime,.015)
 }
 return {tick,door,swing,tap,screeningMode}
})();
