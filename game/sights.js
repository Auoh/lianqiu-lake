// The field notes and evidence for this interpretation are in sights-notes.md.
// Install after waterfront.js and before grounding.js, stream.js and tour.js.
// Standing points, rather than building centres, are the navigation destinations.
const sights=(()=>{
 const arch={x:-191,z:384,rail:1.153,half:6.025};
 const targets=[
  {id:'moon',zone:'D',name:'月亮桥倒影',x:-16,z:-22,r:2.2,look:[0,6,-58],desc:'走到湖西码头旁的阳伞边，隔水看钢拱与倒影。'},
  {id:'capsule',zone:'H',name:'湖景胶囊会议中心',x:-16,z:25,r:3.1,look:[19,5.55,26],desc:'站在西岸木台，隔水看白色弧壳包住深色幕墙。'},
  {id:'canal',zone:'B',name:'江南水镇 · 月洞门',x:-192,z:366,r:3.1,look:[-201.9,3.46,366],desc:'从水镇站沿石板路穿过月洞门，上桥看木亭。沿河走到石拱桥，拾级过桥，或从南端的平桥回来。'},
  {id:'falls',zone:'E',name:'春笋站 · 林间叠瀑',x:-192,z:-351,r:3.1,look:[-192,4.75,-368],desc:'从春笋站绕到池边，沿着一层层跌水找山涧的源头。'},
  {id:'highpoint',zone:'A',name:'山顶聚落 · A9 塔楼',x:219,z:443,r:3.3,look:[263,31,443],desc:'站在支河西岸抬头看塔楼。实景塔高 77.5 米，是园区制高点。'}
 ];
 const sides=[-1,1],grey=0x344145,pale=0xe8dfc6,brass=0xb6945b,dark=0x30383a,pine=0x794832;
 const plates=[];
 let built=false,state=100101;
 const rnd=()=>((state=state*16807%2147483647)/2147483647);
 function moon(){
  // LQ-010. The white road girder is separate from a single near-circular
  // box arch on its lake face. All stay anchors fall outside the traffic lanes.
  const Z=-50.88,R=22.34,base=-3.22,end=Math.acos(-base/R)+.012;
  const P=(a,q=0,w=0)=>[(R+q)*sin(a),base+(R+q)*cos(a),Z+w];
  const path=(q,w)=>t=>P((2*t-1)*end,q,w);
  const side=0x666b78,soffit=0x484853,top=0x9095a2;
  for(const [q,w,dx,dz,c] of [[0,0,1.39,.85,side],[.703,0,.085,.93,top],[-.708,0,.105,.928,soffit],[.572,.443,.035,.047,0xb8c2c5]]){
   arcStrip(path(q,w),72,dx,dz,c)
  }
  for(let i=-13;i<=13;i++){
   const a=i*end/14;
   beam(P(a,-.63,.434),P(a,.642,.434),.023,.017,soffit);
   if(i%2===0){
    let point=P(a,-.586,.391);box(...point,.181,.116,.128,0xe6c997,lit)
   }
  }
  for(const s of sides){
   box(22.09*s,.15,Z,2.57,.96,2.27,0x766e5f);
   box(22.09*s,.509,Z,2.32,.38,2.05,0x9e9992);
   box(22.09*s,.716,Z,2.07,.063,1.86,0x414244);
   for(let i=0;i<3;i++){
    const a=s*(.092+.326*i),offset=s*[-14.18,-3.13,7.63][i];
    const u=P(a,-.69,-.019),v=[offset,G+.16,Z-.409];
    const R=t=>u.map((q,k)=>q+(v[k]-q)*t);
    beam(u,v,.075,.075,grey);
    for(const f of [0,.94]){
     beam(R(f),R(f+.06),.147,.138,0x303840);
     beam(R(f+.021),R(f+.024),.185,.183,brass)
    }
    box(offset,G+.087,Z-.376,.54,.318,1.17,0x85878b)
   }
   box(0,G-.32,-58+s*6.74,48.27,.64,.258,0xeeeee8);
   box(0,G-.062,-58+s*6.89,48.25,.055,.063,0xe9cca3,lit);
   box(0,G-.684,-58+s*6.674,48.31,.073,.604,0x848580)
  }
 }
 function capsule(){
  // LQ-013. Retain the existing H2 walk-in side. Follow the actual
  // laminated glazing on the lake side with two curved aluminium reveals.
  const x=14.49,z=26,y=G+4.75;
  for(let s of sides){
   for(const [u,r,w,col] of [[-.15,4.14,.53,0xf1eee8],[-.23,3.813,.125,0x64686b],[-.22,3.71,.052,0xced6d3]]){
    const p=t=>[x+u,y+r*sin((t-.5)*pi),z+s*(7.4+r*cos((t-.5)*pi))];
    arcStrip(p,29,.164,w,col);
    box(x+u,y+s*r,z,.164,w,14.91,col)
   }
  }
  for(const k of [-1,1]){
   for(let j=1;j<=4;j++){
    const t=1.62*j;
    const path=f=>{
     const a=pi*(f-.5),v=sin(a);
     return [x-.302+.42*v*v,y+3.61*v,z+k*(7.4+t*.54*cos(a))]
    };
    arcStrip(path,16,.046,.038,0x617078)
   }
   for(let j=-3;j<=3;j++){
    const v=j/4,reach=7.4+Math.sqrt(3.615**2-(3.61*v)**2);
    box(x-.304+.42*v*v,y+3.61*v,z+k*reach*.5,.034,.036,reach,grey)
   }
  }
  // Recessed base with alternating expansion seams and an amber waterline.
  box(13.19,.74,z,.07,.46,25.51,0x575857);
  box(13.17,1.08,z,.104,.053,25.49,0xffdcac,lit);
  for(let j=-6;j<=6;j++)box(13.141,.662,z+j*1.92,.051,.577,.021,0x3e403a)
 }
 function tower(){
  // Preserve the A9 lobby, door axis and original footprint. Above the podium:
  // recessed storeys, continuous terracotta fins and a narrow roof pavilion.
  const h=halls.find(t=>t.a.id==='A9'),{x,z}=h.a,foot=h.solid[4]-.85,top=77.5;
  h.solid[4]=top;
  // The lobby split its original solid into a rear wall and two flanks.
  // A centred core, strictly inside that rear wall, also feeds the façade
  // height atlas and long contact shadow without narrowing the public lobby.
  block(x,z,14.61,10.98,top);
  const brick=0xb06948,frame=0xe2c9a0,bronze=0x675443;
  const B=(u,y,v,w,l,d,c,m)=>box(x+u,G+y,z+v,w,l,d,c,m);
  B(0,foot+.34,0,24.28,.736,16.52,0x867462);
  B(0,foot+.83,0,22.42,.367,15.92,pale);
  const pitch=3.55,n=16,floor=foot+1,body=n*pitch,roof=floor+body;
  B(0,floor+body*.5,0,19.18,body,13.01,0x4f6772,glazed);
  for(const side of sides){
   for(let axis=0;axis<2;axis++){
    const half=axis?9.88:6.81,edge=axis?6.58:9.68;
    const strip=(u,y,v,w,l,d,c,m)=>axis?B(u,y,side*(edge+v),w,l,d,c,m):B(side*(edge+v),y,u,d,l,w,c,m);
    const bays=axis?8:6;
    for(let i=0;i<=bays;i++){
     const u=half*(2*i/bays-1);
     const outer=i===0||i===bays;
     const red=outer||i===1||i===bays-1||i===bays/2;
     const width=outer?.76:red?.502:.192;
     strip(u,floor+body*.5,.199,width,body+.24,.632,red?brick:bronze,red?fired:stone);
     strip(u,floor+body*.5,.521,width*.27,body+.27,.063,red?0xcd8960:0x9a835f);
     if(i<bays)strip(u+half/bays,floor+body*.5,.02,.115,body,.263,bronze)
    }
    for(let i=0;i<n;i++){
     const y=floor+pitch*i;
     strip(0,y+.151,.04,half*2,.331,.35,0x7a6355);
     strip(0,y+.386,.021,half*2,.098,.192,frame);
     strip(0,y+pitch-.237,.053,half*2,.168,.175,0x35454b);
     if(i%4===3)strip(0,y+pitch-.064,.239,half*2+.57,.19,.664,0xc3a379)
    }
   }
  }
  B(0,roof,0,21.56,.63,14.99,frame);
  B(0,roof+.436,0,21.65,.296,15.25,grey);
  B(0,roof+2.636,0,17.76,4.23,11.68,0x364956,glazed);
  for(let s of sides){
   for(let j=-6;j<=6;j++)B(1.486*j,roof+2.524,5.934*s,.193,4.19,.202,bronze);
   for(let j=-4;j<=4;j++)B(8.995*s,roof+2.524,1.465*j,.225,4.19,.182,bronze);
   for(let j of sides)B(9.612*s,roof+2.508,j*6.353,1.285,4.678,1.291,brick,fired);
   B(0,roof+4.565,s*7.04,20.08,.09,.127,0xffd493,lit)
  }
  B(0,roof+4.844,0,21.07,.338,14.43,bronze);
  B(0,top-.284,0,21.19,.568,14.576,frame);
 }
 function cascade(){
  // The stepped rill discharges into the existing E garden pool (G+.3525).
  // Shared clock and shared pond shader, without additional frame passes.
  materialCode.stillPond+=`
   if(wp.z< -362.25 && wp.z> -374.5 && abs(wp.x+192.)<10.){
     float lane=n(vec2(wp.x*12.,wp.z*1.6));
     float vein=n(vec2(wp.x*24.+.14*lane,wp.y*2.93+breeze*27.));
     float sheet=n(vec2(wp.x*6.4+lane*.38,wp.y*1.13+breeze*15.4));
     float spray=n(vec2(wp.x*46.+.85*sheet,wp.y*15.+breeze*88.));
     float foam=smoothstep(.27,.94,.84*vein+.41*sheet);
     if(abs(wn.z)>.005){
       vec3 body=mix(vec3(.064,.163,.163),vec3(.43,.55,.51),sheet*.58+.37*lane);
       diffuseColor.rgb=mix(body,vec3(.878,.925,.882),clamp(foam*.62+spray*.24,0.,.93));
     }else{
       float transition=fract((wp.z+373.12)/1.72);
       float bubbles=1.-smoothstep(.015,.276,transition+.083*roll);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.868,.837),foam*bubbles);
     }
   }
  `;
  const X=-192,first=-373.12,run=1.72,base=.353,drop=.81;
  const rock=(x,y,z,w,h,d,c)=>draw(gardenStoneMesh,x,G+y,z,w,h,d,c,wetGranite,rnd()*1.1-.6);
  const rockTones=[0x8f897b,0xa09276,0x6e7265,0x68645a,0x82705c];
  const stoneTone=()=>rockTones[Math.floor(rnd()*rockTones.length)];
  const parts=[[-2.685,1.816],[.344,3.16],[3.113,1.47]];
  for(let i=0;i<6;i++){
   const z=first+run*i,top=base+drop*(6-i),mid=z+run*.5,direction=sin(i*1.721)*.516;
   const low=top-drop,main=4.36+i*.33;
   box(X,G+(top-.082)*.5,mid,2*main,top+.149,run+.03,0x4d514c);
   box(X,G+top-.037,mid,main*2-.083,.073,run+.056,0x5d8282,stillPond);
   // Segmented curtains spill over chipped ledges; dark gaps reveal wet rock.
   for(const [offset,width] of parts){
    const q=X+offset*(1+i*.059)+direction,w=width*(1+.054*i),lip=z+run+.033;
    box(q,G+top-.119,lip-.11,w+.21,.164,.28,0x586965);
    const profile=[[.035,0],[.136,-.095],[.221,-.288],[.294,-.601],[.337,-drop-.026]];
    for(let k=1;k<profile.length;k++){
     const [a,b]=profile[k-1],[u,v]=profile[k],t=Math.atan2(-(v-b),u-a);
     draw(cube,q,G+top+(b+v)*.5,lip+(a+u)*.5,w+.023,.081,Math.hypot(u-a,v-b)+.032,0xa1c3c1,stillPond,new T.Quaternion().setFromAxisAngle(V(1,0,0),t))
    }
    for(let k=0;k<12;k++){
     const a=q+(rnd()-.5)*w;
     draw(leaf,a,G+low+.043,lip+.351+.181*rnd(),.112+.16*rnd(),.021+.056*rnd(),.109+.067*rnd(),k%3?0xb8cbc2:0xe4ebdc,stone,rnd()*pi)
    }
   }
   // Broken ledge behind each stream. Cover exposed square cuts with
   // outcrops, with mineral streaks and pockets of moss away from the lip.
   for(let side of [-1,1]){
    const width=side<0?.51:.43,v=side<0?-1.488:2.181;
    const x=X+v*(1+i*.057)+direction;
    for(let b=0;b<3;b++){
     const t=(i*7+b*31)*side;
     const rx=x+.18*sin(t*1.2),rz=z+run+.172+.14*cos(t*.39);
     draw(leaf,rx,G+low+.104+b*.29,rz,width*(1+.27*cos(t)),.352+.059*sin(t),.427+.095*sin(t*.813),[0x828675,0x888370,0x727567,0x7a7663][(b+i*7)%4],stone,sin(t*2));
     for(let v of [-1,1])draw(leaf,rx+v*width*.54,G+low+.09+b*.285,rz+.197,.318,.189+.037*cos(t),.275+.08*sin(v*t),rockTones[(b+i+v+5)%5],stone,t)
    }
    draw(boughs,x,G+top+.107,z+run+.082,.39,.18,.343,(i+side)%2?0x526142:0x677447,crown,i+side);
    for(let j=0;j<6;j++){
     const u=(j-2.5)*.213;
     draw(leaf,x+u,G+low+.062+.051*cos(5*i+j),z+run+.572+.152*sin(3*i+j),.115,.033,.17,j%2?0x9eb6ac:0xbad2cd,stone,j)
    }
   }
   // Enclose the trough and barrier with boulders and low planted edges.
   for(let s of sides){
    const center=X+s*(main+.93);
    box(center,G+top*.48,mid,2.11,top*.984,run+.16,0x756f5d);
    for(let k=0;k<4;k++){
     let x=X+s*(main-.11+k*1.061+rnd()*.302),v=mid+.32*(rnd()-.5),y=Math.max(.1,top*(1.015-.217*k));
     rock(x,y*.39,v,1.111+.32*rnd(),y*.56+.51,1.134+rnd()*.237,stoneTone());
     if(k<3)draw(leaf,x-.19*s,y*.36+G,v+.71,.97+.113*cos(i+k),y*.56+.38,1.11,rockTones[(k+i)%5],stone,i*.39+k);
     if(k!==1){
      draw(boughs,x,G+y+.029,v,.923,.477+rnd()*.411,1.24,k===0?0x576e3a:0x52633f,crown,i+k);
      draw(twigs,x,G+y+.237,v,.894,.788,.962,k===2?0xa38b43:0x899853,leaflets,k)
     }
    }
    if(i%2===0)rock(X+s*(main-1.063),top+.081,z+run+.015,.813,.381,.597,stoneTone())
   }
   block(X,mid,(main+3.71)*2,run,top+.59)
  }
  for(let i=-5;i<=5;i++){
   const x=X+i*1.368,v=base+drop*6;
   rock(x,v*.463,first+.074,1.36,v*.63,.877,stoneTone());
   draw(boughs,x,G+v+.359,first+.01,1.137,.91+.314*rnd(),1.11,i%3?0x495c3c:0x687842,crown,i);
   draw(twigs,x,G+v+.61,first+.086,1.282,.953,1.107,0x849557,leaflets,i*.76)
  }
  // A low overlook, paired timber seats and a line of warm step lights.
  box(X,G-.041,-350.994,20.01,.105,3.52,0x9d7e5d,timber);
  for(let k=-34;k<=34;k++)box(X+k*.286,G+.014,-350.994,.012,.009,3.51,0x624d37);
  for(let s of sides)for(let k of [4.66,8.21]){
   let x=X+s*k;
   box(x,G+.284,-349.59,2.51,.527,.541,0x52524e);
   box(x,G+.561,-349.59,2.61,.083,.57,0xb38854,timber);
   box(x,G+.437,-349.875,2.187,.032,.024,0xffe0ad,lit);
   block(x,-349.59,2.6,.546,.596)
  }
 }
 function town(){
  // Align the passage and parapets with the route planner's two-metre cells.
  const x=-191,z=366,plaster=0xe4decd,stoneFrame=0x848581;
  // A source pool and a longer receiving pool, separated by an actual, walkable
  // flat deck. No underwater collider crosses the bridge.
  for(let [a,b] of [[350.08,z-1.79],[z+1.79,391.3],[394.7,397.04]]){
   const v=(b+a)*.5,d=b-a;
   box(x,G-.029,v,8.431,.137,d,0x344a48);
   box(x,G+.056,v,8.21,.056,d,0x4e7874,stillPond);
   // The water continues under the arch. Its bank-to-bank strip is occupied
   // by the stair deck; join the two pond colliders to the continuous rails.
   if(a<arch.z&&b>arch.z){
    for(const [lo,hi] of [[a,arch.z-arch.rail],[arch.z+arch.rail,b]])
     block(x,(lo+hi)*.5,8.56,hi-lo,.32)
   }else block(x,v,8.56,d,.32);
   for(let side of sides){
    const q=x+side*4.248;
    box(q,G+.049,v,.264,.301,d,stoneFrame,quayStone);
    const count=Math.ceil(d/1.21),course=d/count;
    box(q,G+.159,v,.32,.076,d,0x665f52,quayStone);
    for(let i=0;i<count;i++){
     const u=a+course*(i+.5),tone=[0xc6bda8,0xbdb8a9,0xd6cdba,0xceccbb][(i+(side===1?1:0))%4];
     box(q,G+.193,u,.349,.064,course-.012,tone,quayStone);
     box(q,G+.224,u,.312,.014,course-.029,tone,quayStone);
     box(q-side*.147,G+.118,u,.061,.096,course-.014,0x8c8778,quayStone);
     if(i%4===2&&abs(u-arch.z)>2.13)for(let k=0;k<4;k++){
      const r=.051+.04*cos(i*1.1+k)**2;
      draw(leaf,q-side*(.163+r),G+.078,u+.184*k-.29,r*1.34,r*.98,r*1.18,k%2?0x675f4f:0x827a69,quayStone,i+k)
     }
    }
    for(let n=0;n<d/1.84-1;n++){
     const u=a+.68+n*1.84;
     if(n%2===0&&abs(u-arch.z)>2.21){
      draw(boughs,q+side*.784,G+.39,u,.68,.448,1.092,n%4?0x687f47:0x4d733f,crown,n);
      draw(twigs,q+side*.784,G+.445,u,.79,.613,.88,0x94994d,leaflets,n)
     }
    }
   }
   for(let j=0;j<34;j++){
    let xx=x+(j%2?1:-1)*(2.89+.852*rnd()),zz=v+(rnd()-.5)*(d-1.17);
    const r=.113+.133*rnd(),angle=rnd()*2*pi;
    if(j<min(34,d*2)&&abs(zz-arch.z)>1.43)
     waterGarden.lily(xx,G+.09+.004*(j%3),zz,r,angle,j%8===0)
   }
  }
  // A second flat crossing beyond the arch provides a step-free return.
  box(x,G+.007,393,10.78,.112,3.42,0xb3a993,pavers);
  for(let j=-9;j<=9;j++)box(x+j*.552,G+.067,393,.019,.01,3.39,0x716c61);
  for(let a of sides){
   const v=393+a*1.651;
   for(let i=-4;i<=4;i++){
    const u=x+i*1.244;
    box(u,G+.56,v,.146,1.029,.157,plaster);
    box(u,G+1.08,v,.192,.116,.19,pale)
   }
   for(let y of [.27,.87])box(x,G+y,v,10.09,.082,.115,plaster);
   block(x,v,10.16,.166,1.19)
  }
  for(let s of sides){
   box(x,G+.082,s>0?397.07:350.08,8.822,.257,.286,plaster);
   const v=z+s*1.755;
   for(let i=-4;i<=4;i++){
    const t=x+i*1.257;
    box(t,G+.469,v,.124,.981,.147,stoneFrame);
    box(t,G+.934,v,.178,.148,.197,pale);
    box(t,G+1.049,v,.133,.077,.142,plaster)
   }
   for(let y of [.238,.61,.88])box(x,G+y,v,10.08,.071,.069,pale);
   box(x,G+.055,v,10.4,.158,.231,stoneFrame);
   block(x,v,10.31,.179,1.067)
  }
  box(x,G-.058,z,13.02,.196,3.442,0xc7bb9d,pavers);
  for(let i=-6;i<=6;i++)box(x+1.087*i,G+.049,z,.023,.018,3.411,0x918773);
  box(-191,G-.063,z,46,.143,3.45,0xc7b598,pavers);
  // Shared stone arch, treads, railings and walk profile in bridge-walk.js.
  pavilion(-201.83,z);
  moonGate(-179.22,z);
 }
 function pavilion(x,z){
  // Four-sided swept roof with raised corners. Geometry is local to the
  // existing free ground beyond the water, the full central bay remains open.
  const wood=0x703d2c,slate=0x354448,red=0x98482f;
  box(x,G-.055,z,7.45,.182,7.45,0xc5b9a0,pavers);
  for(const a of sides)for(const b of sides){
   const u=x+a*2.58,v=z+b*2.58;
   pole(u,G+1.735,v,.161,3.47,red);
   pole(u,G+.17,v,.237,.31,0xbab5a3);
   pole(u,G+.352,v,.264,.072,0x8e8979);
   pole(u,G+3.175,v,.228,.26,wood);
   block(u,v,.424,.424,3.36);
   for(let k=0;k<4;k++)box(u,G+3.081+.127*k,v,.46+k*.22,.121,.44+k*.224,k%2?0x533c2b:red,timber);
   for(const d of [0,1])beam([u,G+2.54,v],[u-(1-d)*a*.89,G+3.312,v-d*b*.89],.119,.157,wood,timber)
  }
  // The roof is sampled on four independent slopes, with a concave profile,
  // convex edge lift, raised tile laps and projecting carved corner ridges.
  const pos=[],index=[];
  for(let k=0;k<4;k++){
   const a=k*pi*.5,dx=cos(a),dz=sin(a);
   const P=(u,v,y=0)=>{
    const half=.096+v*(3.816+.118*u**4);
    const h=6.44-3.842*v+1.025*v*v+.753*u**4*v**3;
    return [x+half*(dx-u*dz),G+h+y,z+half*(dz+u*dx)]
   };
   const grid=22,rows=9,start=pos.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=grid;i++){
    pos.push(...P(i*2/grid-1,j/rows));
    if(i===0||j===0)continue;
    let q=start+j*(grid+1)+i;
    index.push(q-grid-2,q-grid-1,q-1,q-1,q-grid-1,q)
   }
   for(let i=-11;i<=11;i++){
    const edge=abs(i)===11;
    for(let j=0;j<6;j++){
     const ridge=t=>P(i/11,t,.016);
     beam(ridge(j/6),ridge((j+1)/6),edge?.168:.043,edge?.206:.059,edge?0x616c6c:0x49565a)
    }
    const u=i/11;
    beam(P(u,.673,-.195),P(u,1,-.141),.095,.112,wood,timber)
   }
   arcStrip(t=>P(2*t-1,1,-.054),22,.158,.156,slate);
   arcStrip(t=>P(2*t-1,.975,-.187),22,.104,.098,0x84432d,timber);
   const at=(u,t,h)=>[x+dx*u-dz*t,G+h,z+dz*u+dx*t];
   for(let h of [2.92,3.328,3.64])beam(at(2.58,-2.742,h),at(2.58,2.742,h),.172,h===3.328?.216:.111,wood,timber);
   for(let i=-9;i<=9;i++)beam(at(2.58,i*.247,2.901),at(2.58,i*.247,3.257),.044,.042,wood);
   for(let s of sides){
    const q=at(2.58,s*1.88,2.589);
    pole(...q,.151,.404,0xf1bb78,lit);
    for(let a of sides)pole(q[0],q[1]+a*.218,q[2],.127,.06,grey)
   }
   if(k%2===1){
    const seat=at(2.58,0,.41);
    box(...seat,4.907,.128,.419,wood,timber);
    for(let side of [-1,0,1])box(seat[0]+side*1.88,G+.233,seat[2],.196,.444,.311,wood);
    block(seat[0],seat[2],4.89,.422,.47);
    beam(at(2.604,-2.586,1.088),at(2.604,2.586,1.088),.129,.126,wood,timber);
    for(let i=-9;i<=9;i++)beam(at(2.61,i*.244,.474),at(2.61,i*.244,1.027),.044,.065,wood)
   }
  }
  const roof=new T.BufferGeometry();
  roof.setAttribute('position',new T.Float32BufferAttribute(pos,3));roof.setIndex(index);roof.computeVertexNormals();
  const m=mesh(scene,roof,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}));
  m.receiveShadow=m.castShadow=true;m.layers.enable(1);m.name='Water town / upswept roof';
  pole(x,G+6.446,z,.295,.147,slate);
  pole(x,G+6.571,z,.191,.157,grey);
  ball(x,G+6.757,z,.164,.219,.164,brass)
 }
 function moonGate(x,z){
  // A true circular opening cut in a white garden wall. Framing the bridge
  // from the station side gives the route a visual cue without floating UI.
  const slate=0x353e41,plaster=0xe6e1d6,width=5.82,height=3.96,R=1.84,mid=1.62;
  for(const s of sides){
   const w=width-R,v=z+s*(width+R)*.5;
   box(x,G+height*.5,v,.427,height,w,plaster);
   box(x,G+.242,v,.477,.487,w,0x9d9a8f);
   block(x,v,.462,w,height);
   box(x,G+1.737,v,.527,1.72,2.071,0x525552);
   for(let j=-3;j<=3;j++)for(let d of sides){
    let q=j*.247,b=max(-.951,q-.71),e=min(.951,q+.71);
    beam([x+d*.286,G+1.737+b-q,v+b],[x+d*.286,G+1.737+e-q,v+e],.053,.053,pale);
    beam([x+d*.286,G+1.737-b+q,v+b],[x+d*.286,G+1.737-e+q,v+e],.053,.053,pale)
   }
   for(let j of sides){
    box(x,G+1.737+.871*j,v,.622,.094,2.251,0x87837a);
    box(x,G+1.737,v+1.083*j,.622,1.793,.088,0x87837a)
   }
  }
  // Sweep the jambs continuously to avoid stairsteps in the silhouette.
  const verts=[],indices=[];
  for(let side of sides){
   const start=verts.length/3;
   for(let i=0;i<=68;i++){
    const a=i*pi/68,r=R*cos(a),rise=mid+R*sin(a)*side,h=side>0?height:0;
    for(const u of [-.211,.211])verts.push(x+u,G+max(.001,rise),z+r,x+u,G+h,z+r);
    if(i){
     let q=start+4*i;
     for(let k of [0,2])indices.push(q+k-4,q+k-3,q+k,q+k,q+k-3,q+k+1)
    }
   }
  }
  let arch=new T.BufferGeometry();
  arch.setAttribute('position',new T.Float32BufferAttribute(verts,3));arch.setIndex(indices);arch.computeVertexNormals();
  const gate=mesh(scene,arch,new T.MeshLambertMaterial({color:plaster,side:T.DoubleSide}));
  gate.name='Water town / moon gate';gate.castShadow=gate.receiveShadow=true;
  const arc=Math.acos(-mid/R);
  arcStrip(t=>[x,G+mid+R*cos((2*t-1)*arc),z+R*sin((2*t-1)*arc)],66,.541,.22,0x938f82);
  for(let s of sides){
   block(x,z+s*1.369,.494,1.013,1.2);
   const tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*.472);
   draw(cube,x+s*.251,G+4.041,z,.66,.124,12.38,slate,stone,tilt);
   box(x+s*.552,G+3.9,z,.107,.134,12.45,slate);
   for(let j=-32;j<=32;j++)draw(cube,x+s*.251,G+4.119,z+j*.19,.651,.067,.072,0x596062,stone,tilt)
  }
  box(x,G+4.26,z,.139,.149,12.637,slate)
 }
 function plaque(t,index){
  // Positions sit to one side of the standing point and clear of the route.
  const [x,z,rot]=[[-19.4,-22.62,pi/2],[-14.55,27.08,-pi/2],[-187.65,367.71,pi],[-194.35,-352.51,0],[220.71,444.9,-pi/2]][index];
  const A=sin(rot),B=cos(rot),w=1.36;
  box(x,G+.536,z,.21,1.06,.139,grey,stone,rot);
  box(x,G+.068,z,.42,.131,.312,grey,stone,rot);
  box(x,G+1.174,z,w,.58,.091,grey,stone,rot);
  box(x,G+1.466,z,w+.014,.034,.103,brass,stone,rot);
  if(index!==2)block(x,z,B*B*w+.097,A*A*w+.097,1.53);
  const map=texture(512,200,(ctx,W,H)=>{
   ctx.fillStyle='#173e3d';ctx.fillRect(0,0,W,H);
   ctx.fillStyle='#e2bd84';ctx.font='bold 25px Arial';ctx.fillText('0'+(index+1)+'     /     LIANQIU   LAKE',27,41);
   ctx.fillStyle='#fdf5e3';ctx.font='600 40px "Microsoft YaHei",sans-serif';ctx.fillText(t.name,24,104,460);
   ctx.fillStyle='#90b6a9';ctx.fillRect(25,128,458,2);
   ctx.fillStyle='#c6e3d7';ctx.font='24px "Microsoft YaHei",sans-serif';ctx.fillText(['湖西栈道   /   倒影取景点','西岸木台   /   隔湖取景点','水镇站   /   月洞门旁','春笋站   /   跌水观景台','孔桥站   /   隔河取景点'][index],24,171,461)
  });
  const board=mesh(scene,new T.PlaneGeometry(w-.04,.519),basic(0xffffff,{map}),x+.049*A,G+1.168,z+.049*B);
  board.name='Viewpoint / '+t.id;board.rotation.y=rot;
  plates.push(board);
  if(index===4){
   box(x-.163,G-.035,443,5.23,.094,8.23,0xb9a585,pavers);
   box(x-4.782,G-.048,443,4.049,.123,2.38,0xb9a585,pavers);
   for(let j=-2;j<=2;j++){
    const q=443+j*1.914;
    box(x+2.29,G+.51,q,.104,1.115,.104,grey)
   }
   for(let h of [.4,.727,1.024])box(x+2.29,G+h,443,.105,.073,7.75,h>1?brass:grey);
   block(x+2.29,443,.101,7.75,1.072)
  }
 }
 function init(){
  if(built)return;
  built=true;
  const before=root;root=scene;
  moon();capsule();tower();cascade();town();targets.forEach(plaque);
  flush();root=before;
  const old=globalThis.scenicTick;
  globalThis.scenicTick=(age,night,wet)=>{
   if(old)old(age,night,wet);
   for(const o of plates)o.visible=o.position.distanceToSquared(cam.position)<2601
  }
 }
 return {targets,init,arch}
})();
sights.init();

