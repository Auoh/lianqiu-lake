const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert'),path=require('node:path')
const harness=fs.readFileSync(path.join(__dirname,'game/test.cjs'),'utf8')
const fixtures=harness.slice(harness.indexOf('const mem='),harness.indexOf('for(let m of page.matchAll'))
async function test(){
 const scenes={Harmony:'harmony-film',Play:'',Films:'films'}
 for(const [page,tour] of Object.entries(scenes)){
  const {ctx,run}=new Function('vm','assert',fixtures+';return {ctx,run}')(vm,assert)
  const html=fs.readFileSync(path.join(__dirname,page+'.html'),'utf8')
  assert(html.includes('data-tour="'+tour+'"')&&html.includes('src="./local.js"'))
  ctx.document.documentElement={dataset:{tour,rooms:'off'}}
  ctx.location.protocol='file:';ctx.location.search='';ctx.URLSearchParams=URLSearchParams
  ctx.fetch=()=>{throw new Error('unexpected fetch')}
  ctx.WebGL2RenderingContext=class{}
  const content=fs.readFileSync(path.join(__dirname,'local.js'),'utf8')
  const pos=content.indexOf(';if(lakeBoot.ok)(()=>{')
  assert(pos>0)
  run(content.slice(0,pos))
  run('THREE.WebGLRenderer=class{shadowMap={};setPixelRatio(){}setSize(){}setRenderTarget(){}render(a,b){a.updateMatrixWorld();b.updateMatrixWorld()}}')
  run(content.slice(pos).replace('if(lakeBoot.ok)(()=>{','').replace(/\}\)\(\);\s*$/,''))
  await run('ready')
  assert(run("s9Loaded&&$('loading').hidden"))
  if(page==='Harmony'){
   if(run("!!exhibitClips['long-lights']"))assert(run("$('showcaseVideo').open&&$('videoTitle').textContent.includes('1:02')"))
   else if(!run("!!exhibitClips.lights"))assert(run("!$('showcaseVideo').open&&$('outList').innerHTML.includes('未安装影片')"))
  }
  if(page==='Films')assert(run("$('outList').innerHTML.includes('一张照片的旅程')"))
  for(const p of run("Object.values(exhibitClips)")){
   assert(p.startsWith('./site/public/assets/'))
   assert(fs.existsSync(path.join(__dirname,p)))
  }
  console.log('PASS file playback routes and startup, no server required',page)
 }
}
test().catch(e=>{console.error(e.stack.slice(-640));process.exitCode=1})
