// Architectural variants based on the public photo survey. No random samples,
// ground-level obstacles, extra lights, materials or per-frame scripts.
// The open circulation plane, foyer openings and door centres belong to world.js.
const westArchitecture=(()=>{
 const previous=root,initialSeed=seed,initialSolids=solids.length;
 root=scene;
 const both=[-1,1],ash=0x404952,cream=0xe6d8be,pearl=0xe5e7df,shadow=0x303c44;
 const stats={A:0,C:0,D:0,H:0},names=[];
 let zone;
 function B(x,y,z,w,h,d,c,m=stone,r=null){
  stats[zone]++;box(x,G+y,z,w,h,d,c,m,r)
 }
 function R(x,y,z,X,Y,Z,w,d,c,m=stone){
  stats[zone]++;beam([x,G+y,z],[X,G+Y,Z],w,d,c,m)
 }
 // The tangent runs across the wall, the normal points out. Offsets stay
 // relative to the generated width and depth, not the centre of a city block.
 function elevation(a,s,side=false){
  const {x,z,w,d}=a;
  return side?
   (u,y,v,b,h,l,...rest)=>B(x+s*(w/2+v),y,z+u,l,h,b,...rest):
   (u,y,v,b,h,l,...rest)=>B(x+u,y,z+s*(d/2+v),b,h,l,...rest)
 }
 function hill(a,n,y){
  const {x,w,z,d}=a;
  // A2's circular drum and A9's 77.5 m tower are already complete.
  // Step the thinner garden balconies up the flank facing the pond.
  const side=z<388?1:-1,stoneLight=n%2?0xe4d1ae:0xd4be94;
  for(const s of both){
   const panel=elevation(a,s);
   const tiers=s===side?(n%2?2:3):1;
   for(let j=0;j<tiers;j++){
    const width=w*(.97-.145*j),lip=2.12-.41*j,b=3.55*(1+j);
    const u=(n%2?1:-1)*w*.062*j;
    panel(u,b,.5*lip,width,.31,lip+.29,stoneLight);
    panel(u,b-.211,lip-.17,width-.28,.115,.12,0x614d3f);
    panel(u,b+.348,lip-.384,width-.16,.435,.84,0xa5987c);
    panel(u,b+.582,lip-.381,width-.1,.081,.91,cream);
    // Narrow planted terraces below the tall arcade.
    for(let k=-5;k<=5;k++){
     const height=.42+.156*cos(k*13.81+j+n);
     stats.A++;
     draw(boughs,x+u+k*width/11,G+b+.604+height*.22,z+s*(d/2+lip-.458),width*.071,height,.515,
      [0x526d40,0x788849,0x666f3c,0x546932][(k+j+6)%4],crown,k)
    }
    for(let t of both)panel(u+t*(width/2-.3),b+.31,lip/2,.45,.355,lip,cream)
   }
   // A staggered upper arcade. Frame the existing window wall; retain the
   // building's actual fenestration and skyline behind the deep reveals.
   if(s!==side||n%3===0)continue;
   const count=w>23?5:4,pitch=(w-.46)/count;
   const radius=pitch*.452,base=3.55*tiers+.31,head=y-radius-.52;
   if(head-base<1.35)continue;
   for(let j=0;j<=count;j++){
    const u=(j-count/2)*pitch;
    panel(u,(base+head)/2,.66,pitch*.112,head-base+.16,1.08,stoneLight);
    panel(u,head,.676,pitch*.156,.21,1.23,cream);
    if(j===count)continue;
    const p=t=>[x+u+pitch/2-radius*cos(t*pi),head+radius*sin(t*pi),z+s*(d/2+.677)];
    for(let k=0;k<11;k++)R(...p(k/11),...p((k+1)/11),pitch*.102,1.061,stoneLight)
   }
   panel(0,y-.115,.627,w+1.02,.37,1.59,cream)
  }
 }
 function research(a,n,y){
  const {x,w,z,d}=a;
  const reveal=[0xb8c5c6,0xe3e0d4,0xd1d6d4][n%3];
  // Full-depth framed wings, some shifted away from the door axis.
  for(const s of both){
   const panel=elevation(a,s),side=(s*(n%2?1:-1));
   const width=w*(n%3===0?.73:.56),u=side*(w-width)*.499;
   const start=n%2?3.61:7.16,top=y+(n%3===1?.85:2.21);
   const mid=(start+top)*.5,height=top-start;
   panel(u,mid,.684,width,height,.171,0x344952,glazed);
   const bays=Math.round(width/2.22);
   for(let k=0;k<=bays;k++){
    let v=u+(k/bays-.5)*width;
    panel(v,mid,.999,k%3?.112:.312,height,.611,k%3?ash:reveal)
   }
   for(let h=start+.07;h<y-.3;h+=3.55){
    panel(u,h+.21,.836,width,.55,.11,0x273941);
    panel(u,h,1.032,width,.103,.69,0x91a5ac)
   }
   for(let sign of both)panel(u+sign*width/2,mid,.822,.61,height+.2,1.935,reveal);
   panel(u,start,.802,width+.68,.413,2.05,reveal);
   panel(u,top,.072,width+.77,.59,3.64,reveal);
   if(top>y+.9)panel(u,(top+y)/2,-.541,width,top-y,2.01,0x556b72);
   // The other wing stays transparent behind narrow, projecting aluminium shelves.
   for(let h=7.08;h<y;h+=n%2?3.55:7.1){
    panel(-side*width/2,h,.685,w-width-.2,.125,1.39,pearl)
   }
  }
  if(n===4)return; // preserve existing pleated curtain wall
  const side=Math.sign(x)*((abs(x)===136)?1:-1),front=elevation(a,side,true);
  const count=n%3===1?6:4;
  for(let t of both)for(let i=0;i<count;i++){
   let u=t*(d*.453-.89*i);
   front(u,(y+7.09)/2,1.12,.137,y-6.61,1.384,i%2?0xc6d0d3:reveal,stone)
  }
 }
 function college(a,n,y){
  const {x,z,w,d}=a;
  const brick=[0x924936,0xb76949,0x8c4538,0x9e4932][n%4];
  const light=n%3?cream:0xd4b28b;
  // Brick returns frame a projecting reading room. Keep the middle bays of
  // the paired courtyard elevations free for the existing enclosed bridges.
  for(let s of both){
   const panel=elevation(a,s);
   const edge=(n%2?1:-1)*s,span=w*(n%3===2?.335:.28);
   const u=edge*(w-span)*.5;
   const bottom=3.558,top=y+(n%2?1.03:2.515),height=top-bottom;
   panel(u,(top+bottom)/2,.885,span,height,2.06,brick,fired);
   panel(u,bottom,.895,span+.31,.366,2.242,light);
   panel(u,top,.954,span+.27,.334,2.371,light);
   panel(u,top+.218,.935,span+.12,.125,2.21,ash);
   const bays=span>7?3:2;
   for(let j=0;j<bays;j++){
    const v=u+span*((j+.5)/bays-.5);
    panel(v,(bottom+top)/2,1.92,span/bays-.58,height-1.24,.08,0x344954,glazed);
    panel(v,(bottom+top)/2,2.011,.096,height-1.29,.124,0x796653)
   }
   for(let h=7.1;h<top-.59;h+=3.55){
    panel(u,h,1.975,span,.492,.15,brick,fired);
    panel(u,h+.253,2.044,span+.094,.093,.302,light)
   }
   const width=w-span;
   panel(-edge*span/2,3.51,.675,width+.41,.342,1.524,light);
   if(n%2===0){
    for(let k=-1;k<=1;k++)panel(-edge*span/2,y+.197+.277*k,.456,width+.23,.146,1.042,brick,fired)
   }
  }
 }
 function quay(a,n,y){
  const {x,z,w,d}=a;
  const tot=n%2?4:3,step=w/tot;
  // Low white folded portal echoing the continuous glazed eaves of LQ-008.
  // Its V junctions are transferred into the building above the public path.
  const s=n===6?1:-1;
  for(let j=0;j<tot;j++){
   const mid=x+(j+.5-tot/2)*step,edge=z+s*(d/2+1.69);
   const lo=7.14,hi=lo+step*.274;
   for(let t of both){
    const px=mid+t*step*.25,angle=-t*Math.atan(.548);
    const tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),angle);
    B(px,(lo+hi)/2,edge-s*.754,Math.hypot(step*.5,hi-lo)+.035,.31,2.724,pearl,stone,tilt);
    B(px,(lo+hi)/2-.248,edge+s*.376,Math.hypot(step*.5,hi-lo),.174,.334,0x737f80,stone,tilt);
    R(mid+t*step*.5,lo,edge,mid+t*step*.5,3.58,edge-s*1.43,.33,.36,pearl)
   }
  }
  if(n===5)return;
  const panel=elevation(a,-1,true);
  for(let i=2;i*3.55<=y+.05;i++){
   const projection=1.063+.394*cos(n+i*.863);
   panel(0,i*3.55+.081,projection/2,d+.66,.307,projection,pearl);
   panel(0,i*3.55-.112,projection-.099,d+.62,.091,.116,0x455861)
  }
 }

 for(const hall of halls){
  const a=hall.a;
  zone=a.id[0];
  if(!Object.hasOwn(stats,zone)||['A2','A9','H1','H2','H5'].includes(a.id))continue;
  const n=Number(a.id.slice(1));
  ({A:hill,C:research,D:college,H:quay})[zone](a,n,hall.solid[4]-.85);
  names.push(a.id)
 }
 // A fully enclosed connection crosses the short C2/C3 courtyard, not a road.
 zone='C';
 const find=id=>allBuildings.find(a=>a.id===id);
 const c2=find('C2'),c3=find('C3'),from=c2.z+c2.d*.5,to=c3.z-c3.d*.5;
 const cx=(c2.x+c3.x)/2,cz=(to+from)/2,len=to-from+.37;
 B(cx,8.865,cz,4.27,3.4,len,0x3e5765,glazed);
 for(let y of [7.1,10.65])B(cx,y,cz,4.83,.347,len,pearl);
 for(let t of both)for(let k=0;k<=7;k++){
  B(cx+t*2.18,8.87,from+(to-from)*k/7,.162,3.46,.133,ash)
 }
 // Connect two pairs of D courtyard wings across open pedestrian lanes under
 // the existing bridges. Only the soffit and roof span the clear ground plane.
 zone='D';
 for(let [id,other,sign] of [['D7','D8',1],['D10','D11',-1]]){
  const a=find(id),b=find(other),x=a.x+sign*5.65;
  const u=b.z+b.d/2,v=a.z-a.d/2,length=v-u+.5,z=(u+v)/2;
  B(x-sign*1.86,6.765,z,8.594,.255,.423,ash);
  B(x,4.47,z,4.76,.307,length,0xb5805f);
  B(x,4.695,z,4.94,.178,length,0x636262);
  for(let t of both){
   B(x+t*2.224,4.198,z,.322,.43,length,0x894338,fired);
   B(x+t*2.371,4.313,z,.193,.089,length,cream);
   R(x+t*2.19,4.015,u,x+t*2.19,6.758,z,.103,.146,ash);
   R(x+t*2.19,6.758,z,x+t*2.19,4.015,v,.103,.146,ash);
   for(let k=-2;k<=2;k++){
    const z1=z+length*.144*k;
    const height=2.74*(1-abs(z1-z)*2/(v-u));
    B(x+t*2.19,4.02+height*.5,z1,.077,height,.084,ash)
   }
  }
  for(let j=-5;j<=5;j++)B(x,4.26,z+length*j/12,4.37,.186,.215,0x735448,timber)
 }
 // Gently cambered standing-seam skin follows H2's stadium ends instead
 // of truncating them into a rectangular box when seen from the air.
 zone='H';
 const shell=find('H2');
 names.push(shell.id);
 const strips=16,step=9.18/strips;
 for(let k=0;k<strips;k++){
  const u=(k+.5)*step-4.59;
  const lift=.407*(1-(u/4.59)**2),angle=Math.atan(-.814*u/(4.59**2));
  const rot=new T.Quaternion().setFromAxisAngle(V(0,0,1),angle);
  B(shell.x+u,9.331+lift,shell.z,step/Math.cos(angle)+.013,.146,14.816,pearl,stone,rot);
  B(shell.x+u-step/2,9.415+lift-step*.5*Math.tan(angle),shell.z,.021,.039,14.81,0x949d9b);
  for(let t of both){
   const p=a=>[shell.x+u,4.75+(4.575+lift)*cos(a),shell.z+t*(7.4+4.524*sin(a))];
   for(let i=0;i<11;i++){
    const a=i*pi/22;
    R(...p(a),...p(a+pi/22),step+.006,.173,pearl)
   }
  }
 }
 flush();root=previous;
 return {stats,names,stable:initialSeed===seed&&initialSolids===solids.length}
})();

