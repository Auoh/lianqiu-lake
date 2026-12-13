// References LQ-096/104 (enamel map, gold frame) and LQ-101 (folded shelters).
// Platforms follow the game's elevated alignment. Distances below are in metres.
;(()=>{
 const ink=0x213d43,brass=0xd2ac72,bone=0xf4eddc,lamp=0xffdfaf;
 const colors=[0x80613e,0x40534c,0x305971,0x873928,0x325240,0x8b6238,0x983e32,0x246e73];
 const rim=new T.TorusGeometry(.307,.029,5,20);
 // Ground contact for the two lift shafts, vestibule and cantilevered deck.
 // A single shared instruction on the existing paving material also works
 // with realtime shadows disabled. Coordinates match rail.js.
 materialCode.pavers+=`
 {
  float u=abs(wp.x), v=min(abs(abs(wp.z)-130.),abs(abs(wp.z)-375.));
  if(u>101. && u<118. && v<20. && wp.y<1.27){
   vec2 shaft=max(abs(vec2(u-110.3,v-9.))-vec2(1.15,1.745),0.);
   vec2 door=max(abs(vec2(u-110.6,v))-vec2(.625,3.315),0.);
   vec2 roof=max(abs(vec2(u-111.,v))-vec2(3.85,15.3),0.);
   vec2 awning=max(abs(vec2(u-108.,v))-vec2(2.,3.45),0.);
   float d=min(length(shaft),length(door));
   diffuseColor.rgb*=(.37+.63*smoothstep(-.04,1.45,d))*
     (.61+.39*smoothstep(.0,3.15,min(length(roof),length(awning))));
  }
 }
 `;
 function chart(a){
  return texture(384,640,c=>{
   const gold='#edc077',white='#fff3db',water='#245b7b',s=a.s;
   function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   function text(t,x,y,n,col=white){
    c.fillStyle=col;c.font='600 '+n+'px "Microsoft YaHei",sans-serif';c.fillText(t,x,y)
   }
   function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
   rect(0,0,384,640,'#223638');rect(14,98,356,2,gold);
   text(a.id,18,81,84,gold);text('练秋湖 · '+a.name+'站',93,50,28);
   text(railEnglish[a.id]+' Station',94,80,21,gold);
   rect(13,114,358,342,'#192429');
   // Orient the plan with the viewer facing away from the lake.
   const X=z=>192+(z-a.z)*s*1.19,Y=x=>452-x*s*1.035;
   for(let i=16;i<=368;i+=2){
    const z=a.z+(i-192)*s/1.19,b=Y(s*bank(s,z)),q=Y(s*channel(z));
    rect(i,b,2,456-b,water);rect(i,q-9,2,18,water)
   }
   for(let x of avenues)rect(14,Y(x*s)-3,356,6,'#586260');
   for(let z of spans)if(abs(z-a.z)<144)rect(X(z)-3,115,6,341,'#586260');
   for(let b of a.blocks){
    let x=X(b.z),y=Y(b.x);
    rect(x-b.d*.545,y-b.w*.49,b.d*1.09,b.w*.98,gold);
    c.textAlign='center';text(b.id.slice(1),x,y+5,13,'#182931');c.textAlign='start'
   }
   // The same arc-length samples used by both cabs. Lower turf sections
   // are green so they remain distinct from the elevated guideway.
   for(let i=0;i<8;i++)for(let j=0;j<152;j++){
    const [x,z,,height]=track(i,j/152),greenbed=height<5.64;
    if(x*s>0&&abs(z-a.z)<146)dot(X(z),Y(x),greenbed?3.4:2.1,greenbed?'#9ed576':'#c3cbbf')
   }
   dot(192,Y(a.x),10,white);dot(192,Y(a.x),7,'#ea463e');
   dot(28,479,7,'#ea463e');text('本站',43,486,18);
   rect(116,473,16,12,gold);text('楼宇',142,486,18);
   rect(218,473,16,12,water);text('水系',245,486,18);
   rect(293,473,16,12,'#9ed576');text('草轨',317,486,18);
   rect(14,504,356,2,gold);text('邻站   '+stops[(a.index+7)%8].name+'   /   '+railNext(a).name,19,532,22);
   // Match the lettering and the two banks on LQ-104. This lower diagram
   // shows adjacency, while the map above it uses the game coordinates.
   c.strokeStyle='#d3e1d5';c.lineWidth=3;c.beginPath();
   c.moveTo(62,564);c.lineTo(322,564);c.bezierCurveTo(360,564,360,605,322,605);
   c.lineTo(62,605);c.bezierCurveTo(24,605,24,564,62,564);c.stroke();
   c.textAlign='center';c.textBaseline='middle';
   for(const o of stops){
    const x=62+[3,3,2,1,0,0,1,2][o.index]*86,y=o.s>0?564:605;
    const selected=o===a;rect(x-35,y-15,70,30,selected?gold:'#173032');
    text(o.id+' '+o.name,x,y+1,18,selected?'#162625':white)
   }
  })
 }
 // Raised lettering on the fluted enamel district badges, matching LQ-096.
 // Paths remain geometry in a 3D export, including the counters of B and D.
 const badgePaths=[
  [[0,0,.5,1,1,0],[.18,.39,.82,.39]],
  [[0,0,0,1,.63,1,.88,.958,1,.85,1,.66,.886,.56,.62,.51,0,.51],[.62,.51,.91,.45,1,.33,1,.17,.888,.05,.61,0,0,0]],
  [[1,.84,.865,.961,.65,1,.35,1,.134,.929,.009,.753,0,.277,.105,.1,.31,0,.69,0,.88,.077,1,.2]],
  [[0,0,0,1,.49,1,.727,.952,.908,.819,1,.62,1,.38,.908,.181,.727,.048,.49,0,0,0]],
  [[1,0,0,0,0,1,1,1],[0,.507,.79,.507]],
  [[0,0,0,1,1,1],[0,.507,.79,.507]],
  [[1,.82,.89,.928,.71,1,.39,1,.139,.895,0,.698,0,.326,.135,.111,.375,0,.674,0,.912,.092,1,.289,1,.437,.54,.437]],
  [[0,0,0,1],[1,0,1,1],[0,.52,1,.52]]
 ];
 for(const a of stops){
  const {s,z,index:i}=a,x=u=>u*s,sz=v=>z+s*v,tone=colors[i];
  const b=(u,y,v,w,h,d,c,m,r)=>box(x(u),y,sz(v),w,h,d,c,m,r);
  const link=(u,y,v,U,Y,Z,l,c)=>beam([x(u),y,sz(v)],[x(U),Y,sz(Z)],l,l,c);
  // A recessed directory on one existing lift core and split doors on the other.
  tile(x(109),z,86,()=>{
   const o=mesh(root,new T.PlaneGeometry(1.824,3.04),basic(0xffffff,{map:chart(a)}),x(108.876),3.04,sz(-9));
   o.rotation.y=-s*pi/2;
   o.userData.plate={str:a.id+' 区导览',bg:'#223638',fg:'#edc077'};
   // The bilingual platform face uses the common station-sign atlas below.
  });
  b(108.92,3.04,-9,.048,3.13,1.92,brass);
  b(108.74,4.69,-9,.56,.083,2.22,ink);
  b(108.57,4.635,-9,.094,.034,1.99,lamp,lit);
  // The two steel boxes in the original scene floated above paving.
  // Seat them on granite plinths and carry the slab on sloped brackets.
  for(let k of [-9,9]){
   b(110.26,1.324,k,2.66,.271,3.56,0x55594f);
   b(110.26,1.466,k,2.69,.056,3.58,0xa29684);
   b(110.24,5.67,k,2.64,.215,3.66,ink);
   b(109.66,5.593,k,5.29,.238,3.73,0xc5bba1);
   for(let j of [-1,1]){
    link(109.17,4.48,k+j*1.54,107.33,5.52,k+j*1.54,.184,tone);
    b(109.099,3.475,k+j*1.532,.129,3.99,.215,tone);
    b(109.024,3.475,k+j*1.532,.029,3.99,.035,brass);
    for(let n=-2;n<=2;n++)b(110.32,3.53+n*.646,k+j*1.758,2.21,.024,.04,ink);
   }
  }
  for(let k of [-2,2]){
   link(109.91,4.17,k*1.54,106.21,5.67,k*1.777,.154,tone);
   b(109.87,3.45,k*1.48,.218,4.45,.232,tone);
   b(109.72,3.53,k*1.48,.109,1.29,.107,lamp,lit);
  }
  b(110.56,1.304,0,1.512,.191,6.719,ink);
  b(109.67,1.255,0,.678,.076,2.695,0xafa390);
  b(108.823,2.815,10.216,.104,.486,.205,ink);
  for(let h of [2.735,2.907])b(108.758,h,10.216,.027,.075,.091,lamp,lit);
  for(let t of [-1,1]){
   b(108.89,2.62,9+t*.466,.078,2.68,.912,0xa4b0ab);
   b(108.83,2.6,9+t*.978,.12,2.74,.099,brass);
   b(109.81,2.64,t*1.29,.083,2.74,.106,brass);
   b(109.82,2.64,t*.037,.086,2.74,.065,ink);
   b(109.77,2.41,t*.217,.093,.78,.051,brass);
   b(109.79,2.7,t*.734,.077,.099,1.109,bone);
  }
  b(108.84,4.1,9,.116,.29,2.13,ink);
  b(108.77,4.11,9,.029,.071,.62,lamp,lit);
  b(109.80,4.122,0,.14,.205,3.88,tone);
  b(108.07,5.759,0,4.62,.134,7.32,tone);
  for(let k=-3;k<=3;k++)b(107.96,5.665,k,.085,.067,.84,lamp,lit);
  // Deep portal around the existing door. All added jambs are inside the
  // lift core footprint in plan, clear of the accessible path and F trigger.
  const frame=a.id==='B'?0x703d29:tone;
  for(let t of [-1,1]){
   b(109.887,2.648,t*2.231,.169,2.679,1.137,ink);
   b(109.769,1.531,t*2.231,.261,.413,1.159,0x73746b);
   b(109.753,1.755,t*2.231,.273,.048,1.191,brass);
   for(let j=0;j<7;j++){
    const k=t*(1.724+j*.169);
    b(109.763,2.873,k,.107,2.216,.073,frame,timber);
    b(109.699,3.86,k,.038,.147,.047,brass);
   }
   b(109.709,2.789,t*1.562,.181,2.957,.119,frame,timber);
   b(109.628,2.823,t*1.562,.065,2.464,.034,brass);
   for(const u of [106.132,108.209,109.473]){
    b(u,5.549,t*2.951,.138,.203,1.4,frame,timber);
    link(u,5.433,t*3.089,u,4.862,t*2.561,.082,brass);
    b(u,4.846,t*2.553,.378,.077,.346,ink);
    b(u,4.574,t*2.553,.269,.491,.244,lamp,lit);
    for(let q of [-1,1])b(u-.136,4.574,t*2.553+q*.108,.036,.513,.031,brass);
    b(u,4.299,t*2.553,.316,.093,.306,frame);
   }
  }
  for(let k=-8;k<=8;k++)b(107.704,5.623,k*.382,3.79,.083,.106,frame,timber);
  b(109.632,4.057,0,.224,.118,5.568,frame,timber);
  b(109.496,4.029,0,.057,.03,5.397,brass);
  b(109.629,3.958,0,.205,.042,3.042,lamp,lit);
  // Tactile guides and painted drop-off bay follow the actual arrival pose.
  const bay=z>0?-7*s:7*s;
  for(let t of [-1,1]){
   b(104+t*1.438,G-.013,bay,.091,.026,6.1,bone);
   b(104,G-.013,bay+t*3.06,2.965,.026,.09,bone);
   b(107.94,G-.01,t*.092,3.56,.035,.053,0xe1ad46)
  }
  b(106.23,G-.009,0,.33,.029,23,0xd5a149);
  for(let k=-11;k<=11;k++)b(106.23,G+.01,k,.243,.015,.073,brass);
  // Station-facing side, black enamel gasket and brass ferrules.
  b(108.426,9.39,0,.22,1.063,3.86,tone);
  b(108.56,9.39,0,.041,.97,3.77,brass);
  b(108.565,9.96,0,.341,.073,3.947,ink);
  b(108.628,9.913,0,.135,.027,3.81,0xffe7ba,lit);
  for(let t of [-1,1]){
   b(108.4,10.217,t*1.29,.077,.58,.074,ink);
   b(108.465,10.045,t*1.29,.085,.099,.165,brass);
   const end=111.22-platformInset(a,t*16),W=end-107.24;
   b(107.24+W*.5,7.423,t*15.97,W,.16,.097,ink);
   b(107.24+W*.5,8.695,t*15.89,W+.061,.075,.074,ink);
   b(107.24+W*.5,8.124,t*15.89,W+.061,.044,.051,ink);
   for(let k=0;k<=4;k++)b(107.24+k*W*.25,8.17,t*15.89,.052,1.032,.052,ink);
   for(let h of [8.943,9.837])b(108.593,h,t*1.842,.023,.031,.031,brass);
  }
  const mid=abs(z)>300?108.743:109.2;
  for(let p of [106.58,2*mid-106.61]){
   b(p,10.59,0,.105,.436,31.87,tone);
   b(p,10.39,0,.117,.072,31.77,brass)
  }
  for(let y of [8.102,8.72])b(107.24,y,0,.067,.072,31.8,ink);
  b(107.24,8.775,0,.074,.047,31.82,brass);
  b(107.24,7.78,0,.089,.126,31.82,0x484940);
  for(let k=-7;k<=7;k++){
   b(107.24,8.191,k*2,.063,1.09,.068,ink);
   b(107.24,7.701,k*2,.179,.089,.166,0x363930);
   b(107.25,6.721,k*2,.084,1.026,.082,tone)
  }
  for(let k=-3;k<=3;k++){
   const v=k*4.5;
   b(108.3,7.691,v,.509,.069,.502,0x585d57);
   for(const [height,r,h,col] of [[7.77,.221,.103,ink],[7.891,.174,.228,0x405a56],[8.035,.188,.066,ink],[8.08,.155,.029,brass],[8.95,.147,.024,brass],[9.161,.148,.074,ink]]){
    pole(x(108.3),height,sz(v),r,h,col)
   }
   for(let t of [-1,1])for(let e of [-1,1])pole(x(108.3+t*.199),7.744,sz(v+e*.19),.031,.041,0x89857a);
   b(108.75,10.36,v,4.197,.119,.139,ink);
   b(107.491,6.756,v,.845,.956,.107,0x8c8c80);
   b(107.069,6.742,v,.071,.996,.156,0x64665e)
  }
  for(let h of [6.184,7.21])b(107.126,h,0,.151,.12,31.989,0x797768);
  b(107.194,6.746,0,.046,.988,31.971,0x424e4b);
  for(let h=0;h<5;h++)b(107.123,6.361+h*.184,0,.116,.055,31.908,0x96998b);
  for(let t of [-1,1]){
   b(108.67+1.49*t,5.728,0,.083,.067,31.747,0x585c56)
  }
  for(let k=-3;k<=3;k++)b(108.68,5.717,k*4.47,3.38,.088,.132,0x8c8b79);
  for(let t of [-1,1]){
   const v=t*4.5,navy=0x1f3545;
   b(108.464,9.10,v,.249,1.267,1.128,brass);
   b(108.593,9.10,v,.023,1.218,1.082,navy);
   b(108.608,8.682,v,.077,.211,1.307,brass);
   b(108.658,8.682,v,.032,.168,1.264,navy);
   // Cast white metal glyphs on a separate enamel backplate.
   for(let path of badgePaths[i])for(let j=2;j<path.length;j+=2){
    link(108.63,8.913+.628*path[j-1],v+.417*(.5-path[j-2]),
         108.63,8.913+.628*path[j+1],v+.417*(.5-path[j]),.063,0xeee9db);
   }
   for(let k=0;k<8;k++)b(108.682,8.682,v+(k-3.5)*.126,.026,.059,.09,k===i?0xebae57:0x778589);
   b(108.608,9.725,v,.154,.058,1.182,ink);
   b(108.649,9.689,v,.076,.022,1.056,0xffe2ae,lit);
   // Directional passenger queue stripes line up with the sliding leaves.
   const centre=t*3.28;
   for(let e of [-1,1]){
    b(110.329,7.674,centre+e*.924,1.145,.014,.062,bone);
    b(109.786,7.674,centre+e*1.119,.062,.014,.434,bone);
    for(let sign of [-1,1]){
     link(110.584,7.691,centre+e*1.094,110.801,7.691,centre+e*1.094+sign*.141,.041,brass)
    }
   }
   // Two anti-slip ribs at the threshold.
   for(let zed of [-1,1]){
    const v=centre+zed*.321;
    b(111.097-platformInset(a,centre+t*.72),7.693,v,.105,.009,.401,0x5a5746)
   }
   // Drainage grates align to the floor slab behind the seats.
   b(107.53,7.664,t*7.91,.176,.016,15.628,0x525452);
   for(let k=-1;k<=1;k++)b(107.53+k*.052,7.678,t*7.91,.019,.016,15.601,0x969890);
  }
  // The upper landing aligns with the lift at street level.
  b(107.848,8.94,9,1.297,2.59,2.898,tone);
  b(108.508,8.788,9,.066,2.26,2.116,ink);
  for(let t of [-1,1]){
   b(108.541,8.723,9+t*.452,.064,2.119,.89,0x939e9d);
   b(108.582,8.737,9+t*.468,.025,.078,.836,0xcebb96)
  }
  b(108.532,10.037,9,.082,.137,.48,0x1d292e);
  b(108.584,10.037,9,.032,.052,.203,0xf2bb67,lit);
  b(108.53,8.781,10.277,.107,.319,.156,0xc6bbb1);
  b(108.593,8.768,10.277,.042,.074,.071,0xe5b366,lit);
  // Unique approach silhouettes. Relative u increases away from the lake,
  // v increases along the platform. Keep all low detail behind u=109.1.
  // Above-track features begin over 11 m, above the roof equipment.
  const transom=0x293d40,porcelain=0xf1e6cf,oiled=0x754933,tiles=0x36454c;
  const end=[-1,1],district=a.id;
  const panel=(u,y,U,Y,v,depth,h,c,mat=stone)=>{
   const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.atan2(Y-y,(U-u)*s));
   b((u+U)*.5,(y+Y)*.5,v,Math.hypot(U-u,Y-y)+.024,h,depth,c,mat,q)
  };
  const curve=(u,v,y,r,rise,col,l,n=12)=>{
   for(let k=0;k<n;k++){
    const t=k*pi/n,p=(k+1)*pi/n;
    link(u,y+rise*sin(t),v+r*cos(t),u,y+rise*sin(p),v+r*cos(p),l,col)
   }
  };
  const roof=(u,y,span,rise,length,col,steps,profile)=>{
   for(let j=0;j<steps;j++){
    let t=j*2/steps-1,T=t+2/steps;
    panel(u+t*span,y+rise*profile(t),u+T*span,y+rise*profile(T),0,length,.15,col)
   }
  };
  const lantern=(u,v,shade)=>{
   pole(x(u),9.995,sz(v),.019,.71,transom);
   pole(x(u),9.601,sz(v),.121,.277,shade,lit);
   for(let d of end)pole(x(u),9.6+d*.156,sz(v),.136,.045,brass);
   pole(x(u),9.308,sz(v),.025,.224,oiled)
  };
  // Highlight the waiting area from the window. Each planter has a rim,
  // growing medium and an irregular, deterministic group of clipped leaves.
  function planter(u,y,v,L){
   b(u,y+.152,v,.482,.319,L,0x685842);
   b(u,y+.31,v,.521,.046,L+.057,brass);
   b(u,y+.343,v,.461,.029,L-.06,0x352c25);
   for(let j=0;j<8;j++){
    const vz=v+(j-3.5)*(L-.26)/8;
    draw(leaf,x(u+.089*sin(j*4)),y+.445+.098*cos(j*3),sz(vz),.226,.211+j%3*.068,.24,
     [0x465f39,0x819959,0x557447,0x365f49][j%4],foliage,j*.69)
   }
  }
  // Ground-facing cladding fits the existing lift cores. Different light wells,
  // joinery and column rhythms are visible before the final turn into the hall.
  const trimTone=[0xd4bb8e,0x693e27,0x639097,0x944632,0x94613b,0xe0d4bb,0x8d413a,0x91a7b4][i];
  for(const k of end){
   for(const h of end){
    const v=9*k+h*1.337;
    b(108.883,3.507,v,.24,4.22,.22,trimTone);
    for(let y of [1.596,5.418])b(108.837,y,v,.319,.147,.315,ink);
    b(108.797,2.959,v,.122,.317,.135,lamp,lit);
   }
   b(108.68,5.482,k*9,.619,.121,3.46,trimTone);
   b(108.667,5.398,k*9,.647,.054,3.36,brass);
   for(let j=-2;j<=2;j++)b(108.975,3.146+j*.578,k*10.593,.19,.042,.396,trimTone)
  }
  if(district==='A'){
   // The reported cliff-side dining room above the mountain station. The
   // glass dining gallery remains scenery, without an invented visit point.
   b(109.598,11.242,0,11.72,.352,29.04,0xdbc9ad);
   b(109.6,11.025,0,11.69,.109,29.23,0x725335);
   b(109.559,14.647,0,11.9,.24,29.08,0xe5d4be);
   b(109.564,14.822,0,12.66,.161,29.64,0x735b43);
   b(109.551,14.967,0,12.45,.125,29.41,0x433e35);
   for(const u of [103.914,115.31]){
    b(u,11.641,0,.204,.479,29.08,0xe0c8a0);
    b(u,14.362,0,.293,.329,29.04,porcelain);
    for(let j=-6;j<=6;j++){
     b(u,12.927,j*2.379,.19,2.93,.203,0x725139);
     b(u,13.813,j*2.379,.231,.068,2.38,brass)
    }
   }
   for(let j=-5;j<=5;j++){
    const v=j*2.379+.11*sin(j*7);
    b(110.712,12.924,v,.19,3.111,2.391,j%3?0x77563c:0x927858);
    b(110.588,12.958,v,.051,1.73,1.84,0xc19465);
    pole(x(105.138),11.805,sz(v),.068,.755,transom);
    pole(x(105.138),12.198,sz(v),.479,.071,porcelain);
    pole(x(105.188),12.375,sz(v),.063,.291,0xb2875b);
    draw(leaf,x(105.188),12.564,sz(v),.16,.132,.179,0x739358,foliage);
    for(const d of end){
     b(105.137,11.704,v+d*.707,.56,.582,.416,0x95664b);
     b(105.137,12.033,v+d*.93,.567,.654,.095,0xc0905f);
     pole(x(104.974),12.273,sz(v+d*.258),.049,.085,porcelain);
    }
    pole(x(105.106),14.052,sz(v),.024,1.021,transom);
    pole(x(105.106),13.481,sz(v),.236,.276,0xffce7a,lit);
    pole(x(105.106),13.644,sz(v),.257,.059,brass)
   }
   for(let d of end){
    b(109.59,12.865,d*14.398,11.47,3,.152,0x8a6446);
    for(let j=-2;j<=2;j++){
     b(109.58+j*2.198,12.87,d*14.49,1.961,2.448,.098,0x42606a,glazed);
     b(109.58+j*2.198,12.874,d*14.58,.065,2.531,.084,brass)
    }
   }
  }else if(district==='B'){
   // Jiangnan roof with kicked eaves, ceramic crest and lattice bays.
   roof(110.23,11.064,5.843,1.797,32.34,tiles,16,t=>Math.pow(1-abs(t),1.74));
   b(110.23,12.962,0,.311,.226,32.712,0x414a50);
   for(const d of end){
    const u=110.23+d*5.753;
    b(u,10.967,0,.156,.211,32.451,0x472e24);
    for(let k=-16;k<=16;k++)b(u-d*.344,10.893,k*.932,.79,.117,.107,0x74402b);
    for(let j=0;j<4;j++){
     b(110.214,11.148+j*.406,d*15.921,[10.19,6.95,4.51,2.669][j],.514,.274,porcelain);
     b(110.214,11.417+j*.406,d*15.915,[10.44,7.13,4.68,2.87][j],.088,.379,tiles)
    }
   }
   for(let j of [-13.1,-7.831,-2.024,2.024,7.831,13.1])lantern(107.922,j,0xffb369);
   for(let d of end){
    b(107.02,8.942,12*d,.194,2.79,6.91,0xe5e0d0);
    for(let j=-7;j<=7;j++)b(107.269,9.208,12*d+j*.216,.108,1.497,.043,oiled);
    for(let j=-1;j<=1;j++)b(107.282,9.208+j*.571,12*d,.118,.059,3.382,oiled)
   }
  }else if(district==='E'){
   // Independent timber shelter. Keep open sky and a view through the frame.
   roof(108.679,10.82,2.368,.954,32.034,0x89724e,2,t=>1-abs(t));
   b(108.679,11.819,0,.166,.177,32.49,0x5f4630);
   for(let j=-7;j<=7;j++){
    for(let d of end)panel(108.679,11.693,108.679+d*2.399,10.797,j*2.172,.133,.185,oiled,timber);
    if(j%2===0)b(108.683,10.96,j*2.172,4.145,.14,.142,oiled,timber)
   }
   for(let d of end){
    planter(107.683,7.69,d*13.98,2.61);planter(107.671,7.69,d*2.252,1.589);
    for(let j=0;j<4;j++){
     const v=d*(11.16+j*.995);
     b(110.54,1.546+j*.32,v,1.779,.653+.64*j,1.067,0x817a68);
     draw(leaf,x(110.664),2.076+j*.64,sz(v),1.03,.756,.814,j%2?0x637d4f:0x435e39,foliage,j*.371)
    }
   }
  }else if(district==='H'){
   // Layered sail profile on the lake side.
   roof(109.304,10.799,3.228,1.05,32.006,0xdde0d7,12,t=>1-t*t);
   for(let j=-7;j<=7;j++){
    const v=j*2.191;
    for(let t=-4;t<4;t++){
     const u=t/4,h=(t+1)/4;
     panel(109.304+3.228*u,10.897+1.05*(1-u*u),109.304+3.228*h,10.897+1.05*(1-h*h),v,.094,.087,0x879eaa)
    }
   }
   for(const d of end)planter(107.691,7.69,d*12,3.128)
  }else if(district==='G'){
   // Brick drum bays and round-headed windows facing the track.
   for(let d of end){
    b(107.073,9.173,d*11.542,.172,3.04,7.641,0x904435);
    for(let j=0;j<3;j++){
     const v=d*(9.186+j*2.378);
     b(106.937,8.967,v,.133,1.824,1.493,0x374d57,glazed);
     curve(106.826,v,9.756,.818,.581,porcelain,.158);
     b(106.837,8.991,v,.105,1.853,.081,brass)
    }
   }
   roof(109.22,10.817,3.027,.797,31.84,0x7d4f39,10,t=>Math.sqrt(max(0,1-t*t)));
   for(let j=-3;j<=3;j++)b(109.229,10.838,j*4.48,6.27,.117,.186,0x623b30)
  }else{
   // City arcade, brick arch and harbour colonnade have different bay rhythms.
   const harbour=district==='F',classic=district==='D';
   const finish=classic?0x9d5039:harbour?0xead9b5:0x8ba4a3;
   b(110.487,11.116,0,11.419,.393,31.81,finish);
   b(110.487,11.368,0,11.632,.123,31.961,porcelain);
   const height=classic?2.753:harbour?2.014:3.416;
   b(110.481,11.588+height,0,11.851,.394,32.183,finish);
   b(110.487,11.851+height,0,12.085,.124,32.475,porcelain);
   const n=harbour?8:classic?10:12,dv=31.56/n;
   for(const u of [104.954,115.979]){
    for(let j=0;j<n;j++){
     const v=-15.78+(j+.5)*dv;
     b(u,11.41+height*.5,v,.115,height,dv-.19,j%4?0x47616b:0x627574,glazed);
     b(u,11.441+height*.5,v-dv*.5,.394,height+.197,.221,finish);
     b(u,11.441+height*.5,v,.189,height,.064,brass);
     if(harbour||classic)curve(u+(u>110?.111:-.111),v,11.396+height*.51,dv*.5-.12,height*.444,porcelain,.133,8);
     else b(u,11.408+height*.687,v,.181,.077,dv,0xc6d6cd)
    }
   }
   for(let d of end){
    b(110.471,11.431+height*.5,d*15.713,11.242,height+.101,.241,finish);
    for(let j=-2;j<=2;j++)b(110.471+j*2.1,11.431+height*.5,d*15.847,1.751,height-.31,.101,0x57717b,glazed)
   }
   if(harbour)for(let j=-2;j<=2;j++){
    const v=j*5.119;
    curve(106.842,v,8.301,2.471,1.936,porcelain,.173,12);
    for(let d of end)pole(x(106.952),8.149,sz(v+d*2.494),.174,1.372,finish)
   }
   if(classic)for(let d of end){
    b(106.957,9.088,d*8.836,.284,2.74,10.668,0x903f2e);
    for(let j=0;j<3;j++){
     const v=d*(5.321+j*3.544);
     b(107.164,9.081,v,.161,2.342,2.724,0x29474c,glazed);
     curve(107.308,v,9.287,1.427,1.062,porcelain,.156)
    }
   }
  }
  // Portal frames connect the upper galleries to the stop. Lift shafts carry
  // the deck; the aisle along |x|=104 and the existing collisions remain clear.
  if('ABCDF'.includes(district)){
   for(let v of [-13.48,-9,-4.5,0,4.5,9,13.48]){
    b(107.011,9.311,v,.302,3.714,.342,trimTone);
    b(107.012,10.459,v,.547,.228,.582,brass);
    b(110.638,10.855,v,8.348,.235,.239,trimTone);
    if(abs(v)>2.7){
     b(106.813,9.143,v,.134,1.219,.138,ink);
     b(106.738,9.141,v,.069,1.014,.079,0xffda92,lit)
    }
   }
  }
  // Counter and visible cups on the platform side. This is a scenic kiosk.
  if(district!=='E'){
   b(107.42,8.939,-9,.537,2.566,3.262,trimTone);
   b(107.697,9.051,-9,.073,1.294,2.92,0x423b34);
   for(let y of [8.586,9.145]){
    b(107.822,y,-9,.293,.057,2.936,oiled);
    for(let k=-4;k<=4;k++){
     const v=k*.303-9;
     pole(x(107.818),y+.129,sz(v),.072,.198,k%2?porcelain:0xa37140);
     pole(x(107.818),y+.237,sz(v),.076,.039,brass)
    }
   }
   b(107.878,8.526,-9,.741,.073,3.217,porcelain);
   b(107.914,9.841,-9,.591,.074,3.418,ink);
   b(108.142,9.783,-9,.047,.057,3.227,0xffce85,lit);
   for(let k of [-1,1])pole(x(108.086),8.721,sz(-9+.643*k),.116,.316,0xa69f87)
  }
  // Belongings occupy different seats. Clear train envelope and boarding gaps.
  const v=[6,-6,12,-12][i%4];
  b(108.56,8.353,v,.313,.345,.491,tone);
  for(let t of [-1,1]){
   b(108.567,8.563,v+t*.094,.041,.117,.034,ink);
   b(108.726,8.353,v+t*.162,.02,.336,.029,brass)
  }
  b(108.567,8.636,v,.041,.041,.219,ink);
  pole(x(108.60),8.272,sz(v+.534),.067,.187,bone);
  pole(x(108.60),8.37,sz(v+.534),.074,.024,ink);
  // Parked city cycles are tucked inside the covered stands, off the walk.
  for(let k of [[-2,1],[-2,-1,2],[0,2],[-2,0,2],[1,2],[-2,0],[-2,-1,2],[0]][i]){
   const d=k*1.4+.18,Y=G-.059,paint=[0x537573,0xdd9b37,0x932f27,0xb7c5bc][(k+4+i)%4];
   if(allBuildings.some(p=>abs(p.x-x(96))<p.w*.5+1.4&&abs(p.z-sz(d))<p.d*.5+1))continue;
   for(let t of [-1,1]){
    const u=96+t*.549;
    draw(rim,x(u),Y+.336,sz(d),1,1,1,0x243133);
    for(let r=0;r<5;r++)link(u-.30*cos(r*pi/5),Y+.336-.30*sin(r*pi/5),d,u+.30*cos(r*pi/5),Y+.336+.30*sin(r*pi/5),d,.009,0xafbbb8)
   }
   const frame=[[95.451,.336],[95.85,.827],[96.31,.793],[95.96,.294],[95.451,.336]];
   for(let n=1;n<frame.length;n++)link(frame[n-1][0],Y+frame[n-1][1],d,frame[n][0],Y+frame[n][1],d,.053,paint);
   link(95.96,Y+.294,d,95.811,Y+.94,d,.05,ink);
   link(96.549,Y+.336,d,96.242,Y+1.019,d,.051,paint);
   b(96.242,Y+1.013,d,.05,.045,.61,ink);
   b(95.812,Y+.949,d,.269,.068,.163,ink);
   b(96.572,Y+.856,d,.241,.153,.318,steel)
  }
 }
 flush()
})();

