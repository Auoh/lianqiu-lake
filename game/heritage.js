// Additional B district public realm. Install after sights, before grounding / stream.
// Distances and names refer to wayfinding inside the game. See coverage.md.
const heritage=(()=>{
 const targets=[
  {id:'jiangnan',zone:'B',name:'江南水镇 · 临河街',x:-183,z:378,r:3.5,look:[-191,3.3,384],desc:'从水镇站沿青石路穿月洞门后左转。沿檐下走到临河街，登石拱桥看两岸，再从南端平桥回到街上。'},
  {id:'waterisle',zone:'B',name:'B15 · 水上小岛',x:-246,z:462,r:3,look:[-265.5,3.2,455],desc:'从临河街沿支河往南。经最南面的公路桥过河，向北走到 B15 水庭转角，隔水看木廊与岛桥。'}
 ];
 const dark=0x343938,slate=0x394347,ink=0x273335,stoneGrey=0x989687,putty=0xb0a99b,cream=0xe8e1d1,
       timberDark=0x4d3226,oak=0x713e2b,clay=0x905641,goldTrim=0xc59660,peach=0xffd8a2,arms=[-1,1];
 let made=false,state=8471;
 const next=()=>((state=state*16807%2147483647)/2147483647);
 const B=(x,y,z,w,h,d,c,m)=>box(x,G+y,z,w,h,d,c,m);
 const P=(x,y,z,r,h,c,m)=>pole(x,G+y,z,r,h,c,m);
 const labels=[];
 function display(str,x,y,z,width,height,rotation,bg='#302e29',fg='#ffedc9'){
  const o=sign(str,x,G+y,z,width,height,rotation,bg,fg);
  o.name='Water town / '+str;
  labels.push(o);
 }
 function blade(x,z,rotation,line,second,scale=1){
  const dx=sin(rotation),dz=cos(rotation);
  B(x,1.14*scale,z,.128,2.28*scale,.128,dark);
  B(x,.186,z,.276,.368,.276,stoneGrey);
  B(x,2.26*scale,z,.187,.11,.187,goldTrim);
  for(let i=0;i<2;i++){
   const y=(1.925-.514*i)*scale;
   box(x,G+y,z,2.48*scale,.485*scale,.15,i?0x675139:0x173e3b,stone,rotation);
   display(i?second:line,x+dx*.081,y,z+dz*.081,2.46*scale,.47*scale,rotation,i?'#604932':'#173e3b');
  }
  block(x,z,.185,.185,2.32*scale)
 }
 // Move existing street trees as whole plants, before instance streaming
 // and occlusion baking. The gate sightline and the island pool stay clear.
 function replant(){
  const moves=[[-278.5,456.3,-276.21,463.271],[-184,379.9,-184.087,372.184]];
  // Street planting is seeded. Query the path instead of relying on last build's trunk coordinates.
  for(const [x,z] of plantedTrees)if(x> -177&&x< -167&&abs(z-366)<1.96)
   moves.push([x,z,-170.25,371.29,3.5]);
  const plants=[trunkWood,treeFork,boughs,twigs,treeFloor];
  for(const [u,v,x,z,r=2.78] of moves){
   const t=plantedTrees.find(t=>abs(t[0]-u)<.22&&abs(t[1]-v)<.22);
   if(!t)continue;
   for(const p of [scene,...tileHolders.map(o=>o.o)])for(const m of p.children){
    if(!m.isInstancedMesh||!plants.includes(m.geometry))continue;
    const a=m.instanceMatrix.array;
    for(let j=12;j<a.length;j+=16){
     if(abs(a[j]-t[0])>r||abs(a[j+2]-t[1])>r)continue;
     a[j]+=x-t[0];a[j+2]+=z-t[1];
    }
   }
   t[0]=x;t[1]=z
  }
 }
 // The canal sits over a solid lawn. A reflection camera beneath the lawn
 // sees the underside of the banks unless its near plane clips at the water.
 // Oblique projection changes clip Z only, so the shared lake UVs stay valid.
 function canalMirror(){
  const before=scene.onBeforeRender,after=scene.onAfterRender;
  const plane=new T.Plane(),clip=new T.Vector4(),farCorner=new T.Vector4(),saved=new T.Matrix4();
  let clipped=false,extra=null;
  scene.onBeforeRender=function(renderer,world,eye,target){
   before.call(this,renderer,world,eye,target);
   if(eye!==mirror||abs(mirrorLevel.value-G-.084)>.001||Math.hypot(eye.position.x+191,eye.position.z-373)>=42)return;
   // The arch lining and handrails share one short-range box batch. By
   // default small parts are omitted from the mirror, leaving a gap here.
   extra??=streamBatches.filter(b=>b.kind===1&&(
    b.m.name==='bridgeGranite'&&b.g===cube||b.m===lit&&b.g===cyl||b.m===waterGarden.mat
   )).map(b=>({o:b.out,mask:0}));
   const p=eye.projectionMatrix,e=p.elements;
   plane.normal.set(0,1,0);plane.constant=-mirrorLevel.value-.009;
   plane.applyMatrix4(eye.matrixWorldInverse);
   clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
   farCorner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
   const extent=clip.dot(farCorner);if(extent<.01)return;
   for(const e of extra){e.mask=e.o.layers.mask;e.o.layers.enable(1)}
   saved.copy(p);clipped=true;clip.multiplyScalar(2/extent);
   e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
  };
  scene.onAfterRender=function(renderer,world,eye){
   if(clipped&&eye===mirror){
    for(const e of extra)e.o.layers.mask=e.mask;
    eye.projectionMatrix.copy(saved);clipped=false
   }
   after.call(this,renderer,world,eye)
  }
 }
 function courts(){
  // Screens and stepped eaves facing the arched bridge, keyed to the actual
  // B10 frontage so they never cover its side entrance. Modern glazing is
  // visible behind deep, warm vertical fins.
  const b=stops[1].blocks.find(b=>b.id==='B10'),x=b.x,z=b.z-b.d*.5-.588;
  const ht=3.55;
  for(let j=0;j<5;j++){
   const y=(j+1)*ht;
   B(x,y,z,25.77,.16,.846,slate);
   B(x,y-.136,z+.36,25.61,.163,1.129,timberDark,timber);
   if(j!==4)for(let k=0;k<9;k++){
    const a=x+2.867*(k-4);
    if((k===3||k===5)&&j===1)continue;
    for(let u of arms)B(a+u*.923,y+1.684,z+.191,.115,3.265,.614,oak,timber)
   }
  }
  for(let s of arms){
   B(x+s*4.33,10.22,z-.259,.706,16.27,.648,cream);
   B(x+s*4.33,18.34,z-.259,.988,.259,.841,ink);
   B(x+s*4.33,18.51,z-.259,1.139,.114,.911,slate);
   B(x+s*4.33,10.111,z-.632,.094,15.979,.111,goldTrim);
  }
  for(let j=0;j<3;j++){
   let y=(j+1)*ht;
   B(x,y,z-.483,9.592,.184,1.194,dark);
   for(let i=-12;i<=12;i++)B(x+i*.342,y+.567,z-.972,.059,1.012,.075,timberDark,timber);
   B(x,y+1.062,z-.983,8.684,.097,.099,oak,timber);
   for(let i of arms)lamp(x+i*3.324,y-.787,z-.636)
  }
  for(let i=-3;i<=3;i++){
   const u=x+i*3.987;
   B(u,.469,397.928,2.26,.761,.642,putty,pavers);
   for(let j=-1;j<=1;j++)draw(boughs,u+j*.693,G+.924,397.928,.719,.652,.584,0x517145,crown,j)
  }
 }
 function lamp(x,y,z,s=1){
  P(x,y+.42*s,z,.017*s,.43*s,timberDark);
  P(x,y,z,.161*s,.411*s,0xffcd87,lit);
  for(let k of arms){
   P(x,y+.211*k*s,z,.181*s,.035*s,timberDark);
   P(x,y+.245*k*s,z,.132*s,.036*s,goldTrim)
  }
  for(let j=0;j<6;j++){
   const a=j*pi/3;
   P(x+.159*s*cos(a),y,z+.159*s*sin(a),.012*s,.422*s,timberDark)
  }
  P(x,y-.341*s,z,.026*s,.152*s,0x99422b)
 }
 // Normalized curved roof section. A single indexed mesh is shared by all
 // ridges; small fascia and tile-cap instances are culled by the detail tier.
 function roofShape(){
  const points=[],faces=[],dx=14,dz=24;
  for(let j=0;j<=dz;j++)for(let i=0;i<=dx;i++){
   const u=i/dx*2-1,v=j/dz*2-1;
   points.push(u,(1-abs(u))*.69+.31*(1-abs(u))**2+.112*(u*v)**4,v);
   let k=j*(dx+1)+i;
   if(i*j)faces.push(k-dx-2,k-1,k-dx-1,k-dx-1,k-1,k)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals();
  return g
 }
 const roof=roofShape();
 function gable(x,z,w,d,y,r){
  const rx=w/2+.674,rz=d/2+.526;
  draw(roof,x,G+y,z,rx,r,rz,0x343f44);
  B(x,y-.138,z,rx*2,.188,rz*2-.14,timberDark,timber);
  B(x,y+r+.044,z,.208,.18,rz*2+.18,slate);
  B(x,y+r+.131,z,.103,.056,rz*2+.234,0x687174);
  for(const s of arms){
   const X=x+s*rx,Z=z+s*(d/2-.011);
   B(X,y-.03,z,.135,.212,rz*2+.075,ink);
   // Brickwork behind each traditional stepped fire wall.
   for(let j=0;j<3;j++){
    const h=r*[.55,.85,1.193][j],span=w*[1.047,.737,.374][j];
    B(x,y+h/2-.112,Z,span,h+.232,.286,cream);
    B(x,y+h,Z,span+.152,.122,.448,slate);
    B(x,y+h+.083,Z,span+.21,.045,.455,0x5e6262);
    for(let a of arms)B(x+a*(span/2+.045),y+h+.139,Z,.102,.213,.414,slate)
   }
   const count=Math.ceil(2*rz/.248);
   for(let j=0;j<=count;j++){
    const t=2*j/count-1,v=z+rz*t;
    const A=u=>[x+u*rx*s,G+y+r*(.69*(1-u)+.31*(1-u)**2+.112*(u*t)**4)+.022,v];
    const col=j%5===0?0x535b5e:j%3?0x41484a:0x464e50;
    beam(A(0),A(.5),.069,.082,col);
    beam(A(.5),A(1),.069,.082,col);
    if(j%2===0)B(X-s*.295,y-.189,v,.681,.087,.112,oak,timber);
   }
  }
 }
 function windowBay(x,y,z,dir,w,depth,tint,lattice){
  // Framed glazing is recessed behind real timber mullions. Short inner
  // lights are used sparingly so blank walls stay legible at dusk.
  const strip=(du,dv,width,height,colour,offset=.125,mat=timber)=>B(x+dir*offset,y+dv,z+du,depth,height,width,colour,mat);
  B(x+dir*.051,y,z,.087,1.835,w,0x2b302e);
  B(x+dir*.104,y,z,.046,1.661,w-.114,tint,glazed);
  for(let a of arms){
   strip(0,.846*a,w+.139,.104,timberDark);
   strip(w*.49*a,0,.095,1.75,timberDark);
   strip(w*.207*a,0,.054,1.656,oak);
  }
  strip(0,.471,w,.061,oak);
  strip(0,0,.066,1.669,oak);
  if(lattice){
   for(let a of arms){
    strip(0,-.51,w,.044,oak);
    for(let n=-1;n<=1;n++){
     const xx=x+dir*.183,zz=z+n*w*.315;
     beam([xx,G+y+.481,zz],[xx,G+y+.656,zz+a*.169],.029,.032,goldTrim);
     beam([xx,G+y+.656,zz+a*.169],[xx,G+y+.824,zz],.029,.032,goldTrim)
    }
   }
  }
  B(x+dir*.19,y-.968,z,.387,.103,w+.224,0x9a9081)
 }
 function gallery(x,z,dir,d,y,bays){
  // The walk is clear under the awning. Posts are colliders; no invisible
  // wall is placed across the open sides.
  const width=2.079,u=x+dir*width;
  const a=new T.Quaternion().setFromAxisAngle(V(0,0,1),-dir*.239);
  draw(cube,x+1.109*dir,G+y+.326,z,2.397,.134,d+.254,slate,stone,a);
  B(u,y-.066,z,.226,.232,d+.16,timberDark,timber);
  B(u,y+.121,z,.229,.099,d+.298,0x525a5b);
  for(let j=0;j<=bays;j++){
   const bay=z+d*(j/bays-.5),v=abs(bay-sights.arch.z)<.4?sights.arch.z+1.512:bay;
   P(u,y*.494,v,.101,y,oak,timber);
   P(u,.167,v,.17,.33,stoneGrey);
   P(u,.361,v,.14,.059,putty);
   block(u,v,.19,.19,y);
   B(u,y-.258,v,.291,.126,.492,oak,timber);
   B(u,y-.132,v,.328,.111,.717,clay,timber);
   beam([u,G+y-.751,v],[x+dir*.992,G+y+.127,v],.116,.091,timberDark,timber);
   if(j<bays){
    const mid=bay+d/bays*.5;
    if(j%2===0)lamp(u-dir*.413,y-.752,mid);
    for(let k=0;k<10;k++)draw(cube,x+1.127*dir,G+y+.421,bay+d/bays*k/10,2.42,.062,.062,0x485458,stone,a)
   }
   // Mirror the bracket profile in the plane of the street, where a person
   // walking below the eaves can see its layers against the shaded soffit.
   for(const side of arms)if(side<0?j>0:j<bays){
    beam([u,G+y-.696,v],[u,G+y-.164,v+side*.596],.083,.104,oak,timber);
    B(u,y-.382,v+.143*side,.123,.076,.313,clay,timber)
   }
  }
 }
 function house(x,z,w,d,dir,levels,bays){
  const h=3.31*levels+.262,X=x+dir*w*.5;
  B(x,h/2,z,w,h,d,cream);
  B(x,.36,z,w+.22,.731,d+.21,0x807d70,pavers);
  B(x,.716,z,w+.273,.093,d+.272,putty);
  block(x,z,w+.16,d+.16,h);
  for(let i=0;i<=bays;i++)B(X+dir*.091,h/2,z+d*(i/bays-.5),.202,h,.143,oak,timber);
  for(let j=0;j<levels;j++){
   const y=j*3.31;
   for(let i=0;i<bays;i++){
    const v=z+d*((i+.5)/bays-.5);
    const door=j===0&&i===Math.floor(bays/2);
    if(door){
     B(X+dir*.091,1.225,v,.224,2.45,2.36,0x3a271d,timber);
     for(let sign of arms){
      const Vz=v+sign*.516;
      B(X+dir*.227,.41,Vz,.083,.82,.995,oak,timber);
      B(X+dir*.215,1.56,Vz,.071,1.57,.951,0x37474a,glazed);
      for(let n=-2;n<=2;n++)B(X+dir*.287,1.568,Vz+.239*n,.055,1.572,.051,oak,timber);
      for(let k of [.163,.775,1.967,2.352])B(X+dir*.303,k,Vz,.049,.069,.99,timberDark,timber);
      B(X+dir*.347,1.129,v+sign*.099,.046,.555,.04,goldTrim);
      for(let k of [.917,1.341])B(X+dir*.297,k,v+sign*.099,.121,.031,.03,dark)
     }
     // The design record describes timber reception buildings. Use a
     // daylight transom instead of unverified tourist-shop nameplates.
     B(X+dir*.201,2.637,v,.085,.403,2.202,0x445459,glazed);
     for(let n=-5;n<=5;n++)B(X+dir*.27,2.637,v+n*.22,.073,.416,.047,oak,timber);
     B(X+dir*.248,2.874,v,.233,.119,2.385,timberDark,timber)
    }else windowBay(X,y+1.678,v,dir,min(2.68,d/bays-.462),.123,next()>.79?0x705f42:0x304547,j===0)
   }
   if(j>0){
    B(X+dir*.168,y+.104,z,.351,.155,d+.181,oak,timber);
    B(X+dir*.258,y+.187,z,.567,.083,d+.239,dark);
    for(let i=0;i<2*bays;i++)B(X+dir*.229,y+.114,z+d*((i+.5)/(bays*2)-.5),.45,.286,.1,0x573122,timber)
   }
  }
  gallery(X,z,dir,d-.071,3.06,bays);
  // Treat the approach as a second frontage. The station and the footpath
  // see the garden side first; the framed entrances face the canal.
  const back=x-dir*w*.5;
  for(let j=0;j<levels;j++){
   const y=j*3.31;
   B(back-dir*.161,y+3.189,z,.461,.112,d+.339,ink);
   B(back-dir*.102,y+3.044,z,.213,.148,d+.212,oak,timber);
   for(let k=0;k<bays;k++){
    const v=z+d*((k+.5)/bays-.5);
    windowBay(back,y+1.724,v,-dir,1.893,.128,0x344646,true);
    if(!j&&k%2===0){
     B(back-dir*.239,.623,v,.446,.199,2.024,0x805a3a,timber);
     for(let i=-3;i<=3;i++)draw(boughs,back-dir*.292,G+.867,v+i*.252,.234,.196,.244,i%2?0x748449:0x46613b,crown,i)
    }
   }
   for(let side of arms){
    const zz=z+side*(d*.5+.057);
    B(x,y+1.702,zz,1.909,1.568,.069,0x36433e,glazed);
    for(let k=-4;k<=4;k++)B(x+.222*k,y+1.702,zz+side*.061,.055,1.623,.092,oak,timber);
    for(let k of arms)B(x,y+1.702+.772*k,zz+side*.077,2.081,.122,.158,timberDark,timber);
    B(x,y+1.693,zz+side*.091,1.918,.046,.072,oak,timber)
   }
  }
  for(let s of arms)B(back-dir*.051,h/2,z+s*(d*.5-.097),.183,h,.194,timberDark,timber);
  gable(x,z,w,d,h,1.46+w*.045)
 }
 // Isolated seed keeps the road trees and pedestrian routes unchanged. Each
 // crown is one double-sided leaf mesh. All trailing tips stay over the pool.
 function watersideWillows(){
  let p=4617;
  const roll=()=>((p=p*16807%2147483647)/2147483647);
  const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  leaves.onBeforeCompile=shader=>{
   shader.uniforms.willowClock=time;
   // When the camera passes through trailing leaves, fade out only the
   // nearest tips. Preserve depth writes and the normal opaque leaf pass.
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(gl_FragCoord.w>1.28){
     float aperture=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
     if(aperture>=smoothstep(.34,.78,1./gl_FragCoord.w))discard;
    }
   `);
   shader.vertexShader='uniform float willowClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float sway=.036+.051*(1.-smoothstep(1.5,5.,position.y));
    transformed.xz+=sway*vec2(sin(position.z*1.45+willowClock*1.29),cos(position.x*.91+willowClock*1.04));
   `);
  };
  for(const [side,z,size] of [[-1,371.35,1.05],[1,376.65,.82],[1,359.74,.95],[-1,355.1,.68],[-1,390.3,.8]]){
   const x=-191+side*4.14,pts=[],colors=[],idx=[];
   const branch=(a,b,r)=>{
    const m=a.clone().lerp(b,.5),d=b.clone().sub(a);
    draw(cyl,m.x,m.y,m.z,r,d.length()+r*.71,r,0x514233,timber,new T.Quaternion().setFromUnitVectors(unit,d.normalize()));
   };
   const bud=V(x,G+.027,z),bend=V(x-side*.313,G+1.49*size,z+.106),fork=V(x-side*.4,G+2.52*size,z-.14);
   branch(bud,bend,.145*size);branch(bend,fork,.111*size);
   for(let j=0;j<8;j++){
    const a=(j-3.5)*.427+(roll()-.5)*.35,len=(1.07+.81*roll())*size;
    const mid=fork.clone().add(V(-side*.55*cos(a),.47+roll()*.84,.72*sin(a)).multiplyScalar(size));
    const tip=mid.clone().add(V(-side*len*cos(a),size*(.27+roll()),len*sin(a)));
    branch(fork,mid,.067*size);branch(mid,tip,.035*size);
    for(let k=0;k<17;k++){
     const u=.16+.84*roll(),start=mid.clone().lerp(tip,u);
     const dx=(roll()-.5)*1.26-side*.19,dz=(roll()-.5)*1.7;
     const fall=Math.min(start.y-G-.83,size*(.57+roll()*1.69));
     const shade=C(0x335831).lerp(C(0x9aae52),roll()*.96);
     const at=t=>V(start.x+dx*size*(1-(1-t)**3),start.y+size*.376*sin(1.29*pi*t)-fall*t*t,start.z+dz*size*(1-(1-t)**3)+.046*sin(t*6));
     let last=start;
     for(let l=1;l<=14;l++){
      const t=l/14,b=at(t),w=.023*size*(1.22-t*.52),n=pts.length/3;
      const theta=a+k*2.39+l*2.36,dx=cos(theta),dz=sin(theta),twig=V(-w*dz,.37*w,w*dx);
      const bend=last.clone().lerp(b,.57).add(V(dx*.086,.016,dz*.086).multiplyScalar(size));
      const end=b.clone().add(V(.138*dx,-.119,.138*dz).multiplyScalar(size));
      const mid=bend.clone().lerp(end,.51);
      pts.push(...last.toArray(),...bend.clone().add(twig).toArray(),...mid.addScaledVector(twig,.87).toArray(),
       ...end.toArray(),...mid.addScaledVector(twig,-1.72).toArray(),...bend.clone().sub(twig).toArray(),
       ...b.toArray(),b.x+.008,b.y,b.z+.008,last.x+.008,last.y,last.z+.008);
      const c=shade.clone().multiplyScalar(.59+t*.42+roll()*.32);
      for(const weight of [.54,.96,1.23,1.42,1.04,.7,.47,.48,.45])colors.push(c.r*weight,c.g*weight,c.b*weight);
      for(const v of [0,1,5,1,2,5,2,4,5,2,3,4,0,6,7,0,7,8])idx.push(n+v);
      last=b;
     }
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(idx);g.computeVertexNormals();
   const o=mesh(root,g,leaves);o.name='Water town / willow';o.receiveShadow=true;o.layers.enable(1);
  }
 }
 function spillway(){
  // The B landscape article describes a cascade emerging from below the
  // restaurant. Only shade moving water on the six-metre-wide spill face.
  materialCode.stillPond+=`
    if(abs(wp.x+191.)<3.55 && wp.z>347.9 && wp.z<353.6){
     // wn contains instance scale. Classify the falling face in unit space.
     float streak=n(vec2(wp.x*8.8,wp.y*1.78+breeze*13.));
     float sheet=n(vec2(wp.x*43.+streak*.89,wp.y*4.91+breeze*39.));
     float bubblesB=n(vec2(wp.x*9.,wp.z*17.-breeze*13.));
     float bubbleFine=n(vec2(wp.x*36.,wp.z*51.-breeze*51.));
     float distanceB=wp.z-351.77;
     float foamP=distanceB>.0?distanceB:mod(distanceB+.009,.856);
     float front=1.-smoothstep(.06,.34+.58*bubblesB,foamP);
     if(abs(normalize(wn).z)>.27){
      float rope=n(vec2(wp.x*19.+.47*streak,wp.y*1.3+breeze*14.));
      float mist=smoothstep(.24,.83,streak*.33+sheet*.42+rope*.36);
      diffuseColor.rgb=mix(vec3(.062,.213,.217),vec3(.83,.94,.922),mist);
      pondMix.a=0.;
     }else{
      float scatter=front*smoothstep(.195,.841,bubblesB*.51+bubbleFine*.61);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.917,.904),scatter);
      pondMix.a*=1.-scatter;
     }
    }
  `;
  const x=-191;
  // Dark timber river dining balcony, flush against north-end B9.
  B(x,2.188,349.51,13.525,.312,4.01,timberDark,timber);
  B(x,2.385,349.51,13.771,.111,4.17,putty,pavers);
  B(x,4.052,347.927,12.824,3.267,.262,0x324343,glazed);
  for(let j=-3;j<=3;j++){
   const u=x+2.036*j;
   B(u,3.973,351.077,.143,3.192,.143,oak,timber);
   B(u,4.081,348.154,.132,3.227,.167,timberDark,timber);
   if(j%2===0)lamp(u,4.761,350.714)
  }
  for(let i=0;i<=44;i++)B(x+(i-22)*.288,2.944,351.412,.061,.958,.064,timberDark,timber);
  B(x,3.418,351.412,12.919,.102,.101,oak,timber);
  B(x,5.51,349.741,13.57,.301,4.56,timberDark,timber);
  B(x,5.68,349.741,14.11,.144,5.011,ink);
  // Turn the street roof through ninety degrees to face the water. The
  // individual tile rolls and the eave use the same curved roof section.
  draw(roof,x,G+5.78,349.68,2.76,1.286,7.35,slate,stone,pi/2);
  B(x,7.086,349.68,14.86,.162,.211,ink);
  B(x,7.198,349.68,14.94,.065,.148,0x777974);
  for(let j=-29;j<=29;j++){
   const v=j/29,u=x+7.35*v;
   const tileAt=t=>[u,G+5.8+1.286*((1-t)*.69+(1-t)**2*.31+.112*(t*v)**4),349.68+t*2.76];
   const tone=j%3?0x505856:0x616860;
   beam(tileAt(0),tileAt(.5),.061,.078,tone);beam(tileAt(.5),tileAt(1),.061,.078,tone);
   const [,y,q]=tileAt(1);
   box(u,y-.093,q,.259,.185,.133,ink);
   box(u,y-.197,q-.312,.106,.093,.74,oak,timber);
   box(u,y-.211,q+.052,.078,.049,.029,goldTrim);
  }
  for(let j=-3;j<=3;j++){
   const u=x+j*2.036;
   for(const a of arms)beam([u,G+4.626,351.15],[u+a*.621,G+5.354,351.15],.084,.11,oak,timber);
   B(u,5.208,351.1,.621,.148,.39,oak,timber);
   B(u,5.31,351.19,.881,.094,.67,timberDark,timber);
   B(u,5.055,351.162,.269,.118,.236,goldTrim);
   if(j<3)for(let k=1;k<8;k++)B(u+k*.2545,4.841,348.131,.038,.965,.05,oak,timber);
  }
  B(x,4.365,348.126,12.57,.087,.086,oak,timber);
  B(x,2.187,351.539,13.127,.04,.039,peach,lit);
  for(let s of arms){
   B(x+s*5.09,1.07,349.603,3.281,2.14,3.915,0x88837a,pavers);
   block(x+s*5.09,349.603,3.281,3.915,5.9)
  }
  B(x,1.076,348.094,6.91,2.159,.451,ink);block(x,348.84,6.9,2.684,1.54);
  for(let i=0;i<4;i++){
   const z=348.742+i*.856,y=1.843-i*.43;
   B(x,y-.072,z,6.806,.142,.887,0x508d92,stillPond);
   B(x,y-.238,z+.424,6.808,.479,.086,0x7ca6a6,stillPond);
   for(let j=0;j<4;j++){
    const angle=(j+.5)*pi/8;
    const dy=.113*cos(angle),dz=.113*sin(angle);
    draw(cube,x,G+y-.093+dy,z+.397+dz,6.798,.039,.052,0x77a5a3,stillPond,new T.Quaternion().setFromAxisAngle(V(1,0,0),angle))
   }
   B(x,(y-.213)*.5,z-.071,6.819,y-.214,.812,0x465856);
  }
 }
 // The entry court and the lamps are a game interpretation of the route
 // between the station and the canal, not a surveyed heritage installation.
 function entryCourt(){
  const gate=-179.22;
  const arc=Math.acos(-1.62/1.84);
  const circle=(a,r)=>[gate+.266,G+1.62+r*cos(a),366+r*sin(a)];
  for(let n=0;n<35;n++){
   const start=(2*n/35-1)*arc,end=start+2*arc/35;
   beam(circle(start,1.99),circle(end,1.99),.123,.086,0x707168);
   if(n)beam(circle(start,1.754),circle(start,1.952),.021,.018,0x575b53)
  }
  // Grey-brick skirt, mitred lintels and exposed rafter tails.
  for(const side of arms){
   for(const k of arms){
    const x=gate+.25*k,z=366+3.83*side;
    for(let j=0;j<3;j++){
     B(x,.151+j*.183,z,.039,.179,3.96,j===1?0x777773:0x7d7c77);
     for(let t=0;t<6;t++)B(x+k*.021,.151+j*.183,z+.595*(t-2.5+j%2*.5),.011,.179,.012,0xb9b099)
    }
    B(x,.608,z,.136,.08,3.97,0x696861);
    B(x,2.72,z,.21,.098,2.36,0x6f716c);
    B(x,2.795,z,.244,.053,2.483,0x98968e)
   }
   B(gate+.278*side,3.852,366,.197,.163,12.21,0x483a30,timber);
   for(let j=-15;j<=15;j++)B(gate+.425*side,3.793,366+j*.389,.336,.124,.097,0x614530,timber)
  }
  // Recessed gardens stay off the open path and below the grille windows.
  for(const s of arms){
   const z=366+s*3.97;
   B(-175.19,.018,z,7.23,.061,3.94,0x897a66,pavers);
   B(-175.19,.071,z-s*1.98,7.41,.124,.127,0x858178);
   for(let i=0;i<11;i++){
    const x=-178.39+i*.637,u=z+.859*s*sin(i*2.54),w=.32+.17*cos(i*3.28);
    draw(gardenStoneMesh,x,G+.137,u,w*1.39,w*.97,w,0x99937d,wetGranite,i*2.14);
    draw(boughs,x,G+.163,z-s*(1.35+.13*cos(i)),.69,.284+.097*sin(i),.57,i%3?0x506a35:0x738345,crown,i);
    draw(treeFloor,x,G+.133,z-s*(1.27+.12*sin(i)),.55,.418,.47,0x849449,leaflets,i)
   }
   const u=-177.92,v=z+s*1.091;
   draw(gardenStoneMesh,u,G+.591,v,.421,.964,.433,0x847e6c,wetGranite,1.63);
   draw(gardenStoneMesh,u+.52,G+.326,v-s*.068,.397,.579,.347,0x948e7f,wetGranite,.32);
   bamboo(-177.34,v,s);
   lamp(gate+.612,3.058,366+s*2.424,1.28);
   B(gate+.442,3.785,366+s*2.424,.62,.079,.081,timberDark,timber)
  }
 }
 function bamboo(x,z,side){
  // Draw one spray per node; the narrow, drooping leaves are two-sided.
  const geo=bamboo.spray??=(()=>{
   const p=[];
   for(let j=0;j<13;j++){
    const a=j*2.399,b=.23+.269*sin(j*2.24)**2;
    const tip=[b*cos(a),.08*sin(j*1.42)-.173,b*sin(a)];
    const mid=[.53*tip[0],.04+.027*cos(j*4.15),.53*tip[2]];
    for(const s of arms)p.push(0,0,0,...mid,mid[0]+s*.029*sin(a),mid[1]-.014,mid[2]-s*.029*cos(a),
     ...tip,mid[0]+s*.029*sin(a),mid[1]-.014,mid[2]-s*.029*cos(a),...mid);
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
  })();
  for(let i=0;i<9;i++){
   const u=x+i*.339,v=z+side*.36*cos(i*1.61),h=2.46+.711*sin(i*1.28)+.317*cos(i*3.47);
   const dx=.31*sin(i*2.43),dz=.31*cos(i*1.13);
   beam([u,G+.012,v],[u+dx,G+h,v+dz],.043,.041,i%2?0x697439:0x525f30);
   for(let k=0;k<=5;k++){
    const t=.45+.11*k,w=.84+.37*sin(k*5.34+i);
    draw(geo,u+dx*t,G+h*t,v+dz*t,w,w,w,(i+k)%3?0x577e35:0x7e983f,leaflets,2.32*(i+k))
   }
  }
 }
 function promenade(){
  // Directional paving, embedded kerb lights and groups of low planting
  // keep the walking strip and the north/south street open.
  for(const s of arms){
   for(const [x,w] of [[-133.435,41.93],[-173.405,11.61]]){
    B(x,.049,366+s*1.285,w,.013,.122,0x67716b);
    B(x,.052,366+s*1.164,w,.014,.025,0xc2a675)
   }
   for(let j=0;j<8;j++){
    const x=-117.5-j*4.94,z=366+s*2.26;
    B(x,.072,366+s*1.471,.448,.024,.117,ink);
    B(x,.089,366+s*1.471,.312,.018,.06,peach,lit);
    if((j===1||j===6)&&s>0)continue;
    for(let k=-2;k<=2;k++){
     const a=x+.704*k,v=z+.11*sin(j*3.61+k*1.27),h=.432-.054*abs(k)+.098*sin(k+j);
     draw(boughs,a,G+.134,v,.764,h,.516,(j+k)%3?0x416340:0x67803d,crown,k);
     draw(treeFloor,a,G+.065,v,.694,.543,.571,0x839348,leaflets,k);
     if(k===1||k===-1)for(let m=0;m<8;m++)
      draw(leaf,a+.33*sin(m*2.4),G+.104+h+.044*sin(m),v+.24*cos(m*2.4),.068,.053,.051,j%2?0xe4b0a8:0xe9dfb2,stone,m)
    }
   }
   B(-161+s*5.92,.001,366,2.72,.029,3.114,0xaaa99e,pavers);
   B(-161+s*4.988,.035,366,.47,.039,2.975,0xc3a575);
   for(const t of arms)B(-161+s*5.72,.039,366+t*1.415,1.951,.036,.122,0x697168)
  }
  for(let n=-3;n<=3;n++)B(-161+1.13*n,.021,366,.55,.013,2.99,0xeeeada,enamel)
 }
 function path(){
  // A visible stone route starts just outside the station concourse.
  // Preserve the north-south vehicle lane and the gate's full clearance.
  for(let [a,b] of [[-154.4,-112.47],[-179.21,-167.6]]){
   B((a+b)/2,.009,366,b-a,.069,3.167,0xbbb8ab,pavers);
   for(let side of arms)B((a+b)/2,.051,366+side*1.471,b-a,.034,.147,0x716c5f,pavers);
   for(let j=a+.56;j<b;j+=1.518)B(j,.047,366,.023,.012,2.881,0x797060)
  }
  for(let s of arms){
   const x=-191+7.621*s;
   B(x,-.013,374.23,6.519,.121,47.73,0xaaa595,pavers);
   B(x,.041,374.21,6.113,.028,47.583,0xbdb7a9,pavers);
   for(let j=0;j<31;j++)B(x,.059,350.907+j*1.523,5.989,.011,.021,0x776f63);
   for(let j=0;j<3;j++)B(x+s*(j-.62)*1.43,.058,374.03,.017,.015,47.129,0x857d6b);
   for(let z of [354.25,360.4,371.84,375.35,388.59,396.67]){
    const xx=-191+s*4.552;
    P(xx,.242,z,.136,.469,putty);
    P(xx,.462,z,.169,.095,0x76716a);
    P(xx,.688,z,.066,.387,timberDark,timber);
    P(xx,.978,z,.152,.31,0xf2ce99,lit);
    P(xx,.811,z,.172,.043,ink);
    P(xx,1.122,z,.177,.027,goldTrim);
    for(let k=0;k<6;k++){
     const a=k*pi/3;
     P(xx+.153*cos(a),.974,z+.153*sin(a),.012,.294,timberDark,timber)
    }
    P(xx,1.167,z,.197,.084,ink)
   }
  }
  promenade();entryCourt();
  blade(-115.56,369.145,pi*.5,'江南水镇  ↗','月洞门 · 临河街');
  blade(-149.82,367.969,pi*.5,'↑  江南水镇','过街后穿月洞门');
  blade(-177.75,363.66,pi*.5,'↑  水镇长廊','穿门左转 · 临河街',.71);
  blade(-181.62,368.94,pi*.5,'←  临河街','叠水  →');
  blade(-201.93,395.73,pi,'B15 水上小岛  →','沿河步道 · 过支河');
  blade(-214.13,409.72,pi,'沿河向南','B15  ·  岛桥');
  blade(-216.61,440.77,pi,'↑   B15 岛桥','先到南端公路桥');
  blade(-216.61,472.81,pi,'B15 岛桥  →','过桥后沿河向北');
  blade(-246.11,472.25,pi*.5,'B15 水上小岛  →','沿河步道 · 向北');
  blade(-247.515,466.861,pi*.5,'B15 岛桥  →','水上小岛 · 取景处');
  blade(-245.81,440.11,0,'B15   水上小岛','←  岛桥入口');
  // Clay pots with clipped bushes and a drift of cream seasonal flowers.
  for(let [x,z] of [[-181,361],[-181,386.89],[-197.76,372.11],[-198.311,395.65],[-175,369],[-176,362.8]]){
   P(x,.258,z,.317,.49,0x815135,fired);P(x,.483,z,.361,.074,0x995d3b,fired);
   draw(boughs,x,G+.66,z,.56,.45,.59,0x576d37,crown);
   for(let j=0;j<6;j++)draw(leaf,x+.282*cos(j),G+1.004+next()*.057,z+.27*sin(j),.066,.072,.068,0xf9dfb5)
  }
 }
 // Leave the centre of the canal open for the arch reflection. The small
 // floating rosettes and rushes stay against the kerb outside both crossings.
 function shallows(){
  for(const [s,z] of [[1,356.2],[-1,362.25],[-1,371.06],[1,374.4],[-1,378.99],[1,380.69],[-1,387.04],[1,388.73]]){
   const x=-191+s*3.61;
   for(let i=0;i<10;i++){
    const t=i*2.39,r=.34+.08*(i%4);
    const u=x+s*.296*cos(t),v=z+sin(t)*r*1.59,h=.18+.25*cos(t*1.65)**2;
    waterGarden.grass(u,G+.09,v,h*1.14,t);
    if(i%4===1){
     const y=G+.083+h*1.52;
     beam([u,G+.084,v],[u+.053,y,v-.045],.009,.009,0x728648);
     const end=V(u+.053,y,v-.045),axis=V(.053,h*1.52,-.045).normalize();
     const mid=end.clone().addScaledVector(axis,.045);
     draw(cyl,mid.x,mid.y,mid.z,.012,.097,.012,0x734927,timber,new T.Quaternion().setFromUnitVectors(unit,axis));
     ball(mid.x,mid.y,mid.z,.013,.061,.013,0x734927);
     const tip=end.clone().addScaledVector(axis,.129);
     beam(end.toArray(),tip.toArray(),.004,.004,0x996536)
    }
   }
   for(let i=0;i<7;i++){
    const u=x-s*(.39+.414*sin(i*1.27)**2),v=z+(i-3)*.36,size=.161+.092*cos(i*1.82)**2;
    waterGarden.lily(u,G+.092+.005*(i%2),v,size,i*2.4,i===2||i===5)
   }
  }
 }
 function street(){
  // Three broken frontage runs on each bank. Leave open alleys at the
  // original central pavilion and clear the stairs at the humpback bridge.
  path();
  house(-177.397,354.317,5.81,9.62,-1,1,3);
  house(-177.36,376.98,5.94,8.768,-1,2,3);
  house(-177.367,390.23,6.182,12.262,-1,1,4);
  house(-202.91,355.209,6.862,9.964,1,2,3);
  house(-203.684,375.723,6.1,8.369,1,1,3);
  house(-202.85,390.563,5.771,13.475,1,2,4);
  spillway();courts();shallows();watersideWillows();
  for(let [x,z] of [[-176.92,382.85],[-203.82,381.734]]){
   P(x,.445,z,.12,.792,timberDark);P(x,.848,z,.577,.088,oak,timber);
   block(x,z,1.156,1.156,.878);
   for(let s of arms){
    P(x+s*.903,.265,z,.199,.494,oak,timber);
    P(x+s*.903,.519,z,.273,.067,timberDark);
    P(x+.301*s,.959,z,.069,.134,cream);
   }
   P(x,.991,z,.125,.208,0x556c58);P(x,1.116,z,.091,.047,cream)
  }
 }
 // The water court is an interpretation of the island garden, not a
 // surveyed plan. Put the open lattice only at the pond edge, leaving the
 // line through the covered bridge and all public passages clear.
 function screen(x,z){
  const y=1.84;
  B(x,.167,z,2.737,.209,.334,stoneGrey,pavers);
  B(x,.489,z,2.64,.535,.234,cream);
  B(x,.784,z,2.665,.092,.29,stoneGrey);
  B(x,3.358,z,2.65,.752,.187,cream);
  B(x,3.823,z,2.727,.207,.233,timberDark,timber);
  for(let s of arms){
   B(x+s*1.32,1.992,z,.084,3.566,.214,timberDark,timber);
   B(x+s*1.32,3.702,z-.326,.103,.121,.718,timberDark,timber);
   B(x+s*1.105,y+.06,z,.381,2.19,.187,cream);
   B(x+s*.892,y+.06,z,.092,2.147,.219,timberDark,timber);
   B(x,y+.06+s*1.039,z,1.87,.083,.214,timberDark,timber);
  }
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
   const X=x+j*.562,Y=y+.06+k*.667;
   for(let s of arms){
    B(X+s*.172,Y,z,.037,.668,.061,oak,timber);
    B(X,Y+s*.117,z,.561,.037,.062,oak,timber);
   }
  }
 }
 // The ridge runs along the long gallery axis. A gable spanning the full
 // length would put the fire wall across the pond-facing opening.
 function longRoof(x,y,z,rx,rz,r){
  draw(roof,x,G+y,z,rz,r,rx,0x343f44,stone,pi/2);
  B(x,y-.081,z,rx*2,.159,rz*2,timberDark,timber);
  B(x,y+r+.041,z,2*rx+.087,.16,.181,ink);
  B(x,y+r+.137,z,2*rx+.143,.061,.133,slate);
  const n=Math.ceil(2*rx/.265);
  for(let s of arms){
   B(x,y-.02,z+s*rz,rx*2+.071,.161,.127,ink);
   B(x+s*(rx-.25),y+.11,z,.122,.252,rz*1.655,oak,timber);
   for(let j=0;j<=n;j++){
    const t=j/n*2-1,u=x+rx*t;
    const A=v=>[u,G+y+r*(.69*(1-v)+.31*(1-v)**2+.112*(v*t)**4)+.017,z+s*rz*v];
    beam(A(0),A(.5),.069,.075,slate);
    beam(A(.5),A(1),.069,.075,j%5?0x455158:0x545e61);
    if(j%2===0)B(u,y-.179,z+s*(rz-.293),.112,.094,.671,oak,timber)
   }
  }
 }
 function gardenEdge(){
  // Group shoreline boulders, emergent leaves and pads in drifts, with
  // breaks for the reflected facade. Campus photo LQ-019 informs materials.
  const shades=[0x786e58,0x99947a,0xb2aa8a,0x78765f,0x918b78];
  for(const [x,z,s,dir] of [
    [-248.5,459.86,.83,-1],[-253.67,460.08,.53,-1],[-260.72,459.91,.92,-1],
    [-274.2,460.22,.79,-1],[-279.72,460.08,1.04,-1],[-257.7,454.98,.87,1],
    [-269.85,455.01,.71,1],[-276.76,454.85,.95,1],[-250.88,455.11,.67,1],
    [-250.65,426.74,.91,1],[-269.3,426.81,.74,1],[-279,430.55,.71,-1]
  ]){
   for(let j=-3;j<=3;j++){
    const a=s*(.93-.193*abs(j))*(.76+next()*.37);
    draw(gardenStoneMesh,x+j*.51*s,G+.114+a*.096,z+dir*(.48*next()+.091),a,a*(.53+next()*.47),a*.821,shades[Math.floor(next()*5)],wetGranite,next()*5)
   }
   for(let j=-1;j<=1;j++){
    const u=x+s*(j*1.19+.13),v=z+dir*s*(.82+next()*.23);
    for(let k=0;k<6;k++){
     const a=k*2.4,span=.17+next()*.179,dx=cos(a)*span,dz=sin(a)*span,h=.199+next()*.328;
     const tilt=new T.Quaternion().setFromUnitVectors(unit,V(dx,h,dz).normalize());
     draw(leaf,u+.54*dx,G+.126+.53*h,v+.54*dz,.056,.6*Math.hypot(span,h),.031,k%2?0x6e9339:0x527130,stone,tilt)
    }
    for(let k=0;k<4;k++){
     const a=k*2.39+next(),r=.062+next()*.081;
     draw(cyl,u+.292*cos(a),G+.145+next()*.009,v+dir*.481+.262*sin(a),r,.012,r*.896,k%2?0x789745:0x516d39,stone,a)
    }
   }
  }
 }
 function island(){
  // Retain the original B15 door and shell, but replace the flat lawn around it
  // with a continuous shallow water belt. Both crossings are genuine free space.
  function pond(x,z,w,d){
   B(x,.04,z,w,.101,d,0x415c5c);
   B(x,.111,z,w+.015,.049,d+.012,0x437575,stillPond);
   block(x,z,w,d,.3);
   for(let j=0;j<w*d*.068;j++){
    const u=x+(next()-.5)*(w-.52),v=z+(next()-.5)*(d-.53);
    draw(cyl,u,G+.151,v,.062+next()*.11,.016,.109,0x6c8a49,stone,next()*4)
   }
  }
  pond(-281.021,443,2.864,23.6);
  pond(-245.779,436.06,1.597,9.94);
  pond(-245.779,449.94,1.597,9.94);
  pond(-263.716,428.78,37.466,4.842);
  pond(-274.967,457.52,14.969,5.44);
  pond(-254.569,457.52,19.134,5.44);
  for(let s of arms){
   const v=443+s*1.821;
   // Keep the bank-side path at x = -244 clear, including the rail ends.
   for(let j=0;j<=3;j++)B(-247.018+.717*j,.571,v,.177,1.12,.177,cream);
   for(let y of [.33,.932])B(-245.943,y,v,2.29,.112,.106,cream);
   B(-245.943,.073,v,2.37,.174,.236,stoneGrey);
   block(-245.943,v,2.37,.174,1.1);
   B(-265.793+s*1.463,.614,457.567,.152,.152,6.505,dark);
   for(let j=-3;j<=3;j++)B(-265.793+s*1.463,.356,457.567+j*1.048,.136,.923,.136,oak,timber);
   block(-265.793+s*1.463,457.567,.143,6.473,.7);
   for(let z of [431.12,454.799]){
    const half=z<440?18.663:s===1?10.326:7.486;
    const x=s===-1?-282.454+half*.5:-244.98-half*.5;
    B(x,.137,z,half,.259,.202,putty)
   }
   if(s===-1)B(-263.72,.122,426.369,37.521,.25,.185,putty)
  }
  B(-265.793,.097,457.571,3.141,.131,6.507,oak,timber);
  // Small covered passage over the garden crossing with a clear central bay.
  gable(-265.793,457.653,2.75,5.26,3.333,1.05);
  for(let s of arms){
   const u=-265.793+s*1.463;
   for(let j=-1;j<=1;j++)P(u,1.677,457.6+j*2.472,.103,3.191,oak,timber);
   B(u,3.03,457.6,.183,.233,5.434,timberDark,timber);
   for(let j of arms)lamp(u,2.244,457.6+j*1.74)
  }
  for(let i=0;i<11;i++){
   const x=-248.641-2.777*i;
   if(i===6)continue;
   B(x,.278,454.032,.42,.494,.407,stoneGrey,pavers);
   B(x,.52,454.032,.394,.086,.402,putty);
   B(x,2.239,454.033,.21,3.43,.21,timberDark,timber);
   B(x,3.713,454.033,.621,.194,.333,oak,timber);
   if([0,2,4,8,9].includes(i))screen(x-1.3885,454.74);
   if(i%2===1)lamp(x,3.178,454.511,1.31);
   for(let j=0;j<3;j++){
    const v=454.512+next()*.464,t=x+next()*.67;
    draw(leaf,t,G+.232,v,.518,.382,.42,0x79817b,stone,j);
    draw(boughs,t,G+.42,v,.441,.397,.394,0x6f843b,crown,j)
   }
  }
  B(-262.54,4.032,454,29.61,.231,1.716,timberDark,timber);
  B(-262.54,4.212,454,29.81,.141,1.946,ink);
  for(let j=-13;j<=13;j++)B(-265.793,.168,457.56+j*.239,3.121,.015,.019,timberDark);
  B(-245.498,.11,443,4.211,.081,3.771,putty,pavers);
  for(let j=0;j<=7;j++)B(-247.496+j*.562,.159,443,.019,.024,3.654,stoneGrey);
  // Garden screen and open-sided timber gallery on the southern bank.
  B(-257.461,.006,464.467,13.891,.138,5.416,putty,pavers);
  longRoof(-257.461,3.466,464.46,6.56,2.22,1.071);
  for(let s of arms){
   for(let j=-2;j<=2;j++){
    let x=-257.461+j*2.805,z=464.467+s*1.458;
    P(x,1.653,z,.113,3.306,oak,timber);
    P(x,.193,z,.201,.391,putty);
    for(let dir of arms)if(abs(j+dir)<3)beam([x,G+2.563,z],[x+dir*.638,G+3.115,z],.112,.109,oak,timber);
    block(x,z,.287,.287,3.5);
    if(s===-1&&j%2===0)lamp(x,2.613,z-.261)
   }
   B(-257.461,3.137,464.467+s*1.458,11.52,.262,.341,timberDark,timber);
   B(-265.83+s*6.246,.115,460.239,9.37,.261,.185,putty)
  }
  display('B15  ·  水上小岛',-257.461,3.128,466.099,2.385,.436,0);
  B(-244.011,.041,459.233,1.901,.097,29.737,0xb9ad95,pavers);
  for(let j=0;j<16;j++){
   const z=445.81+j*1.811;
   B(-244.001,.097,z,1.849,.014,.024,0x7d776a);
   if(j%3===0)P(-243.217,.489,z,.075,.871,slate)
  }
  for(let j=0;j<18;j++){
   const x=-281.5+j*2.03;
   if(abs(x+265.79)<2.29)continue;
   for(let k of arms){
    const z=k<0?426.12:460.591;
    if(j%4!==2)draw(boughs,x,G+.267,z,.71+next()*.479,.308+.321*next(),.561,next()>.42?0x526a31:0x7c8a4b,crown);
    draw(leaf,x+.373,G+.237,z-k*.171,.621,.309,.419,0x8d8d80,stone,j);
    if(j%3===0)draw(twigs,x-.593,G+.637,z,.881,.429,.621,0x9a8737,leaflets)
   }
  }
  gardenEdge();
  // A short line of low garden trees brackets the shore gallery.
  for(const [x,z,h] of [[-270.131,462.49,4.35],[-249.62,464.721,5.63],[-245.997,468.725,4.84],[-274.933,424.525,5.51]]){
   P(x,h*.291,z,.108,h*.582,0x514331,timber);
   for(let n=0;n<7;n++){
    const a=n*2.37,v=h*(.61+n*.043),r=1.171-n*.119,u=x+cos(a)*r,w=z+sin(a)*r;
    beam([x,G+h*.47,z],[u,G+v,w],.075,.08,0x654330,timber);
    draw(boughs,u,G+v,w,1.071,.713,1.037,n%3?0x65823d:0x778a3b,crown,a);
    draw(twigs,u,G+v,w,1.17,.849,1.201,0x83954a,leaflets,a)
   }
  }
 }
 function berm(){
  // B13 has a planted embankment. Preserve the working entrance to the east.
  const x=-263,z=372.49;
  for(let i=0;i<8;i++){
   const dip=i/7,b=34.6-4.13*dip,v=z-1.016*i;
   const h=5.371-.659*i;
   B(x,h*.497,v,b,h,1.148,i%2?0x646755:0x7b765d,pavers);
   B(x,h,v,b+.34,.175,1.264,i%2?0x627e3d:0x79934b,meadow);
   for(let j=0;j<17;j++){
    const jitter=next()*.642,miss=next();
    if(miss<.161)continue;
    draw(boughs,x-b*.46+j*(b*.92/16)+sin(i*1.347+j)*.471,G+h+.115,v+.337*cos(j*1.867+i),1.36,.478+jitter,.943,miss>.723?0x486235:0x678247,crown,j)
   }
  }
  block(x,368.978,34.77,8.278,6.141);
  for(let s of arms){
   const u=x+s*16.767;
   for(let i=0;i<=7;i++){
    const q=z-i*1.019,h=5.577-i*.663;
    B(u,h*.5,q,.564,h,1.11,0xb9b4a1,pavers);
    B(u,h,q,.784,.176,1.137,cream)
   }
  }
  blade(-249.2,362.661,pi,'B13  ·  山体花园','入口在东侧')
 }
 function init(){
  if(made)return;
  const prior=root;root=scene;
  replant();canalMirror();street();island();berm();flush();
  root=prior;made=true;
  const old=globalThis.scenicTick;
  globalThis.scenicTick=(age,night,wet)=>{
   if(old)old(age,night,wet);
   for(let o of labels)o.visible=o.position.distanceToSquared(cam.position)<4900
  }
 }
 return {targets,init}
})();
heritage.init();


