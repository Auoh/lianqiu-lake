// Compact static instances by spatial cell. Moving vehicles and interactive objects stay independent.
function instanceBank(y,size,height,g){return g===cube&&y<G-.4&&height>1&&size>1.9}
const streamBatches=(()=>{
 const batches=new Map(),identity=new T.Matrix4();
 for(const parent of [scene,...tileHolders.map(b=>b.o)])for(const mesh of [...parent.children]){
  if(!mesh.isInstancedMesh||!mesh.instanceColor||!mesh.matrix.equals(identity)||mesh.position.lengthSq())continue;
  const g=mesh.geometry,m=mesh.material,M=mesh.instanceMatrix.array,K=mesh.instanceColor.array;
  for(let i=0;i<mesh.count;i++){
   const j=16*i,x=M[j+12],z=M[j+14],a=Math.hypot(M[j],M[j+1],M[j+2]),b=Math.hypot(M[j+4],M[j+5],M[j+6]),c=Math.hypot(M[j+8],M[j+9],M[j+10]);
   const size=max(a,b,c),thin=min(a,b,c);
   const kind=(m===leaflets||m===sprays)?0:instanceBank(M[j+13],size,b,g)||size>6||m===glass||size>2.2&&thin>.2?3:
    (size<.9||thin<.072&&size<2.3)?1:2;
   const id=g.id+'-'+m.id+'-'+kind;
   let batch=batches.get(id);
   if(!batch)batches.set(id,batch={g,m,kind,cells:new Map(),count:0,shadow:mesh.castShadow});
   const u=Math.floor(x/24),v=Math.floor(z/24),key=u*1000+v;
   let cell=batch.cells.get(key);
   if(!cell)batch.cells.set(key,cell={x:u*24+12,z:v*24+12,r:0,data:[],active:false});
   cell.r=max(cell.r,Math.hypot(x-cell.x,z-cell.z)+size);
   cell.data.push([M,K,i]);batch.count++;
  }
  parent.remove(mesh);mesh.dispose()
 }
 for(let b of batches.values()){
  const o=b.out=new T.InstancedMesh(b.g,b.m,b.count);
  o.frustumCulled=false;o.visible=false;o.castShadow=b.shadow&&b.kind>0;o.receiveShadow=true;
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.count*3),3).setUsage(T.DynamicDrawUsage);
  if(b.kind>=2&&b.m!==asphalt&&b.m!==stillPond)o.layers.enable(1);
  scene.add(o);b.cells=[...b.cells.values()];
  for(const cell of b.cells){
   const n=cell.count=cell.data.length;
   cell.transforms=new Float32Array(n*16);cell.rgb=new Float32Array(n*3);
   for(let k=0;k<n;k++){
    const [M,K,i]=cell.data[k];
    for(let t=0;t<16;t++)cell.transforms[k*16+t]=M[i*16+t];
    for(let t=0;t<3;t++)cell.rgb[k*3+t]=K[i*3+t]
   }
   delete cell.data
  }
 }
 mirror.layers.set(1);for(const o of [sky,sun,hemi])o.layers.enable(1);
 return [...batches.values()]
})();
const lastStream=V(9999,0,0),lastGaze=V(),gaze=V();
let streamMode=-1,streamAspect=0;
const visibilityRanges=[[0,31,79,178],[31,56,128,246],[48,83,177,303],[72,125,227,375]];
function streamWorld(){
 const eye=cam.position,view=tier+4*Number(aerial),aspect=cam.aspect*cam.fov;
 cam.getWorldDirection(gaze);
 if(view===streamMode&&aspect===streamAspect&&eye.distanceToSquared(lastStream)<36&&lastGaze.dot(gaze)>.983)return;
 streamMode=view;streamAspect=aspect;lastStream.copy(eye);lastGaze.copy(gaze);
 const half=Math.atan(Math.tan(cam.fov*pi/360)*cam.aspect)+.27;
 const side=sin(half),forward=max(0,cos(half)),flat=Math.hypot(gaze.x,gaze.z)||1,dx=gaze.x/flat,dz=gaze.z/flat;
 for(const b of streamBatches){
  let dirty=false;
  const range=visibilityRanges[tier][b.kind]+(aerial?(b.kind===3?200:b.kind===2?122:b.kind===1?28:0):0);
  for(const c of b.cells){
   const x=c.x-eye.x,z=c.z-eye.z,rr=x*x+z*z;
   const active=range>0&&rr<(range+c.r)**2&&(aerial||rr<(47+c.r)**2||
     (x*dx+z*dz)*side-abs(x*dz-z*dx)*forward > -c.r-16);
   if(active!==c.active){dirty=true;c.active=active}
  }
  if(!dirty)continue;
  const mesh=b.out;
  let n=0,changed=false,begin=0;
  for(const c of b.cells)if(c.active){
   if(!changed&&c.location===n&&c.on){n+=c.count;continue}
   if(!changed){begin=n;changed=true}
   c.location=n;c.on=true;
   mesh.instanceMatrix.array.set(c.transforms,n*16);mesh.instanceColor.array.set(c.rgb,n*3);n+=c.count
  }
  for(const c of b.cells)if(!c.active)c.on=false;
  mesh.count=n;mesh.visible=n>0;
  if(n&&changed)for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
   if(!attr.updateRanges.length)attr.addUpdateRange(begin*attr.itemSize,(n-begin)*attr.itemSize);else{attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize)}attr.needsUpdate=true
  }
 }
}
