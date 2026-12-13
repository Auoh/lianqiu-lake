// Grid is in world metres. Search only runs when the destination changes or we leave the route.
const pathGuide=(()=>{
 const W=317,H=523,N=W*H, X=i=>(i%W)*2-316,Z=i=>Math.floor(i/W)*2-522;
 const idx=(x,z)=>Math.round((x+316)*.5)+Math.round((z+522)*.5)*W;
 const mask=new Uint8Array(N),stamp=new Int32Array(N),cost=new Float64Array(N),parent=new Int32Array(N);
 const edges=[new Uint16Array(N),new Uint16Array(N)];
 let parkedKey='',serial=0,route=[],dest='',dirty=0,distLeft=0,anchor=[0,0],recentMode='',age=0;
 function ok(x,z,carMode){
  if(!free(x,z,carMode?1.38:.41,carMode?car:null))return false;
  return !carMode || (!inHall(x,z,1.5)&&!(x>53&&x<72&&abs(z)<10)&&!(x< -50&&x> -62&&abs(z+35)<9))
 }
 function safe(i,driving){
  if(i<0||i>=N)return false;
  const bit=driving?4:1;if(!(mask[i]&bit))mask[i]|=bit*(ok(X(i),Z(i),driving)?3:1);
  return !!(mask[i]&(bit*2))
 }
 function nearest(x,z,driving){
  let mid=idx(x,z),best=-1,d=Infinity;
  for(let r=0;r<=8;r++){
   for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    if(abs(a)!==r&&abs(b)!==r)continue;
    let k=mid+a+b*W;
    if(safe(k,driving)){
     const dd=(X(k)-x)**2+(Z(k)-z)**2;
     if(dd<d&&(!ok(x,z,driving)||line(x,z,X(k),Z(k),driving))){d=dd;best=k}
    }
   }
   if(best>=0&&d<(2*r+1)**2)return best
  }
  return best
 }
 function line(x,z,u,v,driving){
  let n=Math.ceil(Math.hypot(x-u,z-v)/.28);
  for(let i=1;i<n;i++)if(!ok(x+(u-x)*i/n,z+(v-z)*i/n,driving))return false;
  return true
 }
 function link(i,k,driving){
  if(k<i){let j=i;i=k;k=j}
  const mem=edges[+driving],bit=1<<((k-i===1?0:k-i-W+2)*2);
  if(!(mem[i]&bit))mem[i]|=bit*(line(X(i),Z(i),X(k),Z(k),driving)?3:1);
  return !!(mem[i]&(bit*2))
 }
 function find(x,z,u,v,driving=false){
  if(!driving){
   const key=[playCar,car.position.x,car.position.z,car.rotation.y].join('/');
   if(parkedKey!==key){parkedKey=key;mask.fill(0);edges[0].fill(0);edges[1].fill(0)}
  }
  if(!driving&&ok(u,v,false)&&line(x,z,u,v,false))return [[x,z],[u,v]];
  const from=nearest(x,z,driving),end=nearest(u,v,driving);
  if(from<0||end<0)return [];
  const heap=[],score=[],ex=X(end),ez=Z(end);
  function push(i,n){
   let k=heap.length;
   while(k>0){let p=(k-1)>>1;if(score[p]<=n)break;heap[k]=heap[p];score[k]=score[p];k=p}
   heap[k]=i;score[k]=n
  }
  function pop(){
   const r=heap[0],it=heap.pop(),weight=score.pop();if(!heap.length)return r;
   let k=0;
   for(;;){let j=k*2+1;if(j>=heap.length)break;
    if(j+1<heap.length&&score[j+1]<score[j])j++;
    if(score[j]>=weight)break;score[k]=score[j];heap[k]=heap[j];k=j
   }
   heap[k]=it;score[k]=weight;return r
  }
  serial++;cost[from]=0;parent[from]=-1;stamp[from]=serial;push(from,0);
  let limit=0;
  while(heap.length&&limit++<55000){
   const i=pop();if(i===end)break;if(stamp[i]===-serial)continue;stamp[i]=-serial;
   for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){
    const k=i+a+b*W;
    if(stamp[k]===-serial||!safe(k,driving)||a*b&&(!safe(i+a,driving)||!safe(i+b*W,driving)))continue;
    const xx=X(k),zz=Z(k);
    const offroad=driving&&!(abs(abs(xx)-40)<4||abs(abs(xx)-161)<4||abs(abs(xx)-288)<4||abs(abs(xx)-104)<4||onSpan(zz,2.5));
    const s=cost[i]+(a*b?2.828:2)*(offroad?2.4:1);
    if(stamp[k]===serial&&cost[k]<=s||!link(i,k,driving))continue;
    stamp[k]=serial;cost[k]=s;parent[k]=i;
    const dx=abs(xx-ex),dz=abs(zz-ez);push(k,s+1.23*(max(dx,dz)+.414*min(dx,dz)))
   }
  }
  if(stamp[end]!==serial)return [];
  const raw=[];for(let i=end;i>=0;i=parent[i])raw.push([X(i),Z(i)]);
  raw.reverse();if(!driving&&ok(u,v,false))raw.push([u,v]);
  const out=[[x,z]];let i=0;
  while(i<raw.length){
   const origin=out[out.length-1];let j=min(raw.length-1,i+(driving?3:13));
   while(j>i&&!line(...origin,...raw[j],driving))j--;
   out.push(raw[j]);i=j+1
  }
  return out
 }
 const shape=new T.BufferGeometry(),arrows=[];
 for(let s of [-1,1])arrows.push(0,0,.39,s*.39,0,.015,s*.39,0,-.17,0,0,.39,s*.39,0,-.17,0,0,.18);
 shape.setAttribute('position',new T.Float32BufferAttribute(arrows,3));
 const mesh=new T.InstancedMesh(shape,basic(0x54f7c2,{depthWrite:false,side:T.DoubleSide,transparent:true,opacity:.88,polygonOffset:true,polygonOffsetFactor:-1}),13);
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;scene.add(mesh);
 const transform=new T.Matrix4();
 function clear(){dest='';route=[];mesh.visible=false;distLeft=0;dirty=0}
 function update(dt,t){
  if(!t||!['foot','car','bike'].includes(mode)||arrival.active||lakeTrip.active||valet.active){if(dest)clear();return}
  const p=veh().position,drive=mode==='car',k=t[0].toFixed(1)+','+t[1].toFixed(1)+mode;
  dirty-=dt;age+=dt;
  if(dest!==k||dirty<=0&&Math.hypot(p.x-anchor[0],p.z-anchor[1])>(drive?9:4)){
   anchor=[p.x,p.z];dest=k;dirty=drive?.56:.36;
   if(route.length>1&&Math.hypot(p.x-route[0][0],p.z-route[0][1])<16&&recentMode===k&&dist(p,...route[1])<36&&line(p.x,p.z,...route[1],drive))route[0]=[p.x,p.z];
   else route=find(p.x,p.z,t[0],t[1],drive);
   recentMode=k
  }
  while(route.length>2&&dist(p,...route[1])<(drive?4.2:1.35)&&line(p.x,p.z,...route[2],drive))route.splice(1,1);
  if(route.length>1&&dist(p,...route[1])<.36&&route.length>2)route.splice(1,1);
  if(route.length)route[0]=[p.x,p.z];
  let n=0,spacing=drive?5.5:2.7,offset=(drive?3.5:1.15)+(age*.8%1)*.32,total=0;
  for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],dx=route[i][0]-x,dz=route[i][1]-z,len=Math.hypot(dx,dz);
   while(n<13&&offset<total+len){
    let f=(offset-total)/len;
    transform.makeRotationY(Math.atan2(dx,dz)).scale(V(drive?1.58:.9,1,drive?1.58:.9));
    bridgeWalk.marker(transform,x+dx*f,z+dz*f);mesh.setMatrixAt(n++,transform);offset+=spacing
   }
   total+=len
  }
  distLeft=total;mesh.count=n;mesh.visible=n>0&&!aerial&&!journal.shooting;mesh.instanceMatrix.needsUpdate=true
 }
 function map(ctx,u,v,big){
  if(route.length<2||mode==='rail')return;
  ctx.save();ctx.beginPath();for(let [x,z] of route)ctx.lineTo(u(x,z),v(x,z));
  ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#14555a';ctx.lineWidth=big?6:11;ctx.stroke();
  ctx.strokeStyle='#74ffce';ctx.lineWidth=big?3:6;ctx.stroke();ctx.restore()
 }
 return {find,map,update,clear,get next(){return route[1]},get length(){return distLeft},hide(){mesh.visible=false}}
})();
