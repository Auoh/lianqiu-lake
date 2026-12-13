const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert'),path=require('node:path')
const harness=fs.readFileSync(path.join(__dirname,'../game/test.cjs'),'utf8')
const fixtures=harness.slice(harness.indexOf('const mem='),harness.indexOf('for(let m of page.matchAll'))
async function open(root,rooms=true,broken='',search=''){
 const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8')
 const {ctx,run}=new Function('vm','assert',fixtures+';return {ctx,run}')(vm,assert)
 ctx.location.protocol='http:';ctx.location.search=search;ctx.URLSearchParams=URLSearchParams
 ctx.document.documentElement={dataset:{rooms:rooms?'on':'off'}}
 ctx.WebGL2RenderingContext=class {}
 const requests=[],errors=[]
 ctx.console={log:console.log,error(...a){errors.push(a)},warn(...a){errors.push(a)}}
 ctx.AbortSignal=AbortSignal
 ctx.fetch=async url=>{
  requests.push(url)
  assert(url.startsWith('./assets/'),url)
  if(broken&&url.includes(broken))return new Response('missing',{status:404})
  return new Response(fs.readFileSync(path.join(root,'public',url)))
 }
 let total=0
 for(const [,filename] of html.matchAll(/<script src="([^"]+)"/g)){
  total++
  const s=fs.readFileSync(path.join(root,'public',filename),'utf8')
  run(s)
  if(filename.includes('three-'))run('THREE.WebGLRenderer=class{shadowMap={}; setPixelRatio(){} setSize(){} setRenderTarget(){} render(a,b){a.updateMatrixWorld();b.updateMatrixWorld()}}')
 }
 assert.equal(total,3)
 await run('ready')
 assert(run("s9Loaded && $('loading').hidden && !!($('tab2').hidden)==="+!rooms))
 return {requests,run,ctx,errors}
}
async function test(lite){
 const root=path.join(__dirname,'../site')
 const {requests,run,ctx,errors}=await open(root,!lite)
 assert.equal(requests.length,2)
 assert(requests.every(x=>x.includes('preview')))
 assert(run('modelCache.get(2).lod===0&&modelCache.get(2).levels[0].some(o=>o.mesh.visible)'))
 run("frame(last+17);boardVehicle(car);keys={w:true};for(let i=0;i<40;i++)move(.01);keys={};frame(last+17);assert(velocity>0)")
 await run("modelCache.get(2).tasks[1]")
 run("frame(last+17);assert(modelCache.get(2).lod===1);garage(true);showroom(.016)")
 assert.equal(requests.length,3)
 assert(requests[2].includes('s9t-road'))
 run('modelCache.get(2).focus=-1000;showroom(.016)')
 await run('modelCache.get(2).tasks[2]')
 run('showroom(.016);assert(modelCache.get(2).lod==='+ (lite?1:2)+')')
 assert.equal(requests.length,lite?3:4)
 run('selectModel(0);showroom(.016);assert(modelCache.get(0).lod===0)')
 await run('modelCache.get(0).tasks[1]')
 run('modelCache.get(0).focus=-1000;showroom(.016)')
 await run('modelCache.get(0).tasks[2]')
 run('showroom(.016);assert(modelCache.get(0).lod==='+ (lite?1:2)+');garage(false,true);frame(last+17);assert(playCar===0);changeView();frame(last+18);assert(cockpit);reset();const start=person.position.clone();visitInterior(true);frame(last+16);assert(dist(person.position,start.x,start.z)<1e-6&&destination.a.id===\'H1\');trail.challenge(3);assert(mode===\'foot\');let [sx,sz]=target();person.position.set(sx,G,sz);interact(\'E\');frame(last+20);assert(conductor.active)')
 assert.equal(requests.length,lite?4:6);assert.equal(new Set(requests).size,requests.length)
 assert.deepEqual(errors,[])
 console.log(lite?'Lite':'Full','PASS first frame, driving, garage, quality upgrades, switching, camera, train',requests.map(v=>v.slice(9,-21)))
 const failed=await open(root,true,'s9t-road')
 failed.run('frame(last+16)')
 await failed.run('modelCache.get(2).tasks[1]')
 failed.run('for(let i=0;i<10;i++)frame(last+16);assert(modelCache.get(2).lod===0);boardVehicle(car);keys.w=true;move(.02);assert(velocity>0)')
 assert.equal(failed.requests.length,3)
 const fallback=await open(root,true,'s9t-preview')
 fallback.run('assert(modelCache.get(2).lod===1)')
 assert.equal(fallback.requests.length,3)
 if(!lite && run('!!exhibitClips.wing')){
   const theater=await open(root,false,'','?tour=film');
   theater.run("assert($('itinerary').open&&$('showcaseVideo').open&&$('exPlayer').src===exhibitClips.wing);assert(exhibitClips.wing.includes('film-wing-'));assert($('videoTitle').textContent.includes('01′30″'));$('filmQuit').onclick();assert($('itinerary').open&&!$('showcaseVideo').open);$('outFilm').onclick();assert($('showcaseVideo').open);$('exPlayer').onended();trail.close();assert(!trail.opened)");
   console.log('PASS /?tour=film, replay and return without moving')
 }
 if(!lite&&run("!!exhibitClips['long-lights']")){
  const overview=await open(root,false,'','?tour=films');
  overview.run("assert($('itinerary').open&&$('outList').innerHTML.includes('千卡如何协作'))")
  overview.run("assert($('outList').innerHTML.includes('一张照片的旅程'));$('item0').onclick();assert($('exPlayer').src===exhibitClips['long-lights']);$('filmQuit').onclick()")
  const player=await open(root,false,'','?tour=harmony-film');
  player.run(`
   (()=>{
    const before=trail.balance,here=person.position.clone(),v=$('exPlayer');
    assert($('videoTitle').textContent.includes('1:02')&&$('videoTitle').textContent.includes('一亿台'));
    assert(!$('outList').innerHTML.includes('接着手机')&&!$('cutChapters').innerHTML.includes('接续'));
    assert(exhibitClips.harmony===exhibitClips['long-lights']);
    assert($('showcaseVideo').open&&v.src===exhibitClips['long-lights']);
    v.currentTime=28.3;$('filmMix').onclick();assert(v.currentTime===28.3&&v.src===exhibitClips['long-lights-score']);
    $('filmQuit').onclick();trail.close();
    globalThis.VTTCue=class{constructor(a,b,t){this.startTime=a;this.endTime=b;this.text=t}};
    const track={cues:[],addCue(x){this.cues.push(x)},removeCue(x){this.cues.splice(this.cues.indexOf(x),1)}};
    v.addTextTrack=()=>track;
    let cnt=0,quickCount=0;
    for(const [k,id] of Object.entries({ascend:'pod',storage:'flash',harmony:'lights',clip:'clip',fold:'fold',router:'router',watch:'watch'})){
     trail.preview(k);assert(v.src===exhibitClips['long-'+id]&&$('showcaseVideo').open&&!$('filmCut').hidden);
     if(k==='ascend'){
      assert($('filmCC').getAttribute?.('aria-pressed')==='true'||!$('filmCC').getAttribute);
      $('filmCC').onclick();v.onloadedmetadata();
      assert(track.mode==='disabled','turning off captions before loading');
      $('filmCC').onclick()
     }
     v.onloadedmetadata();assert(track.cues.length>=10&&!$('filmCC').hidden);
     if(k==='ascend')assert(track.mode==='showing','caption request lost before metadata');
     if(k==='harmony'){
      const text=track.cues.map(c=>c.text).join(' ');
      for(const word of ['智慧屏','原生鸿蒙','鸿蒙电脑','一万五千款','手表和车机','十二款设备','实况窗','手机、平板和电脑','鸿蒙五、鸿蒙六和鸿蒙七','一亿台'])assert(text.includes(word),word);
      assert(!/接续|账号|传递状态|晨光|山的轮廓|六千六百万/.test(text));
      assert(track.cues.length===11);
      [0,6,12,17,23.5,30.6,39.8,45,50.8].forEach((s,i)=>{$('jumpCut'+i).onclick();assert(v.currentTime===s)})
     }
     if(k!=='harmony'){
      const [label,time,target,ix,sec]={pod:['时延与带宽',49,'往返时延',3,90],flash:['找回一位',54,'偶数',4,90],clip:['两处听感',63,'半个波长',4,86],watch:['测距实验',61.25,'时钟误差',4,84],router:['跨房间',46.5,'电线',3,84],fold:['弧长对比',49.5,'再拉直',3,86]}[id];
      assert($('videoTitle').textContent.includes('1:'+(sec-60)));
      assert(track.cues.some(c=>c.text.includes(target)));
      assert($('cutChapters').innerHTML.includes(label));
      $('jumpCut'+ix).onclick();assert(v.currentTime===time)
     }
     cnt+=track.cues.length;
     for(const c of track.cues)assert(c.startTime<c.endTime&&c.endTime<=({clip:86,fold:86,lights:62,pod:90,flash:90,router:84,watch:84})[id]);
     if(track.mode!=='showing')$('filmCC').onclick();
     assert(track.mode==='showing');
     $('jumpCut2').onclick();assert(v.currentTime>8);
     $('filmCut').onclick();assert(v.src===exhibitClips[id]&&!$('filmCC').hidden&&$('cutChapters').hidden);
     v.onloadedmetadata();assert(track.mode==='showing'&&track.cues.length===(id==='flash'?8:id==='pod'?6:id==='lights'?4:5));
     quickCount+=track.cues.length;
     const seconds=({lights:20,flash:32,pod:34})[id]||25;
     let end=0;
     for(const c of track.cues){
      assert(c.startTime>=end&&c.startTime<c.endTime&&c.endTime<=seconds);
      end=c.endTime
     }
     if(k==='harmony')assert(track.cues[0].text.includes('智慧屏')&&track.cues[3].text.includes('鸿蒙五、鸿蒙六和鸿蒙七')&&track.cues[3].text.includes('一亿台'));
     $('filmCut').onclick();assert(v.src===exhibitClips['long-'+id]);v.onended();trail.close()
    }
    assert(cnt===105&&quickCount===38&&before===trail.balance&&person.position.equals(here));
    for(const a of booths.targets){
     person.position.set(a.x,G,a.z);trail.tick(.1);interact('E');
     const id=({ascend:'pod',storage:'flash',harmony:'lights'})[a.id]||a.id;
     assert(trail.shopOpen&&v.src===exhibitClips['long-'+id]);
     v.onended();assert(trail.shopOpen&&!$('showcaseVideo').open);$('closeEx').onclick()
    }
   })()
  `);
  assert(!player.errors.length);
  const live=await open(root,false,'','?tour=harmony');
  live.run("assert(trail.tracking==='harmony'&&!trail.wantsRail&&target()[0]>24&&target()[0]<36)");
  console.log('PASS bridge approach, movie list, 7 previews, 105 long CC lines + 38 quick captions, quick cuts, chapters, score and E in all stalls')
 }
 const tour=await open(root,false,'','?tour=lakewalk');
 tour.run("assert(trail.tracking==='jiangnan'&&trail.wantsRail&&target()[1]===130);frame(last+20);assert($('chapter').textContent.includes('湖畔采风'))");
 assert(!tour.errors.length);
 console.log('PASS /?tour=lakewalk boots into the station guide');
 const induction=await open(root,false,'','?tour=induction');
 induction.run("frame(last+20);assert(trail.tracking==='swipe'&&$('chapter').textContent.includes('新员工报到'));assert($('p4').hidden);trail.open();assert(($('outList').innerHTML.match(/追踪中/g)||[]).length===1);trail.follow('lakewalk');frame(last+20);assert(!$('p4').hidden)");
 assert(!induction.errors.length);
 console.log('PASS /?tour=induction boots into D3 guidance');
 for(const name of ['jiangnan','falls','parking']){
   const entry=await open(root,false,'','?tour='+name);
   entry.run("frame(last+20);assert(trail.tracking==='"+name+"')");
   if(name==='parking')entry.run("assert(trail.goal()[4].includes('上车'));boardVehicle(car);hud(.016);assert($('valetTools').hidden&&trail.goal()[1]<-50);car.position.set(-40,G+.036,-56.36);hud(.016);assert(!$('valetTools').hidden&&!$('valetButton').hidden)");
   else entry.run("assert(trail.wantsRail);assert(Math.abs(target()[1])===130)");
   assert(!entry.errors.length);
   console.log('PASS /?tour='+name+' initial guidance')
 }
 console.log('PASS 404 at road/preview, compact mesh fallback and retry control')
}
test(false).catch(e=>{console.error(e.stack.slice(-990));process.exitCode=1})
