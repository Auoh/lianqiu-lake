// Chrome smoke test against the built site, including a delayed portrait download.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const cwd=path.resolve(__dirname,'../..')
const preview=spawn('python',['-B','site/serve.py','--host','127.0.0.1','--port','0','--solo'],{cwd,windowsHide:true})
const origin=new Promise((resolve,reject)=>{
 preview.stdout.on('data',chunk=>{const url=String(chunk).match(/http:\/\/127\.0\.0\.1:\d+\S*/);if(url)resolve(url[0])})
 preview.stderr.on('data',chunk=>process.stderr.write(chunk))
 preview.on('exit',code=>reject(Error('Preview exit '+code)))
})
function capture(){
 const room=new T.Scene(),head=avatar.armature.head
 room.background=C(0x97b8c1);room.add(new T.HemisphereLight(0xfffafa,0xc1e0ef,1.9))
 const key=new T.DirectionalLight(0xffedd2,2.12);key.position.set(1,2,1);room.add(key)
 const copy=head.clone();room.add(copy);copy.position.set(0,0,0);copy.rotation.set(0,.37,0)
 const lens=cam.clone();lens.aspect=1;lens.fov=27.42;lens.near=.018;lens.position.set(0,.01,.74)
 lens.lookAt(0,0,0);lens.updateProjectionMatrix()
 renderer.setPixelRatio(1);renderer.setSize(512,512);renderer.render(room,lens)
 return canvas.toDataURL('image/jpeg',.96).split(',')[1]
}
async function main(){
 const url=await origin
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=d3d11']})
 try{
  for(const mode of ['success','failure','classic','disk']){
   const tab=await browser.newPage({viewport:{width:1080,height:644}})
   const errors=[];let count=0,release
   tab.on('pageerror',e=>errors.push(e.message))
   await tab.addInitScript(()=>{
    window.atlas=false
    const descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
    Object.defineProperty(HTMLImageElement.prototype,'src',{...descriptor,set(value){
     if(String(value).startsWith('data:image/webp;base64,'))this.addEventListener('load',()=>{
      if(this.naturalWidth===1792&&this.naturalHeight===1536)window.atlas=true
     })
     return descriptor.set.call(this,value)
    }})
   })
   const gate=new Promise(resolve=>release=resolve)
   await tab.route('**/assets/portrait-*.bin',async route=>{
    count++;await gate
    return mode==='failure'?route.fulfill({status:404,body:'missing'}):route.continue()
   })
   await tab.goto(mode==='disk'?pathToFileURL(path.join(cwd,'Play.html')).href:url+(mode==='classic'?'?portrait=classic':''))
   await tab.waitForFunction(()=>window.lakeBoot?.painted)
   if(mode==='disk'){await tab.waitForFunction(()=>window.atlas);assert.equal(count,0)}
   else{
    await tab.evaluate(()=>{window.firstHead=avatar.armature.head.children[0];avatar.wearClip(true)})
    assert.equal(await tab.evaluate(()=>window.firstHead.material.map?.image?.width===1792),false)
    release()
    if(mode==='success'){
     await tab.waitForFunction(()=>window.firstHead.material.map?.image?.width===1792)
     const stats=await tab.evaluate(()=>{
      const h=avatar.armature.head,seat=new T.Group()
      people.seated(seat,false)
      const same=seat.children[0].children[0].geometry===h.children[0].geometry
      const geometry=h.children[0].geometry,before=geometry.drawRange.count
      avatar.wearClip(false)
      const removable=geometry.drawRange.count<before
      avatar.wearClip(true);avatar.pose(.5,1,false,false,1/30)
      return [h.children.length,h.children[0]===window.firstHead,same,removable,h.children[0].material.map.image.height,!!h.children[1].express]
     })
     assert.deepEqual(stats,[2,true,true,true,1536,true])
    }else{
     await tab.waitForTimeout(900)
     assert(await tab.evaluate(()=>window.firstHead.material.map?.image?.width!==1792&&$('loading').hidden&&avatar.armature.head.children.length===2))
    }
    assert.equal(count,mode==='classic'?0:1)
    const image=await tab.evaluate(capture),out=path.join(cwd,'tmp/home-five')
    fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'portrait-'+mode+'.jpg'),Buffer.from(image,'base64'))
   }
   assert.deepEqual(errors,[]);console.log('PASS Chrome',mode,'portrait fetches',count)
   await tab.close()
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>preview.kill())
