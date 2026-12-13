// Open lake skiff. Positive Z is the bow, Y=0 the undisturbed lake surface.
// A shallow floor and tumbling ends, with each plank lofted through the same stations.
const skiff=(hull,rig)=>{
 let seed=617;
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const grain=texture(1024,256,(c,w,h)=>{
  c.fillStyle='#f5ebdb';c.fillRect(0,0,w,h);
  for(let j=0;j<1080;j++){
   let y=next()*h,x=next()*w,d=22+next()*734,a=.4+1.8*next();
   c.beginPath();c.lineWidth=.2+next()*.97;c.strokeStyle=j%3?'#4a22162e':'#fffdeaaa';
   for(let i=0;i<=24;i++){
    const t=x+i*d/24,bend=sin(t*.013+y*.038)*2+cos(t*.021)*1.5;
    const knot=4*sin(y*.22)*Math.exp(-((t-458)**2/2500+(y-149)**2/341));
    c.lineTo(t%w,y+bend+knot+a*sin(t*.0071+y*.015));
    if((t+d/24)%w<t%w)break
   }c.stroke()
  }
  for(let i=1;i<13;i++){
   c.beginPath();c.ellipse(458,149,i*3.6,i*.91,.045,0,2*pi);
   c.strokeStyle=i<4?'#4d281c8e':'#5f352121';c.stroke()
  }
 });
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 const wood=finish(0xffffff,.03,.39),kit=finish(0xffffff,.12,.44),brass=finish(0xffffff,.66,.31);
 wood.map=grain;
 for(const m of [wood,kit,brass])m.vertexColors=true;
 const cedar=0xba6c38,oak=0x7c4228,edge=0x4d271c,seam=0x371e15,cream=0xf1d397,green=0x174b48,metal=0xc99551;
 const shell=group(rig),fittings=group(rig);
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
 const beam=t=>.624*(1-.551*t*t-.31*t**4-.108*t**3),rail=t=>.35+.145*t*t+.058*t**3;
 const L=1.82,skew=(t,h)=>t*(L-(1-h)*.193*abs(t)**3);
 // Cross section of the bilge, chine and strakes. A caulked backing closes the seams.
 const hullAt=(s,t,h,inset=0)=>{
  const x=h<.32?.56+.84375*h:.83+.25*(h-.32);
  const y=(-.165+.122*t*t)*(1-h)+rail(t)*h;
  return [s*max(.002,beam(t)*x-inset),y,skew(t,h)]
 };
 // Batch by finish and moving part. Keep positions, texture directions and fasteners editable.
 function batch(node,build){
  const pools=new Map(),bucket=m=>{
   if(!pools.has(m))pools.set(m,{p:[],uv:[],c:[],i:[],n:[]});
   return pools.get(m)
  };
  const loose=new T.Group();
  const tone=c=>c.isColor?c:C(c);
  function add(g,col,material=kit,transform=null){
   const b=bucket(material),start=b.p.length/3;
   if(transform)g.applyMatrix4(transform);
   const a=g.attributes,k=tone(col);
   b.p.push(...a.position.array);b.uv.push(...a.uv.array);b.n.push(...a.normal.array);
   for(let i=0;i<a.position.count;i++)b.c.push(k.r,k.g,k.b);
   for(const j of g.index.array)b.i.push(start+j)
  }
  function block(x,y,z,w,h,d,c,mat=kit){part(loose,x,y,z,w,h,d,{c,mat})}
  function pin(x,y,z,r,h,c=metal,axis='y',mat=brass){return radial(loose,x,y,z,r,h,{c,mat},axis,10)}
  function cord(path,r,c,mat=kit){
   const pts=path.map(v=>V(...v));
   add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),max(4,path.length-1),r,7,false),c,mat)
  }
  function sweep(rows,c,mat=wood,length=1,span=.28){
   const b=bucket(mat),base=b.p.length/3,u0=next(),v0=next(),color=tone(c),q=rows[0].length;
   const f=V(),up=V(),right=V();
   for(let j=0;j<rows.length;j++){
    const row=rows[j];
    for(let k=0;k<q;k++){
     const a=row[k],prev=rows[max(0,j-1)][k],after=rows[min(rows.length-1,j+1)][k];
     right.fromArray(after).sub(f.fromArray(prev));up.fromArray(row[min(q-1,k+1)]).sub(f.fromArray(row[max(k-1,0)]));
    const normal=right.cross(up).normalize();
     b.n.push(normal.x,normal.y,normal.z);b.p.push(...a);
     b.uv.push(u0+length*j/(rows.length-1),v0+span*k/(q-1));
     b.c.push(color.r,color.g,color.b);
     if(k&&j){const i=base+j*q+k;b.i.push(i-q-1,i-1,i,i-q-1,i,i-q)}
    }
   }
  }
  // Bevel the four long corners of a timber and cap both ends.
  function plank(paths,c,len,span=.25){
   const rows=paths.map(([x,y,z,w,h])=>[
    [x-w*.92,y+h,z],[x+w*.92,y+h,z],[x+w,y+h*.7,z],[x+w,y-h*.7,z],[x+w*.92,y-h,z],
    [x-w*.92,y-h,z],[x-w,y-h*.7,z],[x-w,y+h*.7,z],[x-w*.92,y+h,z]
   ]);
   sweep(rows,c,wood,len,span);
   for(const r of [rows[0],rows.at(-1)])sweep([[r[0],r[7],r[6],r[5]],[r[1],r[2],r[3],r[4]]],c,wood,.08,.08)
  }
  build({block,pin,cord,sweep,plank,loose});
  loose.updateMatrixWorld(true);
  for(const q of loose.children)add(q.geometry.clone(),q.material.c,q.material.mat,q.matrixWorld);
  for(const [mat,b] of pools){
   const g=new T.BufferGeometry();
   for(const [id,s,k] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(id,new T.Float32BufferAttribute(s,k));
   g.setIndex(b.i);
   const obj=mesh(node,g,mat);obj.receiveShadow=true
  }
 }
 shell.name='08 • lofted cedar hull';
 batch(shell,({sweep,plank,block,pin,cord})=>{
  const sections=[0,.19,.32,.475,.643,.812,1];
  for(const s of [-1,1]){
   const rows=fn=>seq(42,u=>fn(2*u-1));
   sweep(rows(t=>sections.map(h=>hullAt(s,t,h,.007))),seam,kit);
   for(let i=0;i<6;i++){
    const a=sections[i]+.002,b=sections[i+1]-.002;
    const tint=[0x2a2821,0x304341,0x24514b,0xa65c32,0xb47044,0x8a4829][i];
    for(let skin=0;skin<2;skin++){
     const inset=skin?.025:0;
     sweep(rows(t=>[hullAt(s,t,a,inset),hullAt(s,t,a+.008,inset-.002),
      hullAt(s,t,b-.008,inset-.002),hullAt(s,t,b,inset)]),skin?(i%2?cedar:0xac6337):tint,wood,1.18,.17)
    }
   }
   for(const [h,c,r] of [[.42,cream,.006],[.818,seam,.005],[.9,cream,.0045]])
    cord(rows(t=>hullAt(s,t,h,-.004)),r,c);
   plank(rows(t=>[s*beam(t),rail(t)+.004,L*t,.031,.02]),edge,1.4,.18);
   plank(rows(t=>[s*beam(t),rail(t)+.024,L*t,.029,.007]),0xd69051,1.46,.12);
   for(let j=-7;j<=7;j++){
    const t=j/8;
    if(j%2===0||abs(j)===7)cord(sections.map(h=>hullAt(s,t,h,.032)),.023,oak,wood);
    for(const h of [.556,.739]){
     const [x,y,z]=hullAt(s,t,h,-.003);
     pin(x,y,z,.0065,.005,0x755936,'x')
    }
    pin(s*beam(t),rail(t)+.032,L*t,.005,.002)
   }
   // Inner shelf below the benches.
   cord(rows(t=>hullAt(s,t,.84,.039)),.015,edge,wood);
   // A pair of ribbed rope fenders.
   for(const t of [-.45,.485]){
    const x=s*(beam(t)+.065),z=t*L,y=rail(t);
    cord([[x-s*.111,y-.085,z],[x-s*.085,y+.037,z],[x-s*.02,y+.034,z],[x,y-.06,z]],.008,cream);
    pin(x,y-.148,z,.041,.175,0xa47548,'y',kit);
    for(let i=0;i<12;i++)pin(x,y-.066-i*.015,z,.045+.005*sin(i*pi/11),.012,i%4?0xd1aa75:0xbb8755,'y',kit)
   }
  }
  sweep(seq(30,u=>[-1,1].map(s=>hullAt(s,u*2-1,0))),edge,wood);
  for(const e of [-1,1]){
   sweep(sections.map(h=>[-1,1].map(s=>hullAt(s,e,h))),oak,wood);
   const z=e*L;
   for(const s of [-1,1])cord(sections.map(h=>hullAt(s,e,h)),.024,edge,wood);
   for(let i=0;i<6;i++){
    const t=e*(1-.043*(i+.5));
    plank(seq(3,u=>{
     const a=t+.041*(u-.5);
     return [0,rail(a)-.022,a*L,max(.002,beam(a)-.027),.014]
    }),i%2?cedar:0xc9844c,.031,.08)
   }
   block(0,rail(e)+.008,z,2*beam(e)+.039,.035,.055,oak,wood);
   const y=rail(.826*e);
   for(let d of [-1,1])pin(d*.033,y+.006,e*1.5,.011,.045);
   pin(0,y+.031,e*1.5,.014,.157,metal,'x')
  }
  // Nine individual floorboards. The aft half sits under the rower's feet.
  for(let j=-4;j<=4;j++){
   const l=1.39-.033*j*j;
   plank(seq(12,u=>[.092*j,.054+.017*(2*u-1)**4,l*(2*u-1),.044,.016]),j%2?0x9c5934:0xb7713e,l*.62)
  }
  for(const z of [-1.094,.035,1.09]){
   const w=beam(z/L)*1.70;
   for(let a of [-1,1]){
    plank(seq(4,u=>{
     const b=z+a*.068+.132*(u-.5);
    return [0,.308,b,beam(b/L)*.90-.023,.024]
    }),a>0?0xc9834c:0xbc7343,.044,.18);
    block(a*(w/2-.118),.194,z,.036,.193,.196,oak,wood);
    for(let d of [-1,1])pin(a*(w/2-.109),.333,z+d*.091,.007,.005)
   }
  }
  block(0,.081,-.56,.584,.053,.066,edge,wood)
 });
 fittings.name='08 • stern line, bronze locks, bow ring';
 const oars=[];
 batch(fittings,({cord,block,pin,loose})=>{
  const ring=mesh(loose,new T.TorusGeometry(.197,.052,10,52),{c:0xef4a1e,mat:kit},0,.388,1.08);
  ring.rotation.x=pi/2;
  for(let i=0;i<4;i++){
   const band=mesh(loose,new T.TorusGeometry(.197,.053,10,7,.39),{c:0xffead0,mat:kit},0,.388,1.08);
   band.rotation.order='YXZ';band.rotation.set(pi/2,i*pi/2,0)
  }
  cord(seq(100,u=>{const a=2*pi*u,r=.26+.015*sin(4*a);return [r*sin(a),.381+.014*cos(4*a),1.08+r*cos(a)]}),.006,cream);
  cord(seq(190,u=>{const a=u*16*pi,r=.056+.098*u;return [.036+r*sin(a),.342+.018*u,-1.088+.78*r*cos(a)]}),.009,0xdcb479);
  cord([[.036,.36,-.966],[-.113,.358,-1.04],[-.162,.389,-1.362],[-.033,.435,-1.524],[.068,.42,-1.473],[-.14,.395,-1.285]],.009,0xe2bc83);
  for(const s of [-1,1]){
   block(s*.603,.377,-.29,.088,.024,.14,metal,brass);
   for(const d of [-1,1])pin(s*.603,.39,-.29+d*.052,.007,.006,0x694326);
   pin(s*.603,.429,-.29,.018,.098);
   cord(seq(16,u=>[s*.603,.51-.047*cos(pi*(2*u-1)*.71),-.29+.047*sin(pi*(2*u-1)*.71)]),.008,metal,brass)
  }
 });
 for(const s of [-1,1]){
  const o=group(rig,s*.603,.51,-.29),blade=group(o);
  o.name=s>0?'08 • port oar':'08 • starboard oar';blade.name='Feathered blade';
  oars.push({s,o,blade,grip:V(),contact:false});
  batch(o,({pin})=>{
   const shaft=(a,b,r,c,m=wood)=>pin(s*(a+b)/2,0,0,r,b-a,c,'x',m);
   shaft(-.49,1.15,.022,0xd09757);
   shaft(-.493,-.328,.024,0x855033);
   for(let j=0;j<15;j++)shaft(-.484+j*.01,-.476+j*.01,.025,0xdcb37b,kit);
   shaft(-.08,.102,.028,0x433129,kit);
   for(let x of [-.087,.099,.872,.903])shaft(x,x+.011,.03,metal,brass)
  });
  batch(blade,({sweep,cord})=>{
   const shape=[[.9,.02],[.97,.033],[1.08,.072],[1.3,.086],[1.465,.083],[1.502,.056],[1.51,.002]];
   sweep(shape.map(([x,r])=>seq(12,u=>[s*x,r*cos(u*2*pi),(.011+.008*(1.51-x))*sin(2*pi*u)])),0xcd8a4f,wood,.44,.55);
   cord([[s*.98,0,0],[s*1.083,0,0],[s*1.31,0,0]],.014,cedar,wood);
   cord([[s*1.46,-.079,0],[s*1.5,-.052,0],[s*1.51,0,0],[s*1.5,.052,0],[s*1.46,.079,0]],.007,edge)
  })
 }
 // The contact shadow belongs to the water plane, independent of heel.
 const foam=group(hull);foam.name='08 • water contact';
 const shadow=texture(128,256,(c,w,h)=>{
  const g=c.createRadialGradient(64,128,0,64,128,64);
  g.addColorStop(0,'#071911d9');g.addColorStop(.72,'#07191199');g.addColorStop(1,'#07191100');
  c.translate(0,-128);c.scale(1,2);c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const cast=mesh(foam,new T.PlaneGeometry(1.52,4.21),basic(0xffffff,{map:shadow,transparent:true,depthWrite:false}),0,.009,0);
 cast.rotation.x=-pi/2;
 const trail=group(foam),surface=basic(0xe7ffed,{side:T.DoubleSide,depthWrite:false,transparent:true});
 for(const s of [-1,1])for(let n=0;n<3;n++){
  const strip=patch(trail,seq(38,t=>[-1,1].map(k=>{
   const z=1.36-4.61*t,x=.21+.55*(1-Math.exp(-4.1*t))+.58*t*t+(n*.095+.041*sin(24*t+5*n))*t;
   return [s*(x+k*.014*sin(pi*t)*(1+.77*cos(t*102+4*n))),.014,z]
  })),surface);
  strip.renderOrder=1
 }
 const rings=seq(7,()=>{
  const item=mesh(foam,new T.RingGeometry(.947,1,34),basic(0xe7f8e1,{transparent:true,depthWrite:false,side:T.DoubleSide}));
  item.rotation.x=-pi/2;item.visible=false;
  return {item,p:V(),age:1}
 });
 let index=0,rowing=false;
 const up=V(),along=V(),normal=V(),target=V(),vector=V(),elbow=V(),point=V(),q=new T.Quaternion(),frame=new T.Matrix4(),down=V(0,-1,0);
 const aft=new T.Quaternion().setFromAxisAngle(V(0,1,0),pi);
 // Solve both arm segments against the moving leather grips, in chest space.
 function reach(j,seat,paddle){
  const {o,s,grip}=paddle;
  const {arm,fore}=j;
  grip.set(-s*.412,0,0);o.localToWorld(grip);
  point.copy(grip);seat.worldToLocal(point);
  along.set(-1,0,0).applyQuaternion(o.getWorldQuaternion(q)).applyQuaternion(seat.getWorldQuaternion(q).invert());
  normal.set(0,-s,0);
  for(let k=0;k<4;k++){
   target.copy(point).sub(arm.position).addScaledVector(normal,-s*.035);
   const d=max(.001,target.length()),a=(d*d+.304**2-.321**2)/(2*d);
   target.multiplyScalar(1/d);
   elbow.set(-s*.53,-1,-.38);
   elbow.addScaledVector(target,-target.dot(elbow)).setLength(Math.sqrt(max(0,.304**2-a*a)));
   elbow.addScaledVector(target,a);
   up.copy(elbow).addScaledVector(target,-d).normalize();
   normal.crossVectors(up,along).normalize()
  }
  arm.quaternion.setFromUnitVectors(down,elbow.normalize());
  vector.crossVectors(normal,up);
  fore.quaternion.copy(arm.quaternion).invert().multiply(q.setFromRotationMatrix(frame.makeBasis(normal,up,vector)))
 }
 function reset(){
  if(rowing)person.rotation.set(0,person.rotation.y,0);
  rowing=false;for(const v of rings)v.item.visible=false;
  for(const a of oars)a.contact=false
 }
 function animate(active,t,f,turn,v,clock){
  if(!hull.visible)return;
  const stroke=min(1,abs(f)+abs(turn)),load=active?stroke:0;
  if(active){
   const r=avatar.armature;
   person.quaternion.copy(rig.getWorldQuaternion(q)).multiply(aft);
   r.pelvis.position.set(0,.432,0);r.pelvis.rotation.set(0,0,0);
   r.upper.rotation.set(.056+.197*load*cos(t)*Math.sign(f||1),.085*turn,.016*turn);
   r.head.rotation.x=-.64*r.upper.rotation.x;
   for(const j of r.joints){
    j.leg.rotation.set(-1.702,0,.113*j.sign);j.calf.rotation.set(1.84,0,0);
    j.foot.rotation.set(-.176,.085*j.sign,0)
   }
   avatar.grasp?.(1.39,1.39)
  }
  rowing=active;
  for(const a of oars){
   const {s,o,blade}=a;
   const push=clamp(f+s*turn,-1,1),bite=clamp(sin(t)*2.43,-1,1);
   const tilt=active?.154+abs(push)*(.149+.143*bite):.027;
   o.rotation.order='YXZ';o.rotation.y=s*(active?-.582*cos(t)*push:1.45);o.rotation.z=-s*tilt;
   blade.rotation.x=active?1.31*(.5-.5*bite):1.4;
   if(!active){a.contact=false;continue}
   reach(avatar.armature.joints[s===1?0:1],avatar.armature.upper,a);
   const tip=o.localToWorld(point.set(s*1.405,0,0));
   const wet=tip.y<.018;
   if(a.contact!==wet){
    const ripple=rings[index++%rings.length];ripple.p.copy(tip);ripple.age=clock;ripple.item.visible=true;a.contact=wet
   }
  }
  if(active)avatar.refitPose?.();
  trail.visible=active&&abs(v)>.14;
  trail.rotation.y=v<0?pi:0;
  surface.opacity=min(.168,abs(v)*.059);
  for(const r of rings)if(r.item.visible){
   const t=(clock-r.age)/1.16;
   r.item.visible=t>=0&&t<1;
   if(!r.item.visible)continue;
   hull.worldToLocal(r.item.position.copy(r.p));r.item.position.y=.018;
   r.item.scale.set(.07+.32*t,.11+.46*t,1);r.item.material.opacity=.56*(1-t)
  }
 }
 return {animate,reset}
};
