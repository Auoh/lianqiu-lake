// The seven east bridgehead kiosks are a fictional pop-up, not permanent campus buildings.
// Reference dimensions in mm; the centrepieces are scale models. See booths-refs.md.
// https://consumer.huawei.com/cn/headphones/freeclip2/specs/
// https://consumer.huawei.com/cn/phones/mate-x8/specs/
const booths=(()=>{
 // In the player's frame on leaving the west bank, negative Z is left.
 const targets=[
  {id:'clip',name:'HUAWEI FreeClip 2',x:47.45,z:-12.65,r:2.55,desc:'双拱桥东头左转，在蓝色展台看看耳夹是如何贴合耳廓的。'},
  {id:'fold',name:'HUAWEI Mate X8',x:47.45,z:-21.9,r:2.55,desc:'沿蓝色展台向前，到金色展台看折叠屏怎样展平。'},
  {id:'storage',name:'OceanStor Dorado 8000',x:47.45,z:21.9,r:2.55,desc:'双拱桥东头右转，在湖绿展台跟随一次照片读取进入全闪存阵列。'},
  {id:'ascend',name:'Atlas 950 SuperPoD',x:47.45,z:12.65,r:2.55,desc:'双拱桥东头右转，在紫蓝展台看计算柜和灵衢如何协作。'},
  {id:'harmony',name:'鸿蒙 · 亿台里程碑',x:30.65,z:-13.9,r:2.5,desc:'从湖西过双拱桥左转，在湖边的红色横幅下找鸿蒙露天体验台。'},
  {id:'router',name:'华为路由 X3 Pro 日照金山',x:47.45,z:-36.85,r:2.55,desc:'过桥左转，沿着折叠屏展位走到琥珀色展台。'},
  {id:'watch',name:'HUAWEI WATCH 6',x:47.45,z:36.85,r:2.55,desc:'过桥右转，经过存储展位，在玉青色展台唤醒腕表。'}
 ];
 const signs={
  clip:['华为终端 · 耳机 手机','耳夹耳机','#123959','#286fa3'],
  fold:['华为终端 · 耳机 手机','折叠手机','#582227','#94373b'],
  storage:['华为存储','全闪存储','#013338','#087473'],
  ascend:['昇腾','昇腾算力','#211f48','#4d44a6'],
  harmony:['鸿蒙','亿台里程碑','#b5001a','#dc0119'],
  router:['华为终端 · 手表 路由','智能路由','#442319','#a65022'],
  watch:['华为终端 · 手表 路由','智能手表','#102d38','#066356']
 };
 // Mainland launch prices, independent of the game's point economy.
 const launch={
  clip:['¥1299','标准版'],
  fold:['¥12999 起','标准版'],
  router:['¥1299','母路由'],
  watch:['¥2799 起','46 mm 天青蓝  ¥2899']
 };
 let district,t=0;
 const shows=[],mats={},spun=[];
 const steel=0xa3a6a6,chalk=0xf4f3ed,flint=0x242431,brass=0xdab772,ebony=0x0a0b12;
 const zAxis=V(0,0,1),mat4=new T.Matrix4(),nm=new T.Matrix3(),quat=new T.Quaternion(),v=V(),n=V(),angles=new T.Euler();
 // Components sharing a finish are fused in the part's coordinate system.
 // Neither the two hinges nor the swivelling cutaway pairs are flattened.
 function batch(parent,cast=false){
  const bins=new Map();
  function add(g,m,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,rot=null){
   let b=bins.get(m);
   if(!b)bins.set(m,b={p:[],n:[],c:[],u:[],i:[]});
   const col=C(color),start=b.p.length/3,attrs=g.attributes;
   if(rot?.isQuaternion)quat.copy(rot);else quat.setFromEuler(angles.set(...(rot||[0,0,0])));
   mat4.compose(v.set(x,y,z),quat,n.set(sx,sy,sz));nm.getNormalMatrix(mat4);
   for(let i=0;i<attrs.position.count;i++){
    v.fromBufferAttribute(attrs.position,i).applyMatrix4(mat4);
    n.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(nm);
    b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);b.c.push(col.r,col.g,col.b);
    if(m.map)b.u.push(attrs.uv.getX(i),attrs.uv.getY(i))
   }
   if(g.index)for(const i of g.index.array)b.i.push(start+i);
   else for(let i=0;i<attrs.position.count;i++)b.i.push(start+i)
  }
  const brick=(x,y,z,w,h,d,c,m=mats.matte,rot)=>add(cube,m,c,x,y,z,w,h,d,rot);
  const soft=(x,y,z,w,h,d,r,c,m=mats.matte,rot,bevel)=>add(roundBox(w,h,d,r,bevel),m,c,x,y,z,1,1,1,rot);
  const disc=(x,y,z,r,h,c,m=mats.metal,across=true,segs=36)=>add(new T.CylinderGeometry(r,r,h,segs),m,c,x,y,z,1,1,1,across?[pi/2,0,0]:null);
  const hoop=(x,y,z,r,pipe,c,m=mats.metal,rot)=>add(new T.TorusGeometry(r,pipe,6,48),m,c,x,y,z,1,1,1,rot);
  const face=(x,y,z,w,h,m,rot)=>add(new T.PlaneGeometry(w,h),m,0xffffff,x,y,z,1,1,1,rot);
  function bake(){
   for(const [m,b] of bins){
    const g=new T.BufferGeometry();
    for(const [name,arr,stride] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])if(arr.length)g.setAttribute(name,new T.Float32BufferAttribute(arr,stride));
    g.setIndex(b.i);g.computeBoundingSphere();
    const o=mesh(parent,g,m);
    o.castShadow=cast&&!m.isMeshBasicMaterial;o.receiveShadow=o.castShadow;
   }
   bins.clear()
  }
  return {add,brick,soft,disc,hoop,face,bake}
 }
 // Filleted extrusion with a large corner radius independent of the edge bevel.
 function roundBox(w,h,d,r,b=min(.004,r*.14,d*.36)){
  const p=[],uv=[],idx=[],k=6,segments=4*(k+1);
  b=min(b,r*.98,d*.49);
  const put=(x,y,z)=>{p.push(x,y,z);uv.push(.5+x/w,.5+y/h)};
  const rings=[[-d*.5,b],[-d*.5+b*.294,b*.294],[-d*.5+b,0],[d*.5-b,0],[d*.5-b*.294,b*.294],[d*.5,b]];
  for(const [z,pad] of rings){
   for(let corner=0;corner<4;corner++){
    const cx=(corner===0||corner===3?1:-1)*(w*.5-r),cy=(corner<2?1:-1)*(h*.5-r);
    for(let i=0;i<=k;i++){
     const a=(corner+i/k)*pi*.5;
     put(cx+(r-pad)*cos(a),cy+(r-pad)*sin(a),z)
    }
   }
  }
  for(let i=0;i<segments;i++){
   const next=(i+1)%segments;
   for(let j=0;j<rings.length-1;j++){
    const a=j*segments+i,q=j*segments+next;
    idx.push(a,q,q+segments,a,q+segments,a+segments)
   }
   const a=(rings.length-1)*segments;
   if(i>0&&i<segments-1)idx.push(0,next,i,a,a+i,a+next)
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
 }
 const mapped=(w,h,f)=>basic(0xffffff,{map:texture(w,h,f),vertexColors:true});
 const text=(ctx,words,x,y,pt,color,weight=500,align='center',limit=2000)=>{
  ctx.font=weight+' '+pt+'px "Segoe UI","Microsoft YaHei",sans-serif';
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(words,x,y,limit)
 };
 function grad(ctx,w,h,colors){
  const g=ctx.createLinearGradient(0,0,w,h);
  colors.forEach((c,j)=>g.addColorStop(j/(colors.length-1),c));
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 function finishes(){
  const env=texture(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [y,ink] of [[0,'#e7f3fe'],[.27,'#c3d9f4'],[.43,'#f7dbbd'],[.46,'#3a3839'],[.55,'#131925'],[.76,'#818896'],[1,'#c6cddd']])g.addColorStop(y,ink);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(const [x,y,a,b,col] of [[7,42,75,47,'#ecfaff'],[88,42,6,47,'#ffffff'],[115,45,5,110,'#ffffff'],[166,31,104,50,'#fdfdf7'],[319,53,11,153,'#d9e9ff'],[345,49,108,24,'#ffffff'],[406,79,47,7,'#ffebe0'],[464,44,13,117,'#eafaff']]){
    c.fillStyle=col;c.fillRect(x,y,a,b)
   }
  });
  env.mapping=T.EquirectangularReflectionMapping;
  const satin=(roughness,metalness,level)=>paint(0xffffff,{vertexColors:true,roughness,metalness,envMap:env,envMapIntensity:level});
  mats.silk=satin(.21,.34,1.12);mats.metal=satin(.18,.84,1.31);mats.matte=satin(.61,.09,.73);
  mats.lamp=basic(0xffffff,{vertexColors:true});
  mats.screen=mapped(512,512,(c,w,h)=>{
   grad(c,w,h,['#0d1028','#332450','#b96572','#ffe4ac']);
   for(const dir of [-1,1])for(let j=0;j<140;j++){
    const f=j/139;
    const g=c.createLinearGradient(0,0,w,h);
    for(const [k,col] of [[0,'#344168'],[.25,'#c997ff'],[.54,'#ffd7b4'],[.78,'#cd849e'],[1,'#65449f']])g.addColorStop(k,col);
    c.strokeStyle=g;c.globalAlpha=.15+.66*f*f;c.lineWidth=j%14?1:2.5;
    c.beginPath();c.moveTo(w*.5+dir*(192+f*150),-30);
    c.bezierCurveTo(w*.5-dir*(220+f*80),h*(.34+.15*f),w*.5+dir*(45+f*120),h*(.66-f*.2),w*.5-dir*43,h+40);
    c.stroke()
   }
   c.globalAlpha=1
  });
  mats.brocade=paint(0xffffff,{vertexColors:true,roughness:.38,metalness:.26,envMap:env,envMapIntensity:.8,
   map:texture(256,512,(c,w,h)=>{
    grad(c,w,h,['#fef8ed','#aba097','#fff8ed','#e2ded9']);
    for(let i=-100;i<96;i++){
     const y=i*7;
     c.beginPath();c.moveTo(-5,292+y);c.bezierCurveTo(104,-6+y,112,511+y,265,63+y);
     c.strokeStyle=i%7?'rgba(255,247,228,.55)':'rgba(119,93,61,.3)';c.lineWidth=i%7?.8:2;c.stroke()
    }
   })});
  mats.mark=mapped(256,64,(c,w,h)=>{c.fillStyle='#28242c';c.fillRect(0,0,w,h);text(c,'H U A W E I',128,31,36,'#f5e7cc',600)});
  mats.letters=mapped(256,48,(c,w,h)=>{text(c,'HUAWEI',128,21,42,'#ffe8ba',600)});
  mats.letters.transparent=true;mats.letters.alphaTest=.4;
  mats.xmage=mapped(256,128,(c,w,h)=>{c.fillStyle='#111018';c.fillRect(0,0,w,h);text(c,'XMAGE',128,62,53,'#f0e5ce',500)});
 }
 function wall(blue,item){
  if(item.id==='watch'||item.id==='router'){
   const watch=item.id==='watch';
   return mapped(1152,576,(c,w,h)=>{
    grad(c,w,h,watch?['#102933','#095853','#0e4350']:['#3e1d22','#723721','#f5b667']);
    c.lineWidth=1.4;
    for(let i=0;i<35;i++){
     c.strokeStyle=watch?'#75f3dc':'#fff0b6';c.globalAlpha=.17+.21*i/35;
     c.beginPath();
     if(watch)c.ellipse(578,399,184+12*i,168+2.8*i,-.16,0,2*pi);
     else{
      for(let j=0;j<=100;j++){
       const u=j/100,x=u*w,y=368+i*4+48*sin(u*8.5+i*.041)+21*cos(u*18.1+i*.062)-138*Math.exp(-((u-.312)**2)*94)-69*Math.exp(-((u-.79)**2)*174)+5*sin(j*.951);
       j?c.lineTo(x,y):c.moveTo(x,y)
      }
     }
     c.stroke()
    }
    c.globalAlpha=1;text(c,item.name,w*.5,83,66,'#fffbf0',600);
    text(c,watch?'球面表镜   /   X-TAP 智感窗':'透明天线   /   Wi-Fi 7+',w*.5,143,28,'#e6fff2')
   })
  }
  if(item.id==='storage'||item.id==='ascend'){
   const disk=item.id==='storage';
   return mapped(1280,640,(c,w,h)=>{
    grad(c,w,h,disk?['#051f2c','#007f82','#10313c']:['#171d49','#594da2','#161646']);
    c.strokeStyle=disk?'#7df7dd':'#a4e6ff';c.lineWidth=1.2;
    for(const side of [-1,1])for(let i=0;i<24;i++){
     c.globalAlpha=.22+.3*sin(i*.34)**2;
     const x=(u)=>w*(.5+side*(.5-u)),z=211+13*i;
     c.beginPath();c.moveTo(x(0),z);c.lineTo(x(.022+i*.004),z);
     c.lineTo(x(.119+i*.004),z+side*(disk?1:-1)*99);
     c.lineTo(x(.235+i*.002),z+side*(disk?1:-1)*99);c.stroke();
     c.fillStyle=c.strokeStyle;c.fillRect(x(.235+i*.002)-3,z+side*(disk?1:-1)*99-3,6,6)
    }
    c.globalAlpha=1;text(c,item.name,w*.5,92,71,'#f2ffff',600);
    text(c,disk?'高 端 融 合 全 闪 存     /     新 一 代':'昇 腾  950     /     液 冷 超 节 点',w*.5,158,27,'#edefff',500)
   })
  }
  return mapped(1536,768,(c,w,h)=>{
   grad(c,w,h,blue?['#142d53','#073963','#377bab','#0a233f']:['#340f26','#803338','#bd7253','#34172d']);
   const tint=c.createRadialGradient(.52*w,.58*h,0,.52*w,.58*h,.44*w);
   tint.addColorStop(0,blue?'#b3ebff':'#ffe0b4');tint.addColorStop(.39,blue?'#7dc2ec':'#f5b77d');tint.addColorStop(1,'rgba(0,0,0,0)');
   c.fillStyle=tint;c.fillRect(0,0,w,h);
   for(let s of [-1,1]){
    for(let i=0;i<61;i++){
     const u=i/60;
     c.beginPath();c.lineWidth=i%10?.92:2;c.strokeStyle=blue?'#aee5ff':'#fbd499';c.globalAlpha=.26+.36*u;
     const mid=w*.5;
     c.moveTo(mid+s*(w*.52),h*(.18+.39*u));
     if(blue)c.bezierCurveTo(mid+s*(w*(.33+.08*u)),h*(1-.54*u),mid+s*(w*(.24+.2*u)),h*.21,mid+s*(w*.02),h*.78);
     else c.bezierCurveTo(mid+s*(w*(.31+.12*u)),h*(.85-.31*u),mid+s*(w*(.30+.08*u)),h*.12,mid-s*(w*.12),h*1.03);
     c.stroke()
    }
   }
   c.globalAlpha=1;text(c,item.name,w*.5,117,94,'#fff8ed',600);
   text(c,blue?'开 放 聆 听    /    云 感  C  形 桥':'折 叠 视 界    /    磁 控 展 平',w*.5,202,29,'#fff2da',500)
  })
 }
 // Double-faced mast, plus a west-facing return readable from the station.
 function banner(b,item,index,rim){
  const [title,category,dark,lit]=signs[item.id],width=7.41;
  const label=item.name;
  const front=mapped(1152,236,(c,w,h)=>{
   grad(c,w,h,[dark,lit,dark]);
   c.fillStyle='#e4c99d';c.fillRect(19,20,4,h-40);
   text(c,'0'+(index+1),113,112,102,'#ffe9be',600);
   c.fillStyle='rgba(255,255,255,.31)';c.fillRect(197,40,2,h-80);
   text(c,title,660,74,81,'#fffaf0',700,'center',876);
   text(c,label,660,167,62,'#f5ffff',600,'center',887)
  });
  const y=4.40,depth=0;
  for(const s of [-1,1]){
   const x=s*2.882;
   b.brick(x,3.653,depth,.058,.53,.075,brass,mats.metal);
   b.brick(x,3.734,depth,.159,.055,.167,steel,mats.metal)
  }
  const reach=1.391;
  b.soft(0,y,depth,width+.174,1.669,reach*2,.119,brass,mats.metal);
  b.brick(0,y-.788,depth+reach+.004,width,.015,.018,rim,mats.lamp);
  for(const side of [-1,1])b.face(0,y,depth+side*(reach+.003),width,1.517,front,[0,side<0?pi:0,0]);
  {
   const blade=mapped(448,244,(c,w,h)=>{
    grad(c,w,h,[lit,dark]);
    text(c,'0'+(index+1),224,65,89,'#ffdfac',700);
    text(c,category,224,169,78,'#ffffff',700)
   });
   for(const s of [-1,1]){
    const x=s*(width/2+.051);
    b.face(x+s*.047,y,.008,2.654,1.526,blade,[0,s*pi/2,0])
   }
  }
 }
 function price(b,item){
  const [number,spec]=launch[item.id];
  const ticket=mapped(544,226,(c,w,h)=>{
   grad(c,w,h,['#fff8e7','#eed6b4']);
   text(c,'中国大陆发布价',w/2,39,37,'#6b4431',600);
   text(c,number,w/2,114,81,'#351725',700,'center',508);
   text(c,spec,w/2,191,36,'#563c31',600,'center',515)
  });
  const x=2.188;
  b.soft(x,.56,.879,1.193,.512,.051,.057,brass,mats.metal);
  b.face(x,.56,.906,1.138,.472,ticket);
  const category=signs[item.id][1];
  b.face(-x,.56,.854,1.112,.431,badge(category,'#fff5d6',69,420,161))
 }
 function pavilion(item,index){
  if(index===4)return lakeside(item);
  const blue=index===0,lab=index===2||index===3,disk=index===2,z=item.z,watch=index===6,router=index===5;
  const o=group(district,item.x+2.2,0,z),shell=group(o),details=group(o),hero=group(o);
  o.rotation.y=-pi/2;
  const palette=disk?['#12353f','#027974']:['#19183f','#4e4198'];
  o.name='双拱桥 · '+item.name;shell.name='Pavilion';details.name='Samples';hero.name='Demonstrator';
  const stone=watch?0xabcfc6:lab?0x9faab5:blue?0xb7cce0:0xe8d4bd,
        dark=watch?0x0c494a:router?0x753615:lab?(disk?0x103236:0x181d42):blue?0x153553:0x49202a,
        rim=watch?0x96fff4:lab?(disk?0x9dfff8:0x9cc7ff):blue?0xc2e9ff:0xffd490;
  const b=batch(shell,true),trim=batch(shell);
  // A rounded fascia, anodised flutes and a narrow illuminated soffit.
  b.soft(0,1.69,-1.07,7.32,3.45,.38,.36,stone,mats.matte,null,.094);
  b.soft(0,1.68,-.862,6.53,3.11,.077,.31,dark,mats.matte);
  b.soft(0,1.77,-.811,5.96,2.86,.059,.26,rim,mats.metal);
  b.soft(0,1.77,-.775,5.87,2.79,.029,.21,0xffffff,wall(blue,item),null,.005);
  for(let s of [-1,1]){
   b.soft(s*3.27,1.645,-.41,1.53,3.31,.38,.17,dark,mats.matte,[0,s*pi*.5,0],.04);
   for(let j=0;j<12;j++)b.brick(s*3.47,1.637,-1.02+j*.121,.095,3.27,.056,lab?(j%3?steel:dark):j%3===0?0xa28262:0xb3946d,mats.matte);
   b.soft(s*3.27,1.615,.432,.351,3.26,.205,.117,stone,mats.matte,null,.066);
   trim.brick(s*3.27,1.682,.539,.028,2.914,.014,rim,mats.lamp);
   b.brick(s*3.064,1.67,-.453,.042,2.988,.76,steel,mats.metal);
   trim.brick(s*3.033,1.67,-.453,.017,2.914,.62,0xfff7e6,mats.lamp)
  }
  b.soft(0,3.34,0,7.67,2.99,.325,.46,chalk,mats.matte,[-pi/2,0,0],.076);
  b.soft(0,3.274,0,7.703,3.01,.046,.467,brass,mats.metal,[-pi/2,0,0]);
  b.soft(0,3.179,.07,6.36,2.35,.078,.468,flint,mats.matte,[-pi/2,0,0]);
  trim.soft(0,3.123,.07,6.12,2.19,.037,.39,0xfff3dc,mats.lamp,[-pi/2,0,0]);
  b.soft(0,.011,-.046,7.46,2.78,.145,.36,stone,mats.matte,[-pi/2,0,0],.031);
  b.soft(0,.467,.155,5.996,1.373,.791,.45,stone,mats.matte,[-pi/2,0,0],.027);
  b.soft(0,.237,.155,5.974,1.397,.043,.45,brass,mats.metal,[-pi/2,0,0]);
  b.soft(0,.86,.155,6.039,1.41,.115,.45,dark,mats.metal,[-pi/2,0,0],.018);
  trim.soft(0,.907,.155,6.07,1.429,.028,.454,rim,mats.lamp,[-pi/2,0,0]);
  b.soft(0,.955,.155,6.146,1.495,.088,.49,chalk,mats.matte,[-pi/2,0,0],.018);
  // The central scale model sits on a motorised plinth. Both end caps carry smaller examples.
  for(let side of [-1,0,1]){
   const x=side*2.18,w=side?1.35:2.56;
   if(!side&&lab){
    b.soft(0,1.032,.164,w,1.268,.063,.196,dark,mats.metal,[-pi/2,0,0]);
    trim.soft(0,1.067,.164,w-.051,1.241,.019,.17,rim,mats.lamp,[-pi/2,0,0]);
    b.soft(0,1.095,.164,w-.038,1.232,.054,.163,dark,mats.matte,[-pi/2,0,0]);continue
   }
   b.soft(x,1.024,.168,w,.919,.06,.254,brass,mats.metal,[-pi/2,0,0]);
   b.soft(x,1.067,.168,w-.033,.885,.056,.23,dark,mats.matte,[-pi/2,0,0]);
   trim.soft(x,1.089,.168,w-.079,.823,.018,.21,rim,mats.lamp,[-pi/2,0,0]);
   b.soft(x,1.108,.168,w-.105,.795,.027,.201,side?stone:0x56535d,mats.matte,[-pi/2,0,0])
  }
  const label=mapped(1024,160,(c,w,h)=>{
   if(lab){
    grad(c,w,h,palette);
    text(c,disk?'块 / 文件 / 对象':'16 个计算柜',223,65,46,'#efffff',600);
    text(c,disk?'全局互联架构':'4 个灵衢互联柜',738,65,46,'#efffff',600);
    text(c,disk?'协议入口与数据流示意':'机柜缩比模型与互联示意',w*.5,123,27,'#b2f4ff');return
   }
   if(watch||router){
    grad(c,w,h,signs[item.id].slice(2));
    text(c,watch?'46 mm  天青蓝   /   不锈钢前壳':'母路由   /   双 2.5G 网口',512,60,52,'#fffbf2',600);
    text(c,watch?'1.5 英寸   ·   LTPO 2.0 AMOLED':'高 250.9 mm    /    直径 123.2 mm',512,119,33,'#fff2ce');return
   }
   grad(c,w,h,blue?['#11293f','#305069']:['#50261e','#572534']);
   text(c,blue?'单只约 5.1 克':'内屏 8.2 英寸',195,69,49,'#fff4e6',600);
   text(c,blue?'液态硅胶与镍钛合金':'展开厚度约 4.2 毫米',742,69,45,'#fff4e6',500);
   text(c,'放大展示模型   /   结构与比例为示意',w*.5,125,26,'#ead8bc',400)
  });
  trim.face(0,.56,.852,2.97,.464,label);
  banner(trim,item,index,rim);
  if(!lab)price(trim,item);
  // The station-facing blade can be read before turning into the pedestrian forecourt.
  const flag=mapped(256,768,(c,w,h)=>{
   grad(c,w,h,signs[item.id].slice(2));
   text(c,'0'+(index+1),128,119,99,'#ffe5b7',600);
   const words=signs[item.id][1];
   for(let j=0;j<words.length;j++)text(c,words[j],128,243+j*97,68,'#fff9ea');
   text(c,'体验台',128,669,46,'#ffe5b7')
  });
  trim.face(-3.543,1.694,-.312,.862,2.585,flag,[0,-pi/2,0]);
  trim.face(3.543,1.694,-.312,.862,2.585,flag,[0,pi/2,0]);
  b.bake();trim.bake();
  block(item.x+2.255,z,2.527,7.11,3.51);
  const groupInfo={item,o,details,hero,build:[clips,phones,dorado,atlas,null,routers,watches][index]};shows.push(groupInfo);
  return groupInfo
 }
 // Sculpted acoustic ball, oblique comfort pod, tapered bridge and its two ferrules.
 // Design and colours: https://consumer.huawei.com/cn/headphones/freeclip2/
 function ear(b,x,y,z,scale,angle,col,rubber,fine){
  const sp=fine?new T.SphereGeometry(1,32,21):sphere;
  const transform=new T.Quaternion().setFromEuler(new T.Euler(.06,angle,angle<0?-.3:.36));
  function add(g,m,c,a,e,d,sx,sy,sz,q){
   const p=V(a,e,d).applyQuaternion(transform).multiplyScalar(scale);
   b.add(g,m,c,x+p.x,y+p.y,z+p.z,sx*scale,sy*scale,sz*scale,q?transform.clone().multiply(q):transform)
  }
  const aim=dir=>new T.Quaternion().setFromUnitVectors(zAxis,V(...dir).normalize());
  const center=V(-.278,-.16,.043),bean=V(.213,-.106,-.049);
  add(sp,mats.silk,col,...center.toArray(),.212,.214,.213);
  const q=new T.Quaternion().setFromEuler(new T.Euler(.32,-.4,-.46));
  add(sp,mats.silk,col,...bean.toArray(),.248,.351,.263,q);
  const tube=new T.CatmullRomCurve3([V(-.345,-.028,.01),V(-.392,.176,-.045),V(-.298,.344,-.177),V(-.119,.395,-.243),V(.097,.335,-.211),V(.256,.212,-.128),V(.317,.067,-.043)]);
  const bridge=new T.TubeGeometry(tube,fine?36:18,.081,fine?14:8);
  for(let j=0;j<bridge.attributes.position.count;j++){
   const u=bridge.attributes.uv.getX(j);
   const a=tube.getPointAt(u),p=V().fromBufferAttribute(bridge.attributes.position,j);
   p.lerp(a,.244*sin(pi*u));bridge.attributes.position.setXYZ(j,p.x,p.y,p.z)
  }
  bridge.computeVertexNormals();
  add(bridge,mats.matte,rubber,0,0,0,1,1,1);
  if(!fine)return;
  for(const u of [.07,.97]){
   const at=tube.getPointAt(u);
   add(new T.TorusGeometry(.076,.005,5,24),mats.metal,col,...at.toArray(),1,1,1,aim(tube.getTangentAt(u).toArray()))
  }
  const face=(pos,r,dir,w,h,c,mat,offset=.002)=>{
   const a=aim(dir),p=V(...dir).normalize().multiplyScalar(r+offset).add(pos);
   add(sp,mat,c,...p.toArray(),w,h,.006,a);
   return a
  };
  const normal=[.42,-.21,.9],a=face(center,.211,normal,.075,.039,0x151a22,mats.silk);
  const outlet=V(...normal).normalize().multiplyScalar(.219).add(center);
  add(new T.TorusGeometry(1,.058,6,32),mats.metal,steel,...outlet.toArray(),.074,.038,.052,a);
  const hole=new T.CircleGeometry(.0037,5);
  for(let j=-2;j<=2;j++)for(let i=-4;i<=4;i++){
   if(j*j*.25+i*i*.056>1.09)continue;
   const dot=V(i*.013,j*.011,.0016).applyQuaternion(a).add(outlet);
   add(hole,mats.matte,0x657387,...dot.toArray(),1,1,1,a)
  }
  face(center,.211,[-.59,.24,.77],.009,.04,0x414859,mats.matte);
  face(center,.211,[-.24,.56,.8],.014,.013,0x1d202d,mats.matte);
  // Contact pads follow the ellipsoid, not a plane in front of it.
  for(const [i,j,r,c] of [[-.414,.055,.028,0x272c36],[-.136,.095,.017,0xf6d68d],[.109,.116,.017,0xf6d68d],[.19,-.37,.013,0x192132]]){
   const k=Math.sqrt(1-i*i-j*j),p=V(i*.248,j*.351,k*.263).applyQuaternion(q).add(bean);
   const u=V(i/.248,j/.351,k/.263).normalize().applyQuaternion(q);
   add(sp,mats.metal,c,...p.toArray(),r,r,.005,aim(u.toArray()))
  }
  const rim=new T.TorusGeometry(1,.008,6,40);
  add(rim,mats.metal,col,...bean.toArray(),.25,.351,.263,q)
 }
 function chargingCase(b,x,y,z,w,color){
  const h=w*50/49.6,d=w*25/49.6;
  b.soft(x,y,z,w,h,d,.336*w,color,mats.matte,null,d*.464);
  const lip=y+h*.173;
  b.brick(x,lip,z+.5*d,.61*w,.008*w,.011*w,flint,mats.silk);
  b.face(x,lip-.079*w,z+.506*d,w*.39,w*.097,mats.mark);
  b.disc(x,y-h*.27,z+.505*d,w*.011,w*.007,0xb5ffc9,mats.lamp,true,12)
 }
 function clips(h){
  const shelf=batch(h.details);
  for(const side of [-1,1]){
   const x=2.18*side,c=side<0?0xdeb397:0x383944;
   chargingCase(shelf,x-side*.196,1.341,.156,.439,c);
   ear(shelf,x+.277*side,1.264,.32,.284,.27*side,c,c,false)
  }
  shelf.bake();
  const plinth=batch(h.hero);
  plinth.disc(0,1.139,.152,.327,.034,steel,mats.metal,false);
  plinth.disc(0,1.17,.152,.307,.032,0x82d5fa,mats.lamp,false);
  chargingCase(plinth,0,1.421,.061,.47,0x7b9cc3);
  plinth.bake();
  const pair=group(h.hero,0,1.587,.249);
  pair.name='FreeClip 2 · C bridge';
  const demo=batch(pair);
  ear(demo,-.633,.087,.016,.82,-.301,0x94b6dd,0x698dc3,true);
  ear(demo,.633,.083,.016,.82,.21,0xe2e8ee,0xc2cbd7,true);
  for(const s of [-1,1]){
   const x=s*.633+.146;
   demo.disc(x,-.209,-.008,.012,.42,steel,mats.metal,false,12);
   demo.disc(x,-.449,-.008,.099,.035,steel,mats.metal,false);
   demo.disc(x,-.429,-.008,.094,.009,0x98dbff,mats.lamp,false)
  }
  demo.bake();spun.push(u=>{pair.rotation.y=.236*sin(u*.816)});
 }
 // 156.9 x 152 mm across the open inner display, each half 4.2 mm thick,
 // enlarged 6.12x. Motion illustrates bending, not an internal CAD assembly.
 // https://consumer.huawei.com/cn/phones/mate-x8/
 function camera(b,x,y,z,s,large){
  const R=.179*s;
  const ring=(r,off,d,col,m=mats.metal)=>b.disc(x,y,z+off*s,r*s,d*s,col,m,true,large?72:24);
  ring(.185,.005,.018,0xd5b374);
  ring(.176,.018,.02,flint);
  ring(.166,.025,.008,0xb68d63);
  ring(.159,.031,.012,ebony,mats.silk);
  if(large){
   b.hoop(x,y,z+.032*s,.169*s,.006*s,0xe9c889);
   b.hoop(x,y,z+.018*s,.182*s,.004*s,0xffd8a8);
   for(let i=0;i<120;i++){
    const a=i*2*pi/120;
    b.brick(x+cos(a)*R,y+sin(a)*R,z+.019*s,.008*s,.0023*s,.003*s,i%4?0xc8ad89:0xfff2be,mats.metal,[0,0,a])
   }
   b.face(x,y,z+.039*s,.114*s,.049*s,mats.xmage)
  }
  for(const [i,j,r] of [[-.084,.066,.043],[.067,.085,.043],[.085,-.066,.047],[-.069,-.087,.029]]){
   const X=x+i*s,Y=y+j*s;
   b.disc(X,Y,z+.039*s,r*s,.01*s,0x46434a,mats.metal,true,large?36:18);
   b.disc(X,Y,z+.046*s,r*.91*s,.006*s,0x0c0e16,mats.silk,true,large?36:18);
   if(!large)continue;
   b.disc(X,Y,z+.051*s,r*.58*s,.006*s,0x142439,mats.silk);
   b.disc(X,Y,z+.055*s,r*.41*s,.004*s,0x0a1021,mats.silk);
   b.disc(X-r*.116*s,Y+r*.21*s,z+.058*s,.0038*s,.001*s,0xa5d3ff,mats.lamp,true,12);
   b.hoop(X,Y,z+.056*s,r*.536*s,.0014*s,0x587098)
  }
 }
 function finishedPhone(b,x,y,z,s,c,large){
  const w=.473*s,h=.96*s,d=.055*s;
  b.soft(x,y,z,w,h,d,.075*s,0xe2c08e,mats.metal,null,.007*s);
  b.soft(x,y,z+.492*d,w-.012*s,h-.012*s,.009*s,.072*s,c,mats.brocade);
  b.brick(x,y+.108*s,z+.615*d,w-.013*s,.006*s,.004*s,brass,mats.metal);
  const X=x-.016*s,Y=y+.263*s;
  camera(b,X,Y,z+.59*d,s,large);
  b.disc(x+.187*s,y+.34*s,z+.632*d,.019*s,.008*s,0xffefda,mats.lamp,true,24);
  if(large){
   b.face(x,y-.357*s,z+.654*d,w*.447,w*.085,mats.letters);
   for(const j of [-1,1])b.soft(x+w/2,y+.11*s*j,z,.008*s,.125*s,.017*s,.003*s,0xffcf99,mats.metal);
   b.disc(x-w*.477,y,z-.011*s,.0185*s,h*.844,0xf3d4ae,mats.metal,false)
  }
 }
 // One continuous OLED surface: retain the unfolded arc length as the two
 // leaves move. The chosen bend radius is an illustrative animation parameter.
 function display(root,leaves){
  const w=.455,h=.467,r=.047,k=.038,off=.005;
  const xs=[],uv=[],idx=[];
  for(let i=0;i<=9;i++)xs.push(-w+r*(1-cos(i*pi/18)));
  for(let i=-10;i<=10;i++)xs.push(i*k/10);
  for(let i=9;i>=0;i--)xs.push(w-r*(1-cos(i*pi/18)));
  xs.forEach((x,i)=>{
   const limit=h-r+Math.sqrt(max(0,r*r-max(0,abs(x)-w+r)**2));
   for(const s of [-1,1])uv.push(.5+x/(2*w),.5+s*limit/(2*h));
   if(i){const j=i*2;idx.push(j-2,j,j+1,j-2,j+1,j-1)}
  });
  const geo=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(xs.length*6),3).setUsage(T.DynamicDrawUsage);
  const shade=new T.BufferAttribute(new Float32Array(xs.length*6),3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(idx);geo.setAttribute('position',coords);geo.setAttribute('color',shade);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.boundingSphere=new T.Sphere(V(),.72);
  const o=mesh(root,geo,mats.screen);o.name='Mate X8 · flexible OLED';
  return a=>{
   const radius=k/a,ax=radius*sin(a),az=radius*(1-cos(a));
   leaves.forEach((leaf,i)=>{
    const s=i?1:-1;
    leaf.rotation.y=-s*a;
    leaf.position.set(s*(ax-k*cos(a)+off*sin(a)),0,az-k*sin(a)+off*(1-cos(a)))
   });
   for(let i=0;i<xs.length;i++){
    const x=xs[i],q=abs(x),b=min(k,q)/radius,s=Math.sign(x);
    const X=s*(radius*sin(b)+max(0,q-k)*cos(a)),Z=off+radius*(1-cos(b))+max(0,q-k)*sin(a);
    const tint=1-(1-cos(b))*.36-.12*a*max(0,1-q/k);
    for(let j=0;j<2;j++){
     coords.setXYZ(2*i+j,X,(uv[4*i+j*2+1]-.5)*2*h,Z);
     shade.setXYZ(2*i+j,tint,tint,tint)
    }
   }
   coords.needsUpdate=shade.needsUpdate=true
  }
 }
 function phones(h){
  const shelf=batch(h.details);
  for(const [x,s,c] of [[-2.37,.488,0x156660],[-2,.409,0xd45442],[1.99,.423,0x372a44],[2.374,.446,0xe8ddce]]){
   finishedPhone(shelf,x,1.139+.48*s,.26,s,c,false);
   shelf.soft(x,1.137,.242,.32,.166,.03,.045,steel,mats.metal,[-pi/2,0,0])
  }
  shelf.bake();
  const back=group(h.hero,.603,1.62,.228);back.name='Mate X8 · camera ring';
  const b=batch(back);finishedPhone(b,0,0,0,1,0xb72b1b,true);b.bake();
  const screen=group(h.hero,-.3,1.625,.065);
  const hinge=batch(screen);
  hinge.disc(0,0,-.025,.018,.923,brass,mats.metal,false,24);
  hinge.bake();
  const leaves=[];
  for(const sign of [-1,1]){
   const leaf=group(screen);
   leaf.name='Mate X8 · '+(sign>0?'right':'left');
   leaves.push(leaf);
   const b=batch(leaf),cx=sign*.2334;
   // The hinges carry the back shell and perimeter frame.
   b.soft(cx,0,-.0132,.4643,.96,.0258,.056,brass,mats.metal,null,.004);
   b.soft(cx,0,-.0005,.4644,.955,.005,.055,0x0b0a12,mats.silk);
   b.brick(sign*.025,0,-.011,.049,.957,.026,ebony,mats.silk);
   if(sign>0){
    b.disc(.408,.414,.005,.014,.002,ebony,mats.silk,true,24);
    b.disc(.408,.414,.007,.007,.003,0x152134,mats.silk,true,20);
    b.soft(cx,0,-.028,.453,.943,.006,.054,0x832b2c,mats.brocade)
   }else{
    b.soft(cx,0,-.028,.451,.941,.006,.054,ebony,mats.silk);
    b.soft(cx,0,-.032,.435,.921,.004,.048,0xffffff,mats.screen)
   }
   b.bake()
  }
  const flex=display(screen,leaves);
  const base=batch(h.hero);
  for(const x of [-.30,.608]){
   base.soft(x,1.133,.211,x>0?.54:1.004,.307,.03,.09,steel,mats.metal,[-pi/2,0,0])
  }
  base.bake();
  spun.push(u=>{
   const a=max(0,min(1,(1-cos(u*.82))*.718-.184));
   const bend=.036+1.057*a*a*(3-2*a);
   screen.rotation.y=.14*sin(u*.62)-.12;
   flex(bend);
   back.rotation.y=-.213+.332*sin(u*.709)
  })
 }
 // A circular housing with rounded shoulders. Profiles are radius and height.
 const profile=(rows,n=56)=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n);
 // X3 Pro. Sculpt the relief as radial folds with a soft, offset high point.
 // The cold/warm sweep changes the light on actual faces at varying heights.
 function ridge(parent,r,h,n,m){
  const p=[],i=[],rgb=[];
  for(let ring=0;ring<=m;ring++){
   for(let j=0;j<n;j++){
    const u=ring/m,a=2*pi*j/n,shift=a+.102*sin(8*u+3*a);
    const rib=.41*cos(8*shift)+.28*sin(17*shift+.31)+.18*cos(37*shift)+.13*sin(59*a);
    const radius=r*u*(1+.187*rib*sin(u*pi));
    const lean=u**1.34;
    const peak=clamp((1-u**.781)+sin(u*pi)*(.185*rib+.072*cos(2*a)+.05*sin(13*u+5*a)),0,1);
    const y=.042+(h-.042)*peak;
    p.push(radius*sin(a)-.039*(1-lean),y,radius*cos(a)-.023*(1-lean));
    const k=ring*n+j,v=ring*n+(j+1)%n;
    if(ring){i.push(k-n,k,v);if(ring>1)i.push(k-n,v,v-n)}
    const v0=.39+.52*peak+.084*rib;rgb.push(v0,v0,v0)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(i);g.computeVertexNormals();
  const snow=paint(0xffffff,{vertexColors:true,flatShading:true,roughness:.38,metalness:.13,envMap:mats.silk.envMap,envMapIntensity:.57});
  const peak=mesh(parent,g,snow);peak.name='X3 Pro · crystal ridges';
  return snow
 }
 function routers(h){
  const glass=mats.silk.clone();glass.transparent=true;glass.opacity=.136;glass.depthWrite=false;
  glass.roughness=.135;glass.metalness=.21;
  const H=1.023,R=H*123.2/(2*250.9),shell=.461;
  function model(parent,x,y,z,scale,side){
   const g=group(parent,x,y,z);g.scale.setScalar(scale);g.name='X3 Pro · 250.9 × 123.2';
   const b=batch(g),N=side?32:72;
   b.add(profile([[0,0],[R-.041,0],[R-.021,.01],[R-.007,.029],[R,.061],[R,shell-.003],[R-.006,shell],[0,shell]],N),mats.silk,0x38393d);
   b.disc(0,.014,0,R-.021,.016,0x171a22,mats.matte,false,N);
   b.hoop(0,shell-.008,0,R-.002,.0024,0xb99b79,mats.metal,[pi/2,0,0]);
   b.add(new T.CylinderGeometry(R,R,H-shell-.015,N,1,true),glass,0xcbedfc,0,(shell+H-.015)/2,0);
   b.add(profile([[0,H-.023],[R-.011,H-.023],[R,H-.018],[R,H-.008],[R-.007,H-.002],[R-.012,H],[0,H]],N),mats.metal,0x5a5652);
   b.hoop(0,H-.019,0,R-.003,.003,0xe4c798,mats.metal,[pi/2,0,0]);
   b.hoop(0,H-.002,0,R*.876,.002,0x242323,mats.silk,[pi/2,0,0]);
   if(!side)for(let j=0;j<132;j++){
    const a=j*pi/66;
    b.brick((R-.002)*sin(a),.059,(R-.002)*cos(a),.005,.052,.004,0x18181d,mats.matte,[0,a,0])
   }
   if(!side){
    for(const s of [-1,1]){
     const angle=s*1.372;
     b.brick(R*sin(angle),.734,R*cos(angle),.0032,.525,.0015,0xccdae3,mats.lamp,[0,angle,0])
    }
    for(let j=-1;j<=1;j++){
     const a=j*.329;
     b.brick(-R*sin(a),.174,-R*cos(a),.065,.054,.009,0x939399,mats.metal,[0,a,0]);
     b.brick((-R-.005)*sin(a),.174,(-R-.005)*cos(a),.058,.046,.009,ebony,mats.matte,[0,a,0]);
     b.brick((-R-.01)*sin(a),.189,(-R-.01)*cos(a),.041,.005,.004,j===1?0xf0b371:0x99c8dc,mats.metal,[0,a,0])
    }
   }
   b.face(0,.288,R+.003,.125,.026,mats.letters);
   b.bake();
   const snow=group(g,0,shell,0),sun=ridge(snow,R*.967,H-shell-.082,side?38:84,side?9:23);
   const glow=basic(0xffdbac),base=mesh(g,new T.CylinderGeometry(R*.972,R*.975,.047,N),glow,0,shell+.021,0);
   base.name='X3 Pro · alpenglow';
   return {g,sun,glow}
  }
  const mother=model(h.hero,0,1.142,.191,1,0);
  const tray=batch(h.hero);
  tray.disc(0,1.133,.191,.353,.019,0x34343b,mats.metal,false);
  tray.hoop(0,1.142,.191,.33,.005,0xffd793,mats.lamp,[pi/2,0,0]);
  for(const side of [-1,1]){
   const mini=model(h.details,2.18*side,1.126,.173,.637,side);
   mini.sun.color.setHex(side<0?0xb8e6ff:0xffb375);mini.sun.emissive.setHex(side<0?0x263f53:0x63341a);
   mini.glow.color.setHex(side<0?0xd1edff:0xffd07b);
   const x=side*.717;
   tray.soft(x,1.408,.036,.485,.166,.019,.038,brass,mats.metal);
   tray.face(x,1.41,.048,.456,.142,badge(side<0?'透明天线':'Wi-Fi 7+','#fff0ce',57,418,132));
   tray.brick(x,1.231,.035,.017,.223,.018,steel,mats.metal);
   tray.brick(x,1.13,.035,.243,.015,.134,steel,mats.metal)
  }
  tray.bake();
  const chill=C(0x8ac1ea),warm=C(0xffca70),shade=C(0x11263b),lit=C(0xa34b13);
  // Decorative arcs are outside the product. They do not count physical antennas.
  const arcs=batch(h.hero),flow=points(h.hero,'X3 Pro · signal',6,.018,0xffebbe);
  function wave(j,f){
   const s=j<3?-1:1,r=.126+.096*(j%3),a=1.84*(f-.5);
   return [s*(.464+r*cos(a)),1.802+r*sin(a),.187]
  }
  for(let j=0;j<6;j++){
   const arc=new T.CatmullRomCurve3(Array.from({length:15},(_,i)=>V(...wave(j,i/14))));
   arcs.add(new T.TubeGeometry(arc,18,.0052,5),mats.lamp,j%3?0xffcc80:0xffefbe)
  }
  arcs.bake();
  playback(h,8,f=>{
   const a=clamp(f*3.14,0,1)*clamp((1-f)*2.9,0,1),tint=a*a*(3-2*a);
   mother.g.rotation.y=-.139+.349*sin(2*pi*f);
   mother.sun.color.copy(chill).lerp(warm,tint);mother.sun.emissive.copy(shade).lerp(lit,tint);
   mother.glow.color.copy(chill).lerp(warm,tint);
   for(let j=0;j<6;j++){const u=(3*f+(2-j%3)*.202)%1;flow(j,...wave(j,u),sin(pi*u))}
  })
 }
 // WATCH 6, standard 46 mm. The face is a custom dial for the exhibition.
 // A swept band wraps behind the case. The side sensor turns towards the
 // camera half way through the cycle, independent of the moving hands.
 function watches(h){
  const radius=.327,depth=2*radius*10.9/46.4,screen=radius*38.1/46.4;
  const blue=0x7baace,gray=0x232a36;
  const dial=mapped(512,512,(c,w,h)=>{
   grad(c,w,h,['#18273c','#132b44','#184667','#103554']);
   for(let i=0;i<80;i++){
    c.strokeStyle=i%4?'#8ad9ff':'#e5fcfe';c.globalAlpha=.09+.09*sin(i*.13);
    c.lineWidth=i%3?1:2;c.beginPath();
    c.ellipse(327,408,282+i*3,94+2*i,-.63,0,2*pi);c.stroke()
   }
   c.globalAlpha=1;
   text(c,'H U A W E I',256,169,19,'#dbf8ff',600);
   text(c,'12',256,73,46,'#edffff',500);
   text(c,'3',438,256,46,'#edffff',500);
   text(c,'6',256,441,46,'#edffff',500);
   text(c,'9',74,256,46,'#edffff',500);
   text(c,'WATCH  6',256,339,21,'#d4f5ff',600)
  });
  function strap(b,rubber,fine){
   const path=[],n=fine?29:14;
   for(let j=0;j<=n;j++){
    const a=pi*j/n;
    path.push([.295+.176*sin(a),-.211+.189*cos(a)])
   }
   path.push([0,-.4],...path.slice().reverse().map(([y,z])=>[-y,z]));
   const p=[],idx=[],edge=[[-.141,-.009],[-.147,0],[-.141,.01],[-.104,.014],[.104,.014],[.141,.01],[.147,0],[.141,-.009]];
   for(let j=0;j<path.length;j++){
    const [Y,Z]=path[j],u=path[max(0,j-1)],v=path[min(path.length-1,j+1)];
    const theta=Math.atan2(v[1]-u[1],v[0]-u[0]);
    for(let k=0;k<edge.length;k++){
     const [x,r]=edge[k];
     p.push(x*(1+.06*clamp((Z+.18)*6,0,1)),Y-r*sin(theta),Z+r*cos(theta));
     const a=j*8+k,c=j*8+(k+1)%8;
     if(j)idx.push(a-8,c-8,a,c-8,c,a)
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
   b.add(g,mats.matte,rubber);
   for(let s of [-1,1]){
    b.brick(0,s*.298,-.029,.316,.047,.057,rubber,mats.matte);
    for(let e of [-1,1]){
     b.brick(e*.158,s*.269,-.024,.042,.081,.068,steel,mats.metal,[0,0,e*s*.237]);
     b.add(new T.CylinderGeometry(.022,.022,.013,16),mats.metal,0xe3e6f1,e*.167,s*.292,-.022,1,1,1,[0,0,pi/2])
    }
   }
   if(!fine)return;
   for(let e of [-1,1]){
    for(let j=0;j<12;j++){
     const a=pi*j/24+.06;
     b.brick(0,e*(.295+.181*sin(a)),-.211+.203*cos(a),.227,.002,.002,0x8db7d8,mats.matte,[-e*a,0,0])
    }
   }
   b.brick(0,-.07,-.424,.309,.059,.045,rubber,mats.matte);
   for(let i=0;i<5;i++)b.brick(0,.046+.048*i,-.386,.039,.012,.002,0x304965,mats.matte)
  }
  function model(parent,x,y,z,size,rubber,fine){
   const g=group(parent,x,y,z);g.name='WATCH 6 · 46 mm';g.scale.setScalar(size);
   const b=batch(g),body=rubber===gray?0x454854:0xc8d1d8,N=fine?72:36;
   strap(b,rubber,fine);
   const face=depth*.5-.009;
   b.add(profile([[0,-depth*.5],[.263,-depth*.5],[.299,-.058],[.319,-.037],[radius,-.007],[.326,.02],[.316,.042],[.304,.054],[.287,.057],[0,.057]],N),mats.metal,body,0,0,0,1,1,1,[pi/2,0,0]);
   b.disc(0,0,-depth*.5,.258,.015,0x17202a,mats.silk,true,N);
   b.disc(0,0,.056,.295,.016,ebony,mats.silk,true,N);
   b.hoop(0,0,.048,.299,.006,body,mats.metal);
   b.disc(0,0,face,screen,.003,0xffffff,dial,true,N);
   for(let j=0;j<60;j++){
    const a=j*pi/30,m=j%5===0,r=m?.238:.247;
    b.brick(r*sin(a),r*cos(a),face+.0028,m?.008:.002,m?.028:.011,.0018,m?0xe7fcff:0x77add6,mats.lamp,[0,0,-a])
   }
   b.hoop(0,0,face+.002,.264,.0025,0x72c4e7,mats.lamp);
   // Three elements along the right flank. The crown's shaft is radial.
   const a=.414,s=sin(a),c=cos(a);
   for(let [r,d,l,tint] of [[.048,.041,.329,body],[.053,.041,.354,body],[.045,.005,.376,0x637587],[.038,.004,.38,body]]){
    b.add(new T.CylinderGeometry(r,r,d,24),mats.metal,tint,c*l,s*l,.002,1,1,1,[0,0,a-pi/2])
   }
   if(fine)for(let j=0;j<36;j++){
    const p=j*pi/18,z=.053*cos(p),y=.053*sin(p);
    b.brick(.354*c-s*y,.354*s+c*y,.002+z,.035,.003,.003,0x61798a,mats.metal,[0,0,a])
   }
   b.soft(.328,0,0,.049,.155,.011,.024,body,mats.metal,[0,pi/2,0]);
   b.soft(.334,0,0,.039,.135,.006,.019,0x151c24,mats.silk,[0,pi/2,0]);
   b.soft(.335*c,-.335*s,.002,.043,.104,.019,.021,body,mats.metal,[a,pi/2,0]);
   if(fine){
    b.hoop(0,0,.063,.288,.002,0x88a3c8,mats.metal);
    const lens=mats.silk.clone();lens.transparent=true;lens.opacity=.081;lens.depthWrite=false;
    b.add(profile([[.294,.052],[.29,.064],[.272,.073],[.23,.077],[.155,.081],[0,.084]],N),lens,0xbbe0ff,0,0,0,1,1,1,[pi/2,0,0])
   }
   for(const [a,length] of [[pi/3,.211],[-pi*.302,.168]]){
    const p=length*.44;
    b.brick(p*sin(a),p*cos(a),face+.005,.014,length,.002,0xeefaff,mats.lamp,[0,0,-a])
   }
   b.disc(0,0,face+.01,.014,.009,0xfead63,mats.lamp);
   b.bake();return g
  }
  const primary=model(h.hero,0,1.618,.334,1,blue,true);
  for(const s of [-1,1]){
   const mini=model(h.details,2.18*s,1.453,.267,.687,s<0?blue:gray,false);
   mini.rotation.y=-s*.52
  }
  const anchor=batch(h.hero);
  deck(anchor,0,1.141,.147,.512,.032,.581,0x86ddda);
  for(const se of [-1,1]){
   const x=se*.742;
   anchor.brick(x,1.289,.025,.023,.347,.018,steel,mats.metal);
   anchor.brick(x,1.129,.025,.263,.012,.142,steel,mats.metal);
   anchor.soft(x,1.532,.053,.469,.201,.04,.053,steel,mats.metal);
   anchor.face(x,1.531,.075,.439,.164,badge(se<0?'天青蓝':'X-TAP','#cefffa',62,343,128))
  }
  anchor.bake();
  const needle=group(primary,0,0,depth/2+.001),hand=batch(needle);
  hand.brick(0,.092,0,.004,.269,.002,0xffad60,mats.lamp);hand.disc(0,0,.004,.011,.006,0xffb76e,mats.lamp);hand.bake();
  const orbit=points(primary,'WATCH 6 · wake',12,.0086,0xabf8ff);
  playback(h,10,f=>{
   const n=clamp(f*8.1,0,1)*clamp((1-f)*10,0,1);
   dial.color.setScalar(.12+.88*n);
   primary.rotation.y=-.041-.94*sin(f*pi)**4;
   needle.rotation.z=-pi*(.77+f/3);
   for(let j=0;j<12;j++){
    const p=2*pi*(f*2-j*.011);
    orbit(j,.26*sin(p),.26*cos(p),.075,(1-j/12)*n)
   }
  })
 }
 // For model and photo sources, see booths-refs.md. The brightly coloured
 // routes are animated diagrams and do not pretend to be physical wiring.
 const startAt=new Map();
 function pulse(id){
  if(!['storage','ascend','harmony','router','watch'].includes(id))return false;
  startAt.set(id,t);return true
 }
 function playback(h,seconds,fn){
  pulse(h.item.id);
  spun.push(now=>{
   if(h.hero.visible)fn(((now-startAt.get(h.item.id))%seconds+seconds)%seconds/seconds)
  })
 }
 function strip(b,x0,y0,x1,y1,z,w,c,m=mats.lamp){
  b.brick((x0+x1)*.5,(y0+y1)*.5,z,Math.hypot(x1-x0,y1-y0)+w*.22,w,w,c,m,[0,0,Math.atan2(y1-y0,x1-x0)])
 }
 function badge(words,tint='#9beaff',size=48,width=512,height=112){
  return mapped(width,height,(c,w,h)=>{
   grad(c,w,h,['#0b1423','#182b3e','#0c1627']);
   text(c,words,w*.5,h*.47,size,tint,600,'center',w*.92)
  })
 }
 function logo(){
  if(!mats.logo){
   mats.logo=mapped(256,64,(c,w,h)=>text(c,'HUAWEI',128,30,53,'#fafcff',700));mats.logo.alphaTest=.28
  }
  return mats.logo
 }
 function deck(b,x,y,z,w,h,d,light){
  b.soft(x,y,z,w,d,h,.041,0x2b3647,mats.matte,[-pi/2,0,0]);
  b.brick(x,y+h*.38,z+d*.498,w*.954,.008,.005,light,mats.lamp)
 }
 function points(parent,name,count,r,color){
  const bulb=new T.InstancedMesh(new T.SphereGeometry(r,10,7),basic(0xffffff),count);
  bulb.name=name;bulb.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // The containing exhibit already has distance culling. A moving point light
  // may otherwise inherit a stale bounding sphere on the first frame.
  bulb.frustumCulled=false;
  const m=new T.Matrix4();
  for(let j=0;j<count;j++)bulb.setColorAt(j,C(color));
  parent.add(bulb);
  return (j,x,y,z,a)=>{
   bulb.setMatrixAt(j,m.makeScale(a,a,a).setPosition(x,y,z));
   if(j===count-1)bulb.instanceMatrix.needsUpdate=true
  }
 }
 // The cabinet and enclosure are separate scale models, not a proposed BOM.
 // The bright trim is geometry and the four vertically joined diamonds have
 // shallow alternating facets, as seen in the launch imagery.
 function cabinet(b,x,y,z,size){
  const h=size,w=.3*size,d=.6*size,Z=z+d/2;
  b.brick(x,y+h*.5,z,w,h,d,0x202835,mats.matte);
  b.brick(x,y+h*.50,Z+.002,w*.982,h*.989,.009,0x0e141f,mats.silk);
  for(let s of [-1,1]){
   b.brick(x+s*w*.493,y+h*.5,Z,.007,h*.994,.017,0x627082,mats.metal);
   for(const q of [-1,1])b.brick(x+s*w*.387,y+.006,z+q*d*.426,w*.106,.012,d*.142,flint,mats.matte)
  }
  const p=[],ids=[],uv=[];
  for(let row=0;row<4;row++){
   const Y=y+h*(1-(row+.5)/4);
   for(let s of [-1,1])for(let j of [-1,1]){
    const X=x+s*w*.473,B=Y+j*h*.122,i=p.length/3;
    p.push(x,B,Z+.009,X,Y,Z+.009,X,B,Z+.016);
    uv.push(0,0,1,0,0,1);
    if(s*j>0)ids.push(i,i+1,i+2);else ids.push(i,i+2,i+1);
    strip(b,x,B,X,Y,Z+.012,.0037,0xe1eff8,mats.metal)
   }
   for(let j=-5;j<=5;j++){
    const len=(1-abs(j)/6)*w*.887;
    b.brick(x,Y+j*h*.019,Z+.008,len,.002,.0025,0x313741,mats.matte)
   }
  }
  const facets=new T.BufferGeometry();
  facets.setAttribute('position',new T.Float32BufferAttribute(p,3));facets.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  facets.setIndex(ids);facets.computeVertexNormals();b.add(facets,mats.metal,0x323843);
  b.face(x,y+h*.874,Z+.018,w*.41,w*.096,logo());
  b.brick(x-w*.436,y+h*.487,Z+.02,w*.084,h*.13,.011,0x111119,mats.silk);
  b.brick(x-w*.43,y+h*.492,Z+.029,w*.021,h*.088,.008,steel,mats.metal)
 }
 function controller(b,x,y,z,w){
  const h=w*175/447,d=w*865/447,Z=z+d*.5;
  b.soft(x,y,z,w,h,d,.012,0x485364,mats.metal,null,.009);
  b.soft(x,y,Z,w*1.004,h,.029,.012,0x121c29,mats.matte);
  for(let j=0;j<3;j++){
   const mid=x+(j-1)*w*.301;
   for(let i=0;i<4;i++)for(let side of [-1,1])for(let end of [-1,1]){
    strip(b,mid,y+side*h*(.424-i*.066),mid+end*w*(.146-i*.022),y,Z+.019,.005,i%2?0x6d7682:0x343d48,mats.metal)
   }
  }
  b.brick(x,y,Z+.026,w*.216,h*.176,.012,0x10131d,mats.matte);
  b.face(x,y,Z+.034,w*.173,w*.046,logo());
  b.brick(x+w*.47,y,Z+.02,.009,h*.79,.008,0xe74346,mats.lamp);
  for(let j=-1;j<=1;j++)b.brick(x-w*.467,y+h*.103*j,Z+.02,.008,.008,.008,0x81eaca,mats.lamp)
 }
 // Retractable teaching board. A single symbol stands in for each functional
 // role. These lifted packages are not part counts, socket positions or pinouts.
 function collaborationPlate(h,storage){
  const base=group(h.hero,0,1.627,.783),frame=batch(base);
  base.name=(storage?'Dorado':'Atlas')+' · teaching board';
  const tint=storage?0x78f6d6:0xa1d9ff,accent=storage?0x206459:0x53559c;
  const labels=storage?['I/O 卡','控制器','NVMe SSD']:['昇腾 950DT','灵衢互联','昇腾 950DT'];
  const title=storage?'FlashLink®    /    盘、控、卡协同示意':'灵衢互联    /    NPU 协同示意';
  const pane=mapped(1024,433,(c,w,h)=>{
   grad(c,w,h,storage?['#0a2631','#0b4c56','#081f2f']:['#15193d','#353471','#111731']);
   text(c,title,w*.5,51,47,'#edfaff',600);
   c.fillStyle=storage?'#71dccc':'#8edfff';c.fillRect(33,98,w-66,2);
   for(let i=0;i<3;i++)text(c,labels[i],w*.5+(i-1)*335,334,41,'#dffbff',600);
   text(c,'功能关系示意，元件布局与数量经过简化',w*.5,396,24,'#bbd1e1')
  });
  frame.soft(0,0,0,1.594,.687,.033,.048,steel,mats.metal);
  frame.face(0,0,.019,1.556,.655,pane);
  const slot=batch(h.hero);
  slot.brick(0,1.036,.827,1.734,.131,.151,0x243143,mats.matte);
  slot.brick(0,1.103,.806,1.637,.006,.114,ebony,mats.silk);
  slot.brick(0,1.053,.903,1.594,.006,.006,tint,mats.lamp);slot.bake();
  for(let s of [-1,1])frame.brick(s*.689,-.456,-.007,.035,.262,.032,steel,mats.metal);
  const pieces=[];
  for(let j=0;j<3;j++){
   const x=(j-1)*.51;
   const panel=group(base,x,.008,.032),b=batch(panel);
   panel.name=labels[j]+' · diagram';
   b.soft(0,0,0,.292,.244,.019,.019,accent,mats.matte);
   for(const s of [-1,1]){
    for(let k=-3;k<=3;k++){
     const y=.023*k;
     const d=abs(k)*.007;
     strip(b,s*.051,y*.75,s*(.079+d),y,.012,.0036,0xd8c388,mats.metal);
     strip(b,s*(.079+d),y,s*.127,y,.012,.0036,0xd8c388,mats.metal);
     b.brick(s*.128,y,.014,.006,.007,.003,0xffde93,mats.metal)
    }
    for(let t of [-1,1])b.disc(s*.127,.099*t,.011,.0075,.004,steel,mats.metal,true,8)
   }
   for(let n=-7;n<=7;n++)b.brick(n*.013,-.106,.011,.009,.032,.003,0xe4bd72,mats.metal);
   b.bake();
   const chip=group(panel,0,.005,.023),module=batch(chip);
   // Each moving package bears a pictogram for its role.
   module.brick(0,0,0,.147,.137,.019,0x121b27,mats.silk);
   module.soft(0,0,.013,.113,.108,.011,.012,steel,mats.metal);
   module.brick(0,0,.021,.088,.079,.005,storage?0x276668:0x41568d,mats.silk);
   if(storage&&j===2){
    for(let p=0;p<3;p++)module.brick(0,.014*p-.014,.026+p*.005,.051,.009,.005,tint,mats.lamp)
   }else if(storage&&!j){
    for(const s of [-1,1]){
     strip(module,-.026,.012*s,.026,.012*s,.027,.005,tint);
     for(const d of [-1,1])strip(module,.026*s,.012*s,.014*s,.012*s+.009*d,.027,.005,tint)
    }
   }else if(!storage&&j===1){
    for(const s of [-1,1]){
     strip(module,-.024,.023*s,.024,-.023*s,.028,.004,tint);
     for(const e of [-1,1])module.disc(e*.025,.024*s,.028,.008,.005,0xacfff5,mats.lamp,true,8)
    }
   }else{
    module.brick(0,0,.026,.051,.048,.004,tint,mats.lamp);
    for(let p=-1;p<=1;p++)for(let s of [-1,1]){
     module.brick(.032*s,.014*p,.026,.009,.005,.002,brass,mats.metal);
     module.brick(.014*p,.03*s,.026,.005,.008,.002,brass,mats.metal)
    }
   }
   module.bake();pieces.push({panel,chip})
  }
  const tracks=[];
  for(let j=0;j<2;j++)for(const s of [-1,1]){
   const x=(j-1)*.51+.131;
   const path=u=>[x+.248*u,.012+s*(.023+.027*sin(pi*u)),.044+.041*sin(pi*u)];
   const line=new T.CatmullRomCurve3(Array.from({length:13},(_,n)=>V(...path(n/12))));
   frame.add(new T.TubeGeometry(line,16,.0043,5),mats.lamp,tint);
   tracks.push(path)
  }
  frame.bake();
  const pointsOnBoard=points(base,base.name+' · links',4,.0114,0xffe28f);
  // Slide into the front lip between demonstrations. The equipment is fully
  // visible for most of each cycle and the diagram can be replayed on demand.
  playback(h,13,f=>{
   const v=clamp((f-.034)*16,0,1)*clamp((.417-f)*16,0,1),a=v*v*(3-2*v);
   const lift=clamp((a-.63)/.37,0,1);
   base.visible=a>.002;
   base.position.y=.749+a*.922;
   base.position.z=.746+lift*.037;
   for(let j=0;j<3;j++){
    const {panel,chip}=pieces[j],q=sin(6*pi*f-.88*j);
    panel.rotation.y=((1-j)*.124+q*.056)*lift;
    chip.position.z=.018+lift*(.057+.033*q);
    chip.rotation.y=((1-j)*.159+q*.263)*lift
   }
   for(let j=0;j<tracks.length;j++){
    const u=(f*8+j*.13)%1;
    pointsOnBoard(j,...tracks[j](j%2?1-u:u),min(1,sin(pi*u)*6))
   }
  })
 }
 function dorado(h){
  collaborationPlate(h,true);
  const body=group(h.hero,-.698,1.154,.137);body.name='Dorado 8000 · 2000 × 600 × 1200';
  const rack=batch(body);cabinet(rack,0,0,0,1.058);rack.bake();
  const b=batch(h.hero),mint=0x7bf6df;
  deck(b,-.698,1.138,.139,.634,.032,.842,mint);
  const engine=group(h.hero,.325,1.451,.117);engine.name='Dorado · 175 × 447 × 865';
  const model=batch(engine);controller(model,0,0,0,.527);model.bake();
  deck(b,.325,1.215,.148,.657,.186,1.123,mint);
  for(const sign of [-1,1])b.brick(.325+sign*.231,1.347,.103,.026,.113,.902,steel,mats.metal);
  b.face(.325,1.216,.713,.462,.099,badge('控制框','#c7fff3',72));
  const end=.325,top=2.009,base=1.574,lines=[];
  for(const [i,label] of ['块 · FC','文件 · NFS','对象 · S3'].entries()){
   const from=end+(i-1)*.385;
   const y=top-.079,at=base+.078;
   b.soft(from,top,.213,.373,.164,.054,.024,0x33666c,mats.metal);
   b.face(from,top,.242,.344,.111,badge(label,'#e3fff8',69,416,133));
   b.brick(from,(top+1.137)/2,-.016,.012,top-1.137,.013,steel,mats.metal);
   b.brick(from,top,.094,.014,.011,.218,steel,mats.metal);
   const f=u=>[from+(end-from)*u*u*(3-2*u),y-(y-at)*u,.221];
   lines.push(f);
   const line=new T.CatmullRomCurve3(Array.from({length:12},(_,k)=>V(...f(k/11))));
   b.add(new T.TubeGeometry(line,16,.004,6),mats.lamp,0x4bb5b2)
  }
  b.brick(end,base+.035,.221,.018,.086,.018,mint,mats.lamp);
  b.face(-.7,1.153,.572,.52,.079,badge('系统柜','#cefffb',72));
  b.bake();
  const wings=batch(h.details);
  for(const [side,cap] of [[-1,'NVMe SSD'],[1,'100G RDMA']]){
   const x=side*2.18;
   wings.soft(x,1.378,.097,1.074,.489,.055,.045,0x357578,mats.metal);
   wings.face(x,1.395,.131,.969,.222,badge(cap,'#9dfaff',63));
   for(let j=0;j<5;j++){
    const i=x+(j-2)*.17;
    wings.brick(i,1.181,.159,.12,.089,.109,0x202433);
    wings.brick(i,1.201,.218,.061,.008,.005,mint,mats.lamp)
   }
  }
  wings.bake();
  const pulseDot=points(h.hero,'Dorado · protocol flow',3,.023,0xe5fff6);
  playback(h,5.8,f=>{
   body.rotation.y=.247+.105*sin(f*2*pi);
   for(let i=0;i<3;i++){
    const u=(f*2+i/3)%1;pulseDot(i,...lines[i](u),min(1,5*sin(u*pi)))
   }
  })
 }
 // WAIC 2026 front elevation. The count and cabinet proportions use the
 // HUAWEI Ascend specification, not the earlier A3's 47U configuration.
 function atlas(h){
  collaborationPlate(h,false);
  const pod=group(h.hero,0,1.386,.117);pod.name='Atlas 950 · 8 + 4 + 8';
  const b=batch(pod),spacer=.104,faces=[];
  for(const interconnect of [false,true]){
   faces.push(mapped(120,448,(c,w,h)=>{
    c.fillStyle='#0b121c';c.fillRect(0,0,w,h);
    if(interconnect){
     for(let j=0;j<8;j++){
      const x=9+14*j;
      c.strokeStyle=j%3?'#65222e':'#371222';c.lineWidth=3;
      c.beginPath();c.moveTo(x,16);c.bezierCurveTo(x+12,126,x-17,304,x,422);c.stroke()
     }
    }else{
     for(let j=0;j<64;j++){
      c.fillStyle=j%4?'#1c2530':'#344150';c.fillRect(5,j*7,w-10,j%4?2:3)
     }
     for(const y of [110,226])for(const x of [7,70]){
      c.fillStyle='#b0bec4';c.fillRect(x,y,43,99);
      for(let j=0;j<16;j++){
       c.fillStyle='#1e303e';c.fillRect(x+2,y+3+j*6,39,3);
       c.fillStyle='#607583';c.fillRect(x+2,y+3+j*6,39,1)
      }
      c.fillStyle='#edf4ff';c.fillRect(x,y,1.5,99);
      c.fillStyle='#485562';c.fillRect(54,y,11,99)
     }
     c.fillStyle='#091323';c.fillRect(2,435,116,8)
    }
    c.fillStyle='#343c51';c.fillRect(0,0,3,448);c.fillRect(117,0,3,448)
   }))
  }
  function one(b,x,width,sw,large){
   const H=width*2250/600,D=width*1400/600;
   b.brick(x,H/2,0,width*.996,H,D,sw?0x0c101a:0x171f2c,mats.matte);
   b.face(x,H*.495,D*.5+.001,width*.974,H*.968,faces[+sw]);
   b.brick(x,H*.97,D*.5+.004,width*.998,H*.057,.009,0x142047,mats.matte);
   b.brick(x,.006,D*.5+.004,width*.965,.006,.01,0xe7f4ff,mats.lamp);
   if(large){
    if(sw)for(let j=-3;j<=3;j++){
     b.brick(x+width*.12*j,H*.496,D*.5+.007,width*.017,H*.81,.009,0x80111d,mats.silk)
    }
    else for(let j of [-1,1])for(const y of [.25,.523]){
     b.brick(x,H*y,D*.5+.007,width*.95,H*.012,.014,steel,mats.metal);
     b.brick(x+j*width*.408,H*(y+.163),D*.5+.008,width*.022,H*.016,.007,0xb4efea,mats.lamp)
    }
   }
  }
  for(let j=0;j<20;j++)one(b,(j-9.5)*spacer,spacer,j>=8&&j<12,false);
  const y=.404,D=spacer*1400/1200;
  const positions=[[-6.0,8,'计算柜  ×  8'],[0,4,'灵衢互联柜  ×  4'],[6.0,8,'计算柜  ×  8']];
  for(const [col,width,txt] of positions){
   const x=col*spacer,w=spacer*width-.005;
   b.brick(x,y,D,w,.055,.026,0x112043,mats.matte);
   b.face(x,y,D+.014,w,.052,badge(txt,'#ecf6ff',41,624,76));
   b.brick(x,.004,D+.014,w,.006,.008,col?0x90edff:0xffb189,mats.lamp)
  }
  b.bake();
  const deckkit=batch(h.hero);
  deck(deckkit,0,1.254,.108,2.238,.264,.588,0x9bdfff);
  deckkit.face(0,1.251,.405,1.898,.181,mapped(1024,104,(c,w,h)=>{
   c.fillStyle='#0b1426';c.fillRect(0,0,w,h);
   text(c,'1 024 卡    /    256 TB 统一内存编址空间',512,48,42,'#def3ff',500)
  }));
  // The moving dots are a labelled teaching illustration, not a cable diagram.
  const paths=[];
  for(let i=0;i<16;i++){
   const side=i<8?-1:1,n=i%8;
   const x=side*(2.5+n)*spacer,X=side*(.5+n%2)*spacer;
   const arc=u=>[x+(X-x)*u,1.836+sin(pi*u)*(.101+n*.04),.196];
   paths.push(arc);
   const path=new T.CatmullRomCurve3(Array.from({length:12},(_,j)=>V(...arc(j/11))));
   deckkit.add(new T.TubeGeometry(path,20,.0028,5),mats.lamp,n%2?0x726695:0x588cb6)
  }
  deckkit.bake();
  const w=batch(h.details);
  for(const s of [-1,1]){
   const panel=group(h.details,2.18*s,1.143,.08);panel.rotation.y=-s*.33;
   const giant=batch(panel);one(giant,0,.238,s===1,true);giant.bake();
   w.brick(s*2.18,1.133,.106,.583,.027,.674,flint);
   w.face(s*2.18,1.175,.461,.548,.103,badge(s===1?'灵衢互联柜':'计算柜','#c2ffff',67))
  }
  w.bake();
  const dot=points(h.hero,'Atlas · UnifiedBus',16,.0134,0xc8faff);
  playback(h,5,f=>{
   for(let i=0;i<16;i++){
    const u=(2*f+i*.071)%1;dot(i,...paths[i](u),min(1,sin(pi*u)*8))
   }
  })
 }
 // The pop-up is fictional. The 24 November announcement counts devices
 // (phones, tablets and PCs), not people, accounts or shipments.
 // https://www.huawei.com/cn/news/2026/11/harmonyos-system
 function outdoorRun(shell,support,item){
  const headline='鸿蒙操作系统终端设备数突破1亿台';
  const scope='搭载 HarmonyOS 5 / 6 / 7 的手机、平板、电脑';
  const date='2026 年 11 月 24 日公布';
  const flag=mapped(1152,236,(c,w,h)=>{
   grad(c,w,h,['#ad001c','#e51026','#d9001b','#f8192b','#b5001a']);
   // Folded and stitched hems, reinforced eyelets and a subtle textile weave.
   c.fillStyle='#ffac8313';
   for(let i=3;i<w;i+=4)c.fillRect(i,0,1,h);
   c.fillStyle='#51031814';
   for(let i=4;i<h;i+=4)c.fillRect(0,i,w,1);
   c.strokeStyle='#ffd2a566';c.lineWidth=1.2;
   c.strokeRect(8,8,w-16,h-16);
   c.setLineDash([4,4]);c.strokeStyle='#6209188a';c.strokeRect(14,14,w-28,h-28);c.setLineDash([]);
   for(const x of [22,w-22])for(const y of [22,h*.5,h-22]){
    c.beginPath();c.arc(x,y,6.2,0,pi*2);c.fillStyle='#6e211b';c.fill();
    c.strokeStyle='#ffd9ae';c.lineWidth=3;c.stroke()
   }
   c.shadowColor='#6d102855';c.shadowOffsetY=3;c.shadowBlur=2;
   text(c,headline,w*.5,96,69,'#fffdf1',800,'center',1050);
   c.shadowBlur=c.shadowOffsetY=0;
   text(c,scope,658,173,30,'#fff6dd',600,'right',592);
   c.fillStyle='#ffddb2';c.fillRect(682,157,2,33);
   text(c,date,706,173,30,'#fff6dd',600,'left',391)
  });
  // One deformable textile with independently wound and printed faces.
  // Sharing the same wind field avoids a mirrored headline from the lake.
  const nx=56,ny=9,N=(nx+1)*(ny+1),uv=[],idx=[],g=new T.BufferGeometry();
  const attr=()=>new T.BufferAttribute(new Float32Array(6*N),3).setUsage(T.DynamicDrawUsage);
  const pos=attr(),dye=attr();
  for(let side=0;side<2;side++)for(let iy=0;iy<=ny;iy++)for(let ix=0;ix<=nx;ix++){
   const u=ix/nx,v=iy/ny;
   uv.push(side?1-u:u,v);
   if(ix===nx||iy===ny)continue;
   const i=side*N+iy*(nx+1)+ix,j=i+nx+1;
   if(side)idx.push(i,j,i+1,j,j+1,i+1);else idx.push(i,i+1,j,j,i+1,j+1)
  }
  g.setAttribute('position',pos);g.setAttribute('color',dye);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const drape=mesh(shell,g,flag,0,4.25,-.425);
  drape.name='HarmonyOS · red banner';drape.userData={headline,date,scope,columns:nx,rows:ny};
  let last=-1;
  function breeze(now){
   if(last>=0&&(!shell.parent.visible||now-last<.04))return;
   last=now;
   for(let ix=0;ix<=nx;ix++){
    const u=ix/nx,weight=4*u*(1-u),x=(u-.5)*8.16;
    for(let iy=0;iy<=ny;iy++){
     const q=iy/ny,k=iy*(nx+1)+ix,w=weight*(1-.56*q);
     const fold=u*10.34-1.83*now+.79*q,ripple=32*u+.87*now+1.51*q;
     const z=w*(.103+.083*sin(fold)+.024*sin(ripple));
     const y=(q-.5)*1.67-weight*(.153+.037*(1-q))+.026*w*cos(fold);
     const tint=w*(.112*cos(fold)+.108*cos(ripple));
     for(let s=0;s<2;s++){
      const side=s?-1:1,value=.96+side*tint;
      pos.setXYZ(s*N+k,x,y,z+side*.006);
      dye.setXYZ(s*N+k,value,value,value)
     }
    }
   }
   pos.needsUpdate=dye.needsUpdate=true
  }
  breeze(0);g.computeBoundingSphere();g.boundingSphere.radius+=.16;spun.push(breeze);
  const wing=mapped(384,640,(c,w,h)=>{
   grad(c,w,h,['#ab001a','#e80120','#be0319']);
   text(c,'鸿蒙',192,149,122,'#fff9eb',700);
   c.fillStyle='#ffd490';c.fillRect(75,253,234,2);
   text(c,'1 亿台',192,365,94,'#ffe3ac',650);
   text(c,'HarmonyOS',192,559,49,'#fffdf1',500)
  });
  for(const s of [-1,1]){
   const x=s*4.30,z=-.425;
   // Weighted transport feet, pin-jointed aluminium truss and stage lamps.
   support.brick(x,.107,z,.60,.191,.81,flint);
   support.brick(x,.211,z,.55,.041,.71,steel,mats.metal);
   for(let i of [-1,1])support.disc(x+i*.089,2.712,z,.034,5.004,steel,mats.metal,false,10);
   for(let i=0;i<15;i++)strip(support,x-.088,.26+i*.323,x+.088,.574+i*.323,z,.019,steel,mats.metal);
   for(let i of [0,1,2]){
    let y=3.57+i*.68;
    support.brick(s*4.074,y,z,.309,.025,.034,0xfff1d3);
    support.disc(s*4.211,y,z,.049,.066,ebony,mats.matte,false,9)
   }
   support.brick(x,5.187,z,.27,.115,.21,flint);
   support.brick(x,5.254,z,.27,.025,.21,0xffe4aa,mats.lamp);
   const depth=.098;
   support.brick(x,2.053,z,.043,1.99,.042,steel,mats.metal);
   for(let y of [1.087,3.016])support.brick(x,y,depth,.048,.044,1.244,steel,mats.metal);
   for(let side of [-1,1])support.face(x+side*.012,2.052,depth,1.116,1.903,wing,[0,side*pi*.5,0]);
   block(item.x-2.2+depth,item.z-x,1.35,.607,5.27)
  }
  support.brick(0,5.191,-.425,8.55,.077,.081,steel,mats.metal);
  for(const x of [-3.6,-2.48,-1.32,0,1.32,2.48,3.60]){
   support.brick(x,5.187,-.246,.066,.062,.378,flint);
   support.brick(x,5.146,-.076,.223,.089,.159,flint,mats.matte,[-.52,0,0]);
   support.brick(x,5.093,-.041,.197,.008,.12,0xfff2cb,mats.lamp,[-.52,0,0])
  }
 }
 function lakeside(item){
  const o=group(district,item.x-2.2,0,item.z);o.rotation.y=pi/2;
  const shell=group(o),details=group(o),hero=group(o);
  o.name='双拱桥 · '+item.name;shell.name='Pavilion';details.name='Samples';hero.name='Demonstrator';
  const b=batch(shell,true),paving=batch(o),red=0xb70016;
  outdoorRun(shell,b,item);
  // Thin rubber edging around a flush woven runner keeps the approach open.
  paving.soft(0,-.054,.862,9.897,5.269,.134,.134,0xded9cc,mats.matte,[-pi/2,0,0]);
  paving.brick(0,.014,1.731,5.82,.006,3.399,red);
  for(const s of [-1,1]){
   paving.brick(s*2.846,.019,1.733,.016,.005,3.399,0xffd796);
   paving.brick(s*4.84,.016,.868,.021,.007,5.096,0x948373,mats.metal)
  }
  paving.bake();
  // Freestanding white product island with a pinstriped skirt and
  // a backlit front. Visitors can approach the actual devices on foot.
  deck(b,0,.111,0,4.926,.172,1.417,0xffebb8);
  b.soft(0,.634,0,4.53,1.201,.878,.241,chalk,mats.matte,[-pi/2,0,0]);
  b.soft(0,1.053,0,4.799,1.341,.063,.275,brass,mats.metal,[-pi/2,0,0]);
  b.soft(0,1.117,0,4.86,1.387,.063,.293,chalk,mats.matte,[-pi/2,0,0]);
  const panel=mapped(1024,230,(c,w,h)=>{
   grad(c,w,h,['#f3f0e9','#fffefb','#e9e9e7']);
   text(c,'HarmonyOS',w*.5,73,111,'#20242c',600);
   text(c,'鸿 蒙 终 端 体 验 区',w*.5,175,49,'#bf071e',600)
  });
  for(let s of [-1,1]){
   b.face(0,.622,s*.603,2.345,.527,panel,[0,s<0?pi:0,0]);
   for(let i=0;i<14;i++)b.brick(s*(1.266+.054*i),.619,.605,.025,.812,.022,0xd6d3cc);
   b.brick(s*1.792,1.151,0,.58,.014,.912,0xdddedc);
   const tag=mapped(384,236,(c,w,h)=>{
    grad(c,w,h,['#c8111c','#a40115']);
    text(c,s<0?'05  鸿蒙':'1 亿台',w/2,85,76,'#fff8e9',700);
    text(c,s<0?'终端体验区':'2026.11.24',w/2,177,48,'#ffeddb',600)
   });
   b.brick(s*1.786,1.32,-.01,.515,.327,.018,flint,mats.matte,[-.195,0,0]);
   b.face(s*1.786,1.323,.001,.50,.307,tag,[-.195,0,0])
  }
  b.bake();
  block(item.x-2.2,item.z,1.462,4.986,2.15);
  shows.push({item,o,details,hero,build:harmony})
 }
 function harmony(h){
  const b=batch(h.hero,true),item=h.item,lighting=[],unit=0xffd6a3;
  for(const [index,[x,w,height,word]] of [[-.922,.307,.608,'手机'],[-.337,.725,.494,'平板'],[.602,1.004,.609,'电脑']].entries()){
   const laptop=index===2,y=1.205+height/2,z=laptop?.003:.136;
   if(laptop){
    b.soft(x,1.179,.238,1.063,.592,.029,.054,steel,mats.metal,[-pi/2,0,0]);
    b.soft(x,1.194,.388,.294,.162,.005,.017,0xaab4bd,mats.metal,[-pi/2,0,0]);
    for(let s of [-1,1]){
     b.brick(x+s*.369,1.157,.227,.139,.017,.454,flint);
     b.add(new T.CylinderGeometry(.019,.019,.218,12),mats.metal,0x888891,x+s*.33,1.201,.003,1,1,1,[0,0,pi/2]);
     for(let i=0;i<15;i++)b.brick(x+s*.484,1.195,.056+i*.015,.025,.002,.005,flint);
     for(let i=0;i<2;i++)b.brick(x+s*.532,1.18,.041+i*.091,.004,.01,.048,flint)
    }
    for(let i=-7;i<=7;i++)for(let j=0;j<5;j++){
     if(j===4&&abs(i)<3)continue;
     b.brick(x+.062*i,1.196,.054+j*.051,.054,.006,.047,flint,mats.matte)
    }
    b.brick(x,1.196,.258,.302,.006,.047,flint,mats.matte)
   }else{
    deck(b,x,1.164,.093,w+.04,.027,.294,unit);
    b.brick(x,1.264,.09,.105,.21,.079,steel,mats.metal);
    b.brick(x,1.194,.165,w*.61,.033,.034,0xdfe2e3,mats.metal);
    b.brick(x+w*.5+.001,y+.073,z,.007,.059,.014,brass,mats.metal);
    b.brick(x-w*.5-.001,y+.094,z,.007,.099,.013,steel,mats.metal);
    const dx=x-w/2+.073,dy=y+height/2-.073;
    b.disc(dx,dy,z-.022,.046,.014,brass,mats.metal,true,20);
    b.disc(dx,dy,z-.031,.037,.005,ebony,mats.silk,true,20);
    b.disc(dx,dy,z-.035,.021,.005,0x254059,mats.silk,true,16)
   }
   b.soft(x,y,z,w,height,.039,.034,steel,mats.metal);
   b.soft(x,y,z+.019,w-.004,height-.004,.016,.03,0x141520,mats.silk);
   const screen=mapped([304,640,768][index],[630,424,456][index],(c,w,h)=>{
    grad(c,w,h,[['#280e2d','#a10231','#fa503d'],['#140f3a','#563d92','#d46b8c'],['#080e38','#15509d','#4a9fb0']][index]);
    for(let j=0;j<48;j++){
     const r=j/47;
     c.lineWidth=j%8?1.2:2.7;c.strokeStyle=j%8?'#ffffff4d':'#fff7e0a8';
     c.beginPath();c.moveTo(-.04*w,h*(.71+.30*r));
     c.bezierCurveTo(.33*w,h*(1.08-.66*r),.86*w,h*(.93+.35*r),w*1.08,h*(.04+.76*r));c.stroke()
    }
    text(c,word,w/2,h*.34,index===0?68:61,'#ffffff',600);
    text(c,'HarmonyOS',w/2,h*.525,index===0?30:34,'#f6f1fd',600)
   });
   lighting.push(screen);
   b.soft(x,y,z+.0308,w-.033,height-.036,.003,.024,0xffffff,screen);
   b.disc(x,y+height/2-.012,z+.032,.005,.004,0x7186aa,mats.silk,true,12)
  }
  b.bake();
  const points3=[V(-.922,1.913,.127),V(-.622,2.029,.126),V(-.337,1.841,.126),V(.121,1.967,.109),V(.602,1.907,.102)];
  const route=new T.CatmullRomCurve3(points3);
  const wire=batch(h.hero);wire.add(new T.TubeGeometry(route,48,.006,6),mats.lamp,0xb7edfc);wire.bake();
  const sweep=points(h.hero,'HarmonyOS · handoff',1,.029,0xffdd88);
  const posts=batch(h.details),shore=[];
  const lights=points(h.details,'HarmonyOS · shoreline',100,.091,0xffe695);
  for(let i=0;i<100;i++){
   const s=i%2?1:-1,k=Math.floor(i/2),z=s*(.052+.096*k);
   // The 100 light pins now form a pair of chases on the back edge of the red carpet.
   const d=-1.55;
   const y=.37+.155*cos(k*.414);
   shore.push([z,y,d]);posts.disc(z,(y-1.45)/2,d,.026,y+1.393,brass,mats.metal,false,7);
   posts.disc(z,y-.084,d,.071,.066,0x184454,mats.matte,false,8)
  }
  posts.bake();
  playback(h,9,f=>{
   for(let j=0;j<3;j++){
    const q=clamp((f-.105*j)*13,0,1)*clamp((1-f)*8,0,1);
    lighting[j].color.setScalar(.14+q*.86)
   }
   const pt=route.getPoint(clamp(f/.269,0,1));
   sweep(0,pt.x,pt.y,pt.z,f<.29?1:.001);
   for(let i=0;i<100;i++){
    const lit=clamp((f-.247-.43*i/99)*17,0,1)*clamp((1-f)*10,0,1);
    lights(i,...shore[i],.18+lit*(1+.153*sin(i*.351+f*7*pi)))
   }
  })
 }
 function wayfinding(path){
  for(const s of [-1,1]){
   const panel=mapped(1024,460,(c,w,h)=>{
    grad(c,w,h,s<0?['#7e1321','#c52524']:['#073843','#12675f']);
    text(c,s<0?'←   桥头科技展':'桥头科技展   →',512,104,96,'#fff6d7',650);
    text(c,s<0?'鸿蒙    耳夹    折叠屏    路由':'昇腾    闪存    智能手表',512,250,67,'#ffffff',550);
    text(c,'走近展品   /   按 E 看拆解',512,368,55,'#ffecbb',500)
   });
   const x=48.5,z=7.43*s;
   for(const u of [-1,1])path.brick(x,1.58,z+u*1.12,.09,3.16,.09,brass,mats.metal);
   path.brick(x,2.637,z,.119,1.472,3.24,flint,mats.matte);
   path.face(x-.066,2.637,z,3.2,1.438,panel,[0,-pi/2,0]);
   block(x,z,.14,2.38,3.36)
  }
 }
 function init(){
  if(district)return;
  district=group(scene,0,G,0);district.name='双拱桥 · Lakebound tech plaza';district.visible=false;
  finishes();
  const path=batch(district);
  for(const q of targets){
   if(q.id==='harmony')continue;
   const z=q.z;
   for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++)
    path.brick(49+i,-.05,z+j,.995,.105,.996,[0xe7dbce,0xdad1c3,0xe4d8c6,0xe2dace][(i*5+j+60)%4]);
   for(const side of [-1,1]){
    path.brick(49,.011,z+side*4.49,7,.012,.038,brass,mats.metal);
    for(let i=0;i<7;i++)path.brick(46+i,.016,z+side*4.49,.356,.014,.051,0xffdeb5,mats.lamp)
   }
  }
  wayfinding(path);path.bake();targets.forEach(pavilion)
 }
 function tick(dt){
  if(!district)return;
  const pos=cam.position;
  if(!(district.visible=Math.hypot(pos.x-43,pos.z,pos.y-G)<222))return;
  let active=false;
  for(const h of shows){
   const d=Math.hypot(pos.x-h.o.position.x,pos.z-h.o.position.z,pos.y-G);
   const lakeside=h.item.id==='harmony';
   h.o.visible=d<137;
   h.details.visible=d<(lakeside?35:18);h.hero.visible=d<(lakeside?44:25);
   if(h.hero.visible&&!h.built){h.build(h);h.built=true}
   if(h.built&&h.hero.visible)active=true;
   if(d<4.6&&!h.focus){h.focus=true;pulse(h.item.id)}
   if(d>5.55)h.focus=false
  }
  if(!active)return;
  t+=max(0,dt||0);
  for(const update of spun)update(t)
 }
 function view(id,aspect=1.78,detail=true){
  const item=targets.find(a=>a.id===id);if(!item)return null;
  const ratio=clamp(aspect,.42,3.4),offset=detail?.218:0;
  const shore=id==='harmony',high=id==='ascend'||id==='storage';
  const w=detail?(high?2.851:2.49):shore?11.14:10.93,h=detail?(high?1.744:1.50):7.12;
  const range=detail?2.869:shore?7.84:min(10.31,max(8.08,8.06/ratio));
  const fov=2*Math.atan(max(h,w/ratio)/(2*range))*180/pi;
  const angle=detail?(id==='clip'?.365:-.37):.51;
  if(shore){
   return {eye:V(item.x-2.2+offset+range,G+(detail?1.966:2.812),item.z-angle),look:V(item.x-2.2+offset,G+(detail?1.561:2.56),item.z),fov}
  }
  const x=item.x+2.2-offset;
  return {eye:V(x-range,G+(detail?(high?1.989:1.862):2.91),item.z+angle),look:V(x,G+(detail?(high?1.585:1.625):2.56),item.z),fov}
 }
 return {targets,init,tick,view,pulse}
})();
