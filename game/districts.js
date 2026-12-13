// Public realm and roof silhouettes specific to each district.
const brickRed=0xa9513b,bronze=0xac8857,creamPier=0xe7d6bb;
function walks(){
 for(let s of [-1,1]){
  curveBox(s*104,0,9.4,811,0xc6bba9);
  for(let zz of [-375,-130,130,375]){
   curveBox(s*80,zz+18,53,3.83,0xc6b9ab);
   curveBox(s*128,zz+18,54,3.83,0xc6b9ab);
   for(let j of [-1,1]){
    let z=zz+j*16.5;
    box(s*107,G+.25,z,9,.49,1.15,creamPier);
    for(let i=0;i<14;i++)draw(boughs,s*(103+i*.61),G+.75,z,.68,.56,.63,pick([0x475c34,0x70823d,0x899344]),crown);
    for(let x of [101.1,107,119,149]){
     if(x===119&&s===1&&zz===375)continue;
     grove(s*x,z+j*2,6.3+rand()*2.2,j===1)
    }
    for(let n=0;n<2;n++){
     let x=s*(106.8+n*1.46);
     for(let k=0;k<4;k++)box(x,G+.58,z-j*(.87+k*.17),1.41,.086,.15,wood);
     for(let a of [-1,1])box(x+a*.51,G+.29,z-j*1.13,.095,.58,.71,iron)
    }
   }
   // Wayfinding totems and a covered bicycle rack
   let x=s*99.73;
   box(x,G+1.49,zz,1.57,3,.3,0x20393a);box(x,G+2.96,zz,1.62,.095,.36,bronze);
   for(let side of [-1,1])sign(districtAt(x,zz).id+' 区',x,G+2.36,zz+side*.164,1.42,.99,side===1?0:pi,'#20393a','#f8edd5');
   for(let k=0;k<5;k++)for(let dx of [-1,1])box(x+dx*.3,G+.77+k*.16,zz+.161,.46,.019,.033,bronze);
   block(x,zz,1.57,.34,3.02);
   for(let k=-3;k<=3;k++){
    let x=96*s,z=zz+k*1.4;
    beam([x,G,z-.43],[x,G+.75,z-.43],.065,.064,iron);
    beam([x,G,z+.43],[x,G+.75,z+.43],.065,.064,iron);
    box(x,G+.75,z,.068,.067,.89,iron)
   }
   for(let j of [-1,1])pole(96*s,G+1.32,zz+j*5,.084,2.64,steel);
   box(s*96,G+2.7,zz,3.33,.14,10.57,green);box(s*96,G+2.82,zz,3.39,.095,10.63,creamPier)
  }
  for(let z of [-455,-324,-261,-83,76,245,315,465]){
   curveBox(195*s,z,52,2.92,0xc5b59f);curveBox(264*s,z,42,2.92,0xc5b59f)
  }
  for(let a of [53,119,207])curveBox(s*a,0,2.7,1014,0xd0c6b2);
  for(let j=-10;j<=10;j++){
   let z=j*47+rand()*5;
   tile(180*s,z,245,()=>{
    for(let a of [58,94,126,185,200,258,271])for(let t=0;t<3;t++){
     let x=(a+rand()*8-4)*s,zz=z+t*12;
     if(onSpan(zz,-4)||abs(zz)<70&&a<100||abs(abs(zz)-375)<20&&a<140||abs(abs(zz)-130)<20&&a<140)continue;
     if(allBuildings.some(b=>abs(x-b.x)<b.w*.5+3&&abs(zz-b.z)<b.d*.5+2.5))continue;
     if(t===0)grove(x,zz,6+rand()*4,j%5===0);
     else for(let k=0;k<6;k++)draw(boughs,x+cos(k)*2,G+.45+rand()*.48,zz+sin(k)*1.32,1.25,.73+rand()*.55,1.4,pick([0x598142,0x8a993b,0x64884d]),crown,k);
    }
   })
  }
 }
}
function cloister(x,z,n,axis,co){
 for(let i=0;i<=n;i++){
  let xx=x+(axis?0:i*4),zz=z+(axis?i*4:0);
  for(let j of [-1,1]){
   let a=xx+(axis?j*1.75:0),b=zz+(axis?0:j*1.75);
   box(a,G+2.06,b,.28,4.14,.28,co);
   box(a,G+.2,b,.54,.42,.54,creamPier);
   if(i<n)arcStrip(t=>[a+(axis?0:2-2*cos(t*pi)),G+2.53+1.46*sin(t*pi),b+(axis?2-2*cos(t*pi):0)],10,.211,.22,co)
  }
 }
 box(x+(axis?0:n*2),G+4.2,z+(axis?n*2:0),axis?4.34:n*4+.61,.33,axis?n*4+.61:4.34,co);
 box(x+(axis?0:n*2),G+4.42,z+(axis?n*2:0),axis?4.61:n*4+.89,.13,axis?n*4+.89:4.61,creamPier)
}
function gardenPool(x,z,w,d){
 box(x,G+.12,z,w,.29,d,0x425e57);
 box(x,G+.31,z,w-.28,.085,d-.33,0x527c73,stillPond);
 for(let side of [-1,1]){
  box(x+side*w*.5,G+.21,z,.42,.46,d+.46,creamPier);
  box(x,G+.21,z+side*d*.5,w,.46,.42,creamPier)
 }
 block(x,z,w,d,.48);
 for(let i=0;i<45;i++){
  let X=x+(rand()-.5)*(w-1.7),Z=z+(rand()-.5)*(d-1.7);
  pondLily(X,Z,i,rand(),rand());
 }
}
function detailZones(){
 // A: twin stone loggias and garden pond.
 cloister(178,371,9,true,creamPier);cloister(203,371,9,true,creamPier);
 gardenPool(190,388,14,25);
 // B: stepped gable ends, dark eaves and a series of canal-side pavilions.
 for(let a of stops[1].blocks){
  let r=solids.find(v=>v[0]===a.x&&v[1]===a.z),y=G+r[4]-.85;
  for(let t of [-1,1])for(let k=0;k<3;k++){
   let x=a.x+t*(a.w*.5+.11);
   box(x,y+.28+k*.44,a.z,.47,.8,a.d*(1-.28*k),0xe5dfd3);
   box(x,y+.71+k*.44,a.z,.73,.147,a.d*(1-.28*k)+.58,0x3a4244)
  }
 }
 cloister(-211,354,9,true,0x643e31);
 // C: steel and glass atrium, high-level library connection.
 for(let j=0;j<=10;j++){
  let z=116+j*3;
  arcStrip(t=>[-192+13*cos(t*pi),G+.41+13*sin(t*pi),z],25,.27,.28,creamPier);
  if(j<10)for(let i=0;i<20;i++){
   let u=(i+.5)*pi/20;
   draw(cube,-192+12.71*cos(u),G+.41+12.71*sin(u),z+1.5,.17,2.13,3.01,0x487383,glazed,new T.Quaternion().setFromAxisAngle(V(0,0,1),u))
  }
 }
 for(let z of [116,146])for(let n=-11;n<=11;n+=2){
  let h=Math.sqrt(13*13-n*n);box(-192+n,G+h*.5,z,1.94,h,.15,0x496575,glazed)
 }
 block(-192,131,26,30,13.2);
 // D: skywalk and vertical blades between the red brick elevations.
 for(let [x,z,l] of [[-136,-117,42],[-191,-117,42],[136,-131,22]]){
  box(x,G+8.4,z,5.5,3.22,l,0x465966,glazed);
  for(let y of [6.81,10.06])box(x,G+y,z,6.3,.31,l,creamPier);
  for(let q=-l/2;q<l/2;q+=1.5)for(let a of [-1,1])box(x+a*2.89,G+8.44,z+q,.15,3.38,.124,bronze)
 }
 // E: foliage court, walkways and reflective ponds.
 gardenPool(-192,-358,21,10);gardenPool(-135,-361,14,9);
 for(let c of [-211,-177])for(let j=0;j<12;j++){
  let z=-409+j*6;
  grove(c,z,6+rand()*2,j%3===0)
 }
 // F: clock and shaded public square.
 cloister(206,-368,7,true,creamPier);
 const sx=177,sz=-358;
 box(sx,G+6.42,sz,4.35,12.81,4.35,0xbc8051,fired);
 for(let h of [1.1,9.31,12.85])box(sx,G+h,sz,4.86,.32,4.86,creamPier);
 pole(sx,G+13.43,sz,2.41,.92,iron);
 const roof=new T.ConeGeometry(3.55,4.84,4);draw(roof,sx,G+16.27,sz,1,1,1,green,stone,pi/4);
 for(let i=0;i<4;i++){
  let a=i*pi/2,x=sx+sin(a)*2.19,z=sz+cos(a)*2.19;
  draw(cyl,x,G+11.1,z,1.35,.16,1.35,0xffe1a3,lit,new T.Quaternion().setFromUnitVectors(unit,V(sin(a),0,cos(a))));
  for(let k=0;k<12;k++){let t=k*pi/6;box(x+cos(a)*cos(t)*1.13+.09*sin(a),G+11.1+sin(t)*1.13,z-sin(a)*cos(t)*1.13+.09*cos(a),.112,.14,.116,iron)}
  beam([x+.13*sin(a),G+11.1,z+.13*cos(a)],[x+.13*sin(a)+cos(a)*.79,G+11.48,z+.13*cos(a)-sin(a)*.79],.077,.098,iron);
  box(x+.13*sin(a),G+11.49,z+.13*cos(a),.1,.91,.1,iron)
 }
 block(sx,sz,4.6,4.6,18);
 // G: warm terracotta double skins alternating with copper canopies.
 for(let b of stops[6].blocks.slice(2)){
  if(b.x<100)continue;
  let h=solids.find(v=>v[0]===b.x&&v[1]===b.z)[4];
  const no=Number(b.id.slice(1)),n=[4,3,5][no%3];
  for(let s of [-1,1])for(let j=-n;j<=n;j++){
   let x=b.x+j*b.w*.443/n,z=b.z+s*(b.d/2+.556);
   const base=no%3===2?3.45:.12,length=h-.621-base;
   box(x,G+base+length*.5,z,no%2?.398:.652,length,.79,j%3?0xa95a40:0xd5ae8d,fired)
  }
  box(b.x,G+h-.52,b.z,b.w+1.57,.39,b.d+2.384,0xebe4d2)
 }
 // H: sculpted folded-roof promenade with open lanes.
 for(let i=-3;i<=3;i++){
  let x=186+i*5;
  for(let dir of [-1,1]){
   let tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),-.43*dir);
   draw(cube,x+dir*1.25,G+5.21,130,2.85,.23,26,0xece8dd,stone,tilt);
   for(let z of [118,129,142])beam([x,G,z],[x+dir*2.31,G+4.77,z],.098,.13,steel)
  }
 }
 gardenPool(191,156,21,8)
}
// Addressed architectural details derived from the photo survey. Additions start
// above the shared doorway lintel. Keep all streets, foyer cutouts and solids intact.
const landmarkSurvey=[
 ['A4','025','arcade'],['B6','024','water-court'],['C4','008','glazed-fold'],['D8','105','red-frame'],
 ['E5','014','lattice'],['F5','025','brass-balcony'],['G9','110','rotunda'],['H5','111','wing']
];
function addressFront(h,i){
 const {a,dir,face}=h,level=h.solid[4]-.85,X=u=>face+dir*u;
 const P=(u,v,t)=>[X(u),G+v,a.z+t];
 const B=(u,v,t,du,dv,dt,tone,m)=>box(...P(u,v,t),du,dv,dt,tone,m);
 const R=(p,q,w,d,tone,mat)=>beam(P(...p),P(...q),w,d,tone,mat);
 const dark=0x3b3c37,sand=0xe1d2b7,warm=0xb18c58,shell=0xeeeae1;
 const span=[3.2,4.1,4.8,4.34,3.84,4.38,3.93,5.6][i];
 const tint=[0xc6ad83,0x503a30,0x799eaa,0xa8492e,0x79533c,0xb59251,0x88432c,0xf0ede2][i];
 // Cantilever arms lie above pedestrian head height and inboard of the sign.
 for(const side of [-1,1]){
  const end=side*(span-.27);
  R([.187,4.74,end],[2.427,3.43,end],.097,.107,dark);
  B(.453,3.945,end,.393,1.424,.27,tint);
  B(.364,1.615,side*1.96,.132,3.19,.154,tint);
  B(.399,1.87,side*2.11,.223,.722,.141,0xffdfad,lit)
 }
 B(1.46,3.374,0,2.68,.19,span*2,tint);
 B(2.741,3.253,0,.113,.061,span*2,0xffdfa5,lit);
 if(i===0){
  // Twin-height stone arcade and stepped imposts, LQ-025 lower left.
  const start=level-7.04,rise=level-2.14;
  for(let k=-2;k<=2;k++){
   const t=k*3.624;
   arcStrip(q=>P(.81,rise+1.659*sin(q*pi),t+1.724*cos(q*pi)),13,.324,.361,sand);
   arcStrip(q=>P(.989,rise+1.57*sin(q*pi),t+1.617*cos(q*pi)),12,.071,.079,warm);
   if(k===-2)continue;
   B(.82,(rise+start)*.5,t-1.72,.432,rise-start,.367,0xc4aa81);
   B(.82,rise,t-1.72,.565,.244,.563,sand)
  }
  B(.495,start-.138,0,1.277,.404,18.35,sand);
  for(let side of [-1,1]){
   B(.78,rise-.5*(rise-start),side*8.976,.464,rise-start,.44,sand);
   B(.86,3.801,side*2.68,.593,.716,.46,sand);
  }
  B(.472,level-.22,0,1.383,.312,18.499,sand)
 }
 if(i===1){
  // Two layers of folded black tile eaves with a slotted timber underside.
  for(let k=0;k<2;k++){
   const v=k?level-.311:3.553,width=k?10.42:4.3;
   const path=q=>P(k?1.283:2.871,v+.58*q**6,q*width);
   arcStrip(t=>path(2*t-1),20,.234,.217,0x2d3635);
   for(let j=-12;j<=12;j++){
    const q=j/12,tip=path(q);
    beam(P(.18,v+.436+.61*q**6,q*width*.945),tip,.17,width/11.89,0x434449);
    beam(P(.24,v+.233+.61*q**6,q*width*.945),[tip[0],tip[1]-.127,tip[2]],.112,.087,0x723d25)
   }
  }
  for(let t of [-1,1])for(let j=-3;j<=3;j++)B(.632,5.049,t*7.236+j*.532,.211,3.108,.106,0x583e2a)
 }
 if(i===2){
  // Projecting pleated glazing, inspired by the triangular lakeside bays.
  for(let k=-3;k<=3;k++){
   const t=k*4.27,v0=7.161,v1=level-.23;
   B(1.136,(v0+v1)*.5,t,.174,v1-v0,.125,shell);
   for(let sign of [-1,1]){
    const end=t+sign*2.135;
    box(...P(.769,(v0+v1)*.5,(t+end)*.5),.085,v1-v0,2.238,
     sign>0?0x5a7483:0x476471,glazed,-sign*dir*Math.atan(.679/2.135));
    R([.457,v0,end],[1.136,v1,t],.172,.184,shell);
    R([1.136,v0,t],[.457,v0,end],.285,.298,dark);
    R([1.136,v1,t],[.457,v1,end],.338,.351,shell)
   }
  }
  for(let k=-7;k<=7;k++)B(1.641,3.553,k*.641,2.71,.104,.096,dark)
 }
 if(i===3){
  // Paired red fins carry a deep, dark penthouse entablature (LQ-105, LQ-113).
  for(let side of [-1,1]){
   for(let t of [3.52,6.15,8.79]){
    B(.886,level*.5+1.79,t*side,1.007,level-3.04,.64,0xac5035,fired);
    B(1.409,level*.5+1.79,t*side,.088,level-3.06,.207,0xdc8554)
   }
   B(.83,level+1.865,side*9.024,1.015,3.76,.461,0x9f432e,fired)
  }
  B(-.19,level+1.862,0,1.74,3.342,17.76,0x374b52,glazed);
  for(let j=-7;j<=7;j++)B(.874,level+1.868,j*1.16,.51,3.416,.13,iron);
  B(.162,level+3.61,0,3.084,.291,19.35,0x313b3f);
  for(let j=2;j<=5;j++)B(.694,j*3.55,0,1.927,.219,19.814,shell)
 }
 if(i===4){
  // Three interlocking E-zone gables facing the approach (LQ-014, LQ-101).
  for(let j=-1;j<=1;j++){
   const m=j*5.84,v=level-.565;
   R([-3.11,v+2.53,m],[1.126,v+3.34,m],.145,.158,0x693e29);
   R([-3.11,level+.12,m],[-3.11,v+2.53,m],.136,.146,0x693e29);
   for(let s of [-1,1]){
    R([1.126,v,m+s*2.921],[1.126,v+3.34,m],.288,.289,0x784734);
    R([1.251,v,m+s*2.841],[1.251,v+3.19,m],.068,.08,warm);
    for(let k=1;k<10;k++){
     const start=2.888*(k/5-1),rise=(2.888-s*start)*.5;
     R([1.018,v,m+start],[1.018,v+rise*1.129,m+start+rise*s],.092,.098,0xbe8654)
    }
    R([.157,v,m+s*2.921],[1.126,v,m+s*2.921],.198,.217,0x543b27)
   }
   B(.943,v,m,.659,.19,5.84,0x5c4232)
  }
 }
 if(i===5){
  // Outward bow and flush brass rails across the fountain square (LQ-025).
  for(let j=2;j<=5;j++){
   let v=j*3.55-.317;
   for(let [y,w,tone] of [[0,.312,0xac8147],[.222,.137,sand],[.947,.073,0x61573d]])
    arcStrip(t=>P(.592+1.374*sin(pi*t),v+y,(t-.5)*18.713),16,w,w,tone);
   for(let k=0;k<=16;k++){
    const t=k/16,u=.592+1.374*sin(pi*t),delta=(t-.5)*18.713;
    B(u,v+.491,delta,.057,.937,.065,0x827252);
    B((u-.043)*.5,v,delta,u+.043,.185,1.18,sand)
   }
  }
 }
 if(i===6){
  // Paired copper hoops on the dome axis, echoed in a suspended curved porch.
  for(let v of [3.476,3.788]){
   arcStrip(t=>P(.372+3.056*sin(t*pi),v,4.433*cos(t*pi)),26,.184,.195,0xa86943)
  }
  for(let j=-9;j<=9;j++){
   const t=j/9,u=.372+3.056*Math.sqrt(1-t*t);
   B((u+.212)*.5,3.61,t*4.43,u-.212,.167,.496,0x465451)
  }
  for(let s of [-1,1]){
   B(.664,level*.5+2.085,s*7.51,.602,level-4.139,1.473,0x90402b,fired);
   B(.982,level*.5+2.085,s*7.51,.111,level-4.151,.261,0xd4b485)
  }
 }
 if(i===7){
  // A pair of folded soffits, tied back to the façade above the entrance.
  for(let j=-2;j<=2;j++)for(let s of [-1,1]){
   const t=j*5.729;
   const o=new T.Quaternion().setFromAxisAngle(V(1,0,0),s*.497);
   draw(cube,...P(1.919,6.288,t+s*1.431),3.568,.217,3.274,shell,stone,o);
   R([.271,4.37,t],[3.44,5.496,t+s*2.86],.128,.131,steel);
   B(.787,5.504,t,.84,3.762,.213,0x748487)
  }
 }
}
function surveyEntries(){
 for(const [i,[id]] of landmarkSurvey.entries()){
  const h=halls.find(v=>v.a.id===id);
  if(h)addressFront(h,i)
 }
}
walks();flush();detailZones();surveyEntries();flush();

