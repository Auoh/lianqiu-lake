// Inward distance u from the door and lateral offset v. Interiors are real rooms
// cut into the ground storey, also accessible from the normal street network.
const galleryNames=['石桥模型馆','水巷茶室','湖畔书房','红轨展厅','植物工坊','午后琴室','光环艺廊','白帆展厅'];
const galleries=['A4','B6','C4','D8','E5','F5','G9','H5'];
const hallGrid=new Map(),hallKey=(x,z)=>Math.floor(x/20)*100+Math.floor(z/20);
function inHall(x,z,pad=0){
 const list=hallGrid.get(hallKey(x,z));if(!list)return null;
 for(let h of list){
  let u=(h.face-x)*h.dir;
  if(u> -pad&&u<7.4+pad&&abs(z-h.a.z)<5.6+pad)return h
 }
 return null
}
const haloRing=new T.TorusGeometry(1,.057,8,44);
const hallText=group(),hallLabels=new Map();
for(let h of halls){
 const {a,solid,face,dir:s,radius:r}=h,idx=a.id.charCodeAt(0)-65,title=galleryNames[idx];
 const z=a.z,X=u=>face-s*u,rich=galleries.includes(a.id),hue=[0x54736f,0x315649,0x395976,0x922e23,0x427448,0x803735,0x275055,0x1f6681][idx];
 const serial=Number(a.id.slice(1));
 const accent=(serial+idx)%3,hand=serial%2?1:-1;
 const dark=0x183338,pale=[0xe5decf,0xd7d1c2,0xede3d1][accent],oak=[0x855439,0x744833,0x94603e][accent],light=0xffe6ad,trim=0xb59266;
 h.idx=idx;h.title=title;h.rich=rich;a.hall=h;
 for(let i=Math.floor((X(3.6)-9)/20);i<=Math.floor((X(3.6)+9)/20);i++)for(let j=Math.floor((z-9)/20);j<=Math.floor((z+9)/20);j++){
  let k=i*100+j;if(!hallGrid.has(k))hallGrid.set(k,[]);hallGrid.get(k).push(h)
 }
 const B=(u,y,v,w,l,d,c,m)=>box(X(u),G+y,z+v,w,l,d,c,m);
 const P=(u,y,v,w,l,c,m)=>pole(X(u),G+y,z+v,w,l,c,m);
 const O=(u,v,w,l,y=3.38)=>block(X(u),z+v,w,l,y);
 function rail(u,y,v,dx,dy,dz,t,c){beam([X(u),G+y,z+v],[X(u+dx),G+y+dy,z+v+dz],t,t,c)}
 solids.splice(solids.indexOf(solid),1);
 const rear=(face-a.x)*s+solid[2];
 O((7.3+rear)/2,0,rear-7.3,solid[3]*2,solid[4]);
 for(let sign of [-1,1]){
  O(3.36,sign*(solid[3]+5.48)*.5,7.9,solid[3]-5.48,solid[4]);
  O(.045,sign*3.51,.38,4.11);
  if(a.id==='H2'){B(.01,1.65,sign*6.97,.166,3.3,3.06,hue)}
  if(!r){
   B(3.63,1.66,sign*(a.d/2+5.64)/2,7.39,3.32,a.d/2-5.64,pale);
   B(.01,1.63,sign*(a.d/2+5.64)/2,.189,3.26,a.d/2-5.64,0x455c67,glazed)
  }
  B(3.68,1.66,sign*5.585,7.44,3.32,.19,pale,roomFinish);
  B(3.64,.098,sign*5.453,7.19,.172,.085,oak);
  B(3.65,3.119,sign*5.413,7.18,.208,.178,dark);
  B(3.68,3.014,sign*5.38,7.03,.027,.051,light,lit);
  // Offset shadow-box panels above the upholstered bench.
  for(let i=-1;i<=1;i++){
   const u=1.987+i*.972,ht=1.02+.16*cos(i+serial);
   B(u,1.958,sign*5.434,.872,ht,.136,oak,timber);
   B(u,1.958,sign*5.362,.805,ht-.064,.034,i===hand?trim:hue,roomFinish);
   if(rich||i===-hand){
    for(let j=-2;j<=2;j++){
     let l=.31+.13*sin(j+i+serial*2);
     B(u+j*.143,1.99+l*.5-.31,sign*5.331,.128,l,.032,j%3?pale:trim)
    }
   }
  }
  B(.06,1.66,sign*3.55,.17,3.32,4.1,0x335064,glazed);
  for(let d of [1.51,3.61,5.5])B(-.073,1.66,d*sign,.17,3.32,.11,dark);
  B(3.7,3.212,sign*2.6,6.54,.035,.108,light,lit);
  B(4.91,1.58,sign*3.35,1.18,3.22,.12,trim,timber);
  B(1.97,.146,sign*4.99,2.737,.248,.73,dark); B(1.97,.327,sign*4.94,2.91,.145,.87,oak,timber);
  B(1.97,.697,sign*5.26,2.9,.49,.19,oak,timber);
  for(let i=-1;i<=1;i++){
   const u=1.97+i*.964;
   if(rich){
    draw(eased,X(u),G+.488,z+sign*4.833,.947,.18,.71,hue,roomFinish);
    draw(eased,X(u),G+.797,z+sign*5.132,.951,.492,.175,hue,roomFinish,new T.Quaternion().setFromAxisAngle(V(1,0,0),sign*.168))
   }else B(u,.488,sign*4.839,.945,.189,.725,hue,roomFinish)
  }
  if(sign===hand){
   const u=1.131+accent*.347;
   for(let j=0;j<3;j++)box(X(u),G+.607+.043*j,z+sign*4.818,.362,.043,.266,j%2?trim:dark,stone,j*.175-.27)
  }
  O(1.97,sign*4.94,2.91,.91,.93);
  O(4.91,sign*3.35,1.18,.12);
  if(rich){
   for(let t=-5;t<=5;t++)B(7.046,1.62,sign*(3.39+t*.24),.17,3.26,.09,oak,timber);
   P(4.41,.348,sign*4.43,.413,.653,0xb57348);O(4.41,sign*4.43,.82,.82,1.46);
   P(4.41,.687,sign*4.43,.42,.051,0x975237);
   P(4.41,.718,sign*4.43,.384,.017,0x362b21);
   planterLeaves(X(4.41),G+.725,z+sign*4.43,.926)
  }
 }
 B(3.7,.002,0,7.58,.036,11.3,idx%2?0xb97f54:0xd9cfb9,idx%2?timber:pavers);
 B(3.68,3.32,0,7.79,.17,11.45,pale);
 B(7.25,1.59,0,.26,3.29,11.22,hue,roomFinish);
 B(5.97,3.138,0,.079,.183,5.487,dark);
 B(5.968,3.035,0,.051,.024,5.332,light,lit);
 B(7.095,.172,0,.073,.239,10.97,dark);
 for(let t of [-1,1]){
  B(7.056,1.55,2.051*t,.147,3.151,.14,trim);
  B(7.046,1.58,1.934*t,.095,2.97,.04,light,lit);
  B(5.54,.337,2.682*t,1.683,.644,.031,dark);
  if(rich){
   for(let i=0;i<3;i++){
    let v=t*(idx===6?1.22+i*.574:.625+i*.82);
    P(4.373,2.932,v,.017,.595,0x322b24);
    P(4.373,2.655,v,.146,.187,dark);
    P(4.373,2.557,v,.151,.031,trim);
    P(4.373,2.537,v,.124,.016,light,lit)
   }
  }
 }
 B(.02,3.015,0,.38,.53,3.03,dark);
 B(-.73,3.225,0,1.76,.153,6.09,hue);B(-1.53,3.16,0,.075,.055,5.84,light,lit);
 B(.96,.031,0,1.98,.016,2.7,hue);
 for(let j of [-1,1])B(.96,.041,1.25*j,1.92,.009,.033,trim);
 B(3.25,.028,0,2.46,.01,4.58,0xb9a783);B(3.25,.035,0,2.34,.008,4.46,hue);
 B(5.54,.361,0,1.64,.676,5.34,oak,timber);B(5.54,.747,0,1.78,.113,5.45,pale);
 B(4.71,.6,0,.033,.044,5.33,light,lit);O(5.54,0,1.71,5.34,.83);
 B(4.702,.12,0,.054,.143,5.307,dark);
 for(let i=-2;i<=2;i++){
  B(4.699,.391,i*1.046,.055,.359,1.018,accent===1?hue:oak,roomFinish);
  B(4.663,.529,i*1.046,.035,.024,.276,trim);
 }
 // Exhibit ID strip and a small brass label. Keep the centre free for interaction.
 B(4.638,.71,hand*1.68,.053,.248,.826,dark);
 B(4.607,.709,hand*1.923,.015,.173,.123,trim);
 for(let i=-1;i<=1;i++)B(4.606,.719+i*.047,hand*1.594,.017,.015,i===0?.305:.391,i===1?trim:pale);
 if(['A5','B9','F1'].includes(h.a.id)){
  h.title=a.id==='A5'?'时光邮局 · 华为发展展':'时光邮局 · 来信处';
  const crimson=0x8f3029;
  B(-1.626,3.16,0,.124,.646,5.771,crimson);
  sign(h.title,X(-1.71),G+3.16,z,4.36,.476,s*pi/2,'#ffedc4','#8f3029');
  const strips=a.id==='A5'?['1987　深圳','1997　无线通信','2019　鸿蒙']:a.id==='B9'?['1990　自主研发','1992　农村数字交换','1997　无线通信']:['2019　鸿蒙','2025　昇腾超节点','2026　连接未来'];
  strips.forEach((label,i)=>{
   const v=(i-1)*2.11;
   B(6.795,2.01,v,.093,1.938,1.984,i===1?crimson:dark,roomFinish);
   B(6.728,2.94,v,.122,.042,1.68,light,lit);
   sign(label,X(6.704),G+2.61,z+v,1.76,.299,s*pi/2,'#fff0d4',i===1?'#8f3029':'#183338');
   for(let k=-4;k<=4;k++){
    const l=.17+.585*(.5+.5*sin(k*1.62+i*1.11));
    B(6.717,1.494+l/2,v+k*.148,.072,l,.085,k%3?trim:pale)
   }
  });
  B(5.44,1.26,0,.54,.94,.97,0x9e352a);
  B(5.43,1.762,0,.613,.106,1.041,0x762d24);
  B(5.16,1.49,0,.04,.088,.688,0x3c2921);
  B(5.11,1.56,0,.152,.032,.753,0xd9aa67);
  B(5.15,1.2,0,.047,.276,.391,0xf2ddaf);
  for(const j of [-1,1])B(5.118,1.202+j*.047,0,.032,.024,.28,0x944f37);
  continue
 }
 if(festival.build(h))continue;
 if(idx===0){
  B(5.57,.82,0,1.46,.041,5.03,0x4e9f9e,glass);
  for(let i=-1;i<=1;i++){
   for(let k of [-1,1])arcStrip(t=>[X(5.54+k*.54),G+.85+.896*sin(t*pi),z+i*1.55+.77*cos(pi*t)],12,.159,.172,pale);
   P(5.54,1.04,i*1.55+.75,.2,.38,0xdab588)
  }
  B(5.54,1.81,0,1.34,.119,4.98,pale);
  for(let k of [-1,1]){for(let j=-7;j<=7;j++)B(5.54+k*.58,2,j*.335,.057,.334,.044,trim);B(5.54+k*.58,2.132,0,.063,.072,4.91,oak)}
 }else if(idx===1){
  B(5.56,.869,0,1.33,.12,4.4,0x663a2c,timber);
  ball(X(5.57),G+1.19,z,.456,.303,.453,0x9c472e);P(5.57,1.49,0,.262,.052,0xdf9566);P(5.57,1.56,0,.067,.11,oak);
  rail(5.57,1.1,.27,0,.27,.5,.17,0x9c472e);
  arcStrip(t=>[X(5.57),G+1.23+.251*sin(2*pi*t),z-.508+.247*cos(2*pi*t)],14,.078,.078,0x9c472e);
  for(let k of [-1,1])for(let i=0;i<3;i++){
   const v=k*(1.06+i*.44);P(5.21,.959,v,.216,.056,pale);P(5.21,1.088,v,.158,.24,0x95c6ac);P(5.21,1.206,v,.13,.012,0x9a6732);
   P(6.02,1.28,v,.18,.73,hue);P(6.02,1.65,v,.185,.058,trim)
  }
 }else if(idx===2){
  for(let n=0;n<3;n++){
   const y=.85+n*.502;B(5.84,y,0,.76,.069,5.06,oak,timber);
   for(let j=0;j<32;j++){
    const l=.24+((j*7+n*13)%10)*.02;
    B(5.84,y+.034+l/2,-2.343+.15*j,.457,l,.133,[0xd99348,0x2a6363,0xad4637,0xeee0bc,0x5c7699][(j*13+n)%5])
   }
  }
  for(let k of [-1,1])B(5.84,1.55,k*2.47,.76,1.48,.12,oak,timber)
 }else if(idx===3){
  for(let i=-9;i<=9;i++)B(5.48,.84,i*.265,1.14,.065,.119,oak);
  for(let j of [-1,1])B(5.48+j*.33,.922,0,.085,.103,5.18,iron);
  for(let i of [-1,0,1]){
   let z0=i*1.54;B(5.48,1.47,z0,.836,.804,1.48,0xd84229);
   B(5.48,1.914,z0,.896,.09,1.52,pale);
   for(let j of [-1,1]){
    B(5.48+j*.42,1.56,z0,.042,.326,1.377,0x1f393d);
    B(5.48+j*.42,1.288,z0,.062,.07,1.45,trim);
    for(let k=-1;k<=1;k++)B(5.48+j*.456,1.55,z0+k*.446,.023,.251,.35,light,lit);
    for(let d of [-1,1])draw(cyl,X(5.48+j*.337),G+1.086,z+z0+d*.4,.146,.095,.146,iron,stone,new T.Quaternion().setFromAxisAngle(V(0,0,1),pi/2))
   }
  }
 }else if(idx===4){
  for(let i=0;i<9;i++){
   let v=-2.12+.53*i,u=5.53+.33*sin(i*4.5),l=.46+(i*7%5)*.177;
   P(u,1.035,v,.255,.46,0xc17644);P(u,1.263,v,.265,.048,pale);P(u,1.26+l/2,v,.027,l,green);
   for(let k=-1;k<=1;k++)draw(leaf,X(u+.195*k),G+1.14+l-.142*abs(k),z+v,.169,.259,.209,k?0x67904b:0x385f35,foliage,i);
   draw(leaf,X(u),G+1.4+l,z+v,.155,.166,.156,i%2?0xffaf57:0xf27988,foliage)
  }
 }else if(idx===5){
  B(5.81,1.41,0,.67,1.2,3.35,0x33262a);B(5.33,1.25,0,.58,.093,3.12,0x281f20);
  for(let k=0;k<28;k++){
   const v=-1.431+k*.106;B(5.31,1.337,v,.51,.085,.1,pale);
   if(![2,6].includes(k%7))B(5.4,1.41,v+.05,.328,.076,.054,0x161718)
  }
  for(let k of [-1,1])B(5.42,1.84,k*.248,.037,.476,.486,pale);
  for(let k=-3;k<=3;k++)B(5.395,1.84+k*.042,0,.022,.014,.887,0x241e1f);
 }else if(idx===6){
  const ring=haloRing;
  for(let i=-2;i<=2;i++){const u=5.47+.11*i,size=.705-.086*abs(i);
   const height=1.58-size-.819;
   B(u,.817,i*.66,.279,.032,.351,0x383330,roomMetal);
   B(u,.827+height*.5,i*.66,.087,height,.11,trim,roomMetal);
   B(u,1.58-size-.011,i*.66,.119,.074,.158,0x3b342b,roomMetal);
   B(u,.805,i*.66,.342,.006,.405,0x877764);
   draw(ring,X(u),G+1.58,z+i*.66,size,size,size,i%2?0xf1a15a:0xffedc2,i%2?stone:lit,pi*.5+i*.36)
  }
 }else{
  B(5.54,.856,0,1.55,.095,5.1,0x5c999f,glass);B(5.54,1.09,0,.92,.32,3.41,0x9e462d);
  B(5.54,1.29,0,1.04,.089,3.66,pale);P(5.52,2,0,.036,1.56,oak);
  for(let s of [-1,1])for(let i=0;i<21;i++){
   const len=(1-i/22)*(s<0?1.41:1.09);
   B(5.54+.105*cos(i*.12),1.405+i*.059,s*(.054+.5*len),.062,.065,len,s<0?0xffefc4:0xdf6c4b)
  }
 }
 // A working miniature at each destination. Only one near room needs to animate.
 if(rich){
  const moving=group(scene,X(5.54),G,z);
  moving.visible=false;
  const prop=(parent,g,x,y,v,w,l,d,c,glow=false)=>{
   const o=mesh(parent,g,glow?basic(c):new T.MeshLambertMaterial({color:c}),x,y,v);
   o.scale.set(w,l,d);return o
  };
  let animate;
  // Two recessed cabinets on the existing fins separate the reading nook
  // from the collection. The front reveal stays behind the central aisle.
  for(let side of [-1,1]){
   const bay=3.213*side;
   B(4.91,1.573,bay,1.124,1.924,.151,0x49382c,timber);
   B(4.91,1.58,3.117*side,1.019,1.81,.043,dark);
   for(let i=0;i<4;i++){
    const y=.763+i*.514;B(4.91,y,3.026*side,1.112,.053,.33,oak,timber);
    B(4.91,y-.038,2.926*side,1.036,.019,.037,light,lit);
    if(i===3)continue;
    for(let j=-1;j<=1;j++){
     let u=4.91+.311*j,l=.24+.038*((idx+i+j+3)%5),c=[pale,trim,hue,0x9d5542][(idx+i+j+3)%4];
     if(j===0&&i===1&&side===hand)continue;
     if((idx+i)%2){
      P(u,y+.027+.5*l,3.017*side,.111,l,c,roomFinish);
      P(u,y+.037+l,3.017*side,.115,.029,trim,roomMetal);
      P(u,y+.037+l*.5,3.017*side,.113,.082,pale)
     }else{
      B(u,y+.027+.5*l,3.017*side,.239,l,.198,c,roomFinish);
      B(u,y+.029+.53*l,2.913*side,.151,.088,.014,0xe4d1b1);
      B(u,y+.044+.53*l,2.904*side,.093,.015,.007,dark)
     }
    }
   }
   // Reading copy and coloured receipt tucked into the side bench.
   if(side!==hand){
    for(let j of [-1,1]){
     const u=2.528+j*.138;
     B(u,.598,4.841*side,.274,.037,.383,oak,timber);
     B(u,.628,4.841*side,.257,.024,.359,pale);
     for(let k=-3;k<=3;k++)B(u,.642,4.841*side+.034*k,.158-(k===2?.047:0),.003,.009,dark)
    }
    B(2.527,.645,4.771*side,.028,.006,.513,0xb84735)
   }
  }
  if(idx===0){
   // Scale tour launch passes beneath the centre span, between the stone piers.
   const hull=group(moving,0,.936,0);
   prop(hull,sphere,0,0,0,.438,.093,.174,0x7e3622);
   prop(hull,eased,0,.097,0,.467,.123,.243,0xf3dbad);
   prop(hull,cube,0,.134,0,.466,.052,.249,0x264546);
   prop(hull,eased,0,.176,0,.552,.031,.293,0x884836);
   for(let k=-1;k<=1;k++)for(let t of [-1,1])B(5.54,1.213,k*1.549+t*.698,1.052,.758,.119,0xb09d83);
   animate=t=>{hull.position.x=.366*sin(t*.73);hull.position.y=.941+.009*sin(t*3.1);hull.rotation.x=.027*cos(t*2.7)}
  }else if(idx===1){
   const wisps=[];
   for(let i=0;i<4;i++){
    const vapor=mesh(moving,sphere,basic(0xfef6d8,{transparent:true,opacity:.12,depthWrite:false}),.33*s,1.24,-1.06);wisps.push(vapor)
   }
   for(let i=-1;i<=1;i++){
    const v=-.496+i*.144;
    B(4.977,.825,v,.395,.041,.136,0xc69558,timber);
    B(4.977,.856,v,.382,.018,.089,0xe6c799,timber)
   }
   animate=t=>wisps.forEach((o,i)=>{const a=(t*.48+i*.25)%1;o.position.set(.33*s+.055*sin(4*a+t),1.238+.417*a,-1.06+.052*sin(7*a));o.scale.set(.04+.038*a,.078,.059);o.material.opacity=.14*sin(pi*a)})
  }else if(idx===2){
   for(let j of [-1,1]){
    B(5.06,.821,j*.197,.533,.036,.395,0x793d2b);
    B(5.06,.863,j*.192,.504,.051,.373,0xe7d5b2);
    for(let k=-4;k<=4;k++)B(5.06+k*.039,.891,j*.194,.006,.005,.271-(k===-3?.078:0),0x706558)
   }
   for(let n=0;n<3;n++)for(let j=1;j<31;j+=3)B(5.606,.99+n*.502,-2.343+.15*j,.017,.049,.094,trim);
   const page=group(moving,.48*s,.896,0);
   prop(page,cube,0,0,.187,.501,.005,.371,0xf3e6cc);
   animate=t=>{page.rotation.x=-.063-.349*(.5+.5*sin(t*1.23))**4}
  }else if(idx===3){
   P(4.778,1.201,2.14,.026,.791,dark);P(4.778,.875,2.14,.086,.15,iron);
   B(4.778,1.616,2.14,.083,.376,.166,0x222d2e);
   const signal=[0xff572c,0xffd261,0x70e5ac].map((c,i)=>prop(moving,sphere,.817*s,1.728-.111*i,2.14,.024,.045,.045,c,true));
   for(let v of [-1.54,0,1.54]){
    B(5.481,1.997,v,.584,.089,.589,0x6a7172);
    for(let j=-2;j<=2;j++)B(5.481,2.046,v+.085*j,.483,.014,.048,iron)
   }
   animate=t=>signal.forEach((o,i)=>{o.material.color.setHex([0xff572c,0xffd261,0x70e5ac][i]).multiplyScalar(i===((t%10)<5?2:(t%10)<6?1:0)?1:.12)})
  }else if(idx===4){
   for(let i=0;i<9;i++){
    let v=-2.12+.53*i,u=5.53+.33*sin(i*4.5);
    P(u,1.291,v,.229,.015,0x402d22);
    B(u-.23,1.026,v,.063,.17,.147,0xd4b78c);
    B(u-.266,1.042,v,.012,.021,.09,dark);
    for(let k of [-1,1])rail(u,1.405,v,-.138,.17,k*.145,.022,0x638044)
   }
   const insect=group(moving);
   const wings=[-1,1].map(j=>prop(insect,leaf,0,0,.051*j,.073,.015,.056,0xf8b342));
   animate=t=>{insect.position.set(.585*s,1.86+.223*sin(t*1.63),1.734*sin(t*.48));wings.forEach((o,j)=>{o.rotation.x=(j?1:-1)*sin(t*22)*.94})}
  }else if(idx===5){
   B(5.404,1.046,2.051,.397,.455,.291,0x523a2b,timber);
   B(5.204,1.088,2.051,.031,.298,.216,0xc9ad82);
   for(let k=-3;k<=3;k++)B(5.184,1.109+k*.033,2.051,.013,.008,.133,0x735635);
   const hand=group(moving,.374*s,.978,2.051);
   prop(hand,cube,0,.182,0,.02,.417,.016,0x393730);
   prop(hand,cube,0,.243,0,.044,.061,.068,trim);
   animate=t=>{hand.rotation.x=.489*sin(t*4.5)}
  }else if(idx===6){
   const mobile=group(moving,0,1.58,0);
   for(let j of [-1,1])prop(mobile,sphere,0,.466*j,0,.086,.086,.086,j>0?0xffedb7:0xd57b4d,true);
   prop(mobile,cyl,0,0,0,.008,.922,.008,trim);
   prop(mobile,sphere,0,0,0,.144,.144,.144,trim);
   P(5.54,1.14,0,.017,.644,trim);
   animate=t=>{mobile.rotation.x=t*.663}
  }else{
   for(let j of [-1,1]){rail(5.52,2.724,0,0,-1.4,j*1.64,.017,trim);B(5.06,1.115,j*.87,.035,.062,1.618,0xefd5ae)}
   const streamer=group(moving,.02*s,2.736,0);
   prop(streamer,cube,0,0,.184,.021,.112,.361,0xbd3b29);
   prop(streamer,cube,0,.036,.18,.023,.013,.344,0xffcf77);
   animate=t=>{streamer.rotation.y=.271*sin(t*2.08)+.144*cos(t*3.91)}
  }
  h.special={moving,animate}
 }
}
flush();
function hallFrame(){
 const p=cam.position,here=inHall(p.x,p.z,1.25);
 if(here)lightCafe.position.set(here.face-here.dir*3.47,G+2.458,here.a.z);
 for(const h of halls){
  if(h.special){const {moving,animate}=h.special;moving.visible=p.distanceToSquared(moving.position)<17**2;if(moving.visible)animate(time.value)}
  const close=(p.x-h.face)**2+(p.z-h.a.z)**2<45**2;
  if(close&&!hallLabels.has(h)){
   const color=['#28534a','#235345','#305675','#902e23','#375d32','#78291e','#254744','#145374'][h.idx];
   const plaque=sign(h.a.id+(campusPlaces.names[h.a.id]?'  '+campusPlaces.names[h.a.id]:h.rich?'  '+h.title+' · 游戏':''),h.face+h.dir*.254,G+2.974,h.a.z,3.03,.51,h.dir*pi/2,color,'#ffe8ad');
   const back=sign(h.title+' · 游戏',h.face-h.dir*7.084,G+2.90,h.a.z,2.10,.49,h.dir*pi/2,color,'#fff4cf');
   hallText.add(plaque,back);hallLabels.set(h,[plaque,back])
  }
  const labels=hallLabels.get(h);
  if(labels&&!close&&(p.x-h.face)**2+(p.z-h.a.z)**2>65**2){
   for(let m of labels){hallText.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose()}
   hallLabels.delete(h)
  }else if(labels)for(let m of labels)m.visible=close
 }
}
