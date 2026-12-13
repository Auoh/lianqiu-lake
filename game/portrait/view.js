// Adapted CC0 MakeHuman geometry and system materials. See portrait/SOURCES.md.
const mountPortrait=(()=>{
 let asset;
 function bake(clips,data,decoded){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,alphaTest:.21,alphaToCoverage:true});
  const map=new T.Texture(),img=decoded||document.createElement('img');
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  function apply(){map.image=img;map.needsUpdate=true;material.map=map;material.needsUpdate=true}
  if(decoded)apply();
  else{img.onload=apply;img.src='data:image/webp;base64,'+data[1]}
  const blend=[[],[],[]];
  let hairIndex,hairStart,hairEnd;
  function build(eyes){
   const p=[],color=[],n=[],uv=[],ix=[];
   for(const [part,count,size,blink,smile,brow,raw] of data[0]){
    if((part==='eye')!==eyes)continue;
    const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
    const a=new Int16Array(bytes.buffer),normal=new Int8Array(bytes.buffer),start=p.length/3;
    if(part==='hair'){hairIndex=ix.length;hairStart=start;hairEnd=start+count}
    for(let i=0;i<count;i++){
     const j=i*7;
     const x=a[j]/1e5,y=a[j+1]/1e5,z=a[j+2]/1e5;
     p.push(x,y,z);
     uv.push((a[j+3]&65535)/65535,(a[j+4]&65535)/65535);
     n.push(normal[2*j+10]/127,normal[2*j+11]/127,normal[2*j+12]/127);
     const cheek=z>.052?Math.exp(-(((abs(x)-.044)/.021)**2+((y+.023)/.014)**2)):0;
     const iris=part==='eye'&&Math.hypot(abs(x)-.0284,y)<.0068;
     const lip=part==='face'&&z>.083?Math.exp(-((abs(x)/.021)**4+((y+.058)/.006)**4)):0;
     const orbit=z>.05?Math.exp(-(((abs(x)-.029)/.02)**2+((y+.002)/.012)**2)):0;
     color.push(...(part==='face'?[1.04+.18*orbit+.02*lip,.91-.16*cheek-.25*lip+.24*orbit,.87-.06*cheek-.13*lip+.23*orbit]:part==='eye'?(iris?[.29,.69,.79]:[1.5,1.46,1.42]):part==='hair'?[.19,.31,.42]:part==='brow'?[2.4,2.45,2.7]:[1.85,2.3,2.45]))
    }
    let j=count*7;
    for(let k=0;k<size;k++)ix.push(start+a[j++]);
    for(const [k,length] of [blink,smile,brow].entries()){
     for(let i=0;i<length;i++)blend[k].push([3*(a[j++]+start),a[j++]*1e-6,a[j++]*1e-6,a[j++]*1e-6]);
    }
   }
   if(eyes)for(let side of [-1,1])for(const [px,py,r] of [[-.0016,.0014,.00106],[.0021,-.0013,.00038]]){
    const center=p.length/3;
    for(let i=-1;i<8;i++){
     const a=i*pi/4,x=i<0?px:px+r*cos(a),y=i<0?py:py+r*sin(a);
     p.push(side*.0284+x,y,.08855-x*side*.12);uv.push(.91,.21);n.push(0,.36,.91);color.push(2,2,2);
     if(i>=0)ix.push(center,center+i+1,center+(i+1)%8+1)
    }
   }
   const bare=ix.length;
   if(!eyes){
    const start=p.length/3,a=clips.attributes;
    for(let i=0;i<a.position.count;i++){
     p.push(a.position.getX(i)*.95,a.position.getY(i)-.01,a.position.getZ(i)*.84-.004);
     n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
     uv.push(.91,.21);color.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i))
    }
    for(const i of clips.index.array)ix.push(start+i)
   }
   const g=new T.BufferGeometry();
   for(const [k,data,stride] of [['position',p,3],['normal',n,3],['color',color,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(data,stride));
   g.setIndex(ix);g.computeBoundingSphere();g.setDrawRange(0,bare);
   return g
  }
  const head=build(false),gaze=build(true),coord=head.attributes.position;
  head.userData={hairStart,hairEnd};
  const rest=coord.array.slice(0,3*hairStart);
  return {head,gaze,material,hairIndex,base:head.drawRange.count,update(c,s,b){
   coord.array.set(rest);
   for(const [k,strength] of [c,s,b].entries()){
    if(!strength)continue;
    for(const [i,x,y,z] of blend[k]){
     coord.array[i]+=strength*x;coord.array[i+1]+=strength*y;coord.array[i+2]+=strength*z
    }
   }
   coord.needsUpdate=true
  }}
 }
 return (root,clips,previous,data,decoded)=>{
  asset??=bake(clips(),data,decoded);
  const {head,gaze,material,hairIndex,base,update}=asset;
  const scalp=previous?.crown??mesh(root,head,material),eyes=previous?.eyes??mesh(root,gaze.clone(),material);
  if(previous){
   scalp.geometry=head;eyes.geometry=gaze.clone();
   scalp.material=eyes.material=material
  }
  scalp.castShadow=scalp.receiveShadow=true;
  const pupil=eyes.geometry.attributes.position,rest=gaze.attributes.position.array;
  let look=0,smile=0,brow=0;
  eyes.express=(t,dt=.016,attend=0,effort=0)=>{
   const glance=.43*Math.tanh(5*sin(t*1.27+.37))+.19*Math.tanh(6*sin(t*2.08));
   look+=(clamp(attend*2.22+.53*glance,-1,1)-look)*(1-Math.exp(-dt*28));
   smile+=(.21*abs(attend)+.23*(1-effort)*max(0,cos(t*.88-.5))**5-smile)*(1-Math.exp(-dt*4.12));
   brow+=(.27*abs(attend)+.31*max(0,sin(1.28*t))**7-brow)*(1-Math.exp(-dt*7));
   const c=cos(.21*look),s=sin(.21*look);
   for(let i=0;i<pupil.count;i++){
    const j=i*3,x=rest[j]-.0284*Math.sign(rest[j]),z=rest[j+2]-.071;
    const close=1-eyes.scale.y;
    pupil.setXYZ(i,rest[j]+x*(c-1)+z*s,(rest[j+1]-eyes.position.y)/eyes.scale.y,.071+z*c-x*s-.006*close*close)
   }
   pupil.needsUpdate=true;
   update((1-eyes.scale.y)*1.12,smile,brow)
  };
  return {head,eyes,hairIndex,base}
 }
})();
