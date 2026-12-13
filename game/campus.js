// Streets, links to public doors, the outer tree belt and ambient contact shading.
;(()=>{
 const old=seed;seed=3292;
 const sides=[-1,1],sand=0xcbbda9,metal=0x314346;
 // Fill the gaps between entrance carpets and sidewalks; stop on the near bank.
 for(const h of halls){
  let {a,face,dir}=h,X=abs(face),s=Math.sign(face),z=a.z;
  const target=a.id==='H2'?27:X<52?47:X<80?46.6:X<110?86:X<169?154.6:X<215?167.4:channel(z)+12;
  const length=abs(target-X);
  if(length<.5||(target-X)*dir*s<=0)continue;
  const x=s*(X+target)*.5;
  box(x,G-.071,z,length+.15,.118,3.22,sand,pavers);
  for(let j of sides)box(x,G-.016,z+1.52*j,length,.016,.083,0x837b6b);
  if(length>5)for(let j of sides){
   let q=face+dir*2.57;
   box(q,G+.308,z+1.93*j,.139,.69,.151,metal);
   box(q,G+.61,z+1.93*j,.145,.083,.159,0xffe7b7,lit)
  }
 }
 // Each entrance on the far bank connects to the actual north-south promenade.
 for(let s of sides)for(let i=-518;i<518;i+=2){
  const a=channel(i)+12;
  if(!onSpan(i,-.4))box(s*a,G-.129,i,2.98,.17,2.025,sand,pavers)
 }
 for(let s of sides){
  for(let z of spans)for(let axis of avenues){
   const x=axis*s;
   for(let j of sides){
    box(x+2.02*j,G+.037,z+7.42*j,3.94,.009,.245,0xf1eddf);
    if(!parkingApproach(x,z,-j))box(x-7.42*j,G+.037,z+2.02*j,.245,.009,3.94,0xf1eddf);
    // Tactile approach, roadway drainage and tree wells.
    for(let t of sides){
     if(!parkingApproach(x,z,j))box(x+6.13*j,G-.017,z+4.98*t,1.82,.043,.58,0xc5a065);
     box(x+4.98*j,G-.016,z+6.13*t,.58,.043,1.82,0xc5a065);
     box(x+3.831*j,G+.013,z+9.4*t,.385,.019,.73,metal);
     for(let k=-2;k<=2;k++)box(x+3.83*j,G+.024,z+9.4*t+k*.123,.36,.012,.033,0x9d9d91)
    }
    if(z!==0&&axis!==40){
     const a=x+5.04*j,b=z+9.4*j;
     pole(a,G+1.31,b,.045,2.65,metal);
     for(let [v,l,c] of [[0,.395,0x883a33],[.041,.356,0xfff4d3],[.055,.316,0x356779]]){
      draw(cyl,a,G+2.4,b+v*j,l,.033,l,c,stone,new T.Quaternion().setFromAxisAngle(V(1,0,0),pi/2))
     }
     box(a,G+2.38,b+.08*j,.058,.013+.366,.023,white);
     for(let t of sides)beam([a,G+2.58,b+.08*j],[a+.14*t,G+2.42,b+.08*j],.044,.022,white)
    }
   }
  }
  // A continuous separated cycle stripe on the wide path below the elevated line.
  for(let z=-400;z<400;z+=4){
   if(onSpan(z+2,-2.5)||stops.some(st=>abs(st.z-z-2)<18))continue;
   box(s*101.03,G-.021,z+2,2.41,.029,4.003,0x8c5d50,pavers);
   box(s*102.18,G-.003,z+2,.052,.012,4.003,0xf2d4a5);
   box(s*101,G-.003,z+2,.077,.013,1.12,0xefe0bd)
  }
  // Shade gardens, pedestrian-scale fixtures and low planting by the viaduct.
  for(let z=-397;z<=397;z+=9){
   if(onSpan(z,-5)||stops.some(st=>abs(st.z-z)<23))continue;
   let x=109.8*s;
   box(x,G+.121,z,1.35,.4,6.6,0xc7b594);
   for(let j=-3;j<=3;j++){
    let h=.32+.33*rand();
    draw(boughs,x+.31*rand()*s,G+.38+h*.43,z+.88*j,.75,h,.89,pick([0x4e6538,0x617e48,0x7d9349]),crown,j)
   }
   if(z%2){
    for(let j of [-1,1])box(x-.91*s,G+.18,z+j*.82,.36,.48,.08,metal);
    for(let j=0;j<4;j++)box(x-(.72+j*.14)*s,G+.47,z,.124,.071,2.21,0xa7693f,timber)
   }else{
    pole(x,G+1.94,z,.062,3.86,metal);
    box(x-.44*s,G+3.86,z,1.04,.082,.251,metal);
    box(x-.69*s,G+3.79,z,.51,.061,.22,0xffe0a9,lit)
   }
  }
  // Native 3D tree belts close the skyline at both ends, with continuation beyond the playable bounds.
  box(0,G-.87,s*625,1110,1.49,149,0x708753,meadow);
  box(s*445,G-.89,0,184,1.45,1100,0x627b49,meadow);
  for(let side of [0,1]){
   const extent=side?560:342;
   for(let k=-extent;k<=extent;k+=8+rand()*6){
    let x=side?s*(322+rand()*19):k,z=side?k:s*(536+15*rand());
    let h=7+rand()*9;
    pole(x,G+h*.28,z,.25,h*.65,0x4b4439);
    for(let j=0;j<3;j++)draw(boughs,x+rand()*5-2.5,G+h*(.54+.16*j),z+rand()*4-2,h*.38,h*.34,h*.44,pick([0x475934,0x415e4b,0x617043,0x788153]),crown,rand()*6);
    if(rand()<.42){
     let bx=side?s*(379+rand()*42):k,bz=side?k:s*(580+rand()*37);
     const top=9+rand()*19,w=15+rand()*25,d=18+rand()*11;
     box(bx,G+top*.5,bz,w,top,d,0x536878,glazed);
     for(let t=0;t<top;t+=3.72)box(bx,G+top-t,bz,w+.68,.6,d+.68,0xccbea7)
    }
   }
  }
  // Close road ends with planted islands, giving a visible cue before the play boundary.
  function end(x,z,axis){
   for(let j=-4;j<=4;j++){
    const a=x+j*axis,b=z+j*(1-axis);
    box(a,G+.305,b,axis?1:.51,.63,axis?.51:1,0xbaa585);
    draw(boughs,a,G+.83,b,.72,.63,.69,j%3?0x425f3f:0x8c983a,crown,j);
    if(j%2===0)box(a,G+.39,b,axis?1.01:.53,.134,axis?.53:1.01,0xffdc92,lit)
   }
   block(x,z,axis?9:.52,axis?.52:9,1.35)
  }
  for(let a of avenues)for(let sign of sides)end(sign*a,s*519,1);
  for(let z of spans)end(s*309,z,0)
 }
 // Deep setbacks get irregular planting drifts. Never place a trunk on a door axis, path, lane, or platform.
 for(let s of sides){
  for(let z=-500;z<512;z+=8+rand()*14){
   if(onSpan(z,-6))continue;
   for(let u of [51,91,120,170,211,282,298]){
    let x=(u+rand()*4-2)*s;
    if(abs(z)<76&&u<150||abs(z)>354&&u<100&&abs(Math.hypot(x,abs(z)-375)-113)<8)continue;
    if(stops.some(a=>a.s===s&&abs(a.z-z)<23&&u>85&&u<130))continue;
    if(allBuildings.some(a=>abs(x-a.x)<a.w*.5+2.85&&abs(z-a.z)<a.d*.5+3))continue;
    if(halls.some(h=>abs(z-h.a.z)<2.92&&abs(x-h.face)<22))continue;
    if(plantedTrees.some(a=>abs(x-a[0])<4.56&&abs(z-a[1])<4.56))continue;
    if(solids.some(([a,b,w,d])=>abs(x-a)<w+1.37&&abs(z-b)<d+1.37))continue;
    grove(x,z,6.83+rand()*4.97,rand()<.16);
    for(let j=-3;j<=3;j++){
     let a=x+sin(j*.87)*.71,v=z+j*.76,h=.41+rand()*.59;
     draw(boughs,a,G+h*.46-.1,v,.7+rand()*.5,h,.93,pick([0x3a6546,0x487344,0x778847]),crown,j)
    }
   }
  }
 }
 seed=old;flush()
})();
