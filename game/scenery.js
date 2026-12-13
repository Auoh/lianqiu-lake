// Photo studies LQ-009/011/013/019–022/105/118/132. Static meshes are streamed with the rest of the park.
;(()=>{
 const sides=[-1,1], sandstone=0xf2e9d6, basalt=0x354345, rails=0x504e44, brass=0xc39a5f;
 let state=1934217;
 const random=()=>((state=state*16807%2147483647)/2147483647), one=a=>a[Math.floor(random()*a.length)];
 const lamps=new T.MeshBasicMaterial({color:0xffe0ac}), foliageTime={value:0}, gust={value:.08};
 const sculpt=(points,w,d,c,m)=>{for(let i=1;i<points.length;i++)beam(points[i-1],points[i],w,d,c,m)};
 // Freestanding heart with raised all-stroke lettering. Front faces west.
 const red=0xbb212c,raspberry=0x8b1726,signX=-25.04,signZ=39;
 const floorDisc=(u,rx,rz,c,h=.015)=>draw(cyl,signX,G+h*.5+.012,signZ+u,rx,h,rz,c);
 for(const s of sides){
  floorDisc(1.05*s,1.04,2.72,red,.042);
  floorDisc(.74*s,.85,1.91,0xee7434,.051);
  floorDisc(.48*s,.64,1.37,0xf6c75d,.061);
  floorDisc(.3*s,.5,.93,0x66965e,.071)
 }
 block(signX,signZ,.77,7.45,2.85);
 const crest=t=>[signX+.11,G+1.64+.091*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)),signZ+1.34+1.54*Math.pow(sin(t),3)];
 for(let k=0;k<76;k++){
  let a=crest(k*2*pi/76),b=crest((k+1)*2*pi/76);
  beam(a,b,.232,.228,red);
  a[0]-=.125;b[0]-=.125;beam(a,b,.016,.025,0xffc2aa,lamps)
 }
 const glyph={
  W:[[[0,1],[.18,0],[.5,.57],[.82,0],[1,1]]],
  E:[[[.92,1],[.05,1],[.05,0],[.92,0]],[[0,.51],[.71,.51]]],
  L:[[[.05,1],[.05,0],[.9,0]]],V:[[[0,1],[.5,0],[1,1]]],
  O:[Array.from({length:21},(_,i)=>[.5+.48*sin(pi*i/10),.5+.5*cos(pi*i/10)])],
  I:[[[.48,1],[.48,0]]],A:[[[0,0],[.5,1],[1,0]],[[.18,.37],[.82,.37]]],
  N:[[[.02,0],[.02,1],[.98,0],[.98,1]]],
  U:[[[.01,1],[.01,.25],[.11,.09],[.3,0],[.7,0],[.89,.09],[.99,.25],[.99,1]]],
  K:[[[.05,1],[.05,0]],[[.91,1],[.05,.45],[.91,0]]]
 };glyph.Q=[...glyph.O,[[.55,.39],[1.03,-.074]]];
 function lettering(str,u,height,h){
  for(const letter of str){
   if(letter===' '){u+=h*.35;continue}
   let w=letter==='I'?.27:h*.72;
   for(const path of glyph[letter]){
    const pts=path.map(([a,b])=>[signX-.31,G+height+b*h,signZ+u+a*w]);
    sculpt(pts,.11,.104,raspberry);
    sculpt(pts.map(([x,y,z])=>[x-.059,y,z]),.075,.068,0xffeeee,lamps)
   }
   u+=w+.134
  }
 }
 lettering('WE LOVE',-2.79,1.12,.59);lettering('LIANQIU LAKE',-3.45,.34,.47);
 box(signX-.24,G+.183,signZ-.82,.37,.266,5.62,raspberry);
 // Cantilevered reading room. The lake edge is kept clear for through traffic.
 const cx=-20.5,cz=106;
 for(const [y,w,d,offset] of [[-.29,15.4,35,0],[3.74,13.95,32,-.74],[7.59,13.6,31.4,-.72]]){
  for(let [lift,h,trim,tint] of [[0,.44,0,sandstone],[-.255,.072,.32,basalt],[.245,.075,.08,0x988477]]){
   const edge=cx+offset+(w-trim)/2,back=cx+offset-(w-trim)/2;
   const floor=(a,b,l,r)=>box((a+b)*.5,G+y+lift,cz+(l+r)*.5,b-a,h,r-l,tint);
   if(y!==3.74)floor(back,edge,-(d-trim)*.5,(d-trim)*.5);
   else{
    // Leave a real opening at the top of the external stair instead of cutting through the steps.
    floor(back,edge,-(d-trim)*.5,1.06);
    floor(back,cx+5.17,1.06,7.045);
    floor(back,edge,7.045,(d-trim)*.5);
    floor(edge,cx+7.205,7.045,8.41)
   }
  }
 }
 box(cx,.4,cz,14.7,1.04,34.42,0x716b63);
 box(cx-.93,G+3.77,cz,10.76,7.49,29.76,0x415568,glazed);
 box(cx+.55,G+3.8,cz,9.46,7.57,9.46,0xb55642,fired);
 for(const s of sides){
  for(let i=0;i<11;i++)box(cx+4.42,G+3.71,cz+s*(4.89+i),.112,7.61,.069,0x655544);
  for(let i=0;i<12;i++)box(cx+4.3-i*.95,G+3.72,cz+s*14.95,.064,7.5,.077,0x655544);
  for(let y of [0,3.97]){
   const x=cx+(y?5.79:7.15);
   for(let j=0;j<14;j++){
    let z=cz+s*(2+j);
    if(y&&s>0&&j<7)continue;
    box(x,G+y+.54,z,.038,1.04,.033,rails);
    box(x,G+y+1.06,z,.056,.055,1.03,rails)
   }
   for(let k=0;k<5;k++){
    let z=cz+s*(8.55+k*1.12);
    box(cx+4.55,G+y+2.84,z,.18,.061,.53,0xffedbb,lamps)
   }
  }
 }
 for(let j=0;j<23;j++)box(cx+6.21,G+.084+j*.17,cz+1.25+j*.257,1.85,.18,.274,sandstone);
 for(let x of [cx+5.28,cx+7.12])for(const [h,w,c] of [[-.04,.33,sandstone],[1.06,.068,basalt]])beam([x,G+h,cz+1.13],[x,G+h+3.91,cz+7.04],.088,w,c);
 block(cx-.7,cz,13.3,30,7.9);
 // Recesses and bronze trim on the central spans.
 for(const side of sides){
  box(0,G-.24,side*6.712,48.3,.48,.22,sandstone);
  box(0,G-.382,side*6.837,48.3,.036,.046,brass);
  box(0,G-.186,side*6.837,47.2,.043,.046,0xffebbc,lamps);
  for(let n=-8;n<=8;n++){
   const xx=n*2.76;
   box(xx,G-.3,side*6.85,.095,.48,.076,0xd3c3a2)
  }
 }
 // Slim sunbreaks, door frames, flush handles, lintels and interior strip lighting.
 for(const b of allBuildings){
  let {x,z,w,d,id}=b;
  const found=solids.find(([a,t,u,v])=>a===x&&t===z&&abs(u-w*.5-.6)<.02&&abs(v-d*.5-.6)<.02);
  if(!found)continue;
  let h=found[4]-.85,dir=-Math.sign(x),face=x+dir*w*.5,redZone='DEG'.includes(id[0]);
  const color=redZone?0xc57950:0xcab99f;
  if(abs(x)>95&&id[0]!=='E')continue;
  for(let j of sides){
   box(face+dir*.46,G+h*.5,z+j*d*.497,.25,h,.367,color);
   for(let k=1;k<h/3.55;k++){
    let zh=z+j*d*.307;
    box(face+dir*.083,G+k*3.55+1.48,zh,.133,.699,d*.197,0x466278,glazed);
    box(face+dir*.165,G+k*3.55+1.15,zh,.12,.084,d*.197,color)
   }
  }
  let count=Math.floor(d/4);
  for(let i=1;i<count;i++){
   let u=z-d*.5+d*i/count;
   box(face+dir*.34,G+h*.5+1.94,u,.55,h-3.89,.11,color);
   box(face+dir*.626,G+h*.5+1.94,u,.052,h-3.89,.073,redZone?0xae4b2d:0xfcf3e6)
  }
  if(redZone){
   for(let k=2;k<h/3.55;k+=2)box(face+dir*.393,G+k*3.55,z,.89,.23,d+.76,0xdcb693)
  }
 }


 // Flowers spilling out of the red horn at the lakeside sign.
 const bouquet=new T.CylinderGeometry(.51,.12,1.33,16);
 draw(bouquet,signX,G+.44,signZ+3.2,1,1,1,red,stone,new T.Quaternion().setFromAxisAngle(V(1,0,0),1.14));
 for(let i=0;i<76;i++){
  const a=random()*2*pi,r=Math.sqrt(random()),upper=i<32;
  const x=signX+r*cos(a)*(upper?.53:.78),z=signZ+(upper?3.85+r*sin(a)*.2:4.09+r*sin(a)*.86);
  const y=G+(upper?.7+r*sin(a)*.54:.22*(1-r)+.08);
  flowerCluster(x,y-.055,z,.145,one([0xe34d53,0xcf2224,0x9a1528,0xffb5a4,0x831222]),a)
 }
 // Reading terrace, planted dividers and illuminated skirting.
 for(let j of [-12,-7,8.29,12]){
  let x=cx+5.46,z=cz+j;
  box(x,G+.34,z,.83,.66,2.48,0xbaa99a);
  for(let h=-1;h<=1;h++)draw(boughs,x,G+.88,z+h*.76,.44,.41,.59,one([0x68823c,0x475938,0x6c8349]),crown);
  box(x+.46,G+.14,z,.048,.041,2.28,0xffdfa9,lamps)
 }
 for(let j of [-10,-6,9,11]){
  let z=cz+j;
  box(cx+4.7,G+4.52,z,.94,.11,1.4,wood);
  for(let k of sides){
   box(cx+4.7,G+4.22,z+k*.47,.083,.53,.083,rails);
   box(cx+4.7+k*.79,G+4.32,z,.49,.59,1.4,0xa1b59b)
  }
 }
 // Cafe lounge in green, bronze and ivory. Pendants and arched bays follow LQ-118.
 for(let x of [57.6,60.5,63.4,66.3,69.2]){
  for(const s of sides){
   const arch=t=>[x,5.77-1.54*(1-cos(t*pi*.5)),s*(2.46+1.17*sin(t*pi*.5))];
   arcStrip(arch,9,.132,.116,green);
   box(x,5.795,s*1.23,.131,.096,2.53,green);
   box(x,3.95,s*8.28,.23,4.49,.24,green);
   arcStrip(t=>[x,4.69+1.12*sin(t*pi),s*(8.18-4.51*t)],15,.103,.108,green)
  }
 }
 for(const s of sides){
  box(62.7,4.303,s*3.62,13.3,.22,.21,green);
  box(62.7,4.171,s*3.62,13.3,.042,.13,0xffdf99,lamps);
  for(let i=0;i<5;i++){
   let x=57.12+i*2.72;
   box(x+1.16,3.36,s*8.33,2.11,2.65,.08,0x385767,glazed);
   for(let j of sides)box(x+1.16+j*.95,3.36,s*8.225,.068,2.6,.072,brass);
   box(x+1.16,3.33,s*8.225,1.93,.057,.082,brass)
  }
  for(const x of [58.4,62]){
   let z=s*5.4;
   pole(x,2.30,z,.73,.048,0xffefd0);
   pole(x+.31,2.409,z,.081,.163,white);pole(x+.31,2.495,z,.074,.014,0x502418);
   for(const k of sides){
    box(x,2.112,z+k*1.73,.67,.63,.132,0x487859);
    box(x,2.123,z+k*1.645,.58,.49,.05,0xe6c79c)
   }
  }
 }
 for(let x of [58.25,61.11]){
  pole(x,5.48,0,.026,1.46,brass);
  for(let a=0;a<2*pi-.01;a+=pi/3){
   let dx=.49*cos(a),dz=.49*sin(a);
   beam([x,4.83,0],[x+dx,5.01,dz],.039,.037,brass);
   pole(x+dx,5.12,dz,.105,.211,0xffdc92,lamps)
  }
 }
 // Storm drains, service covers, planters and pavement furniture.
 for(let s of sides){
  for(let z=-450;z<460;z+=53){
   if(onSpan(z,-3))continue;
   let x=s*43.97;
   box(x,G+.022,z,.44,.024,.81,0x343939);
   if(abs(z)<105)for(let j=-3;j<=3;j++)box(x,G+.039,z+j*.104,.414,.013,.029,0x8e8a7c);
   if(abs(z)<155){
    pole(s*38.95,G+.016,z+6,.41,.018,0x303433);
    pole(s*38.95,G+.027,z+6,.363,.013,0x5d605d);
    for(let k=-2;k<=2;k++)
     box(s*38.95,G+.038,z+6+k*.114,.47,.015,.034,0x394142)
   }
  }
  for(const z of [-69,-32,-14,12,31,63,92,163,-162]){
   let x=s*(abs(z)<73?28.96:33.64);
   if(s<0&&z===12||s>0&&z===-14)continue;
   for(let d of sides){
    let u=z+.239*d;
    box(x,G+.49,u,.453,.93,.437,0x334343);
    box(x-s*.23,G+.727,u,.022,.186,.339,0x152221);
    box(x-s*.237,G+.52,u,.023,.092,.312,d<0?0x4d86b8:0x58985e)
   }
   box(x,G+.988,z,.545,.081,1.06,0x8c7c61);block(x,z,.486,.99,1.06)
  }
 }
 // Grass clumps share a single crossed-blade primitive. Distant cells skip them.
 const blades=new T.BufferGeometry(),points=[];
 for(let j=0;j<16;j++){
  let a=2.4*j,r=.39*Math.sqrt(random()),x=cos(a)*r,z=sin(a)*r,h=.22+.51*random();
  points.push(x-.043*sin(a),0,z+.043*cos(a),x+.043*sin(a),0,z-.043*cos(a),x+.21*cos(a),h,z+.21*sin(a))
 }
 blades.setAttribute('position',new T.Float32BufferAttribute(points,3));blades.computeVertexNormals();
 const colors=[0x75863d,0x5d763a,0x8aa750,0xb3ab46,0x749143];
 for(let side of sides){
  for(let i=-50;i<51;i++){
   let z=i*9.65;
   if(abs(z)<70||onSpan(z,-3))continue;
   for(let j=0;j<6;j++){
    const zz=z+random()*3.71,x=side*(bank(side,zz)+3.3+random()*1.12);
    if(abs(x)>34||zz>102&&zz<110&&side>0)continue;
    draw(blades,x,G-.14,zz,1,.77+.49*random(),1,one(colors),leaflets,random()*6.28)
   }
  }
  for(let z of [-47,-40,-24,-16,-10,10,19,28,46]){
   if(side>0&&(z===-10||z===-16))continue;
   for(let i=0;i<18;i++){
    let a=6.28*random();
    draw(blades,side*32+1.16*cos(a),G+.45,z+1.24*sin(a),.67,.53*random()+.51,.61,one(colors),leaflets,a)
   }
   for(let j=0;j<10;j++){
    let x=side*(29.85+random()*3.3),u=z+3.65*(random()-.5);
    if(side<0&&abs(u-16)<2.4)continue;
    draw(leaf,x,G+.018,u,.089,.008,.044,one([0xc38e34,0xb3763e,0xbdaf53,0xab9341]),foliage,random()*pi)
   }
  }
 }
 flush();
 for(const mat of [leaflets,leaves]){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.scenicTime=foliageTime;
   shader.uniforms.scenicGust=gust;
   shader.vertexShader='uniform float scenicTime,scenicGust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
     vec3 loc=instanceMatrix[3].xyz;
     float phase=dot(loc.xz,vec2(.44,.33))+scenicTime*1.95;
     float sway=sin(phase)*.67+sin(phase*1.73+loc.y)*.33;
     transformed.xz+=vec2(.91,.23)*sway*scenicGust*clamp(position.y+.39,0.,1.);
    #endif`)
  };
  mat.customProgramCacheKey=()=>'canopy-breeze-v1'
 }
 globalThis.scenicTick=(seconds,night,wet)=>{
  foliageTime.value=seconds;gust.value=.058+.085*wet;
  lamps.color.setRGB(.99+night*.27,.93-night*.13,.87-night*.35);
  lightCafe.intensity=30+night*19+wet*3
 }
})();

