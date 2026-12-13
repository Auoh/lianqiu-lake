// S9-web shares its packed geometry and cavity lighting with the studio viewer.
const packedTouring=[/*TFAR*/,/*TROAD*/,/*TWEB*/];
const executive=id=>id===0||id===2;
const packedS9=[/*FAR*/,/*ROAD*/,/*PACKED*/],detailViews=/*VIEWS*/;
let cockpit=false,inspect=0,s9Loaded=false;
const eyeS9=V(),lightS9=new T.Vector4(1,0,1,0),speedS9={value:0};
const s9Vertex=`precision highp float;
uniform mat4 modelViewMatrix,projectionMatrix,localCar;
in vec3 position,normal;
in float visibility;
out vec3 P,N,wheelSpace;
out float occlusion;
void main(){
 wheelSpace=position;
 P=(localCar*vec4(position,1.)).xyz;
 N=mat3(localCar)*normal;
 occlusion=visibility;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const s9Fragment=/*FRAG*/;
const lensCar=s9Fragment.replace('void main(){','uniform float toLinear;void vehicle(){')+
 '\nvoid main(){vehicle();if(toLinear>.5)frag.rgb=pow(max(frag.rgb,vec3(0.)),vec3(2.2));}';
async function loadS9(slot){
 const pack=slot===2?packedTouring:packedS9;
 const root=group(car),body=group(root),helm=group(body,.404,.846,.501),rims=[],parts={body,Steering:helm};
 const occupant=people.driver(body,helm);
 const color=C(0xffffff),brake={color:C(0xc8281e)},lamps=[];
 const nodes=new Map();
 for(let z of [1.555,-1.495])for(let x of [-.849,.849]){
  let tag=(z>0?'Front':'Rear')+(x<0?'L':'R'),pivot=group(root,x,.3687,z),hub=group(pivot);
  parts['Wheel '+tag]=hub;parts['Brake '+tag]=pivot;rims.push({pivot,hub,z})
 }
 const levels=[[],[],[]];
 async function decodeLOD(i){
 const data=pack[i];
 let raw;
 if(Uint8Array.fromBase64)raw=Uint8Array.fromBase64(data);
 else{const binary=atob(data);raw=new Uint8Array(binary.length);for(let j=0;j<raw.length;j++)raw[j]=binary.charCodeAt(j)}
 const bytes=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const n=new DataView(bytes).getUint32(0,true),base=(n+7)&~3;
 const list=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,n)));
 const tail=list.at(-1);
 let cursor=base+tail.offset+tail.count*12+tail.indices*4;
 for(let a of list){
  const geometry=new T.BufferGeometry(),parent=parts[a.part],center=parent===body?V():a.part.startsWith('Wheel ')?parent.parent.position:parent.position;
  const src=new Int16Array(bytes,base+a.offset,a.count*6);
  const pos=new Float32Array(a.count*3),norm=new Float32Array(a.count*3);
  for(let i=0,j=0;i<src.length;i+=6,j+=3){
   pos[j]=src[i]/10000-center.x;pos[j+1]=src[i+1]/10000-center.y;pos[j+2]=src[i+2]/10000-center.z;
   for(let k=0;k<3;k++)norm[j+k]=src[i+k+3]/32760;
  }
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('normal',new T.BufferAttribute(norm,3));
  geometry.setAttribute('visibility',new T.BufferAttribute(new Uint8Array(bytes,cursor,a.count),1,true));cursor+=a.count;
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(bytes,base+a.offset+a.count*12,a.indices),1));
  const props=new T.Vector4(a.metal,a.rough,a.emit,a.inside),transparent=[2,3,4].includes(a.type);
  if(a.name==='Scarlet')lamps.push(props);
  if(!nodes.has(parent))nodes.set(parent,new T.Matrix4());
  let material=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:s9Vertex,fragmentShader:lensCar,side:T.DoubleSide,transparent,depthWrite:!transparent,
   uniforms:{touring:{value:slot===2?1:0},worldCar:{value:car.position},toLinear:lensLinear,lqWet:worldRain,lqTime:time,lqNight:worldNight,campusMap:{value:probeTarget.texture},eye:{value:eyeS9},props:{value:props},tint:{value:new T.Vector4(...a.c,a.type)},lacquer:{value:color},setup:{value:lightS9},exposure:{value:1},speedK:speedS9,localCar:{value:nodes.get(parent)}}});
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);mesh.name=a.part+' / '+a.name;mesh.visible=false;parent.add(mesh);levels[i].push({mesh,inside:a.inside,part:a.part});
 }
 if(cursor!==bytes.byteLength)throw Error('S9 geometry length');
 pack[i]=null;
 }
 await Promise.all([decodeLOD(1),decodeLOD(0)]);
 let loading;
 const ensureHigh=()=>loading??=decodeLOD(2).catch(e=>{console.warn(e);levels[2]=[]});
 root.visible=false;modelCache.set(slot,{shell:root,body,occupant,wheels:rims,helm,nodes,bodyMat:{color},brakeMat:brake,lamps,levels,ensureHigh,lod:1});

}
const inverseCar=new T.Matrix4(),steeringAxis=V(0,.22,-1).normalize();
// Near-field additions to the touring car. All dimensions below are in
// metres in the existing asset space. The styling is fitted to the mesh.
const touringDetail=(()=>{
 const tau=2*pi;
 // Batch the small facets once per moving assembly. Static brake fittings
 // follow the steering pivot, while the machined faces rotate with the hub.
 function surfaces(){
  const points=[],colors=[],indices=[],palette=new Map();
  function face(rgb,...verts){
   if(!palette.has(rgb))palette.set(rgb,C(rgb).toArray());
   const base=points.length/3;
   for(const p of verts){points.push(...p);colors.push(...palette.get(rgb))}
   for(let j=2;j<verts.length;j++)indices.push(base,base+j-1,base+j)
  }
  function strip(n,at,color){
   let prev=at(0);
   for(let i=1;i<=n;i++){
    const next=at(i/n);
    for(let j=1;j<prev.length;j++)face(color[(j-1)%color.length],prev[j-1],prev[j],next[j],next[j-1]);
    prev=next
   }
  }
  function bake(node,name,lit=false){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(indices);g.computeVertexNormals();
   const options={vertexColors:true,side:T.DoubleSide};
   const m=lit?basic(0xffffff,options):paint(0xffffff,{...options,roughness:.34,metalness:.47,envMap:shellMaps,envMapIntensity:.76});
   const o=mesh(node,g,m);o.name='S9T / '+name;return o
  }
  return {face,strip,bake}
 }
 function wheelSet(){
  const wheel=new T.Group(),metal=surfaces(),caliper=surfaces();
  const lathe=(a,r,d)=>[d,r*sin(a),r*cos(a)];
  const ring=(n,profile,col)=>metal.strip(n,t=>profile.map(([r,x])=>lathe(t*tau,r,x)),col);
  ring(96,[[.249,.114],[.251,.117],[.255,.1175],[.257,.115]],[0x494b51,0x9ca4a6,0xf3eadc]);
  ring(64,[[.029,.140],[.032,.142],[.035,.141],[.036,.138]],[0x383d40,0xc8b698,0x212328]);
  for(const r of [.134,.149,.177,.191])ring(64,[[r,.0488],[r+.001,.049]],[0x414448]);
  // A raised crease and two planes on each spoke, tracing the dished face.
  const blade=[[.058,.130,.001],[.086,.135,.001],[.112,.139,.002],[.138,.1409,.002],[.164,.139,.001],[.189,.136,-.0005],[.214,.130,-.002],[.239,.122,-.003],[.255,.116,-.003]];
  for(let b=0;b<20;b++){
   const a=tau*b/20;
   metal.strip(blade.length-1,t=>{
    const [r,d,k]=blade[Math.round(t*(blade.length-1))];
    return [[-.0054,-.0014],[-.001,0],[.001,.0004],[.005,-.0015]].map(([u,v])=>lathe(a+(k+u)/r,r,d+v))
   },[0x393d47,0xe0c3a0,0x777d82]);
  }
  // Centre bolt collars, cut hex sockets and the valve opposite one spoke.
  for(let b=0;b<5;b++){
   const a=b*tau/5,cy=.055*sin(a),cz=.055*cos(a);
   metal.strip(12,t=>[[.006,.141],[.007,.143],[.009,.143],[.011,.138]].map(([r,x])=>[x,cy+r*sin(t*tau),cz+r*cos(t*tau)]),[0x434850,0xcec4b8,0x585f66]);
   metal.face(0x1a1e24,...Array.from({length:6},(_,k)=>[.142,cy+.0065*sin(k*tau/6),cz+.0065*cos(k*tau/6)]))
  }
  metal.strip(10,t=>[[.245,.103],[.24,.121],[.24,.126]].map(([r,x])=>[x+.005*cos(t*tau),-.038+.005*sin(t*tau),r]),[0x252628,0xafaaa6]);
  // Fixed caliper bridge and ribs visible through the spokes.
  caliper.strip(18,t=>[[.162,.091],[.168,.095],[.202,.095],[.21,.088],[.211,.068]].map(([r,x])=>lathe(pi+(t-.5)*.91,r,x)),[0x463533,0xb39a79,0xecdbc6,0x473e38]);
  for(let i=-3;i<=3;i++)caliper.strip(1,t=>[.165,.203].map(r=>lathe(pi+i*.112+(t-.5)*.022,r,.0955)),[0x5f5548]);
  metal.bake(wheel,'machined spokes');
  const lettering=texture(1024,1024,(ctx,w,h)=>{
   ctx.translate(w/2,h/2);ctx.textAlign='center';ctx.textBaseline='middle';
   for(const [angle,label] of [[0,'2 5 5 / 4 0   R 2 1'],[pi,'2 5 5 / 4 0   R 2 1']]){
    ctx.font='bold 25px Arial';
    for(let j=0;j<label.length;j++){
     ctx.save();ctx.rotate(angle+(j-(label.length-1)/2)*.039);
     ctx.fillStyle='#12171a';ctx.fillText(label[j],1,-424);ctx.fillStyle='#595d61';ctx.fillText(label[j],0,-426);ctx.restore()
    }
   }
   for(let i=0;i<96;i++){
    if(abs(sin(i*tau/96))<.53)continue;
    ctx.save();ctx.rotate(i*tau/96);ctx.fillStyle=i%4?'#424548':'#65666a';ctx.fillRect(-1,-431,2,i%4?9:14);ctx.restore()
   }
  });
  const tireLabel=mesh(wheel,new T.PlaneGeometry(.75,.75),basic(0xffffff,{map:lettering,alphaTest:.45}),.1285,0,0);
  tireLabel.rotation.y=pi/2;tireLabel.name='S9T / tyre size';
  const fixed=new T.Group();caliper.bake(fixed,'fixed caliper');
  return {wheel,fixed}
 }
 function bezelCells(model,tail){
  const cells=[];
  for(const obj of model.levels[2]){
   const slats=tail&&obj.mesh.name==='body / Ruby';
   if(!slats&&obj.mesh.name!==(tail?'body / Scarlet':'body / Satin'))continue;
   const g=obj.mesh.geometry,p=g.attributes.position,idx=g.index.array;
   let start=0,high=-1,half=null;const retained=[];
   for(let i=0;i<=idx.length;i+=3){
    if(i&&(i===idx.length||min(idx[i],idx[i+1],idx[i+2])>high)){
     const x0=p.getX(idx[start]);
     const sideCell=i-start===(slats?36:72)&&abs(x0)>.38&&(tail?p.getZ(idx[start])< -1.94:p.getZ(idx[start])>2.07);
     // Keep the long position lamps. Replace only the crossed rear facets.
     if(tail&&!sideCell)for(let k=start;k<i;k++)retained.push(idx[k]);
     if(sideCell&&!slats&&x0>0){
      const box=half||new T.Box3(),point=V();
      for(let t=start;t<i;t++)box.expandByPoint(point.fromBufferAttribute(p,idx[t]));
      if(half){
       const center=box.getCenter(point);
       cells.push([center.x,center.y,center.z,(box.max.y-box.min.y)*.5]);half=null
      }else half=box
     }
     start=i
    }
    if(i<idx.length)high=max(high,idx[i],idx[i+1],idx[i+2])
   }
   if(tail&&retained.length<idx.length)g.setIndex(retained)
  }
  return cells
 }
 function lights(housing,model){
  const frontCells=bezelCells(model,false),tailCells=bezelCells(model,true);
  const trim=surfaces(),led=surfaces(),red=surfaces();
  for(const s of [-1,1]){
   // Shallow vertical webs in the lower air intake behind four existing blades.
   for(let j=0;j<23;j++){
    const x=(j+.5)*.024;
    trim.strip(4,t=>{
     const y=.187+.119*t,z=2.529+.046*t-.171*x*x*x;
     return [[s*(x-.0016),y,z-.009],[s*(x-.0016),y,z],[s*(x+.0016),y,z],[s*(x+.0016),y,z-.009]]
    },[0x191a1c,0x4a535b,0x131619])
   }
   // Three projector stacks. Retain the original lenses under compound
   // aluminium bezels, a stepped iris and small, individually cut flutes.
   for(const [x,y,z] of [[.421,.5991,2.5712],[.518,.6052,2.5607],[.615,.6102,2.5452]]){
    const at=(a,r,d)=>[s*(x+r*cos(a)),y+.75*r*sin(a),z+d-(x-.31)*.76*r*cos(a)];
    trim.strip(48,t=>[[.023,-.001],[.026,.0015],[.028,.001],[.032,-.001],[.036,-.004],[.038,-.009]].map(([r,d])=>at(t*tau,r,d)),[0x111c28,0x97adc1,0x343f48,0x768593,0x1d252b]);
    for(let k=0;k<20;k++)led.strip(2,t=>[at((k+t*.72)*tau/20,.027,.002),at((k+t*.72)*tau/20,.0285,.002)],k>10?[0xc2e8ff]:[0x718da5]);
    led.strip(20,t=>[at(pi*(1.14+t*.7),.017,.001),at(pi*(1.14+t*.7),.019,.001)],[0x6ac9fd])
   }
   // Follow the actual two-piece bezels in the packed high detail
   // surface. Each top and bottom arc is a separate connected strip.
   for(const [rear,run] of [[false,frontCells],[true,tailCells]]){
    for(let i=0;i<run.length;i++){
     const [x,y,z,h]=run[i],[px,,pz]=run[max(0,i-1)],[nx,,nz]=run[min(run.length-1,i+1)];
     const sign=rear?-1:1,a=Math.atan2(sign*(pz-nz),nx-px);
     const point=(u,v,d)=>[s*(x+u*cos(a)+d*sin(a)),y+v,z+sign*(d*cos(a)-u*sin(a))];
     if(rear){
      // Fixed emitter positions in two planes behind the continuous light bar.
      // Each point gets a faint secondary reflection lower in the smoked lens.
      let seed=431+i*973;
      const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const star=(u,v,d,w,c)=>{
       red.face(c,point(u-w,v,d),point(u,v+w,d),point(u+w,v,d),point(u,v-w,d))
      };
      const width=min(.039,Math.hypot(nx-px,nz-pz)*.53);
      for(let k=0;k<31;k++){
       const u=(random()-.5)*width,v=h*(k<18?.81-random()*.87:.48-random()*1.3);
       const w=(.00134+.00278*random()**3)*min(1,h*70),d=.001+random()*.002;
       if(w>.00328){
        star(u,v,d,w*2.65,0xd00e1c);
        if(v>-.38*h)star(u+.001,v-h*.25,d-.0005,w*.59,0xef3441)
       }
       star(u,v,d+.00045,w,w>.00338?0xffc6a7:k<18?0xff5c59:0xef3541)
      }
      continue
     }
     const r=min(.013,h*.47);
     const q=[point(0,.72*h,.002),point(r,0,.002),point(0,-.72*h,.002),point(-r,0,.002)];
     const shades=[0xb3d5e4,0x54758f,0xd4f0ff,0x354654];
     for(let j=0;j<4;j++)led.face(shades[j],q[j],q[(j+1)%4],point(0,0,.005));
     led.face(0xe5fcff,point(-r*.1,0,.005),point(0,h*.7,.005),point(r*.1,0,.005),point(0,-h*.65,.005))
    }
   }
  }
  trim.bake(housing,'intake and lens bezels');
  const front=led.bake(housing,'projector optics',true),tail=red.bake(housing,'tail prisms',true);
  const uv=new Float32Array(tail.geometry.attributes.position.count*2);
  for(let k=0;k<uv.length;k+=8)uv.set([0,0,1,0,1,1,0,1],k);
  tail.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  tail.material.map=texture(64,64,ctx=>{
   const glow=ctx.createRadialGradient(32,32,0,32,32,32);
   for(const [t,a] of [[0,1],[.17,1],[.31,.67],[.62,.11],[1,0]])glow.addColorStop(t,'rgba(255,255,255,'+a+')');
   ctx.fillStyle=glow;ctx.fillRect(0,0,64,64)
  });
  Object.assign(tail.material,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
  return {front,tail}
 }
 // The game instrument uses the same velocity, road grid and station
 // positions as the playable world. This is not the manufacturer's UI.
 function centralDisplay(node){
  let ctx,last='',refresh=-Infinity;
  const screen=texture(760,412,c=>{ctx=c});
  const panel=mesh(node,new T.PlaneGeometry(.377,.205),basic(0xffffff,{map:screen}),0,.823,.638);
  panel.rotation.order='YXZ';panel.rotation.y=pi;panel.rotation.x=-.155;
  panel.name='S9T / live campus map';
  function line(col,w,...p){
   ctx.beginPath();ctx.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
   ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
  }
  function label(text,x,y,n,col='#ebf8ff'){
   ctx.fillStyle=col;ctx.font='600 '+n+'px "Microsoft YaHei",sans-serif';ctx.fillText(text,x,y)
  }
  function box(x,y,w,h,color,r=12){
   ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
  }
  function draw(doors){
   const x=studio?-40:car.position.x,z=studio?1.64:car.position.z,a=studio?pi/2:car.rotation.y;
   const km=speedS9.value,gear=studio||mode!=='car'?'P':velocity<-.05?'R':'D';
   const activeDoor=doors.findIndex(d=>d>.03);
   const key=[Math.round(x),Math.round(z),Math.round(a*50),km,gear,drive.braking,...doors.map(d=>Math.round(8*d))].join('/');
   if(key===last||!studio&&time.value>=refresh&&time.value-refresh<.12)return;
   last=key;refresh=time.value;
   ctx.fillStyle='#0a1822';ctx.fillRect(0,0,760,412);
   const X=u=>251-(u-x)*1.87,Y=v=>187-(v-z)*1.87;
   ctx.save();ctx.beginPath();ctx.roundRect(14,14,466,342,20);ctx.clip();
   ctx.fillStyle='#274344';ctx.fillRect(0,0,484,368);
   ctx.fillStyle='#1a435e';ctx.fillRect(X(30),0,112,370);
   for(const b of allBuildings){
    const u=X(b.x),v=Y(b.z);
    if(u<0||u>500||v<0||v>370)continue;
    box(u-13,v-9,26,18,'#416162',4)
   }
   for(const s of spans)line('#61797f',13,0,Y(s),500,Y(s));
   for(const d of avenues)for(const side of [-1,1])line('#61797f',13,X(d*side),0,X(d*side),380);
   const near=stops.reduce((l,r)=>Math.hypot(l.x-x,l.z-z)<Math.hypot(r.x-x,r.z-z)?l:r);
   for(const st of stops){
    box(X(st.x)-7,Y(st.z)-7,14,14,'#ffac62',7);
    label(st.name,X(st.x)+12,Y(st.z)+9,20,'#ffe6bc')
   }
   ctx.translate(251,187);ctx.rotate(-a);
   ctx.beginPath();ctx.arc(0,0,46,0,tau);ctx.fillStyle='#00b9f349';ctx.fill();
   line('#fff',7,0,-29,-22,20,0,10,22,20,0,-29);ctx.fillStyle='#00cafb';ctx.fill();
   ctx.restore();
   box(27,26,172,48,'#142733');label('练秋湖园区',46,59,25);
   box(493,14,253,188,'#1c3243',19);
   label(gear,518,65,36,drive.braking?'#f7bb80':'#6fffe3');
   label(String(km),514,159,92);label('km/h',641,154,27,'#c1d9e1');
   line('#52697e',5,520,181,714,181);line('#6ae6d5',5,520,181,521+min(1,km/90)*193,181);
   box(493,214,253,142,'#1a3139',19);
   if(activeDoor<0){
    label('附近车站',518,256,22,'#94c2ca');label(near.name+'站',517,316,37)
   }else{
    label('车门状态',509,255,22,'#afc8d4');
    const count=doors.filter(d=>d>.03).length;
    label(count>1?count+' 门': ['主驾','副驾','左后','右后'][activeDoor],509,312,34,'#ffbe7d');
    box(646,229,48,112,'#9fb3c4',16);box(652,249,36,61,'#172a36',8);
    for(let i=0;i<4;i++){
     const side=i%2?1:-1,u=670+side*24,v=i<2?248:287;
     const angle=doors[i]*1.08;
     line(angle>.03?'#ffa357':'#b4cad8',6,u,v,u+side*36*sin(angle),v+36*cos(angle))
    }
   }
   label('S T E L A T O',27,395,20,'#c1d6de');
   label('享界 S9T',604,395,23,'#9ac6cc');
   for(let i=0;i<5;i++)box(270+41*i,376,19,19,['#40dabb','#f6b979','#9bc3ef','#f4f5de','#a493ed'][i],7);
   screen.needsUpdate=true
  }
  return draw
 }
 function interior(cabin,helm){
  const trim=surfaces(),buttons=surfaces();
  for(const s of [-1,1]){
   // Layered horizontal air outlets, a floating adjustment blade, and
   // contrast stitching at the junction of cowl and fascia.
   trim.strip(34,t=>{
    const x=s*(.221+t*.482),z=.69-.026*t*t;
    return [[x,.785,z],[x,.789,z-.004],[x,.814,z-.004],[x,.817,z]]
   },[0xc9b697,0x131719,0x947858]);
   for(const y of [.794,.8,.806])trim.strip(16,t=>{
    const x=s*(.226+t*.47),z=.684-.026*t*t;
    return [[x,y,z],[x,y+.0016,z]]
   },[0x687177]);
   for(let j=0;j<66;j++){
    const t=j/66,x=s*(.22+.47*t),z=.691-.026*t*t;
    trim.face(0xd3bb9c,[x,.776,z],[x+s*.004,.776,z],[x+s*.004,.778,z],[x,.778,z])
   }
   // Knurled thumb rollers sit on the existing control pads.
   for(let i=0;i<15;i++){
    const dx=(i-7)*.0025;
    buttons.face(0x716960,[s*.116+dx,.831-.846,-.056],[s*.117+dx,.831-.846,-.056],[s*.117+dx,.845-.846,-.053],[s*.116+dx,.845-.846,-.053])
   }
   for(const y of [-.018,.004])buttons.face(0xe8d5b5,[s*.085,y,-.049],[s*.092,y,-.049],[s*.092,y+.001,-.049],[s*.085,y+.001,-.049]);
  }
  trim.bake(cabin,'air outlets');
  buttons.bake(helm,'thumb rollers',true);
  return centralDisplay(cabin)
 }
 function make(model){
  const exterior=group(model.body),cabin=group(model.body),helm=group(model.helm);
  const {front,tail}=lights(exterior,model),screen=interior(cabin,helm);
  const rolling=[],kit=wheelSet();
  for(const {pivot,hub} of model.wheels){
   const side=Math.sign(pivot.position.x);
   for(const [part,parent] of [[kit.wheel,hub],[kit.fixed,pivot]]){
    const node=part.clone();node.scale.x=side;parent.add(node);rolling.push(node)
   }
  }
  return {exterior,cabin,helm,front,tail,screen,rolling}
 }
 function update(model,seat){
  const near=model.lod===2;
  if(!model.touring&&!near)return;
  const q=model.touring??=make(model);
  q.cabin.visible=q.helm.visible=near;
  q.exterior.visible=near&&!seat;
  for(const o of q.rolling)o.visible=q.exterior.visible;
  if(!near)return;
  const doors=studio?coachwork.progress:arrival.values;
  const wake=doors[0]*.32;
  q.front.material.color.setScalar(.94+wake);
  q.tail.material.color.setScalar(!studio&&drive.braking?1.9:.87+wake);
  q.screen(doors)
 }
 return {update,surfaces}
})();
function updateS9(camera){
 if(!executive(garageModel))return;
 const v=modelCache.get(garageModel);
 const distance=camera.position.distanceTo(car.position);
 const seat=!studio&&!drive.active()&&cockpit&&!aerial&&mode==='car';
 const close=studio||arrival.active||(!seat&&!aerial&&distance<(tier>=2?15:6.9))||(seat&&tier>=2);
 if(close&&!v.levels[2].length)v.ensureHigh();
 v.lod=close&&v.levels[2].length?2:distance>(v.lod===0?20:24)&&!studio?0:1;
 for(let i=0;i<3;i++)for(let o of v.levels[i]){
   o.mesh.visible=i===v.lod&&(!seat||o.part==='body'||o.part==='Steering');
 }
 if(!studio&&arrival.state){
  const state=arrival.state;
  v.lod=state.lod;
  for(let i=0;i<3;i++)for(let o of v.levels[i])o.mesh.visible=i===v.lod;
  for(const obj of state.mask)obj.visible=false;
 }
 if(studio&&coachwork.open){const oldLOD=v.lod;coachwork.before(v);if(v.lod!==oldLOD)for(let i=0;i<3;i++)for(let o of v.levels[i])o.mesh.visible=i===v.lod;coachwork.sync()}
 const driver=v.occupant,showDriver=!arrival.active&&!studio&&mode==='car'&&v.lod!==0;
 driver.o.visible=showDriver&&!seat;
 // The cockpit camera sits behind the face. Keep the actual articulated
 // arms in view while hiding the head and torso. Both parents share the
 // same body-space origin and the same wheel IK, including suspension.
 const anchor=seat&&showDriver?v.body:driver.o;
 for(const {arm} of driver.armature.joints)if(arm.parent!==anchor){
  anchor.add(arm);
  // A wide lens would otherwise see both shoulders ahead of the eye.
  for(const m of arm.children)if(m.isMesh)m.visible=anchor===driver.o
 }
 if(showDriver)driver.pose(time.value);
 speedS9.value=mode==='car'&&!studio?Math.round(abs(velocity)*3.6):0;
 if(garageModel===2)touringDetail.update(v,seat);
 car.updateMatrixWorld(true);inverseCar.copy(car.matrixWorld).invert();
 eyeS9.copy(camera.position).applyMatrix4(inverseCar);
 for(let [node,matrix] of v.nodes)matrix.multiplyMatrices(inverseCar,node.matrixWorld);
 lightS9.set(studio?0:lightMode?2:1,studio?.25:car.rotation.y,1,salon.warm?1:tier===0||distance>30?-1:0);
 for(let p of v.lamps)p.z=!studio&&mode==='car'&&drive.braking?4.6:studio?1.6:.56;
}
function straighten(){
 resetSprings();
 for(const v of modelCache.values()){
  const sprung=v.body||v.shell;
  sprung.position.y=0;sprung.rotation.set(0,0,0);
  if(v.body)v.helm.rotation.set(0,0,0);
  for(let w of v.wheels)w.pivot.rotation.y=0;
 }
}
function badgeView(v){
 inspect=v;$('garage').classList.toggle('inspection',!!v);$('badgeBack').hidden=!v||v===3;
 $('badge').textContent=['车标特写','看尾标','看方向盘','返回整车'][v];
 $('gHint').textContent=inspect?['','前舱盖 · 寰宇之星','尾门 · STELATO','方向盘 · STELATO'][v]:'拖动旋转 · 滚轮缩放';
}
$('badgeBack').onclick=()=>badgeView(0);
$('badge').onclick=()=>badgeView((inspect+1)%4);
function renderGarage(){
 showCamera.fov=37;
 if(inspect){
  let [,x,y,z,a,b,c,f]=detailViews[inspect-1];
  showCamera.position.set(x,y,z);showCamera.lookAt(a,b,c);
  showCamera.fov=360/pi*Math.atan(Math.tan(f*pi/360)*max(1,1.43/showCamera.aspect))
 }
 coachwork.camera(showCamera);showCamera.updateProjectionMatrix();updateS9(showCamera);coachwork.marks();renderer.render(showScene,showCamera)
}
