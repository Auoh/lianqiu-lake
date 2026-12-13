// Eight districts. XZ axes are aligned to the game waterways, not geographic north.
const halls=[];
const stops=[
 ['A','孔桥',1,375,'石拱水庭',9,0xd7c49f],
 ['B','水镇',-1,375,'水巷拱桥',15,0xe1d9c9],
 ['C','中央',-1,130,'玻璃中庭',8,0xb4cad4],
 ['D','彩虹桥',-1,-130,'红砖连廊',14,0xb65942],
 ['E','春笋',-1,-375,'林间叠瀑',12,0x9e573e],
 ['F','广场',1,-375,'喷泉广场',14,0xd9b578],
 ['G','红豆',1,-130,'穹顶街区',25,0xc64d33],
 ['H','贝壳',1,130,'贝壳水岸',7,0x99bcc1]
].map(([id,name,s,z,title,count,color],index)=>({id,name,s,z,x:s*113,title,count,color,index,blocks:[]}));
const spans=[-480,-300,-178,-58,0,58,178,300,480],avenues=[40,161,288];
const districtAt=(x,z)=>stops[x<0?(z< -255?4:z<0?3:z<255?2:1):(z< -255?5:z<0?6:z<255?7:0)];
const onSpan=(z,pad=0)=>spans.some(a=>abs(z-a)<6.18-pad);
const bank=(s,z)=>abs(z)<72?24:24+min(1,(abs(z)-72)/44)*(4.2*sin(z/34+s)+2.5*cos(z/13+s*1.5));
const channel=z=>231+sin(z*.029)*3+cos(z*.071)*1.4;
const blueStone=0x69777a,creamStone=0xe6dbbf;
let allBuildings=[],landings=[],flowers=[],streams=[],farTiles=[];
const ray=(x,z,a,d)=>[x+cos(a)*d,z+sin(a)*d];
function newBlock(i,x,z,w,d,kind='office'){
 const zone=stops[i],id=zone.id+(zone.blocks.length+1),building={id,x,z,w,d,kind};
 zone.blocks.push(building);allBuildings.push(building);return id
}
function arcStrip(fn,N,width,depth,co,mat=stone){
 let a=fn(0);
 for(let i=1;i<=N;i++){let b=fn(i/N);beam(a,b,width,depth,co,mat);a=b}
}
function ringPath(x,y,z,r,ry,c,width=.12){
 arcStrip(t=>[x+r*cos(t*2*pi),y,z+ry*sin(t*2*pi)],36,width,width,c)
}
function placard(id,x,y,z,a){
 const q=campusPlaces.names[id];
 const o=sign(q?id+' '+q:id,x,y,z,q?3.36:2.44,q?.71:1.22,a,'#183734','#ffefc6');o.name='Address '+id;
}
function podium(x,z,w,d,levels,tint,roofType=0){
 const y=G+levels*3.55;
 if(roofType===1){
  // A continuous gable closes the gap between slopes. Share one prism throughout B and E.
  if(!podium.gable){
   let sh=new T.Shape();sh.moveTo(-1,0);sh.lineTo(1,0);sh.lineTo(0,1);sh.closePath();
   podium.gable=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});podium.gable.translate(0,0,-.5)
  }
  const garden=z<0;
  // LQ-014: bronze diamond grilles behind the tobacco-coloured bargeboards.
  // Fewer, shallower ridges in the water town. Pitch and glazing vary by roof.
  const no=Number(allBuildings.at(-1).id.slice(1));
  const count=garden?(w<24?2+(no%2):[3,2,4,3][no%4]):w<24?2:2+no%2;
  const slope=garden?[.88,.58,.734,1.01][no%4]:[.35,.43,.546][no%3];
  const theta=Math.atan(slope),incline=Math.hypot(1,slope);
  // Convey each low valley into a copper rainwater head. The wall ties sit on
  // floor spandrels, clear of the front doors on the perpendicular elevations.
  for(let j=0;j<=count;j++){
   const px=x+w*(j/count-.5),sign=(j+no)%2?1:-1,pz=z+sign*(d*.5+.546);
   const pipe=garden?0x60564a:0x565d5a;
   box(px,y+.056,z,.293,.223,d+1.413,pipe);
   pole(px,(y+G)/2,pz,.089,y-G,pipe);
   box(px,y-.138,pz,.426,.349,.345,pipe);
   box(px,y-.045,pz,.463,.068,.392,0xb4a289);
   for(let floor=0;floor<levels;floor++)box(px,G+.17+floor*3.55,pz-sign*.19,.233,.102,.628,0x7a7770);
   pole(px,G+.387,pz,.127,.654,0x4c4d49)
  }
  for(let j=0;j<count;j++){
   let mid=x+((j+.5)/count-.5)*w,dx=w/(count*2);
   draw(podium.gable,mid,y+.1,z,dx,slope*dx,d+.12,garden?0x2b3435:0xe1ddce,stone);
   box(mid,y+.29+slope*dx,z,.23,.24,d+1.54,garden?0x774132:0x303439);
   for(let s of [-1,1]){
    let o=new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*theta);
    const pitchY=y+.182+dx*slope*.5,slate=garden?[0x55473d,0x59473b,0x483934]:[0x313c40,0x424649,0x333b3a];
    const tintIndex=(j+Math.round(abs(x)+abs(z)))%3;
    draw(cube,mid+s*dx*.5,pitchY,z,dx*incline+.024,.18,d+1.26,slate[tintIndex],stone,o);
    // Flush roof windows with a raised metal flashing and individual glazing bars.
    if((j+no)%2===0&&dx>2.6&&no%4!==0&&(s===1||no%3===2)){
     const winX=mid+s*dx*.5,gl=dx*(no%3===1?.37:.53);
     for(let v of no%3===2?[0]:[-1,1]){
      let winZ=z+v*d*.232;
      draw(cube,winX,pitchY+.18,winZ,gl+.19,.142,d*.275+.25,0x262b2e,stone,o);
      draw(cube,winX,pitchY+.262,winZ,gl,.073,d*.275,0x658195,glazed,o);
      for(let u=-1;u<=1;u++)draw(cube,winX,pitchY+.329,winZ+u*d*.069,gl+.092,.078,.087,0x8b8780,stone,o)
     }
    }
    for(let k=-4;k<=4;k++)draw(cube,mid+s*dx*.5,pitchY+.111,z+k*d*.11,dx*incline,.058,.056,garden?0x735b4e:0x4f5151,stone,o);
    for(let k of [-1,1]){
     const end=z+k*(d/2+.63);
     draw(cube,mid+s*dx*.5,pitchY-.065,end,dx*incline+.02,.36,.18,garden?0x925a42:0x263334,stone,o);
     if(garden){
      const bars=Math.ceil(dx*2.46);
      for(let a=1;a<bars;a++){
       let u=dx*(2*a/bars-1),run=.5*(dx-s*u),face=z+k*(d/2+.134+.022*s);
       beam([mid+u,y+.11,face],[mid+u+s*run,y+.11+slope*run,face],.079,.068,0xb38b68)
      }
      draw(cube,mid+s*dx*.5,pitchY-.222,end+.093*k,dx*incline,.062,.088,0xc0855b,stone,o);
      box(mid+s*dx*.5,y+.192,z+k*(d/2+.21),dx,.22,.24,0x75503a)
     }
    }
   }
  }
 }else if(roofType===2){
  let r=min(w,d)*.39;
  // Steel drum closes the visible gap between the glazing and the flat roof.
  if(!podium.drum)podium.drum=new T.CylinderGeometry(1,1,1,40);
  draw(podium.drum,x,y+.316,z,r+.134,.318,r+.134,0x495256);
  let g=new T.SphereGeometry(1,32,14,0,2*pi,0,pi/2);
  let cap=mesh(scene,g,paint(0x465c6a,{metalness:.44,roughness:.21}),x,y+.38,z);cap.scale.set(r,r*.7,r);
  for(let i=0;i<20;i++){let a=i*pi*.1;arcStrip(t=>[x+cos(a)*r*cos(t*pi*.5),y+.4+.7*r*sin(t*pi*.5),z+sin(a)*r*cos(t*pi*.5)],12,.098,.098,0xc9ac7c)}
  ringPath(x,y+.57,z,r,r,0xd4b991,.32);
  for(const a of [.34,.76,1.13])ringPath(x,y+.4+.7*r*sin(a),z,r*cos(a),r*cos(a),0xa58e70,.066)
 }else if(roofType===3&&Number(allBuildings.at(-1).id.slice(1))%3===0){
  // Full-depth stone arcade with the arch springing from the actual piers.
  const bays=Math.max(3,Math.round(w/4.5)),module=w/bays,r=module*.44;
  for(let s of [-1,1]){
   const zz=z+s*(d*.5+.307),spring=y-.492-r;
   for(let j=0;j<=bays;j++){
    let xx=x-w*.5+module*j,base=G+.12;
    box(xx,(spring+base)/2,zz,module*.12,spring-base,.424,0xd7c7ab);
    box(xx,spring-.095,zz,module*.18,.205,.537,creamStone);
    if(j<bays)arcStrip(t=>[xx+module*.5+r*cos(t*pi),spring+r*sin(t*pi),zz],12,.34,.37,creamStone)
   }
  }
 }
}
function rotunda(x,z,r,f,col,dome=false){
 const ht=f*3.55;
 block(x,z,r*2,r*2,ht);
 const dir=-Math.sign(x);
 halls.push({a:allBuildings.at(-1),dir,face:x+dir*(r-.42),solid:solids.at(-1),radius:r});
 // Match the mullions' forty angular divisions, also around the floor edges.
 if(!rotunda.section)rotunda.section=new T.CylinderGeometry(1,1,1,40);
 const round=(y,radius,height,tone,material)=>draw(rotunda.section,x,G+y,z,radius,height,radius,tone,material);
 round((ht+3.36)*.5,r-.108,ht-3.36,0x405969,glazed);
 for(let j=0;j<40;j++){
  let a=j*pi/20;
  const opening=sin(a)*dir>0&&abs(cos(a)*r)<2.2;
    if(!opening)box(x+(r-.19)*sin(a),G+1.68,z+(r-.19)*cos(a),r*.164,3.36,.3,0x30424d,glazed,a);
    let offset=opening?3.36:0;
    box(x+r*sin(a),G+(ht+offset)*.5,z+r*cos(a),.32,ht-offset,.56,col,fired,a);
    box(x+(r+.294)*sin(a),G+(ht+offset)*.5,z+(r+.294)*cos(a),.087,ht-offset,.067,0xb57c56,stone,a)
 }
 for(let i=1;i<=f;i++){
  round(i*3.55,r+.334,.378,col);
  round(i*3.55+.23,r+.424,.126,creamStone);
  round(i*3.55-.21,r+.38,.062,0x765243);
  round(i*3.55-.81,r+.015,.071,0x6b5b44)
 }
 round(ht+.24,r-.22,.15,0x495356);
 if(dome)podium(x,z,r*2,r*2,f,col,2)
}
function shellHall(x,z){
 // Rounded stadium profile with barrel-glass curtain and two nested white frames.
 const width=7.4,r=4.5,cy=G+r+.25;
 block(x,z,9.55,24.1,9.6);
 halls.push({a:allBuildings.at(-1),dir:1,face:x+4.51,solid:solids.at(-1),radius:4.51});
 for(let s of [-1,1]){
  let face=x+4.51*s;
  for(let a of [-1,1]){
   for(let q of [r,r-.19,r-.81]){
    arcStrip(t=>[face,cy+q*sin((t-.5)*pi),z+a*(width+q*cos((t-.5)*pi))],26,.22,q===r?.42:.24,0xeeeade);
    if(a>0||s<0)box(face,cy+a*q,z,.27,.22,2*width,0xf4f0e8)
   }
   // Split the barrel roof into anodised aluminium bays, with recessed transverse joints.
   // Both end frames share a single skin.
   if(s===1){
    const ribRotation=new T.Quaternion(),axis=V(1,0,0);
    for(let i=0;i<26;i++){
     let t=(i+.5)*pi/26-pi/2;
     ribRotation.setFromAxisAngle(axis,-a*t);
     draw(cube,x,cy+4.1*sin(t),z+a*(width+4.1*cos(t)),9.1,.555,.86,0xe2e6e1,stone,ribRotation);
     if(i%3===0){
      const u=i*pi/26-pi/2;
      draw(cube,x,cy+4.532*sin(u),z+a*(width+4.532*cos(u)),9.08,.021,.016,0x8a9090,stone,new T.Quaternion().setFromAxisAngle(axis,-a*u))
     }
     for(const k of [-3,-2,-1,0,1,2,3]){
      draw(cube,x+k*1.37,cy+4.531*sin(t),z+a*(width+4.531*cos(t)),.036,.553,.034,0xa0a8a6,stone,ribRotation)
     }
    }
    if(a>0){
     box(x,cy+a*4.08,z,9.18,.89,width*2,0xe3e7e5);
     for(let j=-3;j<=3;j++)box(x+j*1.37,cy+4.535,z,.036,.032,2*width,0xa0a8a6)
    }
   }
  }
  for(let j=-9;j<=9;j++){
   let t=j/9,h=t*3.61,w=width+Math.sqrt(3.65*3.65-h*h),xx=face+s*(.42*(1-t*t)-.21);
   if(s>0&&cy+h<G+3.61)continue;
   box(xx,cy+h,z,.18,.43,w*2,0x385462,glazed);
   box(xx+s*.11,cy+h+.196,z,.034,.038,w*2,steel)
  }
  for(let i=-7;i<=7;i++)if(s<0||abs(i)>=2)arcStrip(t=>[face+s*(.42*(1-(2*t-1)**2)-.083),cy+7.16*(t-.5),z+i*1.05],9,.054,.053,iron)
 }
 box(x,G+5.91,z,7.5,4.77,17,steel)
}
function quays(){
 newBlock(7,19,26,9.55,24.1,'贝壳馆');shellHall(19,26);
 box(19,.43,26,11.8,1.55,25.7,blueStone);
 // Deck promenade with safe entry through the existing lake railing.
 for(let [s,z0] of [[-1,-28],[1,-28],[-1,25],[1,26]]){
  let len=s===1&&z0===26?38:30;
  landings.push([s,z0,len]);
  for(let j=-len/2;j<len/2;j++){
   let x=24-(s===1&&z0===26?14:8)-3*cos(pi*(j+.5)/len);
   box(s*(x+24.2)*.5,G-.146,z0+j+.5,24.25-x,.27,.991,0xab7757,timber);
   box(s*x,G-.29,z0+j+.5,.18,.56,1,0x543d33);
   if(z0!==-28||abs(j+.5)>1)pole(s*x,.996,z0+j+.5,.071,2.2,iron);
   let xx=24-(s===1&&z0===26?14:8)-3*cos(pi*(j+1.5)/len);
   if(j<len/2-1&&(z0!==-28||abs(j+1)>1))for(let h of [.48,.99])beam([s*x,G+h,z0+j+.5],[s*xx,G+h,z0+j+1.5],.056,.065,h>.5?wood:iron);
   if(j===-len/2||j===len/2-1)for(let h of [.52,1.02])box(s*(24+x)/2,G+h,z0+j+.5,24-x,.077,.074,wood)
  }
  if(z0===26)continue;
  for(let k of [-8,8]){
   let x=s*18;pole(x,G+.95,z0+k,.055,1.9,iron);
   draw(new T.CylinderGeometry(.08,1.85,.72,10),x,G+2.54,z0+k,1,1,1,k>0?0xb15b46:0xe0c99a);
   pole(x,G+1.26,z0+k,.038,2.59,wood);
   pole(x,G+.82,z0+k,.86,.11,0xe9dbbf);block(x,z0+k,1.6,1.6,2.9);
   for(let d of [-1,1]){box(x,G+.43,z0+k+d*1.24,.76,.135,.72,wood);
    for(let e of [-1,1])for(let v of [-1,1])box(x+.29*e,G+.191,z0+k+d*1.24+v*.28,.059,.414,.055,iron);
    block(x,z0+k+d*1.31,.76,.73,1.1);
    if(k*d>0||s<0){
      pole(x+.24*d,G+.887,z0+k+.48*d,.178,.031,white);
      pole(x+.24*d,G+.982,z0+k+.48*d,.10,.163,0xe3e9d1);
      pole(x+.24*d,G+1.065,z0+k+.48*d,.082,.005,0x502e1c);
      box(x-.18*d,G+.897,z0+k+.33*d,.37,.035,.288,k>0?0x244345:0x98513e,timber,.25)
    }
    box(x,G+.73,z0+k+d*1.59,.73,.7,.093,wood)}
  }
 }
}
function arches(){
 // LQ-009. The upper flanges taper into two continuous canted box girders.
 // Sweep an eight-sided section along each rail; shared normals avoid steps at the joints.
 const crownY=x=>G+11.85-12.36*(x/24.4)**2;
 const gap=x=>6.07+1.31*(x/24.4)**2;
 const warm=0xece4cd,soffit=0xaea78f;
 function sweep(path,count,tint){
  const vertices=[],indices=[];
  const section=[[1,.74],[.78,1],[-.8,1],[-1,.76],[-1,-.76],[-.8,-1],[.78,-1],[1,-.74]];
  for(let i=0;i<=count;i++){
   const t=i/count,[x,y,z,a,b]=path(t),lo=path(max(0,t-.001)),hi=path(min(1,t+.001));
   const f=V(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]).normalize();
   const u=V(-f.y,f.x,0).normalize(),v=V().crossVectors(f,u);
   for(let [r,s] of section)vertices.push(...V(x,y,z).addScaledVector(u,a*r).addScaledVector(v,b*s).toArray());
   if(i<count)for(let k=0;k<8;k++){
    let p=i*8+k,q=i*8+(k+1)%8;
    indices.push(p,q,q+8,p,q+8,p+8)
   }
  }
  for(let k=1;k<7;k++)indices.push(0,k+1,k,8*count,8*count+k,8*count+k+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  // Bounding radius and pivot of the full arch stay independent of small detail LODs.
  const o=mesh(root,g,new T.MeshLambertMaterial({color:tint}));
  o.receiveShadow=o.castShadow=true;o.layers.enable(1)
 }
 // Curved perforated steel web joining the arches, following the true span elevation.
 const wp=[],wi=[];
 for(let mid of [-12,-4,4,12]){
  // Rectangular bay with an elliptical cutout. Bound the length of each face so the
  // curved soffit never cuts across the opening when viewed side-on.
  const angles=Array.from({length:56},(_,k)=>2*pi*k/56);
  for(let dx of [-4,4])for(let dz of [-6.28,6.28])angles.push((Math.atan2(dz/5.77,dx/3.67)+2*pi)%(2*pi));
  angles.sort((a,b)=>a-b);
  const j=wp.length/3;
  for(let i=0;i<angles.length;i++){
   const a=angles[i],dx=3.67*cos(a),dz=5.77*sin(a),k=min(4/abs(dx),6.28/abs(dz));
   for(let [scale,h] of [[1,.08],[k,.08],[k,-.229],[1,-.229]]){
    const x=mid+scale*dx,z=dz*scale;
    wp.push(x,crownY(x)+h+.24*(1-z*z/39.45),-z*gap(x)/6.28)
   }
   const id=j+4*i,next=j+4*((i+1)%angles.length);
   for(let l=0;l<4;l++){
    const m=(l+1)%4;
    wi.push(id+l,id+m,next+m,id+l,next+m,next+l)
   }
  }
 }
 const web=new T.BufferGeometry();
 web.setAttribute('position',new T.Float32BufferAttribute(wp,3));web.setIndex(wi);
 web.computeVertexNormals();
 const bridgePanel=mesh(root,web,new T.MeshLambertMaterial({color:soffit}));
 bridgePanel.castShadow=bridgePanel.receiveShadow=true;bridgePanel.layers.enable(1);
 // Follow each real cutout on the sloping web. A cast lip, bronze reveal and
 // recessed light give the thin steel diaphragm depth from the roadway below.
 const lip=[],li=[],lc=[];
 for(const mid of [-12,-4,4,12]){
  const start=lip.length/3;
  const section=[[1.068,-.226,0xb0a287],[1.047,-.302,0x928264],
   [1.029,-.334,0xb89660],[1.014,-.333,0xffebbe],[1,-.32,0x695538],[.994,-.201,0x66563d]];
  for(let i=0;i<80;i++){
   const a=i*pi/40;
   for(const [scale,h,color] of section){
    const dx=3.67*cos(a)*scale,x=mid+dx,z=5.77*sin(a)*scale;
    lip.push(x,crownY(x)+h+.24*(1-z*z/39.45),-z*gap(x)/6.28);
    lc.push(...C(color).toArray());
   }
   for(let j=1;j<section.length;j++){
    const p=start+i*section.length+j,q=start+(i+1)%80*section.length+j;
    li.push(p-1,p,q,q,q-1,p-1);
   }
  }
 }
 const reveal=new T.BufferGeometry();
 reveal.setAttribute('position',new T.Float32BufferAttribute(lip,3));
 reveal.setAttribute('color',new T.Float32BufferAttribute(lc,3));
 reveal.setIndex(li);reveal.computeVertexNormals();
 const trim=mesh(root,reveal,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 trim.name='Bridge / skylight reveal';trim.receiveShadow=true;trim.layers.enable(1);
 for(let s of [-1,1]){
  sweep(t=>{
   let x=(t-.5)*50.6,flare=(x/25.3)**6;
   return [x,crownY(x),s*gap(x),.405+.44*flare,.515+.175*flare]
  },106,warm);
  const skirt=(t,inset=0)=>{
   const x=(t-.5)*68,u=abs(x)/34;
   const heel=max(0,(u-.835)/.165);
   return [x,G+.031+11.847*(1-u*u*(3-2*u))-.436*heel*heel-inset*.084,s*(6.1+u*.68+inset*.378),inset?.044:.302,inset?.032:.389]
  };
  sweep(t=>skirt(t),132,0xe8dfc0);
  sweep(t=>skirt(t,1),132,0xbb965a);
  // Shadow line inside the external rib and a built-up edge to the deck.
  sweep(t=>{const [x,y,z]=skirt(t);return [x,y-.052,z-s*.387,.102,.016]},132,0x887753);
  sweep(t=>{const [x,y,z]=skirt(t);return [x,y-.012,z-s*.405,.019,.012]},132,0xf7deb1);
  box(0,G-.316,s*6.946,45.34,.417,.128,0x71695c);
  box(0,G-.084,s*6.94,45.4,.096,.204,0xd1bfa2);
  box(0,G-.559,s*6.979,45.26,.067,.13,0xc29a65);
  for(let j=-6;j<=6;j++){
   box(j*3.5,G-.308,s*7.022,.235,.396,.058,0xa59578);
   for(let x of [-.064,.064])box(j*3.5+x,G-.27,s*7.054,.033,.139,.02,0x675b45);
  }
  for(let d of [-1,1]){
   box(d*30.9,G-.081,s*6.69,5.28,.259,1.014,0xb0a592);
   box(d*30.889,G+.025,s*6.69,5.36,.088,1.045,0xd2c6ad);
   block(d*29.39,s*6.69,7.6,.785,1.42);
   box(d*24.7,G-.54,s*7.42,3.85,1.33,1.68,0x8f8778);
   box(d*24.7,G+.114,s*7.42,3.89,.099,1.71,0xd2c6ae);
   box(d*22.55,G-.933,s*6.3,3.77,.765,1.47,0x827d6b);
   for(let j=0;j<6;j++)box(d*(22.52+j*.154),G-.98+j*.113,s*6.43,2.88+j*.32,.119,1.72,0xc2b9a4);
  }
  for(let k=-21;k<=21;k+=3.5){
   const y=crownY(k),foot=[k,G+.067,6.43*s],top=[k,y-.26,gap(k)*s];
   beam(foot,top,.05,.05,0x645846);
   box(k,G+.516,s*6.43,.171,1.006,.165,0x324947);
   box(k,G+1.027,s*6.43,.202,.084,.207,0xab8c54);
   box(k,G+.797,s*6.341,.063,.284,.019,0xffdf9d,lit);
   for(let t of [0,1]){
    const end=t?V(...top):V(...foot),dir=V(...(t?foot:top)).sub(end).normalize();
    beam(end.toArray(),end.clone().addScaledVector(dir,.384).toArray(),.112,.109,0x92816a);
    beam(end.clone().addScaledVector(dir,.336).toArray(),end.clone().addScaledVector(dir,.401).toArray(),.152,.133,0xc4a777)
   }
  }
  for(let x=-23;x<24;x+=2){
   box(x,G+.089,s*6.311,.292,.167,.168,0x82745c);
   box(x,G+.117,s*6.216,.167,.066,.038,0xffd795,lit)
  }
  for(let i=-2;i<=2;i++){
   let x=i*9;
   arcStrip(t=>[x+4.65*cos(t*pi),.06+1.04*sin(pi*t),-58+s*6.55],18,.38,.25,0xb99c73)
  }
 }
}
function isOnDeck(x,z,r){
 return landings.some(([s,zc,len])=>s*x>24-(zc===26?14:8)-3*cos(pi*(z-zc)/len)+r+.18&&s*x<25.7&&abs(z-zc)<len/2-r-.56)
}