// Short runs of curled leaves trapped against curbs. Independent seed.
// Kind 1 is culled at walking distance and is omitted from reflections.
;(()=>{
 let seed=2493;
 const sample=()=>((seed=seed*16807%2147483647)/2147483647);
 const geom=(p,c)=>{
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.computeVertexNormals();return g
 };
 const debris=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 let p=[],c=[];
 for(let j=0;j<16;j++){
  let a=6.28*sample(),u=cos(a),v=sin(a),x=(sample()-.5)*.38,z=(sample()-.5)*2.17;
  let size=.052+.059*sample(),bend=.09+.18*sample(),rot=sample();
  let shape=[[-1,.02,0],[-.28,.05,.57],[-.1,bend,0],[.25,.07,.44],[1,.19,0],[.34,.12,-.4],[-.18,.06,-.51]];
  for(let i of [0,1,2,1,3,2,3,4,2,4,5,2,5,6,2,6,0,2]){
   let [dx,y,dz]=shape[i],m=(i===2?1.4:.85)*(.54+.63*rot);
   p.push(x+size*(u*dx+v*dz),y*size,z+size*(v*dx-u*dz));
   c.push(m,m*(.54+.49*rot),.64*m)
  }
 }
 const litter=geom(p,c);
 p=[];c=[];
 // Folded fountain-grass blades and bent seeded tips.
 for(let j=0;j<31;j++){
  const a=j*2.39996,w=.011+.019*sample(),h=.42+.5*sample(),r=.12+sample()*.4;
  const u=cos(a),v=sin(a),x=.21*u*sample(),z=.21*v*sample();
  const tip=[r,h*(1-.49*r),0],stalk=[[0,0,-w],[0,0,w],[r*.28,h*.61,w*.67],[r*.28,h*.61,-w*.67],tip];
  for(let i of [0,1,2,2,3,0,3,2,4]){
   const [d,y,q]=stalk[i],m=.44+.96*y;
   p.push(x+u*d-v*q,y,z+v*d+u*q);c.push(1.21*m,m,.78*m)
  }
  if(j%4===0){
   for(let [d,y,q] of [[r,h*(1-.49*r),0],[r+.023,h+.024,w],[r+.06,h+.112,0],[r,h*(1-.49*r),0],[r+.06,h+.112,0],[r+.023,h+.024,-w]]){
    p.push(x+u*d-v*q,y,z+v*d+u*q);c.push(2.59,1.36,1.05)
   }
  }
 }
 const plume=geom(p,c);
 const grassMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 for(let s of [-1,1])for(let lane of avenues)for(let t of [-1,1]){
  for(let z=-491+15*sample();z<500;z+=11+24*sample()){
   if(onSpan(z,-4))continue;
   let x=s*lane+t*4.32;
   draw(litter,x,G+.001,z,.64,.86,.67+sample()*.2, sample()<.4?0x9b5a26:0xc38a43,debris);
   if(lane===40&&abs(z)<75)continue;
   const bankX=s*lane+t*8.21;
   if(abs(bankX)<35&&bank(s,z)+3.9>abs(bankX))continue;
   if(allBuildings.some(b=>abs(b.x-bankX)<b.w*.5+4&&abs(b.z-z)<b.d*.5+3))continue;
   const palette=sample()>.48?0x83983b:0x7b813d;
   for(let j=0;j<4;j++){
    const h=.33+.53*sample();
    draw(plume,bankX+sample()*.24,G-.109,z+j*.46,.68,h,.73,palette,grassMat,sample()*6.28)
   }
  }
 }
 for(let s of [-1,1]){
  for(let z of [-47,-40,-24,-16,-10,10,19,28,46]){
   if(s>0&&(z===-10||z===-16))continue;
   for(let i=0;i<4;i++){
    draw(plume,s*(31.11+.29*sample()),G+.432,z-1.12+i*.71,.53,.69+sample()*.16,.48,0x9c8638,grassMat,6.28*sample())
   }
   draw(litter,s*30.31,G-.028,z,.73,.72,.82,0xc88b3d,debris,.14)
  }
 }
 flush()
})();
