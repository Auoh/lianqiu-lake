// Folded blades on drooping petioles with a lighter midrib.
const laminaMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
const broadLeaf=[0,1,2].map(kind=>{
 const vs=[],ix=[],colors=[];
 for(let j=0;j<=10;j++){
  const u=j/10,stalk=Math.max(0,(u-.28)/.72);
  const breadth=.007+Math.pow(Math.max(0,sin(pi*stalk)),.74)*(.084+kind*.021);
  for(let k=-1;k<=1;k++){
   let a=vs.length/3;
   vs.push(k*breadth+.025*sin(u*4.1),u*(1.28-kind*.14)-(.18+.13*kind)*u**3+.027*abs(k)*sin(stalk*pi),u*(.07+.043*kind)+(.36+.054*kind)*u*u+.012*k*sin(u*8));
   let lum=.59+.49*u+(k===0?.238:.0);
   colors.push(lum,lum,.91*lum);
   if(j>0&&k>-1)ix.push(a-4,a-1,a,a-4,a,a-3)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g
});
function planterLeaves(x,y,z,scale){
 for(let k=0;k<21;k++){
  let a=k*2.4+x*5+z*.52,h=scale*(.71+.53*(sin(k*7+z)*.5+.5));
  draw(broadLeaf[k%3],x+.094*scale*sin(a),y,z+.093*scale*cos(a),h,h,h,[0x38634a,0x476a3b,0x758544,0x244f3c,0x576e30][k%5],laminaMat,a)
 }
}
// Carve out D3 at walking level. Upper floors retain the brick shell.
// Shared eased edge, textile weave and bounced light for indoor fittings.
// One instanced geometry covers both high-backed seats and the counter equipment.
const eased=(()=>{
 const g=new T.BoxGeometry(1,1,1,5,5,5),{position:p,normal:n}=g.attributes;
 const core=V(),edge=V();
 for(let i=0;i<p.count;i++){
  const v=V().fromBufferAttribute(p,i);
  for(const a of ['x','y','z']){
   v[a]=Math.sign(v[a])*(.4+abs(v[a])*.2);
   core[a]=Math.sign(v[a])*.42
  }
  edge.copy(v).sub(core).normalize();
  core.addScaledVector(edge,.08);
  p.setXYZ(i,core.x,core.y,core.z);n.setXYZ(i,edge.x,edge.y,edge.z)
 }
 return g
})();
materialCode.roomFinish=`
 vec3 en=normalize(wn),v=normalize(cameraPosition-wp);
 vec2 p=wp.xz+vec2(.27,.84)*wp.y;
 float h=wp.y-1.25;
 float detail=1.-smoothstep(.003,.018,length(fwidth(p)));
 float fleck=hash(floor(p*253.));
 float sheen=pow(1.-min(1.,abs(dot(v,en))),3.);
 float grain=n(mix(vec2(wp.x*16.+wp.z*93.,wp.y*2.+wp.x*1.7),wp.xz*vec2(5.,8.),abs(en.y)));
 float level=.75+grain*.26+detail*(fleck-.5)*.25;
 // Edge falloff under the counter, at the skirting and at ceiling coves.
 level*=.47+.53*smoothstep(.006,.36,h);
 float warm=0.;
 if(wp.x>56.&&wp.x<70.1&&abs(wp.z)<8.7){
  float bar=smoothstep(.7,1.2,h)*(1.-smoothstep(1.21,1.69,h));
  vec2 local=vec2(abs(wp.x-64.),abs(mod(wp.z+1.5,3.)-1.5));
  warm=.55*bar+.57*exp(-dot(local,local)*1.33);
  float shelf=abs(fract((h-.98)/.88+.5)-.5);
  if(wp.x>68.5&&abs(wp.z)>3.75)warm+=.63*exp(-3.5*shelf);
 }else if(abs(wp.x+57.)<4.35&&abs(wp.z+35.)<8.){
  float o=abs(wp.z+35.);
  float cone=abs(o-1.74)/max(.08,3.6-h);
  warm=.68*exp(-cone*cone*6.)*smoothstep(1.,3.22,h)*smoothstep(58.,60.6,-wp.x);
  level*=.76+.24*smoothstep(.0,.53,7.8-o);
  if(wp.x< -58.1&&o<2.23)warm+=.38*exp(-abs(h-.835)*7.);
 }
 // Contact occlusion around objects resting on the two polished worktops.
 bool barTop=abs(wp.y-2.583)<.006&&abs(wp.x-65.)<.78&&abs(wp.z)<4.72;
 bool lobbyTop=abs(wp.y-2.282)<.006&&abs(wp.x+58.89)<.602&&abs(wp.z+35.)<2.29;
 if((barTop||lobbyTop)&&en.y>.98){
  vec2 t=wp.xz;
  float nearEdge=0.;
  if(barTop){
   vec2 machine=max(vec2(0.),abs(t-vec2(65.,-2.87))-vec2(.438,.783));
   vec2 grinder=max(vec2(0.),abs(t-vec2(64.951,-1.694))-vec2(.219,.194));
   vec2 pos=max(vec2(0.),abs(t-vec2(64.844,-.782))-vec2(.124,.132));
   vec2 display=max(vec2(0.),abs(t-vec2(64.79,2.54))-vec2(.476,.871));
   nearEdge=min(min(length(machine),length(grinder)),min(length(pos),length(display)));
   nearEdge=min(nearEdge,length(vec2(t.x-64.75,abs(t.y)-1.))-.071);
  }else{
   t.y+=35.;
   vec2 holder=max(vec2(0.),abs(vec2(t.x+58.72,abs(t.y)-1.89))-vec2(.115,.14));
   vec2 screen=max(vec2(0.),vec2(abs(t.x+59.084),abs(abs(t.y+.08)-1.06))-vec2(.122,.14));
   nearEdge=min(min(length(holder),length(screen)),length(t-vec2(-58.86,-1.484))-.08);
  }
  float occ=.39+.61*smoothstep(-.026,.207,nearEdge);
  vec3 ray=reflect(-v,en);
  vec2 mirrorP=t+ray.xz*(barTop?1.92:2.2)/max(.052,ray.y);
  vec2 src=barTop?vec2(mirrorP.x-64.,mod(mirrorP.y+1.5,3.)-1.5):
      vec2(mod(mirrorP.x+55.595,1.59)-.795,0.);
  float shine=exp(-dot(src,src)*(barTop?4.5:19.));
  diffuseColor.rgb+=vec3(.172,.129,.087)*shine+.033*detail*step(.934,fleck);
  level*=occ;
 }
 diffuseColor.rgb*=level*(1.+vec3(1.,.7,.37)*warm);
 diffuseColor.rgb+=vec3(.092,.078,.063)*sheen*(1.-.5*dusk);
`;
const roomFinish=surface('roomFinish');
// Analytic brass and brushed steel highlights from the pendant and window directions.
// Static instanced fittings only, no additional reflection target.
materialCode.roomMetal=`
 vec3 Nf=normalize(wn),Vf=normalize(cameraPosition-wp);
 vec3 Rf=reflect(-Vf,Nf);
 float roll=smoothstep(.14,.24,Rf.y)-smoothstep(.32,.41,Rf.y);
 float trimLine=smoothstep(-.19,-.17,Rf.y)-smoothstep(-.14,-.11,Rf.y);
 float front=1.-smoothstep(.12,.38,abs(Rf.y+.03));
 float strip=exp(-pow(abs(Rf.z+.48)*17.,2.))+.51*exp(-pow(abs(Rf.z-.31)*10.,2.));
 float F=pow(1.-clamp(dot(Nf,Vf),0.,1.),3.);
 float polish=.45+.31*front+1.85*roll+.89*trimLine+.48*Rf.y*Rf.y;
 float grain=hash(floor(vec2(wp.x+wp.z,wp.y)*vec2(91.,1700.)));
 diffuseColor.rgb*=polish+.08*(grain-.5);
 diffuseColor.rgb+=vec3(.61,.63,.66)*strip*(1.-.71*dusk)+vec3(.57,.49,.42)*F;
`;
const roomMetal=surface('roomMetal');
const lobby=(()=>{
 const oak=0xb57a45,ash=0xf0e7d5,ink=0x1a3939,gold=0xb78b59,light=0xffe3a1;
 slab(-52.89,3.06,0,.21,.52,3.18,ink);
 const door=[],glassPane=basic(0x66abb6,{transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide});
 function slab(x,y,z,w,h,d,c,m){box(x,G+y,z-35,w,h,d,c,m)}
 function fixture(x,z,w,d,h,c,m){slab(x,h/2,z,w,h,d,c,m);block(x,z-35,w,d,h)}
 function pot(x,z,scale=1){
  const h=.62*scale;
  pole(x,G+h/2,z,.32*scale,h,0xb77555);pole(x,G+h,z,.335*scale,.048,ash);
  pole(x,G+h+.026,z,.30*scale,.018,0x382e23);
  planterLeaves(x,G+h+.03,z,scale)
  block(x,z,scale*.64,scale*.64,h+.42)
 }
 slab(-57,-.002,0,8.4,.048,15.9,0xc3bbab,pavers);
 slab(-57,3.43,0,8.5,.22,16,0xb8b3a9,roomFinish);
 // Inset double reveal, slotted return and brass pendant over the central bay.
 for(let s of [-1,1]){
  slab(-60.65,3.19,s*4.79,.26,.24,5.89,0x453729);
  slab(-60.47,3.16,s*4.79,.13,.12,5.91,gold);
  slab(-60.46,3.082,s*4.79,.124,.027,5.79,light,lit);
  slab(-60.487,1.62,s*2.021,.047,3.23,.061,gold);
  slab(-57.01,.116,s*7.648,7.9,.181,.09,0x756856);
  for(let j=0;j<5;j++)slab(-57.38+j*.061,3.303,s*4.71,.043,.041,3.2,0x504c45);
  for(let j=0;j<3;j++){
   let x=-59.85+j*2.23; 
   slab(x,1.773,s*7.584,1.57,1.31,.074,0x463a2e);
   slab(x,1.773,s*7.536,1.482,1.219,.041,ash);
   slab(x,1.773,s*7.506,1.346,1.083,.041,[0x849b8a,0xc38d67,0x5b7674][j]);
   for(let n=0;n<15;n++){
    let h=.51+.212*sin(j+1.61*n)+.083*cos(j+n*.54);
    slab(x+(n-7)*.089,1.24+h/2,s*7.479,.084,h,.022,n%4?0xb0c0ac:0xebe1c8)
   }
  }
 }
 for(let x of [-59.68,-56.8]){
  pole(x,G+3.293,-35,.235,.061,0x563d2b);
  pole(x,G+3.247,-35,.196,.032,gold);
  pole(x,G+3.218,-35,.158,.032,0xffefc3,lit)
 }
 slab(-54.2,.028,0,2.38,.014,3.48,ink);
 for(let k=-7;k<=7;k++)slab(-54.2,.037,k*.21,2.32,.008,.022,0x516660);
 fixture(-60.95,0,.28,15.88,3.4,0x2c201a);
 slab(-60.65,.127,0,.16,.202,15.322,0x443025);
 slab(-60.58,.227,0,.057,.022,15.32,gold,roomMetal);
 slab(-60.65,3.239,0,.26,.127,15.43,0x513f32);
 for(let j of [-1,1]){
  slab(-60.593,2.38,1.941*j,.041,.868,.039,gold,roomMetal);
  slab(-60.593,2.38+j*.423,0,.041,.037,3.898,gold,roomMetal);
  slab(-60.572,2.969,1.696*j,.094,.082,.266,0x8c6a3b,roomMetal)
 }
 for(let j=-50;j<=50;j++)if(abs(j)>13)slab(-60.73,1.65,j*.154,.155,3.3,.091,j%4===0?0x94633f:0x885f42,roomFinish);
 slab(-60.74,1.78,0,.17,2.84,4.1,0x254848,roomFinish);
 for(let j=0;j<4;j++){
  slab(-54.8-1.59*j,3.297,0,.128,.056,14.8,0x4a463c);
  slab(-54.8-1.59*j,3.264,0,.047,.023,14.61,light,lit)
 }
 for(let s of [-1,1]){
  fixture(-57,s*7.83,8.2,.3,3.5,ash,roomFinish);
  fixture(-53,s*4.76,.22,6.55,3.4,0x355263,glazed);
  for(let i=0;i<5;i++)slab(-52.84,1.65,s*(1.51+i*1.6),.19,3.3,.12,ink);
  
  const o=group(scene,-52.83,G,-35+s*.755);door.push({s,o});
  mesh(o,new T.PlaneGeometry(1.49,2.8),glassPane,0,1.41,0).rotation.y=pi/2;
  const edge=basic(0x214142);
  for(let d of [-1,1]){
   mesh(o,new T.BoxGeometry(.068,2.81,.043),edge,0,1.41,.733*d);
   mesh(o,new T.BoxGeometry(.068,.075,1.51),edge,0,1.41+1.36*d,0)
  }
  mesh(o,new T.BoxGeometry(.032,.089,1.49),basic(0xd9e9df),0,1.14,0);
  slab(-52.66,3.08,1.04*s,.034,.07,.6,light,lit);
  for(let x of [-55.65,-58.32]){
   const z=s*5.47,t=x<-57?-1:1;
   block(x,z-35,1.04,2.97,.32);
   slab(x,.122,z,.934,.212,2.75,0x322824);
   slab(x,.258,z,1,.111,2.88,0x705537,timber);
   for(let i=-1;i<=1;i++){
    draw(eased,x-.087*t,G+.399,z-35+i*.91,.85,.197,.89,0x45605a,roomFinish);
    draw(eased,x+.339*t,G+.692,z-35+i*.91,.266,.682,.91,0x364e48,roomFinish,new T.Quaternion().setFromAxisAngle(V(0,0,1),-.17*t));
    for(let j of [-1,1])slab(x-.45*t,.358+j*.045,z+i*.91,.08,.012,.771,0x606f65)
   }
   draw(eased,x+.103*t,G+.68,z-35+t*1.066,.19,.427,.446,s*t>0?0xbb8a5b:0xbcb49b,roomFinish,new T.Quaternion().setFromEuler(new T.Euler(.251*s,.2*s,-.41*t)));
   for(let j of [-1,1]){
    slab(x,.458,z+j*1.415,1.031,.421,.116,0x785238,timber);
    draw(eased,x,G+.685,z-35+j*1.415,1.051,.074,.15,0x463934,roomFinish)
   }
  }
  fixture(-56.99,s*5.47,1.12,1.98,.42,oak,timber);
  slab(-56.99,.44,s*5.47,1.19,.062,2.07,ash);
  for(let k=0;k<4;k++)box(-57,G+.49+k*.035,s*5.42,.32,.035,.4,k%2?ink:gold,stone,k*.17);
  pot(-59.91,-35+s*6.82);pot(-51.64,-35+s*4.17,1.18);
  slab(-51.77,3.17,s*3.13,2.27,.036,.063,light,lit);
  // Badge reader, cast heel and angled glass display, desk top at 1.032.
  let v=s*1.89;
  draw(eased,-58.72,G+1.055,-35+v,.241,.046,.292,ink);
  slab(-58.752,1.127,v,.067,.13,.107,0x434b4f);
  const tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),.37);
  draw(eased,-58.691,G+1.179,v-35,.073,.232,.302,0x243035,stone,tilt);
  draw(cube,-58.653,G+1.196,v-35,.008,.193,.272,0x245956,lit,tilt);
  for(let k=-1;k<=1;k++)draw(cube,-58.644-.018*k,G+1.199+.047*k,v-35,.006,.013,k===1?.154:.109,k===1?0xdde8c6:0x67bdad,lit,tilt);
  slab(-58.587,1.077,v,.019,.012,.048,0x87eabb,lit);
  // Waiting-area side table with two mismatched journals and a fluted carafe.
  const tx=-57.082,tz=-35+s*4.87;
  pole(tx,G+.496,tz,.123,.047,gold);
  pole(tx,G+.649,tz,.073,.261,0x87a19a);
  pole(tx,G+.796,tz,.059,.079,0x92978b);
  pole(tx,G+.849,tz,.061,.028,oak);
  for(let t of [-1,1])pole(tx+.18,G+.544,tz+t*.091,.06,.142,ash);
 }
 fixture(-58.89,0,1.07,4.42,.94,0x806b55,roomFinish);
 slab(-58.338,.092,0,.075,.105,4.414,0x45372b);
 slab(-58.33,.154,0,.101,.024,4.429,gold);
 slab(-58.319,.886,0,.102,.043,4.438,0xb59764);
 for(let t of [-1,1])slab(-58.314,.513,2.18*t,.115,.717,.082,gold);
 slab(-58.89,.98,0,1.2,.104,4.57,ash,roomFinish);
 slab(-58.33,.84,0,.058,.042,4.42,light,lit);
 for(let i=-16;i<=16;i++)slab(-58.32,.491,i*.13,.075,.642,.072,i%3?0x976746:0x895b3b,roomFinish);
 for(let z of [-1.14,.98]){
  draw(eased,-59.084,G+1.05,z-35,.265,.036,.284,0x33383b);
  slab(-59.059,1.24,z,.069,.409,.074,0x555d5e);
  draw(eased,-59.02,G+1.42,z-35,.064,.363,.59,0x2d3536,roomFinish);
  slab(-59.054,1.42,z,.014,.321,.546,0x608f9c,lit);
  slab(-58.98,1.412,z,.027,.137,.265,0x4f5b5b);
  slab(-58.957,1.426,z,.021,.026,.089,gold);
  for(let k=-6;k<=6;k++)slab(-58.984,1.545,z+k*.034,.014,.023,.012,0x111817);
  draw(eased,-59.344,G+1.045,z-35,.213,.021,.489,0x394748);
  for(let j=-2;j<=2;j++)slab(-59.344+.032*j,1.058,z,.009,.009,.455,0x161f23)
 }
 for(let j=0;j<3;j++){
  box(-58.75,G+1.044+j*.011,-34.567,.302,.011,.221,j<2?0x83604a:0xe4d8c5,stone,-.06+j*.085);
  if(j===2)for(let k=-2;k<=2;k++)slab(-58.75+.032*k,1.073,.425,.007,.006,.139,0x84827c);
 }
 box(-58.622,G+1.08,-34.535,.016,.016,.188,0x354c50,stone,.31);
 for(let j=0;j<3;j++){
  const z=-35-1.484;
  if(!j)pole(-58.86,G+1.109,z,.066,.152,0xad805b);
  beam([-58.86,G+1.14,z],[-58.87+.033*j,G+1.273+.062*sin(4*j),z+.012*j],.013,.013,j?0x233d42:gold)
 }
 sign('D3    /    研 发 中 心',-60.634,G+2.38,-35,3.81,.79,pi/2,'#254848','#ffe8af');
 sign('接 待    RECEPTION',-58.259,G+.49,-35,1.81,.47,pi/2,'#183836','#f6d9a1');
 // Cafe. Menu boards, hand grinder, espresso machine, bagged beans, shelves and pastries.
 const walnut=0x69402f;
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   let z=s*(2.38+i*.49);
   box(69.31,G+2.31,z,.47,4.65,.42,i%2?0x74412c:0x5c3927,roomFinish)
  }
  for(let k=0;k<3;k++){
   let y=G+1.08+k*.88;
   box(69.17,y,s*5.68,.88,.109,3.84,walnut,timber);
   box(68.77,y-.054,s*5.68,.067,.041,3.72,light,lit);
   for(let i=0;i<9;i++){
    const n=i+9*k+27*(s+1),z=s*(4.05+i*.397+.034*sin(n*21)),h=.29+.061*((i+3*k)%4);
    const px=68.967+.051*cos(3*n),c=[0x855735,0x434f49,0xc28b58,0x752e21,0x533d32][(i+2*k)%5];
    if(n%7===2)continue;
    if(i%4===k||i+k===6){
     // Cylindrical roast tins in a few gaps between the folded coffee bags.
     pole(px,y+.054+h*.5,z,.139,h,c,roomFinish);
     pole(px,y+.068+h,z,.142,.031,gold);
     pole(px,y+.062+h*.511,z,.142,h*.379,0xdbc796);
     pole(px,y+.068+h*.417,z,.144,.014,ink);
    }else{
     draw(eased,px,y+h*.5+.053,z,.223,h,.276,c,roomFinish);
     draw(eased,px,y+h+.055,z,.083,.067,.283,c,roomFinish);
     box(px-.116,y+h*.53+.043,z,.016,.139,.181,0xe1d4ae);
     box(px-.126,y+h*.53+.078,z,.011,.036,.137,c);
     box(px-.126,y+h*.53+.02,z,.012,.009,.081,ink);
     box(px,y+h+.088,z,.078,.014,.288,walnut)
    }
   }
  }
  for(let z of [3.79,5.551,7.571])box(69.319,G+2.07,s*z,.49,2.91,.042,0x443528);
  box(69.533,G+2.06,s*5.68,.075,3.06,3.81,0x4c382d,roomFinish);
  box(69.142,G+.574,s*5.68,.78,.953,3.82,0x704532,roomFinish);
  for(let j=0;j<6;j++){
   const z=s*(4.106+j*.63);
   box(68.74,G+.556,z,.047,.881,.598,0x82523a,roomFinish);
   box(68.693,G+.891,z,.055,.036,.211,gold)
  }
  pot(57.4,7.6*s,1.05);pot(67.73,s*7.33,1.48);
  for(let x of [58.4,62]){
   const z=s*5.4;
   pole(x,2.338,z,.158,.027,ash);pole(x,2.414,z,.09,.133,ash);pole(x,2.481,z,.079,.008,walnut);
   pole(x,2.487,z,.061,.005,0xc18552);
   for(let j=-2;j<=2;j++)ball(x+.012*j,2.491,z-.004*j,.006,.002,.029-.008*abs(j),0xf6e2b2);
   for(let j=0;j<8;j++){
    const pt=t=>[x-.081-.052*sin(t*pi/8),2.417+.042*cos(t*pi/8),z];
    beam(pt(j),pt(j+1),.017,.015,ash)
   }
   // Used napkins, saucer and resting teaspoon.
   box(x-.28,2.33,z,.185,.011,.26,0xeae3d0,stone,.284*s);
   box(x-.267,2.341,z,.016,.009,.171,0x8f928e,stone,.36*s);
   ball(x-.297*s+.267*(s-1),2.346,z-.078,.024,.009,.038,0xafb6ad);
   pole(x,1.302,z,.281,.095,0x413a2e);
   for(let k of [-1,1]){
    pole(x,1.309,z+k*1.35,.342,.098,0x373a36);
    pole(x,1.815,z+k*1.35,.439,.032,gold);
    for(let j of [-1,1])box(x+j*.261,1.878,z+k*1.726,.034,.521,.057,0x745535)
   }
   pole(x+.29,2.37,z+.25,.095,.18,green);
   for(let n=0;n<4;n++)draw(leaf,x+.28+.056*sin(n*4),2.52+n*.024,z+.25+.048*cos(n*4),.07,.087,.061,0x80a04a,foliage);
   for(let t of [-1,1]){
    box(x,2.42,z+t*1.726,.69,.042,.122,oak,timber)
   }
  }
  // Lake and bridge prints
  for(let i=0;i<3;i++){
   const x=59.11+i*3.91;
   box(x,G+2.61,s*8.107,2.59,1.84,.108,walnut);
   box(x,G+2.61,s*8.05,2.47,1.72,.019,ash);
   box(x,G+2.61,s*8.035,2.22,1.48,.018,[0x4d898c,0xb86140,0x2f5550][i]);
   for(let j=0;j<10;j++)box(x-.994+j*.222,G+2.22,s*8.008,.219,.53+.15*sin(i+1.22*j),.027,0xbed2bf);
   draw(cyl,x+.37,G+2.893,s*8.002,.242,.041,.242,0xffca6f,lit,new T.Quaternion().setFromAxisAngle(V(1,0,0),pi/2))
  }
 }
 for(let i=-7;i<=7;i++)box(63,G+4.87,i*1.13,13.74,.234,.11,walnut,timber);
 // Bronze toe kick, deep reveals, quarter-round oak battens and stone nosing.
 box(64.256,G+.107,0,.157,.141,9.18,0x413428);
 box(64.276,G+.671,0,.128,1.068,9.2,0x1c3029);
 for(let i=-32;i<=32;i++)box(64.211,G+.627,i*.141,.108,.992,.103,i%6?0x2a5649:0x335247,roomFinish);
 for(let h of [.13,1.078,1.169])box(64.154,G+h,0,.054,.038,9.23,h<1?0x7f5734:gold);
 box(64.176,G+1.138,0,.061,.029,9.094,light,lit);
 box(64.189,2.492,0,.099,.121,9.49,0x48362a,roomFinish);
 box(65,2.578,0,1.554,.011,9.445,0x644b3c,roomFinish);
 for(let i=-1;i<=1;i++){
  // Pendants are double-skin with a roll seam and narrow vent slots.
  pole(64,4.759,i*3,.102,.162,0x4b3a29);
  pole(64,4.697,i*3,.215,.057,gold);
  for(let y of [4.436,4.696])pole(64,y,i*3,.446,.026,0x68462d);
  for(let t=0;t<24;t++){
   let a=t*pi/12;
   box(64+.439*sin(a),4.577,3*i+.439*cos(a),.012,.21,.017,0xa36739,stone,a)
  }
 }
 // Dual boiler machine with a draining rack, group heads and pressure gauges.
 const chrome=0xb7b5a7,ebony=0x272421;
 const drum=new T.CylinderGeometry(1,1,1,28);
 const mug=new T.LatheGeometry([[0,0],[.045,0],[.048,.014],[.062,.031],[.073,.066],[.077,.111],[.073,.119],[.068,.116],[.066,.104],[.062,.071],[.05,.04],[0,.032]].map(([u,y])=>new T.Vector2(u,y)),24);
 const ear=new T.TorusGeometry(.033,.009,5,18);
 function demitasse(x,y,z,c,h){
  draw(mug,x,y,z,1,1,1,c,roomFinish);
  draw(ear,x,y+.066,z+h*.078,1,1,1,c,roomFinish,pi*.5)
 }
 for(let k of [-1,1]){
  box(64.503,3.262+.116*k,-2.87,.028,.015,1.435,chrome,roomMetal);
  box(64.993,2.667,-2.87+k*.787,.628,.069,.018,chrome,roomMetal);
  box(64.572,2.647+k*.036,-2.87,.041,.013,1.463,chrome,roomMetal)
 }
 draw(eased,65,2.648,-2.87,.883,.136,1.59,0x394242,roomFinish);
 box(65.26,2.971,-2.87,.35,.70,1.52,0x384243);
 draw(eased,64.97,3.254,-2.87,.91,.322,1.52,0x873b2f,roomFinish);
 box(64.514,3.262,-2.87,.032,.208,1.41,0x4a2921);
 box(64.968,3.424,-2.87,.878,.033,1.478,chrome,roomMetal);
 box(64.968,3.448,-2.87,.832,.026,1.403,0x414443);
 for(let j=-13;j<=13;j++)box(64.788,2.722,-2.87+j*.052,.423,.014,.013,chrome,roomMetal);
 for(let i=-1;i<=1;i++){
  let z=-2.87+i*.439;
  draw(drum,64.73,3.057,z,.115,.162,.115,gold,roomMetal);
  draw(drum,64.73,2.986,z,.096,.052,.096,chrome,roomMetal);
  for(let j of [-1,1])draw(drum,64.73,2.935,z+j*.033,.012,.053,.012,chrome,roomMetal);
  const grip=t=>[64.73-t*.398,3.004-.043*t,z+t*(.084+.093*i)];
  beam(grip(.18),grip(.54),.03,.041,chrome,roomMetal);
  beam(grip(.52),grip(1),.049,.05,ebony,roomFinish);
  ball(...grip(1),.027,.027,.027,ebony,roomFinish);
  demitasse(64.73,2.73,z,ash,i===1?-1:1);
  pole(64.73,2.835,z,.065,.009,0x603727);
  for(let k=0;k<2+(i===1);k++)demitasse(64.846,3.462+.104*k,z,k%2?0xbba38a:ash,k%2?-1:1);
  const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),pi/2);
  draw(drum,64.489,3.26,z-.084,.083,.041,.083,chrome,roomMetal,q);
  draw(drum,64.466,3.26,z-.084,.072,.018,.072,0x332e29,stone,q);
  draw(drum,64.457,3.26,z-.084,.065,.011,.065,ash,stone,q);
  for(let k=-5;k<=5;k++){
   const a=k*.384,r=.057,b=k%2?.051:.044;
   const xy=l=>[64.45,3.26+l*cos(a),z-.084+l*sin(a)];
   beam(xy(b),xy(r),.0025,.003,k>3?0xb63226:ebony)
  }
  beam([64.446,3.26,z-.084],[64.446,3.298,z-.071+i*.029],.004,.004,ebony);
  draw(cyl,64.444,3.26,z-.084,.008,.008,.008,0x9e442b,stone,q);
  for(let j=-1;j<=1;j++)draw(cyl,64.486,3.265,z+.095+j*.064,.022,.041,.022,j?0xb2996a:0x83c796,j?stone:lit,q)
 }
 for(let i of [-1,1]){
  let z=-2.87+i*.729;
  beam([64.947,3.143,z],[64.862,2.829,z+.096*i],.026,.026,chrome);
  pole(64.862,2.841,z+.096*i,.032,.045,ebony)
 }
 const mz=-1.694;
 draw(eased,64.951,2.667,mz,.453,.17,.394,ebony);
 draw(drum,65.018,2.941,mz,.157,.556,.157,0x514843,roomMetal);
 draw(drum,65.018,3.208,mz,.181,.107,.181,gold,roomMetal);
 draw(drum,65.018,3.385,mz,.211,.264,.211,0x402d22,roomFinish);
 draw(drum,65.018,3.514,mz,.223,.042,.223,ebony,roomMetal);
 for(let k=-6;k<=6;k++)box(65.018-.181*cos(k*.175),3.223,mz+.181*sin(k*.175),.007,k%3?.022:.048,.005,ebony,stone,k*.175);
 for(let j of [-1,1])draw(drum,65.018,3.382+j*.107,mz,.219,.013,.219,0x8b7666,roomMetal);
 box(64.808,3.037,mz,.184,.123,.152,0x3c3833);
 pole(64.771,2.96,mz,.058,.086,chrome,roomMetal);
 pole(64.749,2.827,mz,.082,.143,0x777570,roomMetal);
 // Order tablet angled toward the customer. Reserve the centre for the mission cup.
 draw(eased,64.844,2.604,-.782,.265,.045,.281,0x302e29);
 box(64.859,2.707,-.782,.051,.197,.11,chrome,roomMetal);
 const tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),-.353);
 draw(eased,64.803,2.806,-.782,.067,.276,.419,ebony,stone,tilt);
 draw(cube,64.767,2.820,-.782,.013,.229,.389,0x233536,lit,tilt);
 for(let j=-2;j<=2;j++)draw(cube,64.754+.0121*j,2.824+j*.0327,-.796,.008,.011,j===2?.192:.272,j>1?0xf3d3a1:0x8bada2,lit,tilt);
 for(let j=0;j<3;j++){
  box(64.555,2.587+j*.006,-.724,.232,.006,.142,0xece2c8,stone,.19*j);
  pole(65.016,2.605+j*.038,1.332,.115,.034,ash)
 }
 for(let j=0;j<4;j++)box(64.564+j*.028,2.606,-.706,.008,.004,.091,0x76604e,stone,.38);
 for(let j=0;j<2;j++){
  pole(64.77,2.688,-4.013+j*.223,.093,.214,0x926848,roomFinish);
  for(let t=-2;t<=2;t++)beam([64.77,2.77,-4.013+j*.223],[64.723+.014*t,2.928+.032*sin(3*t),-4.013+j*.223+t*.026],.01,.014,ash)
 }
 for(let i=0;i<3;i++)for(let k=0;k<2;k++){
  const z=2.07+.49*i,x=64.57+.43*k;
  pole(x,2.616,z,.199,.063,ash);
  if(i===1&&k===0){
   for(let j=0;j<7;j++)ball(x+.114*cos(j*4),2.654,z+.097*sin(j*12),.013,.007,.008,0xb18448)
  }else if(i===k){
   pole(x,2.706,z,.107,.118,0x673922);
   ball(x,2.761,z,.128,.067,.128,0xb97838);
   for(let j=0;j<7;j++)ball(x+.08*cos(j*4),2.809,z+.069*sin(j*3),.017,.016,.015,0x42261c)
  }else for(let n=-3;n<=3;n++)draw(leaf,x+.011*n*n,2.714,z+n*.049,.109-.019*abs(n),.078-.011*abs(n),.054,n%2?0xc38036:0xde9d56,stone,n*.42)
 }
 for(let i of [-1,1])for(let j of [-1,1])box(64.79+i*.492,2.852,2.54+j*.899,.031,.544,.033,gold);
 box(64.79,3.14,2.54,1.03,.064,1.85,walnut);
 box(64.414,3.103,2.54,.046,.031,1.694,0xffe5af,lit);
 box(64.316,2.614,2.54,.079,.054,1.812,gold);
 for(let j=0;j<3;j++){
  box(64.285,2.709,2.07+.49*j,.024,.112,.23,0x332c27);
  for(let k of [-1,1])box(64.269,2.709+k*.017,2.07+.49*j,.008,.012,k<0?.079:.133,0xdbc9a9)
 }
 for(let s of [-1,1]){
  const o=sign(s<0?'01    桂花拿铁     18':'02    湖畔美式     12',69.53,3.605,s*1.035,2.03,.59,-pi/2,'#1c443c','#f6d9a1');
  o.material.map.anisotropy=2
 }
 // Second deck for the chilled case. Small batches and one empty space.
 box(64.796,2.907,2.54,.927,.023,1.739,0x7d745d,roomMetal);
 for(let u of [-1,1])box(64.796+.448*u,2.923,2.54,.039,.033,1.739,0xc6a267,roomMetal);
 for(let i=0;i<4;i++){
  const z=1.903+i*.416;
  box(64.796,2.936,z,.766,.029,.366,0xe4d4b6);
  box(64.316,2.956,z,.029,.069,.196,0x332c27);
  box(64.299,2.965,z,.01,.014,.141,0xe9d8a7);
  box(64.299,2.938,z,.01,.011,.077,0xc19866);
  for(let j=0;j<3;j++){
   if(i===1&&j===0)continue;
   const x=64.552+j*.239,c=[0xa16a49,0x849b59,0xb77769,0xc98449][i];
   if(i<2){
    for(let t of [-1,1])for(let k=0;k<3;k++)
     pole(x,2.967+k*.028,z+t*.081,.077,k===1?.018:.034,k===1?ash:c)
   }else{
    for(let k=0;k<4;k++)box(x,2.964+k*.026,z,.162,.026,.233,k%2?0xeacda4:c);
    ball(x,3.068,z,.039,.032,.043,i===2?0x7c2920:0x693d29);
    draw(leaf,x+.031,3.081,z+.043,.016,.012,.053,0x527943,foliage,.36)
   }
  }
 }
 // Separate milk and condiment station at the end of the bar, away from pickup.
 box(64.927,2.623,4.027,.853,.074,.841,0x3b3934);
 for(let j=-1;j<=1;j++){
  let z=4.047+j*.226;
  draw(drum,65.113,2.793,z,.09,.27,.09,[0x8a5535,0x5a3c30,0xbc9369][j+1],roomFinish);
  draw(drum,65.113,2.807,z,.091,.115,.091,0xe1caac,stone);
  pole(65.113,2.955,z,.042,.073,0x272521);pole(65.113,3.015,z,.012,.096,chrome,roomMetal);
  box(65.041,3.061,z,.174,.029,.025,ebony);
  for(let k=0;k<4+j;k++)draw(drum,64.767,2.739+k*.027,z,.082,.147,.082,k%2?0xc6a683:0xe0d4c3,roomFinish);
  pole(64.767,2.815+(3+j)*.027,z,.071,.005,0x4f453a)
 }
 // Service booklet, queue slips and a visitor badge on the D3 desk.
 for(let j=0;j<3;j++){
  const v=1.388;
  slab(-58.69-.077*j,1.047+j*.064,v,.224,.024,.343,0x6d6353);
  slab(-58.765-.077*j,1.155+j*.063,v,.023,.222,.351,0x9c835e,roomMetal);
  for(let k=0;k<2;k++){
   const x=-58.732-.077*j,t=v-.084+.166*k;
   slab(x,1.209+j*.064,t,.034,.272,.149,k?ink:0xb4885e);
   slab(x+.021,1.304+j*.064,t,.009,.029,.109,ash);
   slab(x+.021,1.238+j*.064,t,.009,.015,.075,ash)
  }
 }
 slab(-58.557,1.042,.794,.152,.016,.221,ink);
 slab(-58.557,1.053,.794,.138,.009,.191,ash);
 slab(-58.579,1.06,.761,.074,.006,.062,0x456c79);
 slab(-58.55,1.06,.829,.012,.006,.058,0x6f5536);
 for(let i=0;i<4;i++){
  let x=-58.653-.009*i;
  box(x,G+1.042+i*.011,-35.149,.261,.011,.148,i===3?0xece2ce:0xb69e73,stone,i*.064)
 }
 // Wall clock is on the side of the timber lining, with local civil time.
 const clockFace=group(scene,-60.577,G+2.252,-31.718);
 const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),pi*.5);
 draw(drum,-60.632,G+2.252,-31.718,.401,.072,.401,gold,roomMetal,q);
 draw(drum,-60.598,G+2.252,-31.718,.37,.027,.37,0xeae1c5,stone,q);
 for(let k=0;k<12;k++){
  const a=k*pi/6;
  draw(cube,-60.58,G+2.252+.321*cos(a),-31.718+.321*sin(a),.014,k%3?.035:.069,.024,ink,stone,new T.Quaternion().setFromAxisAngle(V(1,0,0),a))
 }
 const hands=[.179,.266,.295].map((l,i)=>{
  const hand=group(clockFace,.008+.012*i);
  mesh(hand,cube,basic(i===2?0x934e32:ink),0,l*.5,0).scale.set(.013,l,i===2?.013:.033);
  return hand
 });
 const brew=group(scene,64.73,2.909,-2.87);
 for(let s of [-1,1])mesh(brew,cyl,basic(0x7a3f21),0,-.041,s*.033).scale.set(.005,.082,.005);
 const startClock=new Date(),wallSeconds=startClock.getHours()*3600+startClock.getMinutes()*60+startClock.getSeconds();
 flush();
 let open=0;
 function tick(dt){
  const p=person.position;
  const t=time.value;
  brew.visible=cam.position.distanceToSquared(brew.position)<14**2&&t%11<7.3;
  if(brew.visible)brew.scale.x=brew.scale.z=1+.19*sin(t*41);
  clockFace.visible=cam.position.distanceToSquared(clockFace.position)<22**2;
  if(clockFace.visible){
   const sec=wallSeconds+t;
   hands[0].rotation.x=-sec*pi/21600;hands[1].rotation.x=-sec*pi/1800;hands[2].rotation.x=-Math.floor(sec)*pi/30
  }
  const near=workPass.allowedD3&&mode==='foot'&&abs(p.x+52.83)<3.45&&abs(p.z+35)<2.74;
  open=clamp(open+(near?3.7:-2.2)*dt,0,1);
  for(const {s,o} of door){o.position.z=-35+s*(.755+1.503*open*open*(3-2*open));o.visible=cam.position.distanceToSquared(o.position)<95**2}
  const west=cam.position.x<0;
  // Reuse the cafe's one light, including in the evening.
  if(west)lightCafe.position.set(-56.8,3.835,-35);else lightCafe.position.set(62,4.7,0)
 }
 return {tick,get opening(){return open}}
})();
