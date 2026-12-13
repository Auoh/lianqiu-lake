// Lakefront construction details, keyed directly to the four landings in quays().
;(()=>{
 let seed=1000417;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const sides=[-1,1],ink=0x323e40,brass=0xb2945d,tin=0x737b75,flax=0xe3d8bb;
 // A vented fabric skin draped between ten ribs. Open underside exposes spreaders.
 const pos=[],tri=[];
 for(let i=0;i<60;i++){
  const a=2*pi*i/60,b=sin(pi*(i%6)/6),b2=b*b;
  for(let [rad,y] of [[.04,.37],[.33,.32],[1.16,.011],[1.84,-.319],[1.84,-.422]]){
   let w=rad*(1-.053*b2);
   pos.push(sin(a)*w,y-.036*rad*b2,cos(a)*w)
  }
  let j=i*5,k=(i+1)%60*5;
  for(let l=0;l<4;l++)tri.push(j+l,j+l+1,k+l,k+l,j+l+1,k+l+1)
 }
 const textile=new T.BufferGeometry();
 textile.setAttribute('position',new T.Float32BufferAttribute(pos,3));textile.setIndex(tri);textile.computeVertexNormals();
 const cloth=new T.MeshLambertMaterial({side:T.DoubleSide});
 for(let o of scene.children){
  const p=o.geometry?.parameters;
  if(!o.isInstancedMesh||!p||p.radiusTop!==.08||p.radiusBottom!==1.85||p.height!==.72)continue;
  o.geometry.dispose();o.geometry=textile;o.material=cloth
 }
 function herbBed(x,z,s){
  const w=.79,d=2.57;
  box(x,G+.084,z,w-.11,.207,d-.17,ink);
  box(x,G+.356,z,w,.411,d,0x786a56,timber);
  box(x,G+.566,z,w-.062,.03,d-.108,0x332d21);
  for(let k of sides){
   box(x+k*.39,G+.589,z,.066,.087,d+.034,0xb39774);
   box(x,G+.594,z+k*1.26,w,.09,.067,0x967c59);
   box(x-s*.512,G+.252,z+k*1.04,.592,.506,.072,ink)
  }
  for(let i=0;i<4;i++)box(x-s*(.472+.12*i),G+.521,z,.107,.082,d,0xb17f55,timber);
  box(x-s*.472,G+.342,z,.026,.038,d-.17,0xffdaa3,lit);
  for(let i=0;i<12;i++){
   let a=i*2.4,dx=x+sin(a)*.211,dz=z-1.097+i*.201,h=.188+r()*.301;
   draw(boughs,dx,G+.536+h*.57,dz,.25+r()*.078,h,.324,[0x658146,0x485c37,0x8d9746][i%3],crown,a);
   draw(twigs,dx,G+.566+h*.59,dz,.339,h*1.18,.385,0x9cab5c,leaflets,a);
   if(i%3===1)for(let j=0;j<3;j++)draw(leaf,dx+r()*.14,G+.57+h*1.4+r()*.13,dz+r()*.16,.058,.081,.066,j===2?0xf6ede0:0xdb9e6c,foliage)
  }
  block(x-s*.22,z,1.25,d,1.04)
 }
 function table(x,z){
  pole(x,G+.05,z,.407,.123,ink);
  pole(x,G+.403,z,.089,.744,tin);
  pole(x,G+.735,z,.393,.069,ink);
  pole(x,G+.769,z,.813,.025,brass);
  pole(x,G+2.05,z,.077,.171,brass);
  pole(x,G+2.915,z,.096,.118,ink);
  for(let j=0;j<10;j++){
   const a=j*pi*.2,dx=sin(a),dz=cos(a);
   beam([x,G+2.856,z],[x+1.824*dx,G+2.18,z+1.824*dz],.024,.023,0x9b8159);
   beam([x,G+2.02,z],[x+.91*dx,G+2.509,z+.91*dz],.022,.025,ink)
  }
  for(let k of sides){
   const cz=z+1.24*k;
   box(x,G+.513,cz,.715,.053,.644,0xd6caaf);
   for(let j of sides){
    box(x+j*.325,G+.627,cz,.045,.294,.045,ink);
    box(x+j*.325,G+.755,cz+.06*k,.055,.059,.56,wood);
    box(x+j*.274,G+.309,cz,.04,.037,.596,ink)
   }
   box(x,G+.797,z+1.53*k,.627,.419,.051,0xd2c3a3);
   box(x,G+1.058,z+1.59*k,.774,.051,.121,0x684539);
   for(let d of sides)box(x+.242*d,G+.781,z+1.643*k,.055,.531,.044,0x704835);
   for(let j=0;j<3;j++)box(x,G+.644+j*.136,z+1.643*k,.602,.019,.025,0x573a29)
  }
  const bottleX=x-.34,bottleZ=z-.092;
  pole(bottleX,G+1.01,bottleZ,.081,.244,0x49635e);
  pole(bottleX,G+1.147,bottleZ,.043,.097,0x41534d);
  for(let i=0;i<4;i++){
   const dx=bottleX+.11*cos(i*1.7),dz=bottleZ+.097*sin(i*1.7);
   beam([bottleX,G+1.18,bottleZ],[dx,G+1.42+i*.033,dz],.011,.01,0x618152);
   draw(leaf,dx,G+1.42+i*.033,dz,.047,.067,.047,i%2?0xf7f3c0:0xf39c49,foliage)
  }
 }
 for(let [s,z0,len] of landings){
  const hall=z0===26,face=u=>s*((hall?10:16)-3*cos(pi*u/len));
  // Drain channel and a brass threshold at the stone/board junction.
  box(24.107*s,G-.011,z0,.182,.023,len,0x635747);
  for(let u of sides)box((24.107+u*.084)*s,G+.004,z0,.024,.011,len,0xb09569);
  for(let j=-len/2+.5;j<len/2;j++){
   for(let u of [-.32,0,.32])box(s*24.107,G+.001,z0+j+u,.084,.012,.233,0x262c2c);

   let x=face(j),z=z0+j;if(z0===-28&&abs(j)<1)continue;
   pole(x,G+.053,z,.107,.145,ink);
   pole(x,G+.905,z,.069,.188,ink);
   pole(x,G+.942,z,.077,.05,brass);
   box(x-s*.103,G-.356,z,.087,.328,.993,0x4d4536,timber);
   if(j<len/2-1&&(z0!==-28||abs(j+.5)>1))for(let h of [.221,.732])beam([x,G+h,z],[face(j+1),G+h,z+1],.018,.019,tin);
   if((j+len/2-.5)%4===0){
    pole(x+s*.25,.421,z,.231,1.341,0x756251,timber);
    pole(x+s*.25,.092,z,.248,.28,0x35453d);
    pole(x+s*.25,.264,z,.245,.038,0x494b43);
    pole(x+s*.25,.606,z,.251,.046,ink);
    box(x+s*.265,G-.486,z,.707,.224,.638,ink)
   }
   if(z0===-28&&abs(j)>1.25){
    for(let a of [-1,1])box(x-s*.154,G-.34,z+a*.341,.02,.058,.061,tin);
    pole(x,.063,z,.079,.193,0x263d3b)
   }
  }
  for(let k of sides){
   let z=z0+k*(len*.5-.5),x=face(z-z0);
   // Pockets outside the navigable reach and both boarding points.
   if(z0===-28){
    const rx=x-s*1.23;
    for(let i=0;i<15;i++){
     const angle=i*2.39996,r=.285*Math.sqrt(i);
     waterGarden.lily(rx+s*r*cos(angle),.009+.003*(i%3),z+k*r*1.24*sin(angle),.151+.109*sin(i)**2,angle,i===3||i===11);
    }
    for(let i=0;i<7;i++){
     const u=rx+s*(.67+.079*i),v=z+k*(.22+sin(i*2.39)*.82);
     waterGarden.grass(u,.009,v,.27+.258*sin(i)**2,i);
     draw(leaf,u+.16*s,.024,v,.26,.194,.18,0x756d5e,bankStone,i)
    }
   }
   const n=hall?10:6;
   for(let i=0;i<n;i++)pole(x+(s*24-x)*(i+1)/n,G+.471,z,.039,1.074,ink);
   for(let y of [.241,.763])box((x+24*s)/2,G+y,z,24-abs(x),.019,.025,tin);
   if(!hall){
    table(s*18,z0+k*8);
    herbBed(s*21.56,z0+k*11.84,s);
    herbBed(s*21.56,z0+k*2.25,s);
   }else herbBed(11.58,z0+k*11.8,1)
  }
  if(z0===-28){
   // Pontoon sill, black rubber rubbing strip, pile bands and flush fasteners.
   box(s*11.887,.308,z0,.691,.129,4.192,0x473a2f,timber);
   box(s*11.508,.366,z0,.056,.079,4.234,0x2c3433);
   for(const k of sides){
    const z=z0+k*1.962,x=12.03*s;
    pole(x,.54,z,.131,.052,ink);
    pole(x,.077,z,.096,.168,0x293d37);
    for(let j=0;j<6;j++)pole(x,.62+j*.019,z,.101+.003*sin(j),.017,j%2?0xc5a674:0xa79069);
    for(let j=0;j<17;j++)pole(s*(11.889+.293*k),.516,z0-2+j*.25,.012,.004,tin);
    for(let j=0;j<5;j++)box(s*(12.952-j*.253),G+.002-j*.175,z0+.471*k,.037,.009,.914,0xd9bf91)
   }
  }
  // A rescue ring at the railing, with four contrasting fabric bands.
  const ringZ=abs(z0+28)<3?3.64:.5,x=face(ringZ),z=z0+ringZ,at=t=>[x+s*.132,G+.595+.35*cos(t),z+.35*sin(t)];
  for(let i=0;i<28;i++)beam(at(i*pi/14),at((i+1)*pi/14),.118,.117,i%7<2?flax:0xde582e);
  box(x+s*.073,G+.94,z,.177,.086,.344,ink);
  for(let i=0;i<28;i++){
   const rope=t=>[x+s*.115,G+.595+.438*cos(t)-.042*sin(2*t)**2,z+.436*sin(t)];
   beam(rope(i*pi/14),rope((i+1)*pi/14),.019,.019,0xdfb477)
  }
  for(let i of sides)box(x+s*.081,G+.34,z+.24*i,.159,.062,.093,ink);
  for(let j=0;j<24;j++){
   const u=(r()-.5)*(len-2),x=face(u)+s*(.23+r()*.87);
   draw(leaf,x,G-.004,z0+u,.051+r()*.02,.013,.029,j%2?0xb97838:0xad9437,foliage,r()*pi)
  }
 }
 // LQ-011, two levels on a recessed, tide-stained concrete footing.
 const cx=-20.5,cz=106;
 box(cx+7.375,.426,cz,.09,.781,34.38,0x7e7972);
 box(cx+7.433,.136,cz,.045,.341,34.39,0x48544a);
 box(cx+7.527,.837,cz,.24,.125,34.39,0x453f36);
 box(cx+7.742,G-.11,cz,.092,.065,34.81,0x917958);
 for(let i=-8;i<=8;i++)box(cx+7.435,.551,cz+i*1.978,.041,.547,.025,0x514f46);
 for(let k of sides){
  for(let i=0;i<8;i++){
   let z=cz+k*(5.346+1.277*i);
   box(cx+4.482,G+3.708,z,.135,7.476,.086,0x494749);
   for(let y of [0,3.99]){
    box(cx+4.492,G+y+2.912,z,.135,.079,1.283,0x3f5159);
    box(cx+4.539,G+y+.173,z,.115,.289,1.283,0x293130);
    if(i%4===2)box(cx+4.554,G+y+1.616,z,.065,.578,.039,0xb7b1a2)
   }
  }
  for(let y of [3.74,7.59]){
   let x=cx+(y===3.74?6.253:6.116);
   box(x,G+y-.11,cz,.083,.099,y===3.74?32:31.32,0xbda886);
   box(x-.28,G+y-.306,cz,.088,.035,30.8,0xffe6b6,lit);
   for(let j=0;j<6;j++)box(x-.453,G+y-.395,cz+k*(4.84+1.81*j),1.19,.224,.119,ink)
  }
  for(let z of [cz-10.1,cz+10.58]){
   const x=cx+6.137;
   box(x,G+.71,z,.689,.086,.835,0xc49b78,timber);
   box(x,G+.355,z,.093,.71,.093,ink);
   box(x,G+.044,z,.399,.085,.396,ink);
   const u=z+k*.596;
   box(x,G+.43,u,.493,.085,.455,0xa08058,timber);
   box(x,G+.665,u+k*.205,.493,.42,.061,0x8a7653);
   for(let a of sides)box(x+.187*a,G+.199,u,.032,.416,.314,ink)
  }
 }
 for(let x of [cx+5.28,cx+7.12]){
  for(let j=0;j<=22;j+=2){
   let z=cz+1.25+j*.257;
   box(x,G+.526+j*.17,z,.041,1.14,.041,0x745f4d)
  }
  beam([x,G+.514,cz+1.13],[x,G+4.424,cz+7.04],.039,.052,tin);
  beam([x,G+.98,cz+1.13],[x,G+4.89,cz+7.04],.048,.041,brass);
  beam([x,G-.083,cz+1.13],[x,G+3.827,cz+7.04],.175,.392,0xe8dbbe)
 }
 for(let j=0;j<23;j++)box(cx+6.21,G+.165+j*.17,cz+1.13+j*.257,1.84,.029,.06,0x856e59);
 // Beam connections behind the landing and the existing glass guard.
 for(let z of [cz-1.46,cz+1.46]){
  box(cx+7.157,G+.534,z,.053,1.087,.053,ink);
  box(cx+7.157,G+1.06,z-.748*Math.sign(z-cz),.056,.055,1.532,ink)
 }
 for(let [x,a,b] of [[5.799,-1.53,1.06],[5.17,1.06,7.045],[7.12,7.045,8.408]]){
  const count=Math.ceil(b-a);
  for(let i=0;i<=count;i++)box(cx+x,G+4.542,cz+a+i*(b-a)/count,.041,1.073,.043,ink);
  box(cx+x,G+5.03,cz+(a+b)*.5,.061,.058,b-a+.031,ink)
 }
 for(let [a,b,z] of [[5.17,5.798,1.06],[5.79,7.12,8.405]])box(cx+(a+b)*.5,G+5.03,cz+z,b-a,.061,.053,ink);
 for(let offset of [-12,-7,8.29,12]){
  for(let i=-2;i<=2;i++){
   let z=cz+offset+i*.431,x=cx+5.423;
   draw(twigs,x,G+.974,z,.482,.356,.546,0x8c9c55,leaflets,i)
  }
 }
 // Opaque silicon gaskets follow the bowed rear glazing on LQ-013.
 for(let j=-10;j<=10;j++){
  const u=j*1.033,t=max(0,abs(u)-7.4),h=Math.sqrt(3.64*3.64-t*t);
  arcStrip(p=>{
   const v=(2*p-1)*h;
   return [14.11+.42*(v/3.61)**2,G+4.75+v,26+u]
  },11,.044,.05,0x536066)
 }
 for(let k of sides){
  box(14.15,G+4.89,26+k*4.12,.108,.108,8.28,0x728185);
  box(14.13,G+4.791,26+k*4.12,.08,.073,8.28,0x292f36);
  box(14.349,G+1.24,26+k*3.72,.213,.227,7.49,0x3d494b)
 }
 flush()
})();
// One pair on each of the two sheltered reaches. At most one pair draws at normal
// walking distance. A swept breast, shoulder and tail remain visible from the bridge.
;(()=>{
 const plumage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function birdGeom(drake,head){
  const p=[],idx=[],colors=[];
  function sweep(rows){
   const n=12;
   for(let i=0;i<rows.length;i++){
    const [z,y,w,h,tone,x=0]=rows[i],start=p.length/3;
    for(let k=0;k<n;k++){
     const a=k*2*pi/n,c=C(tone).multiplyScalar(.83+.26*sin(a));
     p.push(x+w*cos(a),y+h*sin(a),z);colors.push(c.r,c.g,c.b);
     let j=start+k,t=start+(k+1)%n;
     if(i)idx.push(j-n,t-n,j,t-n,t,j)
    }
   }
  }
  const wing=drake?0x675f54:0x765138,neck=drake?0x173c32:0x947452,breast=drake?0x764129:0x815935;
  if(head){
   sweep([[-.065,.059,.005,.004,neck],[-.032,.071,.046,.055,neck],[.008,.077,.057,.061,neck],[.049,.071,.048,.049,neck],[.075,.061,.034,.026,neck],[.083,.046,.012,.009,neck]]);
   const bill=drake?0xd6a847:0x9d6435;
   sweep([[.056,.05,.021,.016,bill],[.089,.043,.026,.012,bill],[.136,.037,.023,.008,bill],[.152,.036,.01,.004,0x37312d]]);
   for(let s of [-1,1])sweep([[.026,.084,.002,.004,0x252421,.052*s],[.034,.085,.009,.008,0x14130f,.052*s],[.043,.084,.002,.004,0x27211d,.047*s]])
  }else{
   sweep([[-.333,.145,.009,.002,0x2d2924],[-.257,.099,.061,.031,0x37322d],[-.182,.066,.095,.081,wing],[-.086,.047,.129,.106,drake?0x948c7b:0x93714e],[.039,.047,.132,.108,drake?0xb3ab95:0xb2885b],[.134,.057,.106,.112,breast],[.193,.068,.081,.086,breast],[.228,.079,.039,.037,breast],[.237,.08,.007,.009,breast]]);
   sweep([[.083,.151,.011,.025,breast],[.117,.167,.051,.052,drake?0xe2d6b8:neck],[.158,.189,.053,.071,neck],[.192,.185,.031,.068,neck],[.209,.165,.007,.025,neck]]);
   for(let s of [-1,1])sweep([[-.275,.116,.002,.006,wing,.06*s],[-.168,.097,.034,.032,wing,.082*s],[-.122,.091,.034,.038,0xbab5a6,.097*s],[-.105,.085,.033,.038,0x2c4059,.102*s],[-.035,.083,.041,.056,wing,.101*s],[.044,.071,.034,.049,wing,.101*s],[.106,.063,.007,.026,wing,.091*s]])
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
  return g
 }
 const p=[],ids=[];
 for(let s of [-1,1])for(let n=0;n<2;n++){
  for(let i=0;i<=20;i++){
   const t=i/20,l=(.076+.42*t+.103*sin(pi*t)+n*.061)*s,k=p.length/3;
   p.push(l,.012,.125-1.68*t,l+s*(1-t*.97)*.032,.012,.142-1.68*t);
   if(i>0)ids.push(k-2,k-1,k,k-1,k+1,k)
  }
 }
 const ripple=new T.BufferGeometry();ripple.setAttribute('position',new T.Float32BufferAttribute(p,3));ripple.setIndex(ids);
 const trail=new T.MeshBasicMaterial({color:0xe7ecd4,side:T.DoubleSide,transparent:true,opacity:.29,depthWrite:false});
 const flotilla=[];
 for(let a=0;a<2;a++){
  const body=birdGeom(!a,false),skull=birdGeom(!a,true);
  for(let b of [-1,1]){
   const o=group(),hull=mesh(o,body,plumage),face=mesh(hull,skull,plumage,0,.184,.163);
   const line=mesh(o,ripple,trail);
   hull.layers.enable(1);face.layers.enable(1);
   o.visible=false;o.scale.setScalar(a?.91:1.02);
   flotilla.push({o,hull,face,a,b,line})
  }
 }
 const update=globalThis.scenicTick;
 globalThis.scenicTick=(age,night,wet)=>{
  update(age,night,wet);trail.opacity=.29*(1-.9*night)*(1-.5*wet);
  for(let {o,hull,face,a,b,line} of flotilla){
   const t=age*.105-.32*a+b*1.27,R=4.51-.51*a;
   const x=-5.63+R*cos(t),z=b*(24+4.26*sin(t));
   o.visible=tier>0&&cam.position.distanceToSquared(o.position)<43*43;
   o.position.set(x,0,z);
   if(!o.visible)continue;
   o.rotation.y=Math.atan2(-R*sin(t),b*4.26*cos(t));
   hull.position.y=.011*sin(age*3+a*4+b);
   hull.rotation.x=.039*sin(age*2.46+a);
   face.rotation.y=.54*sin(age*1.1+b+a)+.23*sin(age*1.72);
   face.rotation.x=.17*sin(age*2.46+a)+.59*Math.pow(max(0,cos(age*.68+a+b)),12);
   line.scale.z=.94+.054*sin(age*3.82+b)
  }
 };
})();