// One cached atlas for the entrance, platform, and two-sided street signs.
// Build before the static instance stream and the collision-cell index.
// White pictograms on dark enamel and a narrow brass rim follow LQ-096/104.
const stationSigns=(()=>{
 const ink=0x182f37,bronze=0xc6a777,cream=0xeee6cb;
 const atlas=texture(2048,2048,()=>{}),ctx=atlas.image.getContext('2d');
 const labels=new Map(),pos=[],uv=[],idx=[],posts=[];
 const gold='#f2cd8a',white='#ffffef',face='#142f37';
 function badge(slot,a,type){
  const c=ctx;
  c.save();c.translate((slot%4)*512,Math.floor(slot/4)*128);
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const text=(txt,x,y,sz,w,col=white)=>{
   c.font='600 '+sz+'px "Microsoft YaHei",sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillStyle=col;c.fillText(txt,x,y,w)
  };
  const path=(pts,width,color)=>{
   c.lineWidth=width;c.lineCap=c.lineJoin='round';c.strokeStyle=color;c.beginPath();c.moveTo(...pts[0]);
   for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
   c.stroke()
  };
  const trainMark=(x,y)=>{
   c.save();c.translate(x,y);
   path([[-25,15],[-25,-24],[-17,-31],[17,-31],[25,-24],[25,15],[-25,15]],5,white);
   rect(-18,-21,36,18,white);rect(-16,4,6,6,gold);rect(10,4,6,6,gold);
   for(let s of [-1,1])path([[s*14,16],[s*22,29]],4,white);
   path([[-17,24],[17,24]],3,white);c.restore()
  };
  rect(0,0,512,128,face);rect(7,6,498,116,gold);rect(9,8,494,112,face);
  if(type==='left'||type==='right'){
   trainMark(52,63);
   text(a.id+'  '+a.name+'站',111,47,55,261);
   text('小火车  /  '+railEnglish[a.id],113,94,25,270,gold);
   const s=type==='right'?1:-1,u=441;
   path([[u-32*s,64],[u+32*s,64]],8,gold);
   path([[u+4*s,36],[u+32*s,64],[u+4*s,92]],8,gold)
  }else if(type==='canal'){
   // Facing east from the B exit, the lane at z=366 is on the left.
   path([[32,64],[93,64]],8,gold);path([[60,36],[32,64],[60,92]],8,gold);
   text('江南水镇',133,43,49,334);
   text('月洞门   /   临河街   /   石拱桥',135,95,24,338,gold)
  }else if(type==='hall'){
   trainMark(51,63);text('小火车入口',101,45,51,282);
   text(a.id+' '+a.name+'站   /   '+railEnglish[a.id],103,96,24,292,gold);
   rect(393,22,88,84,gold);text('F',410,64,61,56,face)
  }else if(type==='lift'){
   text('出站',28,60,54,146);text('EXIT',176,65,38,102,gold);
   text('电梯',323,62,48,132);path([[457,32],[457,92],[437,72]],6,gold);path([[457,92],[477,72]],6,gold)
  }else if(type==='next'){
   text('相邻站',28,44,37,145,gold);text('BOTH',31,89,28,120);
   const b=railNext(a),c=stops[(a.index+7)%8];
   text(c.id+' '+c.name+'站',177,38,38,291);
   text(b.id+' '+b.name+'站',177,90,38,291,gold)
  }else if(type==='board'){
   text('小火车',35,49,48,182);text('环湖线',35,96,26,154,gold);
   text('按 F 乘车',221,50,48,251);text('到站按 F 下车',224,96,24,250,gold)
  }else{
   rect(21,18,94,92,gold);c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=face;c.font='bold 74px Arial';c.fillText(a.id,67,67,72);
   text(a.name+'站',146,48,53,320);text(railEnglish[a.id]+' Station',147,96,26,327,gold)
  }
  c.restore()
 }
 function plate(a,type,x,y,z,w,h,angle){
  const key=(type==='lift'||type==='board'?'':a.id)+type;
  if(!labels.has(key)){
   const slot=labels.size;if(slot>=64)throw Error('Station atlas full');
   labels.set(key,slot);badge(slot,a,type)
  }
  const slot=labels.get(key),base=pos.length/3,ux=cos(angle)*w/2,uz=-sin(angle)*w/2;
  const startU=slot%4*512,startV=Math.floor(slot/4)*128;
  for(let j of [-1,1])for(let i of [-1,1]){
   pos.push(x+i*ux,y+j*h/2,z+i*uz);
   uv.push((startU+(i<0?3:509))/2048,1-(startV+(j<0?125:3))/2048)
  }
  idx.push(base,base+1,base+2,base+1,base+3,base+2)
 }
 // Arrow is projected onto each face's own horizontal axis. This avoids
 // mirrored instructions on the far side of a road or the opposite bank.
 function arrow(a,x,y,z,rot,dx,dz,w=3.04,h=.81){
  const right=dx*cos(rot)-dz*sin(rot)>0;
  plate(a,right?'right':'left',x,y,z,w,h,rot)
 }
 function street(a,x,z,angle,dx,dz,second=null){
  const y=G+3.28;
  if(solids.some(([u,v,w,h])=>abs(x-u)<w+.35&&abs(z-v)<h+.35))return;
  const extra=second?.946:0;
  pole(x,G+1.52+extra/2,z,.071,3.08+extra,ink);
  pole(x,G+.237,z,.149,.51,ink);
  for(let h of [.49,2.686,2.792])pole(x,G+h,z,.102,.056,bronze);
  box(x,y+.471+extra,z,3.232,.061,.266,ink,stone,angle);
  function board(dest,h,u,v){
   box(x,h,z,3.116,.886,.14,bronze,stone,angle);
   for(let r of [angle,angle+pi])arrow(dest,x+.081*sin(r),h,z+.081*cos(r),r,u,v)
  }
  board(a,y,dx,dz);
  if(second)board(second,y+extra,0,-dz);
  block(x,z,.23,.23,3.68+extra);posts.push([a.id,x,z,dx,dz])
 }
 for(let a of stops){
  const s=a.s,z=a.z,t=Math.sign(z),inward=-s*pi/2;
  // The signs align with the F trigger at |x|=108 and the existing doorway.
  plate(a,'hall',s*105.687,5.08,z,4.654,1.171,inward);
  if(a.id==='B'){
   // Use the top of the district totem. No new post in front of the exit.
   box(s*100.447,G+2.582,z,.171,.846,3.197,bronze);
   box(s*100.46,G+3.033,z,.303,.079,3.296,ink);
   plate(a,'canal',s*100.542,G+2.582,z,3.148,.798,-inward);
  }
  box(s*105.775,5.08,z,.131,1.238,4.74,bronze);
  box(s*105.775,5.641,z,.396,.073,4.93,ink);
  box(s*105.663,5.593,z,.057,.027,4.537,cream,lit);
  plate(a,'board',s*109.835,4.914,z,4.333,1.068,inward);
  plate(a,'station',s*106.453,9.70,z,5.36,1.312,inward);
  plate(a,'station',s*108.602,9.39,z,3.7,.912,-inward);
  plate(a,'lift',s*108.62,9.997,z+9*s,1.69,.383,-inward);
  // Wind screen with a next-stop sign and backlit underside at each bench.
  for(const k of [-1,1]){
   const at=z+k*6.45;
   box(s*108.154,9.402,at,.089,.669,2.57,ink);
   for(const q of [-1,1])box(s*108.154,10.01,at+q*.864,.052,.81,.053,bronze);
   box(s*108.18,9.049,at,.119,.031,2.508,cream,lit);
   plate(a,'next',s*108.214,9.402,at,2.496,.607,-inward);
   // Use the lower half of the existing district totem for the last turn.
   arrow(a,s*99.73,G+1.533,z+k*.189,k>0?0:pi,s,0,1.531,.429);
   // Flat brass inset pointing at the hall, across the tactile route.
   for(let q of [-1,1])beam([s*105.02,G+.019,z+k*2.642+q*.499],[s*105.66,G+.019,z+k*2.642],.058,.105,0xeec96a)
  }
  // Spans and |x|=104 are the actual transversals and longitudinal promenade.
  // Stay off the zebra crossings, the traffic lanes and the lift landings.
  for(const j of abs(z)>300?[300]:[58,178]){
   const approach=t*j,turn=Math.sign(z-approach);
   street(a,s*45.834,approach-8.74*t,0,s,0);
   street(a,s*155.21,approach-8.74*t,0,-s,0);
   street(a,s*98.04,approach+5.735*turn,pi/2,0,turn);
   street(a,s*110.09,approach+5.735*turn,pi/2,0,turn)
  }
  if(abs(z)<160&&t>0){
   const other=stops.find(q=>q.s===s&&q.z===-z);
   // Paired blades at the bridgehead, visible from the initial position,
   // and again at the turn onto the pedestrian station promenade.
   for(const u of [34.20,98.086])street(a,s*u,6.51,pi/2,0,t,other)
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setIndex(idx);
 const faces=mesh(scene,geometry,basic(0xffffff,{map:atlas}),0,0,0);
 faces.name='Rail wayfinding • entrance / route / directional signs';atlas.needsUpdate=true;
 flush();
 return {posts,faces,slots:labels.size}
})();

