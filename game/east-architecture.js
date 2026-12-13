// Shanghai campus references and interpretation limits are in east-architecture.md.
// Run once after the existing halls and before grounding/stream. All mesh instances
// use the existing materials and geometry bank. There are no new frame callbacks.
const eastArchitecture=(()=>{
 const before=seed,prior=root;
 const ledger=[],pair=[-1,1];
 const ash=0x3a4143,cream=0xecdcc3,bronze=0xb88955,light=0xe4ddd0,bronzed=0x745340;
 // Masonry, soffit, glazing, metal, brick. LQ-025/106/127 show interlocking
 // white limestone bays and warm brick offices carrying taller glazed endings.
 const palettes=[
  [0xc8b18f,0xf0e5cf,0x415762,0x887255,0],
  [0x884937,0xdcc5a8,0x384953,0xb47645,1],
  [0xd7cbaf,0xf1eddf,0x4d6c77,0x585449,0],
  [0x9e563f,0xe0c0a5,0x344453,0x6e4433,1],
  [0x966951,0xd0b388,0x40504c,0x655441,1],
  [0xb7a186,0xe8d3af,0x576977,0xaa8756,0],
  [0x743a2f,0xd4b89b,0x384b57,0x5e5346,1],
  [0xd4c5ac,0xefebe1,0x394b56,0x695d4e,0]
 ];
 // Primary elevation, side elevation, rooftop, palette, bay count,
 // handedness and height of the projecting corner. No per-cell random choices.
 const plan={
  F1:['porch','vault','green',0,4,-1,3.1],
  F2:['round','round','dome',5,10,1,1.4],
  F3:['arc','shoulder','setback',4,5,1,3.8],
  F4:['lantern','frame','barrel',2,3,-1,3.1],
  F5:['gallery','porch','twin',5,4,1,3.2],
  F6:['frame','vault','green',7,6,-1,2.4],
  F7:['step','ribbon','lantern',1,4,1,5.4],
  F8:['porch','bow','barrel',3,5,-1,3.5],
  F9:['vault','arc','green',0,5,1,2.6],
  F10:['shoulder','screen','twin',5,5,-1,3.1],
  F11:['arc','porch','lantern',2,4,-1,4.8],
  F12:['bow','ribbon','green',4,5,1,3.5],
  F13:['lantern','arc','setback',0,3,1,3.7],
  F14:['vault','step','barrel',7,4,1,2.9],
  G1:['round','round','dome',1,20,-1,2.6],
  G2:['bow','frame','barrel',3,6,1,2.2],
  G3:['shoulder','ribbon','twin',1,4,-1,5.3],
  G4:['frame','screen','setback',2,5,1,4.9],
  G5:['vault','porch','dome',4,3,1,2.1],
  G6:['ribbon','bow','lantern',6,5,-1,3.8],
  G7:['lantern','step','barrel',0,4,1,3.4],
  G8:['step','frame','twin',3,3,-1,4.8],
  G9:['gallery','vault','setback',1,4,-1,3.4],
  G10:['screen','porch','green',7,7,1,2.8],
  G11:['arc','step','dome',6,4,1,2.2],
  G12:['bow','shoulder','green',2,6,-1,3.5],
  G13:['screen','bow','setback',4,8,-1,4.8],
  G14:['vault','ribbon','barrel',5,5,1,3.4],
  G15:['step','arc','lantern',6,4,1,5.8],
  G16:['frame','lantern','twin',0,3,-1,3.6],
  G17:['porch','screen','dome',3,5,1,3.3],
  G18:['lantern','vault','green',1,3,1,3.8],
  G19:['ribbon','screen','twin',3,6,1,4.1],
  G20:['shoulder','frame','barrel',7,4,1,2.6],
  G21:['arc','ribbon','setback',4,6,-1,3.7],
  G22:['bow','porch','lantern',1,4,-1,4.6],
  G23:['frame','arc','dome',6,5,1,2.5],
  G24:['screen','lantern','green',2,7,-1,3.2],
  G25:['porch','step','setback',3,4,1,3.2]
 };
 const B=(x,y,z,w,h,d,c,m,r)=>box(x,G+y,z,w,h,d,c,m,r);
 const sprig=(x,y,z,w,h,d,c)=>draw(boughs,x,G+y,z,w,h,d,c,crown);
 // Remove the interchangeable rooftop service room, preserving acoustic plant
 // on domes, all shell walls, glazed entrances, numbered signs and all colliders.
 function dress(holder,b,H,skin,frame,gla,dome){
  let removed=0,changed=0;
  if(!holder)return {removed,changed};
  const wall=C(skin),glassTone=C(gla),lintel=C(frame),co=C(0);
  for(const m of holder.o.children){
   if(!m.isInstancedMesh||!m.instanceColor)continue;
   const a=m.instanceMatrix.array,k=m.instanceColor.array;
   let n=0;
   for(let j=0;j<m.count;j++){
    const off=16*j,u=abs(a[off+12]-b.x),v=abs(a[off+14]-b.z),y=a[off+13]-G;
    if(!dome&&y>H+.301&&u<b.w*.5+.06&&v<b.d*.5+.06){removed++;continue}
    if(y>3.45&&y<H-.4&&(u>b.w/2-.4||v>b.d/2-.4)){
     co.fromArray(k,j*3);
     if(m.material===glazed)co.lerp(glassTone,.71);
     else if(m.material===fired||m.material===stone){
      if(abs(a[off+5])>1.4||co.r>.24)co.lerp(wall,.775);
      else co.lerp(lintel,.13)
     }
     co.toArray(k,j*3);changed++
    }
    if(n!==j){a.copyWithin(n*16,off,off+16);k.copyWithin(n*3,j*3,j*3+3)}
    n++;
   }
   m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
  return {removed,changed}
 }
 function make(b){
  const {id,x,z,w,d}=b,h=b.hall,dir=h.dir,F=id[0]==='F',N=+id.slice(1);
  const [front,side,roof,colour,n,hand,rise]=plan[id];
  const H=h.solid[4]-(h.radius?0:.85),levels=Math.round(H/3.55);
  const [wall,cap,glassTone,metal,brick]=palettes[colour],m=brick?fired:stone;
  const owner=tileHolders.find(t=>t.cx===x&&t.cz===z&&t.range===315);
  root=owner?.o||scene;
  const changed=dress(owner,b,H,wall,cap,glassTone,roof==='dome');
  function elevation(code,sideFace,sign,count){
   const span=sideFace?w:d,normal=sideFace?d:w,L=span-.87,step=L/count;
   const depth=sideFace?(F?.73:1.061):.619;
   function pos(u,v,t){return sideFace?[x+u,G+v,z+sign*(normal/2+t)]:[x+sign*(normal/2+t),G+v,z+u]}
   function A(u,v,t,W,V,D,color,mat){
    box(...pos(u,v,t),sideFace?W:D,V,sideFace?D:W,color,mat)
   }
   const trim=(u,v,t,W,D,c)=>A(u,v,t,W,.16,D,c);
   function fill(u,y,offset,length){
    A(u,y,offset,length,.36,.562,cap);
    const nl=Math.ceil(length/1.02);
    for(let j=0;j<nl;j++){
     const [xx,yy,zz]=pos(u+length*((j+.5)/nl-.5),y+.26,offset);
     sprig(xx,yy-G,zz,.56,.31+.083*((j+N)%3),.516,[0x5b7844,0x4f6a37,0x718343][j%3])
    }
   }
   // Upper projections clear every real door, showcase and address sign.
   const base=sideFace?3.73:5.54,top=H-.35,ht=top-base;
   function tower(u,W,add,offset,slits,vertical){
    const mid=base+(ht+add)/2;
    A(u,mid,offset*.51,W,ht+add,offset,glassTone,glazed);
    for(let k=0;k<=slits;k++){
     const outer=k===0||k===slits,a=u+W*(k/slits-.5);
     A(a,mid,offset+.09,outer?.528:.137,ht+add+.12,outer?.608:.213,outer?wall:metal,outer?m:stone);
     if(outer)A(a,mid,offset+.414,.12,ht+add+.14,.08,cap)
    }
    for(let k=2;k<levels+(add>3?1:0);k++)if(3.55*k>base&&3.55*k<top+add-.36){
     A(u,3.55*k,offset+.037,W,vertical?.19:.391,.146,vertical?ash:wall,vertical?stone:m)
    }
    trim(u,base-.01,offset*.51,W+.65,offset+.87,cap);
    A(u,top+add,offset*.5,W+.826,.39,offset+1.06,cap);
    trim(u,top+add+.247,offset*.5,W+.79,offset+1.024,metal)
   }
   if(code==='shoulder'||code==='step'||code==='lantern'){
    const W=L*(code==='lantern'?.35:code==='step'?.448:.316);
    tower(hand*(L-W)*.5,W,rise+.32,depth+1.14,code==='step'?4:3,code==='lantern');
    if(code==='step')tower(hand*(L*.5-W-L*.15-.45),L*.3,.84,depth+.62,2,false);
    if(code==='shoulder')for(let k=2;k<=levels;k++)trim(-hand*W*.5,3.55*k-.084,depth*.51,L-W,.99+depth,cap);
    if(code==='lantern'){
     const center=hand*(L-W)*.5;
     for(let k=0;k<5;k++)A(center,H+rise-1.016+k*.178,depth+1.55,W-.252,.079,.147,metal)
    }
   }else if(code==='arc'||code==='vault'||code==='porch'){
    const baseY=code==='porch'?base:code==='vault'?max(base,H-10.44):max(base,H-7.16);
    const r=step*.439,high=code==='porch'?min(baseY+5.85,top-.09):top;
    const spring=high-r-.22;
    for(let j=0;j<=count;j++){
     const a=-L*.5+step*j,bot=baseY-.071;
     A(a,(bot+spring)*.5,depth,.431,spring-bot,.93,code==='arc'?cap:wall,code==='arc'?stone:m);
     A(a,spring,depth,.71,.226,1.08,cap);
     if(j<count){
      const mid=a+step*.5;
      arcStrip(t=>pos(mid+r*cos(pi*t),spring+r*sin(pi*t),depth+.17),11,.294,.351,cap);
      A(mid,spring+r-.085,depth+.34,.284,.51,.318,metal);
      A(mid,bot+.131,depth,step,.15,.951,metal);
      if(code==='porch'&&j%2===1)fill(mid,bot+.29,depth+.269,step*.81)
     }
    }
    A(0,high+.055,depth*.61,L+.913,.283,depth+.964,cap);
    A(0,baseY-.153,depth*.61,L+.83,.313,depth+1.05,cap);
    if(code==='vault')for(let k=0;k<2;k++)trim(0,H+.15+k*.193,depth*.61,L+1.049+k*.28,depth+1.07+k*.16,metal)
    if(sideFace&&F&&baseY>6.5){
     A(0,3.86,.907,L+.77,.318,2.074,cap);
     for(const s of pair){
      fill(s*L*.31,4.189,1.561,L*.29);
      A(s*(L*.5-.36),(baseY+4)*.5,.841,.561,baseY-3.974,.698,wall,m)
     }
    }
   }else if(code==='bow'){
    // Chord-by-chord curved corner in the canal survey, including actual
    // continuous reveals and floor slabs returning into the existing wall.
    const pp=t=>pos((t-.5)*L,0,depth+.033+1.873*sin(pi*t));
    for(let j=0;j<=count;j++){
     const t=j/count,p=pp(t),o=depth+.033+1.873*sin(pi*t);
     A((t-.5)*L,(top+base)/2,o,.37,ht+.42,.37,wall,m);
     if(j===count)break;
     const q=pp((j+1)/count),ang=-Math.atan2(q[2]-p[2],q[0]-p[0]),width=Math.hypot(q[0]-p[0],q[2]-p[2]);
     const chord=(y,h,d0,c,mat)=>B((p[0]+q[0])/2,y,(p[2]+q[2])/2,width+.038,h,d0,c,mat,ang);
     chord((base+top)*.5,ht,.063,glassTone,glazed);
     for(let k=2;k<levels;k++)chord(k*3.55,.406,.307,wall,m);
     for(let v of [base,top])chord(v,.328,.621,cap);
     const gap=depth+.033+1.873*sin(pi*(j+.5)/count);
     for(let v of [base+.016,top-.041])A(((j+.5)/count-.5)*L,v,gap*.46,step+.01,.18,gap*.926,cap)
    }
   }else if(code==='gallery'){
    // F5 and G9 already carry surveyed balconies and a suspended canopy.
    for(let s of pair)for(let k=2;k<=levels;k++){
     const u=s*(L*.5-.71),v=3.55*k-.422;
     A(u,v,depth,.8,.29,1.11,cap);
     A(u,v+.15,depth+.312,.242,.672,.313,metal)
    }
   }else{
    const fins=code==='screen'?count*2:count;
    for(let j=0;j<=fins;j++){
     const a=L*(j/fins-.5),main=j%2===0||j===fins;
     if(code==='ribbon'&&j>0&&j<fins)continue;
     const du=code==='frame'?main?.463:.266:.151;
     A(a,(top+base)/2,depth,du,ht,main?1.04:.647,main?wall:metal,main?m:stone);
     if(main)A(a,(top+base)/2,depth+.54,du*.61,ht-.15,.122,cap)
    }
    for(let k=2;k<=levels;k++)if(code==='ribbon'||code==='frame'&&k%2===1){
     const o=depth+(k%2?.68:.4);
     A(0,k*3.55-.114,o*.5,L+.835,.389,o+1.18,cap);
     trim(0,k*3.55-.371,o*.53,L+.718,o+.968,metal);
     if(code==='ribbon'&&k%3===0&&k<levels)fill(hand*L*.208,k*3.55+.231,o,L*.437)
    }
    for(let y of [base-.036,top+.018])A(0,y,depth*.61,L+.618,.329,depth+1.12,cap)
   }
  }
  function rooftop(){
   const e=H+.22;
   if(roof==='dome')return;
   const top=(u,v,p,W,V,D,c,mat)=>B(x+u,e+v,z+p,W,V,D,c,mat);
   const terrace=(u,p,W,D,Ht,columns,bottom=0)=>{
    top(u,bottom+Ht*.5,p,W,Ht,D,glassTone,glazed);
    top(u,bottom+Ht,p,W+.963,.297,D+.92,cap);
    top(u,bottom+Ht+.183,p,W+.41,.117,D+.452,ash);
    for(let s of pair)for(let k=0;k<=columns;k++){
     const q=k/columns-.5;
     top(u+q*W,bottom+Ht*.5,p+s*(D*.5+.09),.202,Ht,.277,k%2?metal:cap);
     top(u+s*(W*.5+.09),bottom+Ht*.5,p+q*D,.277,Ht,.174,k%2?metal:cap)
    }
   };
   if(roof==='barrel'){
    // LQ-127 foreground: barrel skylight behind the high stone rim.
    const r=min(d*.184,w*.216),length=w*.62;
    top(0,.56,0,length,1.05,2*r,wall,m);
    const tilt=new T.Quaternion();
    for(let j=0;j<12;j++){
     const a=(j+.5)*pi/12;
     tilt.setFromAxisAngle(V(1,0,0),a-pi/2);
     B(x,e+1.03+r*sin(a),z-r*cos(a),length,.148,r*.265,0x647b85,glazed,tilt);
     for(const k of [-1,0,1])B(x+k*length*.49,e+1.03+(r+.079)*sin(a),z-(r+.079)*cos(a),.156,.211,r*.279,cap,stone,tilt)
    }
    for(const s of pair){
     // End sheeting only above the roof membrane.
     for(let j=-5;j<=5;j++){
      const Ht=r*Math.sqrt(1-(j/5.6)**2);
      top(s*length*.496,1.03+Ht*.5,j*r/5.6,.13,Ht,.181*r,glassTone,glazed)
     }
    }
   }else if(roof==='setback'){
    terrace(0,0,w*.791,d*.667,rise,7);
    terrace(-hand*w*.14,hand*d*.073,w*.423,d*.379,2.27,4,rise)
   }else if(roof==='twin'){
    for(let s of pair)terrace(s*w*.231,s*hand*d*.075,w*.327,d*.64,rise*(s===hand?1.33:.711),4);
    top(0,.805,0,w*.203,1.623,d*.356,metal)
   }else if(roof==='lantern'){
    terrace(-dir*w*.121,-hand*d*.106,w*.545,d*.534,rise+1.02,5);
    for(let k=0;k<5;k++)top(-dir*w*.121,rise+.227+k*.156,-hand*d*.106,w*.587,.082,d*.589,bronzed)
   }else{
    terrace(-dir*w*.211,0,w*.367,d*.71,rise,5);
    top(dir*w*.118,.092,0,w*.43,.194,d*.719,0x896347,timber);
    for(let s of pair){
     top(dir*w*.216,.313,s*d*.283,w*.406,.519,1.49,wall,m);
     for(let k=0;k<6;k++)sprig(x+dir*w*(.06+k*.061),e+.776,z+s*d*.283,.858,.511+(k%3)*.151,.711,k%2?0x6d823f:0x526e38)
    }
   }
   for(let s of pair){
    top(0,.425,s*(d*.5-.187),w,.841,.397,wall,m);
    top(s*(w*.5-.186),.425,0,.388,.843,d-.4,wall,m);
    top(0,.881,s*(d*.5-.187),w+.113,.136,.558,cap);
    top(s*(w*.5-.186),.881,0,.553,.138,d-.51,cap)
   }
  }
  if(h.radius){
   const radius=h.radius+.49;
   for(let j=0;j<n;j++){
    const a=2*pi*j/n,px=x+sin(a)*radius,pz=z+cos(a)*radius;
    B(px,H*.5+2.93,pz,.399,H-5.43,.671,cap,stone,a);
    B(px,H+.38,pz,.61,.463,.786,metal,stone,a);
   }
   for(let v of [5.722,H-.413,H+.22])ringPath(x,G+v,z,radius+.174,radius+.174,metal,.154);
   const r=h.radius*.78;
   ringPath(x,G+H+.43+r*.698,z,1.026,1.026,bronze,.187)
  }else{
   elevation(front,false,dir,n);
   // Side facing the nearest cross street; F8 and F9 turn toward the square.
   const near=spans.reduce((best,v)=>abs(z-v)<abs(z-best)?v:best,spans[0]);
   const sideSign=id==='F1'||id==='F8'?-1:id==='F9'?1:Math.sign(near-z);
   elevation(side,true,sideSign,max(3,Math.round(w/(n>5?3.02:4.69))));
   rooftop()
  }
  // An elevated light shelf above the entry. Frontage at pavement height is
  // owned by foyers.js; neither a support nor a new solid enters the door.
  if(!h.radius&&front!=='gallery'){
   for(let s of pair){
    const j=z+s*(d/2-2.106),edge=h.face+dir*.638;
    B(edge,3.702,j,1.35,.201,3.44,metal);
    B(edge,3.578,j,1.292,.045,3.242,cap);
    for(let k of pair)beam([edge+dir*.489,G+3.804,j+k*1.205],[edge-dir*.421,G+4.851,j+k*1.205],.062,.062,bronzed)
   }
  }
  const pieces=[...groups.values()].reduce((n0,g)=>n0+g.c.length/3,0);
  ledger.push({id,front,side,roof,colour,n,hand,rise,pieces,...changed});
  flush()
 }
 if(groups.size)flush();
 for(let zone of stops.slice(5,7))for(let b of zone.blocks)if(plan[b.id]&&b.hall)make(b);
 root=scene;
 // Inlaid limestone compass radiating from the existing plaza fountain. Flush
 // with the square, outside the tower base, fixed tram stops and event booths.
 for(let j=0;j<24;j++){
  const a=pi*j/12;
  B(192+9.408*sin(a),.011,-354+9.408*cos(a),j%3?.096:.248,.012,3.049,j%3?0xb09a78:0xdac496,pavers,a)
 }
 for(let r of [8.12,10.86])ringPath(192,G+.003,-354,r,r,0xe2cba2,.044);
 flush();root=prior;
 return {ledger,stable:before===seed}
})();
