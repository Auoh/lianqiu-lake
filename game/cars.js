const models=[
 {name:'享界 S9',mark:'STELATO',desc:'行政轿车',L:5.160,W:2.005,H:1.492,B:3.05,R:.3687,n:12,shade:1},
 {name:'问界 M9',mark:'AITO',desc:'大型 SUV',L:5.285,W:2.026,H:1.845,B:3.125,R:.397,n:10,shade:1},
 {name:'享界 S9T',mark:'STELATO',desc:'旅行车 · 环湖版',L:5.160,W:2.005,H:1.492,B:3.05,R:.3687,n:10,shade:3},
 {name:'智界 R7',mark:'LUXEED',desc:'轿跑 SUV',L:4.982,W:1.981,H:1.650,B:2.95,R:.383,n:5,shade:2}
];
const colorsCar=[['珍珠白',0xf5f4e8],['深海蓝',0x294867],['琥珀橙',0xf07c34],['仙踪绿',0x1c5046],['胭脂红',0x9e2037],['曜石黑',0x262737]];
const shellMaps=texture(512,256,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);for(let [p,col] of [[0,'#a6dbff'],[.34,'#d9eefe'],[.46,'#fff8ee'],[.49,'#f5f1df'],[.51,'#4a6478'],[.64,'#252e41'],[1,'#887c69']])g.addColorStop(p,col);c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<32;i++){let a=i*21,hh=rand()*44+3;c.fillStyle=i%3?'#495761':'#96acb7';c.fillRect(a,130-hh,rand()*20+5,hh+4)}c.fillStyle='#fff';c.fillRect(75,45,104,19);c.fillRect(323,66,113,12)});
shellMaps.mapping=T.EquirectangularReflectionMapping;
const finish=(col,m=.4,r=.24)=>paint(col,{roughness:r,metalness:m,envMap:shellMaps,envMapIntensity:1.15,side:T.DoubleSide});
const tire=paint(0x171d25,{roughness:.76}),chrome=finish(0xdce2e5,.78,.23),ink=finish(0x111925,.12,.36),windows=finish(0x283e54,.61,.12),dayLight=basic(0xe4ffff),tailLight=basic(0xef3928),black=basic(0x132237);
function line3(p,arr,width,m){let f=new T.CatmullRomCurve3(arr.map(a=>V(...a)));return mesh(p,new T.TubeGeometry(f,max(5,arr.length*2),width,5,false),m)}
function patch(p,rows,m){
 let pts=[],idx=[],w=rows[0].length;
 for(let i=0;i<rows.length;i++)for(let j=0;j<w;j++){pts.push(...rows[i][j]);if(i&&j){let k=i*w+j;idx.push(k-w-1,k-w,k,k-w-1,k,k-1)}}
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.setIndex(idx);geom.computeVertexNormals();return mesh(p,geom,m)
}
function part(p,x,y,z,w,h,d,m){let o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
function oval(p,x,y,z,w,h,d,m){let o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
function radial(p,x,y,z,r,h,m,axis='x',n=32){let o=mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z);if(axis==='x')o.rotation.z=pi/2;else if(axis==='z')o.rotation.x=pi/2;return o}
function wheel(p,x,y,z,r,n,s){
 const pivot=group(p,x,y,z),hub=group(pivot);
 let tread=mesh(hub,new T.TorusGeometry(r*.814,r*.185,12,40),tire);tread.rotation.y=pi/2;tread.scale.z=1.72;
 radial(hub,0,0,0,r*.756,.199,ink);radial(hub,s*.097,0,0,r*.716,.028,chrome);radial(hub,s*.116,0,0,r*.655,.022,black);
 for(let j=0;j<n;j++){
 let a=j*2*pi/n;let q=part(hub,s*.134,.37*r*cos(a),.37*r*sin(a),.015,r*.6,r*(n===5?.19:.097),chrome);q.rotation.x=a+.13;
 }
 radial(hub,s*.143,0,0,r*.203,.018,chrome);radial(hub,s*.159,0,0,r*.119,.016,ink);return {pivot,hub,z}
}
function smoothProfile(points,t){
 let i=1;while(i<points.length-1&&t>points[i][0])i++;
 let a=points[i-1],b=points[i],l=points[max(0,i-2)],r=points[min(points.length-1,i+1)],h=b[0]-a[0],f=clamp((t-a[0])/h,0,1);
 return a[1]+(b[1]-a[1])*f*f*(3-2*f)+(b[1]-l[1])/(b[0]-l[0])*h*f*(f-1)**2+(r[1]-a[1])/(r[0]-a[0])*h*f*f*(f-1)
}
const car=group();let garageModel=0,paintColor=0,wheels=[],shell,bodyMat,brakeMat;
const modelCache=new Map();
function assemble(id,color){
 garageModel=id;paintColor=color;
 carFloor.material.map=id===2?touringShadow:carShadow;
 carFloor.position.y=id===2?.004:.055;
 if(shell)shell.visible=false;
 if(modelCache.has(id)){let v=modelCache.get(id);shell=v.shell;wheels=v.wheels;bodyMat=v.bodyMat;brakeMat=v.brakeMat;shell.visible=true;bodyMat.color.set(colorsCar[color][1]);return}
 shell=group(car);wheels=[];bodyMat=finish(colorsCar[color][1],.34,.25);brakeMat=basic(0xe52826);
 if(id===1||id===3)return sculptCrossover(id);
 const a=models[id],{H,B,R}=a,W=a.W/2,L=a.L/2,suv=id===1,wagon=id===2,sport=id===3,boxy=suv||wagon,roof=suv?finish(0xc8c7bc):bodyMat;
 const slope=[
 [[-1,.629],[-.83,.692],[-.62,.788],[-.28,.969],[-.08,1],[.18,.954],[.55,.688],[.81,.625],[1,.518]],
 [[-1,.67],[-.916,.9],[-.806,.984],[-.42,.997],[.08,1],[.26,.966],[.545,.727],[.86,.69],[1,.606]],
 [[-1,.649],[-.917,.815],[-.772,.965],[-.44,.996],[-.08,1],[.19,.95],[.55,.701],[.79,.61],[1,.531]],
 [[-1,.637],[-.79,.731],[-.58,.838],[-.22,.986],[.01,1],[.23,.954],[.55,.713],[.82,.621],[1,.519]]][id];
 const start=boxy?-.944:-.77,end=.57;
 function profile(t){
 let z=L*t,ht=H*smoothProfile(slope,t),width=W*(1-.032*t*t-.105*Math.pow(abs(t),13)),mid=H*(.692-.03*t-.105*Math.pow(abs(t),10)),belt=min(ht-.024,mid);
 let dd=abs(abs(z)-B/2),base=suv?.227:.161;
 if(dd<R+.065)base=max(base,R+Math.sqrt(max(0,(R+.065)**2-dd**2)));
 let hi=max(ht,belt+.025),f=clamp((hi-belt)/.32,0,1);
 return {z,ht:hi,width,belt,base,top:width*(.841-f*(boxy?.143:.172))}
 }
 function cross(t,s){
 let {z,ht,width:w,belt:b,base:y,top}=profile(t),lo=max(y+.028,b-.113);
 return [[0,y,z],[s*w*.89,y,z],[s*w*.96,y+.05,z],[s*w*.987,y+(lo-y)*.55,z],[s*w,lo,z],[s*w*.992,b-.05,z],[s*w*.958,b-.007,z],[s*w*.934,b,z],[s*top,ht-(ht-b)*.13,z],[s*top*.84,ht-.012,z],[0,ht,z]]
 }
 let band=Array.from({length:111},(_,i)=>i/55-1);
 for(let s of [-1,1]){
 let rows=band.map(t=>cross(t,s));
 patch(shell,rows.map(row=>row.slice(0,8)),bodyMat);
 const ranges=[[-1,start,bodyMat],[start,boxy?-.79:-.28,windows],[boxy?-.79:-.28,suv?.248:.174,roof],[suv?.248:.174,end,windows],[end,1,bodyMat]];
 for(let [p,q,m] of ranges){
 let N=Math.ceil((q-p)*55),arr=Array.from({length:N+1},(_,j)=>cross(p+(q-p)*j/N,s));
 patch(shell,arr.map(b=>b.slice(7,9)),p>=start&&q<=end?windows:bodyMat);
 patch(shell,arr.map(b=>b.slice(8)),m)
 }
 const edge=(i,offset=.003)=>Array.from({length:32},(_,k)=>{let v=cross(start+(end-start)*k/31,s)[i];v[0]+=s*offset;return v});
 line3(shell,edge(7),.018,chrome);line3(shell,edge(8),.035,roof);
 for(let t of [start+.048,-.039,.52,...(boxy?[-.565]:[])]){
 let row=cross(t,s);line3(shell,[row[7],row[8]],t<-.8?.052:.035,t>-.44&&t<.15?ink:roof)
 }
 for(let t of [-.464,.04]){let {z,width,belt}=profile(t);part(shell,s*width*1.004,belt-.136,z,.022,.038,.192,chrome)}
 for(let t of [-.57,-.047,.446]){let {width,belt,z,base}=profile(t);line3(shell,[[s*width*.983,base+.09,z-.022],[s*width*1.002,belt-.12,z],[s*width*.968,belt-.03,z]],.006,ink)}
 line3(shell,[[s*.955,.23,-B/2+R+.086],[s*.992,.222,0],[s*.955,.23,B/2-R-.086]],.037,ink);
 for(let e of [-1,1]){
 let z=e*B/2;wheels.push(wheel(shell,s*(W-.111),R,z,R,a.n,s));
 let arr=Array.from({length:24},(_,i)=>[s*(W-.014),R+(R+.055)*sin(i*pi/23),z+(R+.055)*cos(i*pi/23)]);line3(shell,arr,suv||sport?.034:.023,suv||sport?ink:bodyMat);
 radial(shell,s*(W-.17),R,z,R+.035,.13,black)
 }
 let y=profile(.33).belt;part(shell,s*W,y+.064,.94,.221,.045,.093,ink);oval(shell,s*1.091,y+.105,.94,.129,.069,.107,bodyMat);
 if(boxy)line3(shell,[-.74,-.4,.08,.166].map(t=>{let b=profile(t);return[s*.642,b.ht+.022,b.z]}),.024,chrome)
 }
 for(let s of [-1,1]){
 let l=cross(s,-1),r=cross(s,1);patch(shell,[l.slice(1),r.slice(1)],bodyMat);
 let y=profile(s).belt;
 if(s>0){
 part(shell,0,.326,L+.009,1.32,.213,.022,ink);
 for(let j=0;j<3;j++)part(shell,0,.243+.064*j,L+.026,1.25,.013,.015,chrome);
 for(let a of [-1,1]){
  let yy=y-.079;line3(shell,[[a*.33,yy,L+.018],[a*.79,yy+.025,L+.017],[a*.88,yy+.077,L-.064],[a*.938,yy+.163,L-.32]],suv?.078:.055,ink);
  line3(shell,[[a*.33,yy+.025,L+.071],[a*.80,yy+.056,L+.071],[a*.883,yy+.11,L-.049],[a*.928,yy+.185,L-.31]],.019,dayLight);
  if(sport||suv){part(shell,a*.692,.535,L+.016,.238,.147,.028,ink);part(shell,a*.692,.532,L+.032,.165,.037,.02,dayLight)}
 }
 part(shell,0,y-.041,L+.021,.68,.018,.023,dayLight);
 }else{
 let lamp=y-.111;
 part(shell,0,lamp,-L-.015,1.641,.116,.032,ink);part(shell,0,lamp+.016,-L-.04,1.604,.042,.023,brakeMat);
 for(let a of [-1,1]){line3(shell,[[a*.55,lamp-.05,-L-.041],[a*.80,lamp-.037,-L-.046],[a*.903,lamp+.036,-L+.114],[a*.942,lamp+.111,-L+.281]],.044,brakeMat);part(shell,a*.68,.288,-L-.014,.228,.041,.025,tailLight)}
 part(shell,0,.194,-L,1.54,.119,.072,ink);
 let tex=texture(512,112,c=>{c.fillStyle='#11272d';c.fillRect(0,0,512,112);c.font='bold 75px Arial';c.textAlign='center';c.fillStyle='#fff6e4';c.fillText(a.mark+'  '+a.name.split(' ')[1],256,84,466)});
 mesh(shell,new T.PlaneGeometry(.605,.143),basic(0xffffff,{map:tex}),0,lamp-.239,-L-.045).rotation.y=pi;
 if(boxy||sport)part(shell,0,profile(-.826).ht-.012,-L*.862,1.59,.048,.28,roof);
 }}
 oval(shell,0,H+.016,.31,.168,.054,.095,ink);
 const roofPanel=Array.from({length:14},(_,j)=>{let t=(boxy?-.68:-.245)+(boxy?.788:.361)*j/13,v=profile(t);return [[-.586,v.ht-.003,v.z],[0,v.ht+.006,v.z],[.586,v.ht-.003,v.z]]});
 patch(shell,roofPanel,windows);
 modelCache.set(id,{shell,wheels,bodyMat,brakeMat})
}

// 2026 AITO M9 + Luxeed R7. Coordinates in metres, X driver's side, Z forward.
// Nominal dimensions: hima.auto/wenjie/m9-new/configuration/, hima.auto/zhijie/r7/configuration/
// R7 4982 longitudinal hard points follow the 2026 manual, p.362. Styling is an interpretation.
function sculptCrossover(id) {
 const a=models[id],M=id===1,L=a.L/2,W=a.W/2,{H,B,R}=a;
 const fz=M?1.628:L-.936,rz=fz-B,bottom=M?.232:.178,
   front=M?1.10:1.04,mid=M?-.102:-.083,rear=M?-1.315:-1.22,
   aft=M?-2.30:-1.855,fore=M?1.324:1.303;
 const roof=M?finish(0xc0bdb6,.53,.215):bodyMat,trimM=M?chrome:ink;
 const running=dayLight.clone();running.side=brakeMat.side=T.DoubleSide;
 const smoked=finish(0x111921,.35,.155),clear=finish(0x2c4553,.28,.124);
 clear.transparent=true;clear.depthWrite=false;clear.opacity=.37;clear.forceSinglePass=true;
 const privacy=clear.clone();privacy.color.set(0x102332);privacy.opacity=.64;privacy.forceSinglePass=true;
 const leather=paint(M?0xa06a52:0xd1bfa5,{roughness:.73,side:T.DoubleSide}),
 carbon=paint(0x15161a,{roughness:.75,side:T.DoubleSide}),brass=finish(0xab9c85,.65,.26),lens=finish(0x4b738e,.55,.16);
 bodyMat.roughness=.213;bodyMat.metalness=.41;
 const rimMetal=finish(0xb6bdc5,.72,.26),frost=finish(0x68859b,.45,.17);
 const groove=paint(0x12161b,{roughness:.8,side:T.DoubleSide});
 const amber=basic(M?0xffeac2:0x94dafa),facets=basic(M?0x8ac9db:0xbbdfef);
 const dye=paint(M?0x59392d:0x997863,{roughness:.61,side:T.DoubleSide});
 const hinges=[],sides=[1,-1],grid=(l,r,n,fn)=>Array.from({length:n+1},(_,i)=>fn(l+(r-l)*i/n,i));
 const path=M?[[-L,1.245],[-2.54,1.354],[-2.29,1.692],[-2.13,1.748],[-1.48,1.789],[-.49,1.802],[.108,1.776],[.39,1.718],[.75,1.563],[1.284,1.247],[1.612,1.211],[2.21,1.157],[2.482,1.113],[2.58,1.065],[L,.992]]
 :[[-L,1.022],[-2.354,1.105],[-2.185,1.13],[-1.741,1.303],[-1.08,1.512],[-.612,1.586],[-.245,1.603],[.115,1.58],[.398,1.516],[.731,1.391],[1.36,1.09],[1.815,1.021],[2.221,.926],[2.404,.856],[L,.785]];
 function section(z){
  let h=smoothProfile(path,z),b=min(h-.024,M?1.188-.014*z+.022*z*z/4:1.014-.057*z+.016*z*z);
  let dx=min(abs(z-rz),abs(z-fz)),w=W-.064*(z/L)**6-.031*Math.exp(-((z-.04)**2)/.9)+.011*Math.exp(-(dx*dx)/.25);
  let r=R+(M?.068:.055),bottomY=dx<r?R+Math.sqrt(max(0,r*r-dx*dx)):bottom;
  let tw=w-.117-(h-b)*(M?.192:.302);
  return {z,h,b,y:bottomY,w,tw}
 }
 function cross(z,s){
  const {h,b,y,w,tw}=section(z),d=b-y,k=h-b;
  const crown=Math.min(.173,d*.59),foot=Math.min(.12,d*.24);
  return [[s*(w-.097),y,z],[s*(w-.055),y+.01,z],[s*(w-.032),y+foot*.63,z],[s*(w-.033),y+foot*.87,z],[s*(w-.039),y+foot,z],[s*(w-.022),y+d*.53,z],[s*(w-.005),b-crown,z],[s*w,b-crown*.61,z],[s*(w-.006),b-crown*.45,z],[s*(w-.013),b-crown*.33,z],[s*(w-.043),b-.009,z],[s*(w-.063),b,z],
   [s*(w-.064),b+k*.072,z],[s*(tw+.037),h-k*.223,z],[s*tw,h-k*.102,z],[s*(tw-.022),h-k*.064,z],[s*(tw-.066),h-k*.04,z],[s*(tw-.164),h-k*.024,z],[s*tw*.53,h-k*.011,z],[s*tw*.218,h-k*.002,z],[0,h,z]]
 }
 // Bend the face around both front corners, including lenses, bezels and grille.
 function fold(x,y,z){
  const end=z>0?1:-1,m=clamp((abs(z)-L+.56)/.56,0,1),u=abs(x/W);
  const k=.081*u*u+.17*u**6+.091*u**18+max(0,.326-y)*.37+max(0,y-(end>0?(M?.88:.673):(M?1.11:.87)))*.52+.024*Math.exp(-(((y-.61)/.16)**2));
  return end*(abs(z)-k*m*m*(3-2*m))
 }
 function trimLine(p,points,r,m){if(points.length<2)return;return line3(p,points,r,m)}
 function arcPoints(l,r){let u=grid(l,r,Math.ceil((r-l)/.056),x=>x);
  for(let center of [rz,fz])for(let d of sides)for(let i=0;i<11;i++){
   const q=center+d*(R+(M?.068:.055)+.002-(i*.023)**2);
   if(q>l&&q<r)u.push(q)
  }
  return u.sort((x,y)=>x-y)
 }
 const seatY=M?.63:.527;
 function round(p,x,y,z,w,h,d,m,bevel=.2,tilt=0){
  const seg=max(w,h,d)<.395?3:5,core=.5/seg; 
  const g=new T.BoxGeometry(1,1,1,seg,seg,seg),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   let u=V().fromBufferAttribute(pos,i),a=u.clone().clampScalar(-core,core);
   u.sub(a).normalize().multiplyScalar(bevel).addScaledVector(a,(.5-bevel)/core);pos.setXYZ(i,u.x*w,u.y*h,u.z*d)
  }
  g.computeVertexNormals();const o=mesh(p,g,m,x,y,z);o.rotation.x=tilt;return o
 }
 for(const s of sides){
  const pieces=[[-L,rear],[rear,mid],[mid,front],[front,L]];
  for(let i=0;i<4;i++){
   const [l,r]=pieces[i],door=i===1||i===2,p=door?group(shell,s*(W-.083),.5,r-.027):shell;
   if(door){
    hinges.push({p,s,rear:i===1});p.name=(s===1?'Driver':'Passenger')+(i===1?' rear':' front');
   }
   const rows=arcPoints(l,r).map(z=>cross(z,s));
   patch(p,rows.map(row=>row.slice(0,12)),bodyMat);
   if(i>0){
    let cut=rows[0].slice(0,12).map(([x,y,z])=>[x+s*.002,y,z]);
    patch(p,[cut,cut.map(([x,y,z])=>[x-.084*s,y,z])],carbon);
    patch(p,[cut,cut.map(([x,y,z])=>[x,y,z+.005])],carbon)
   }
   if(door){
    const hz=l+.216,{w,b}=section(hz);
    const handle=s*(w+.015);
    round(p,s*w,b-.128,hz,.02,M?.046:.061,.213,smoked,.31);
    round(p,handle,b-.12,hz,.018,.028,.194,bodyMat,.33);
    round(p,handle+s*.007,b-.111,hz,.007,.006,.172,M?chrome:rimMetal,.2);
    trimLine(p,rows[0].slice(0,12).map(([x,y,z])=>[x+.003*s,y,z+.003]),.004,groove);
    patch(p,rows.map(row=>[row[0],row[11],[row[11][0]-.076*s,row[11][1]-.005,row[11][2]],[row[0][0]-.064*s,row[0][1],row[0][2]]].slice(1)),carbon);
    const cz=(l+r)*.5,dy=M?1.188:1.035;
    round(p,s*.868,dy-.23,cz,.082,.396,r-l-.108,leather,.12);
    round(p,s*.794,dy-.348,cz,.14,.073,.691,carbon);
    round(p,s*.808,dy-.103,cz+.113,.042,.021,.191,chrome);
    line3(p,[[s*.834,dy-.207,l+.132],[s*.807,dy-.197,cz],[s*.827,dy-.198,r-.105]],.006,brass);
    const g=section(r);line3(shell,[[s*.805,.342,r],[s*.859,g.b,r],[s*(g.tw-.02),g.h-.069,r]],i===1?.055:.031,carbon);
    if(i===2){
     line3(p,[[s*.887,dy-.053,r-.257],[s*.993,dy+.059,r-.234],[s*1.071,dy+.071,r-.234]],.035,ink);
     round(p,s*1.073,dy+.09,r-.228,.241,.118,.168,ink,.359);
     round(p,s*1.073,dy+.121,r-.207,.244,.076,.158,bodyMat,.36);
     round(p,s*1.08,dy+.096,r-.303,.193,.091,.024,lens,.398);
     line3(p,[[s*1.049,dy+.086,r-.118],[s*1.132,dy+.089,r-.128],[s*1.19,dy+.086,r-.194]],.005,dayLight)
    }
   }
   for(let [lo,hi,m] of [[-L,aft,bodyMat],[aft,fore,clear],[fore,L,bodyMat]]){
    const lb=max(lo,l),ub=min(hi,r);if(ub<=lb)continue;
    let rr=grid(lb,ub,Math.ceil((ub-lb)/.055),z=>cross(z,s));
    patch(p,rr.map(row=>row.slice(11,15)),m===clear&&ub<=mid?privacy:m);
    if(m===clear){
     for(let j of [11,14])trimLine(p,rr.map(row=>row[j]),j===14?.017:.011,trimM);
     trimLine(p,rr.map(row=>[row[11][0]+s*.004,row[11][1]+.012,row[11][2]]),.005,smoked);
     if(door&&i===1){
      const m1=section(mid-.038);
      round(p,s*(m1.w-.091),m1.b+.129,mid-.038,.022,.043,.044,smoked,.35);
      radial(p,s*(m1.w-.078),m1.b+.129,mid-.038,.012,.008,lens,'x',12)
     }
     for(let [z,w] of [[aft,.036],[rear,.036],[mid,.073],[front,.009],[fore,.035]]){
      if(z>=lb&&z<=ub){
       let c=cross(z,s);
       patch(p,grid(max(lb,z-w),min(ub,z+w),4,q=>cross(q,s).slice(11,15).map(([x,y,v])=>[x+.004*s,y,v+(z===rear||z===mid?-.145*(y-c[11][1]):0)])),z===fore?roof:smoked);
      }
     }
    }
   }
  }
  for(let [lo,hi,m] of [[-L,M?-2.505:-2.115,bodyMat],[M?-2.505:-2.115,M?-2.205:-.99,smoked],[M?-2.205:-.99,M?.431:.277,roof],[M?.431:.277,M?1.285:1.388,clear],[M?1.285:1.388,L,bodyMat]]){
   const rows=grid(lo,hi,Math.ceil((hi-lo)/.043),z=>cross(z,s));
   patch(shell,rows.map(r=>r.slice(14,17)),m===clear?roof:m);
   patch(shell,rows.map(r=>r.slice(16)),m===roof&&hi<=.44&&lo>=-2.206?smoked:m);
   if(m===clear)for(let i of [0,rows.length-1])trimLine(shell,rows[i].slice(16),.022,ink);
   if(m===roof&&M)line3(shell,rows.map(r=>[s*.635,r[20][1]+.016,r[20][2]]),.019,chrome);
  }
  const bonnet=M?1.318:1.405;
  // Shoulder reveal and satin sill sit on independent, load-bearing door sections.
  for(let {p,s:side,rear:back} of hinges.filter(q=>q.s===s)){
   const start=back?max(rear,rz+R+.08):mid,end=back?mid:min(front,fz-R-.08);
   const sill=grid(start+.014,end-.014,15,z=>[s*(section(z).w-.026),bottom+.118,z]);
   trimLine(p,sill,.008,M?chrome:rimMetal)
  }
  trimLine(shell,grid(bonnet,L-.027,13,z=>cross(z,s)[16]),.0033,ink);
  trimLine(shell,grid(rz+R+.063,fz-R-.063,24,z=>[s*(section(z).w-.024),bottom+.044,z]),.035,ink);
  trimLine(shell,grid(rz+R+.089,fz-R-.089,24,z=>[s*(section(z).w+.007),bottom+.055,z]),.009,trimM);
  for(let z of [fz,rz]){
   const r=R+(M?.069:.056),arc=[[s*(section(z-r).w-.011),bottom,z-r],...grid(0,pi,38,t=>[s*(section(z-r*cos(t)).w-.011),R+r*sin(t),z-r*cos(t)]),[s*(section(z+r).w-.011),bottom,z+r]];
   patch(shell,arc.map(([x,y,z])=>[[x,y,z],[x-s*.299,y,z]]),carbon);
   patch(shell,arc.map(([x,y,z])=>[[x,y,z],[x-s*.012,y,z],[x-s*.018,.259,z]]).map(row=>row.slice(1).map(([x,y,z])=>[s*.65,y,z])),carbon);
   trimLine(shell,arc,M?.015:.023,ink);
   const x=s*(M?.869:(z===fz?.85:.8515)),pivot=group(shell,x,R,z),hub=group(pivot);wheels.push({hub,pivot,z});
   const tyreShape=[[-.119,.69],[-.133,.795],[-.133,.876],[-.126,.94],[-.107,.99],[-.09,1],[-.06,1],[-.056,.982],[-.05,.982],[-.047,1],[.047,1],[.05,.982],[.056,.982],[.06,1],[.09,1],[.107,.99],[.126,.94],[.133,.876],[.133,.795],[.119,.69]];
   patch(hub,grid(0,2*pi,48,t=>tyreShape.map(([b,q])=>[b,R*q*sin(t),R*q*cos(t)])),carbon);
   radial(hub,0,0,0,.275,.146,groove);
   radial(hub,s*.081,0,0,.211,.016,rimMetal);
   radial(hub,s*.092,0,0,.133,.007,ink);
   radial(hub,s*.101,0,0,.106,.011,rimMetal);
   for(let t=0;t<16;t++){
    const q=t*pi/8;radial(hub,s*.091,.184*sin(q),.184*cos(q),.007,.004,groove,'x',6)
   }
   // Caliper remains on the upright while the ventilated disc turns.
   round(pivot,s*.097,.014,-.177,.044,.153,.068,M?brass:ink,.21);
   pack(pivot,false);
   const ring=(x,r,w,m)=>mesh(hub,new T.TorusGeometry(r,w,5,48),m,s*x,0,0).rotation.y=pi/2;
   ring(.126,.267,.009,chrome);ring(.13,.313,.002,tire);ring(.132,.286,.0022,groove);
   ring(.129,.347,.0017,groove);
   for(let j=0;j<a.n;j++){
    const t=j*pi*2/a.n;
    const blade=([r,center,width,crown])=>[-1,-.84,.87,1].map((f,i)=>{
     let u=t+center+f*width/r;
     return [s*(crown-(i===0||i===3?.009:0)),r*sin(u),r*cos(u)]
    });
    patch(hub,(M?[[.055,0,.009,.144],[.159,.042,.008,.149],[.267,.071,.011,.133]]:
      [[.055,0,.025,.14],[.133,.051,.03,.149],[.233,.164,.047,.132],[.264,.206,.044,.133]]).map(blade),M?rimMetal:ink)
   }
   for(let j=0;j<a.n;j++)for(const k of sides){
    const t=j*pi*2/a.n;
    patch(hub,[[.049,0,.019,.133],[.105,.125,.012,.146],[.201,M?.115:.212,M?.013:.025,.135],[.27,M?.107:.231,M?.009:.04,.124]].map(([r,q,w,h])=>[-1.1,-1,.84,1].map((l,i)=>{
     let u=t+k*q+w*l/r;return [s*(h-(i===0||i===3?.011:0)),r*sin(u),r*cos(u)]
    })),chrome)
   }
   radial(hub,s*.136,0,0,.068,.019,chrome);radial(hub,s*.15,0,0,.039,.013,ink);
   for(const dir of sides){
    const points=M?[[.158,dir*.006,-.022],[.158,dir*.02,0],[.158,dir*.006,.022]]:[[.158,dir*.02,-.017],[.158,dir*.003,0],[.158,dir*.02,.017]];
    trimLine(hub,points.map(([x,y,z])=>[x*s,y,z]),.003,chrome)
   }
   for(let j=0;j<5;j++)radial(hub,s*.149,.052*sin(1.257*j),.052*cos(1.257*j),.006,.007,ink,'x',7);
  }
 }

 // Fascia, wing lights and tail. Curved across their full width at batching time.
 for(let end of sides){
  const z=end*L,f=end>0;
  const h=M?(f?.942:1.097):(f?.743:.962),light=f?running:brakeMat;
  const ext=(u,y,d)=>[u,y,end*(L+d)];
  for(let s of sides){
   const p=cross(z,s);
   patch(shell,grid(0,1,22,t=>p.slice(1,15).map(([x,y,z])=>[x*t,y,z])),bodyMat);
   const top=p[14][1];
   patch(shell,grid(0,1,16,t=>[[p[14][0]*t,top,z],[p[14][0]*t,section(z).h,z]]),bodyMat);
   const wing=(f?(M?.361:.447):.426),yAt=u=>h+(f?.052:.034)*(u/.95)**2;
   let lo=(u,i)=>yAt(u)-(u<wing?.039:(M?(f?.185:.151):(f?.105:.093))*min(1,.25+(u-wing)*5.97,.30+(.967-u)*4.5));
   const us=[0,.19,wing-.006,wing,...grid(wing+.011,.925,28,x=>x)];
   patch(shell,us.map((u,i)=>[ext(s*u,lo(u,i),.016),ext(s*u,yAt(u)+.024,.016)]),smoked);
   patch(shell,us.map(u=>[ext(s*u,yAt(u)-.013,.027),ext(s*u,yAt(u)+(f?.006:.009),.027)]),light);
   trimLine(shell,us.slice(3).map(u=>ext(s*u,lo(u)+.009,.026)),f?.004:.007,f?chrome:light);
   if(M&&f){
    trimLine(shell,us.map(u=>ext(s*u,yAt(u)+.023,.028)),.0072,chrome);
    patch(shell,us.slice(0,4).map(u=>[ext(s*u,yAt(u)-.027,.031),ext(s*u,yAt(u)-.018,.031)]),facets)
   }
   if(!f){
    const trail=grid(wing+.043,.916,26,u=>u);
    for(let j=1;j<trail.length;j++){
     const a=trail[j-1],b=trail[j]-.004;
     patch(shell,[a,b].map(u=>[ext(s*u,lo(u)+.015,.033),ext(s*(u+.016),yAt(u)-.034,.033)]),j%4===0?brakeMat:tailLight)
    }
   }
   for(let j=0;j<(M?18:11);j++){
    let u=wing+.046+j*(.86-wing)/(M?18:11);
    if(f&&u<.706)continue;
    patch(shell,[-.006,.006].map(t=>[ext(s*(u+t),lo(u)+.023,.027),ext(s*(u+t),yAt(u)-.033,.027)]),f?lens:light)
   }
   if(f){
    for(let j=0;j<(M?4:3);j++){
     let u=(M?.448:.54)+j*(M?.073:.068),cy=yAt(u)-(M?.078:.052);
     round(shell,s*u,cy,z+.021,M?.068:.05,M?.06:.034,.02,lens,.327);
     part(shell,s*u,cy+.008,z+.035,M?.044:.039,.011,.006,dayLight);
     radial(shell,s*u,cy-.009,z+.036,M?.018:.011,.006,frost,'z',12);
     part(shell,s*u-.004,cy-.006,z+.041,.014,.006,.006,facets);
    }
    if(!M){
     for(let k=0;k<32;k++){
      const u=.487+.013*k,h1=lo(u)-.009;
      patch(shell,[[s*u,h1],[s*(u+.008),h1]].map(([x,y])=>[ext(x,y,.029),ext(x,y+.009,.029)]),facets)
     }
     for(let k=0;k<6;k++)for(let j=0;j<3;j++){
      const u=.73+k*.023;
      part(shell,s*u,lo(u)-.04-j*.018,z+.023,.011,.006,.006,chrome)
     }
    }
    if(!M){
     patch(shell,[[.719,.665,.14],[.779,.598,.083],[.814,.451,.008]].map(([x,y,w])=>[ext(s*x,y,.009),ext(s*(x+w),y,.009)]),ink);
     trimLine(shell,[ext(s*.806,.666,.015),ext(s*.832,.578,.015),ext(s*.821,.505,.015)],.009,dayLight)
    }
    patch(shell,grid(0,.851,22,u=>grid(0,1,6,t=>ext(s*u,bottom+.064+.079*(u/.851)**8+t*((M?.282:.244)-.139*(u/.851)**7),.018))),ink);
    if(M){
     // Inlaid chrome diamond mesh follows the bumper's bend when batched.
     for(let col=0;col<12;col++)for(let row=0;row<4;row++){
      const q=.031+.063*col,cy=bottom+.096+row*.068;
      if(row>2&&q>.69)continue;
      patch(shell,[[0,1],[1,0],[0,-1],[-1,0],[0,1]].map(([x,y])=>
       [ext(s*(q+.031*x),cy+.033*y,.026),ext(s*(q+.026*x),cy+.028*y,.031)]),rimMetal)
     }
     trimLine(shell,grid(0,.83,24,u=>ext(u*s,bottom+.349-.132*(u/.847)**7,.028)),.008,chrome);
     trimLine(shell,grid(0,.835,24,u=>ext(u*s,bottom+.067+.075*(u/.85)**8,.026)),.012,chrome);
     trimLine(shell,[[.83,.234],[.846,.218],[.851,.166],[.835,.136]].map(([x,y])=>ext(x*s,bottom+y,.028)),.009,chrome)
    }else for(let j=0;j<4;j++){
     let y=bottom+.088+j*.05;trimLine(shell,grid(0,.735-j*.021,12,u=>ext(s*u,y,.024)),.006,carbon)
    }
   }else{
    trimLine(shell,grid(.54,.865,10,u=>ext(s*u,bottom+.216+.034*u*u,.012)),.012,tailLight)
   }
   patch(shell,grid(0,.933,22,u=>[ext(s*u,bottom+.014,.014),ext(s*u,bottom+.085,.014)]),ink);
   if(!f){
    trimLine(shell,[ext(s*.89,h-.066,.024),ext(s*.836,h-.261,.011),ext(s*.781,h-.504,.016),ext(s*.681,h-.572,.014),ext(s*.443,h-.572,.026),ext(s*.201,h-.572,.025),ext(0,h-.572,.02)],.004,ink);
    trimLine(shell,grid(0,.79,12,u=>ext(s*u,bottom+.232,.017)),.004,chrome);
   }
   trimLine(shell,grid(0,.912,18,u=>ext(s*u,bottom+.049,.023)),.009,chrome)
  }
  let py=f?(M?.512:.458):(M?.669:.589);
  part(shell,0,py,z+.047*end,.489,.152,.022,ink);
  let map=texture(512,148,(c,w,h)=>{c.fillStyle='#111821';c.fillRect(0,0,w,h);c.textAlign='center';c.font='500 96px Arial';c.fillStyle='#fafbff';c.fillText(M?'问界 M9':'智界 R7',256,108,437)});
  let tag=mesh(shell,new T.PlaneGeometry(.462,.132),basic(0xffffff,{map}),0,py,z+.063*end);tag.rotation.y=f?0:pi
 }
 const spZ=M?-2.253:-2.379,spY=section(spZ).h;
 round(shell,0,spY+.008,spZ-.025,1.566,.052,M?.269:.119,ink,.218);
 part(shell,0,spY-.005,spZ-(M?.16:.085),.568,.018,.027,brakeMat);
 // The fairing meets the local windshield profile instead of a constant roof height.
 const pod=M?.273:.162;
 patch(shell,grid(pod-.242,pod+.132,12,z=>{
  const top=Math.min(H-.049,section(z).h+.002),half=.17-.03*((z-pod)/.242)**2;
  return [[-half-.021,top-.017,z],[-half,top+.001,z],[-half*.86,H-.062,z],
   [half*.86,H-.062,z],[half,top+.001,z],[half+.021,top-.017,z]]
 }),roof);
 round(shell,0,H-.046,pod,.366,.089,.184,roof,.38,.155);
 round(shell,0,H-.057,pod+.077,.263,.055,.051,ink,.346);
 part(shell,0,H-.057,pod+.105,.16,.011,.004,lens);
 // Separate raised badges. The R7 has a hollow X, not an AITO enamel face.
 function badge(x,y,z,rx,scale){
  const g=group(shell,x,y,z);g.scale.setScalar(scale);g.rotation.x=rx;
  g.name=M?'AITO · fluted shield':'LUXEED · open X';
  const w=M?.036:.044,h=M?.054:.049;
  const outline=[[0,h],[w,h*.69],[w,-h*.69],[0,-h],[-w,-h*.69],[-w,h*.69],[0,h]];
  patch(g,outline.map(([x,y])=>[[x,y,0],[x,y,.005],[x*.91,y*.93,.006],[x*.886,y*.904,.005],[x*.887,y*.906,.001]]),chrome);
  if(M){
   patch(g,outline.map(([x,y])=>[[x*.91,y*.93,.0025],[0,0,.0025]]),smoked);
   for(const d of sides)for(let k=-4;k<=4;k++){
    const ax=k*w*.19;
    patch(g,[0,1].map(r=>[-1,0,1].map(t=>[ax+t*.00255,d*(.009+r*(.86*h-.009-.4*abs(ax))),.0055-.0017*abs(t)])),chrome)
   }
   const text=texture(512,122,(c,w,h)=>{c.fillStyle='#102134';c.fillRect(0,0,w,h);c.fillStyle='#eff4fe';c.textAlign='center';c.font='bold 105px Arial';c.fillText('A I T O',w/2,98,w*.97)});
   mesh(g,new T.PlaneGeometry(w*1.78,.016),basic(0xffffff,{map:text}),0,0,.006)
  }else{
   for(const d of sides)for(const side of sides){
    patch(g,[[.006,.002,.006],[.021,.012,.006],[.033,.026,.004],[.039,.033,.002]].map(([x,y,w])=>
     [-1,-.72,.55,1].map((r,i)=>[side*x,d*(y+w*r),i===0||i===3?.004:.007])),chrome)
   }
   patch(g,[[0,.006],[.009,0],[0,-.006],[-.009,0],[0,.006]].map(([x,y])=>[[x,y,.006],[0,0,.008]]),chrome)
  }
  pack(g,false);return g
 }
 const hood=L-.201,top=section(hood).h;
 const bonnetBadge=badge(0,top+.002,fold(0,top,hood),-1.57+Math.atan((section(hood-.02).h-section(hood+.02).h)/.04),1.14);
 // Recessed tailgate lettering follows the actual curved hatch, one stroke at a time.
 const glyph={A:[[[0,0],[.49,1],[1,0]],[[.23,.4],[.77,.4]]],I:[[[.5,0],[.5,1]]],T:[[[0,1],[1,1]],[[.5,0],[.5,1]]],
  O:[[[.18,0],[.82,0],[1,.18],[1,.82],[.82,1],[.18,1],[0,.82],[0,.18],[.18,0]]],
  L:[[[0,1],[0,0],[1,0]]],U:[[[0,1],[0,.17],[.17,0],[.83,0],[1,.17],[1,1]]],
  X:[[[0,0],[1,1]],[[0,1],[1,0]]],E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.48],[.88,.48]]],
  D:[[[0,1],[.74,1],[1,.78],[1,.2],[.74,0],[0,0],[0,1]]]};
 for(const [i,k] of [...a.mark].entries()){
  const cx=(i-(a.mark.length-1)*.5)*(M?.095:.081);
  for(const pts of glyph[k])for(let j=1;j<pts.length;j++){
   const [x0,y0]=pts[j-1],[x1,y1]=pts[j],dx=(x1-x0)*.052,dy=(y1-y0)*.036,r=Math.hypot(dx,dy);
   const o=part(shell,-cx-(x1+x0-1)*.026,(M?1.183:1.008)+(y0+y1-1)*.018,-L-.008,r+.003,.006,.009,chrome);
   o.rotation.z=Math.atan2(dy,-dx)
  }
 }
 const tailNames=texture(1024,100,(c,w,h)=>{
  c.fillStyle='#e1e3e6';c.font='bold 80px "Microsoft YaHei",sans-serif';
  c.fillText(M?'赛力斯':'奇瑞汽车',8,83);c.textAlign='right';c.fillText(M?'问界 M9':'智界 R7',w-8,83)
 });
 const lettering=basic(0xeaeef1,{map:tailNames,alphaTest:.5});
 for(const d of sides){
  const g=new T.PlaneGeometry(.257,.047,8,1),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*.423+(d<0?.577:0));
  const o=mesh(shell,g,lettering,.607*d,M?.637:.581,-L-.008);o.rotation.y=pi
 }
 const steeringBadge=badge(.414,seatY+.393,.518,0,.457);steeringBadge.rotation.y=pi;
 const shelf=seatY+.393;
 part(shell,0,bottom+.038,0,1.723,.122,3.283,carbon);
 for(let s of sides){
  for(let z of [.223,M?-.856:-.804,...(M?[-1.765]:[])]){
   round(shell,s*.414,seatY-.127,z,.533,.194,.533,carbon);
   round(shell,s*.414,seatY-.04,z,.526,.119,.526,leather,.22,-.054);
   round(shell,s*.414,seatY+.234,z-.245,.499,.566,.136,leather,.225,-.168);
   round(shell,s*.414,seatY+.587,z-.297,.281,.194,.134,leather,.345,-.117);
   if(z>-.95){
    for(const k of sides){
     radial(shell,s*.414+k*.073,seatY+.497,z-.287,.009,.099,chrome,'y',10);
     trimLine(shell,[[s*.414+k*.18,seatY+.074,z-.159],[s*.414+k*.167,seatY+.28,z-.101],[s*.414+k*.147,seatY+.481,z-.106]],.004,dye)
    }
    for(let j=0;j<5;j++)round(shell,s*.414,seatY+.125+j*.069,z-.091-j*.009,.31,.075,.065,leather,.18,-.157)
   }
   for(let k of sides)round(shell,s*.414+k*.205,seatY+.222,z-.161,.087,.47,.091,leather,.245,-.168)
  }
 }
 round(shell,0,shelf-.102,.967,1.734,.24,.517,carbon,.115);
 round(shell,0,seatY+.014,.202,.279,.302,1.529,leather,.105);
 round(shell,0,seatY+.16,.22,.286,.057,.586,carbon);
 // Two inclined phone pads, twin cup wells, and an illuminated dash reveal.
 for(const s of sides){
  round(shell,s*.067,seatY+.192,.321,.119,.013,.211,groove,.097,-.149);
  part(shell,s*.067,seatY+.205,.352,.019,.004,.016,amber);
  radial(shell,s*.063,seatY+.193,.067,.058,.013,rimMetal,'y',20);
  radial(shell,s*.063,seatY+.201,.067,.051,.008,groove,'y',20);
  for(let j=0;j<6;j++)part(shell,s*(.611+.025*j),shelf-.059,.719,.009,.036,.051,groove)
 }
 trimLine(shell,[[-.791,shelf-.043,.703],[-.24,shelf-.046,.68],[.4,shelf-.048,.677],[.791,shelf-.043,.703]],.004,amber);
 const screen=texture(640,300,(c,w,h)=>{
  c.fillStyle='#13283b';c.fillRect(0,0,w,h);c.fillStyle='#294556';c.fillRect(18,18,248,264);c.fillStyle='#47665e';c.fillRect(288,23,336,254);
  c.fillStyle='#f7f1e1';c.font='42px Arial';c.fillText(a.mark,53,128);c.font='24px Arial';c.fillText('24°     AUTO',53,193);
  c.fillStyle='#7adaef';for(let j=0;j<10;j++)c.fillRect(307+30*j,84+47*sin(j*.712),33,7);
 });
 const scr=basic(0xffffff,{map:screen});
 for(let [x,y,z,w,h] of [[0,shelf+.039,.68,.371,.193],[.414,shelf+.045,.835,.313,.107],...(M?[[-.452,shelf+.021,.736,.377,.173]]:[])]){
  round(shell,x,y,z,w+.02,h+.02,.029,ink,.087,-.081);
  mesh(shell,new T.PlaneGeometry(w,h),scr,x,y,z-.018).rotation.set(.081,pi,0)
 }
 const helm=group(shell,.414,shelf,.566);
 mesh(helm,new T.TorusGeometry(.172,.019,8,42),carbon);
 round(helm,0,0,0,.163,.108,.065,carbon,.236);
 for(let s of sides)trimLine(helm,[[0,0,0],[s*.115,-.017,0],[s*.16,-.012,0]],.023,ink);
 for(const s of sides){
  round(helm,.108*s,.011,0,.056,.055,.03,ink,.18);
  radial(helm,.108*s,.016,-.014,.012,.008,rimMetal,'z',12)
 }
 pack(helm,false);helm.rotation.x=-.199;
 helm.add(steeringBadge);steeringBadge.position.set(0,0,-.044);
 // Batch by material and articulation so trim detail stays cheap while driving.
 function pack(p,bend,offset=false){
  const bins=new Map(),point=V(),normal=V(),mat=new T.Matrix3();
  for(const o of [...p.children]){
   if(!o.isMesh)continue;
   let m=o.material,bin=bins.get(m);
   if(!bin)bins.set(m,bin={xyz:[],n:[],uv:[],ix:[]});
   let g=o.geometry,{position:v,normal:n,uv}=g.attributes,base=bin.xyz.length/3;
   o.updateMatrix();mat.getNormalMatrix(o.matrix);
   for(let i=0;i<v.count;i++){
    point.fromBufferAttribute(v,i).applyMatrix4(o.matrix);normal.fromBufferAttribute(n,i).applyMatrix3(mat).normalize();
    if(bend&&abs(point.z)>L-.56){
     const {x,y,z}=point,u=fold(x,y,z),q=.0002;
     let nx=(fold(x+q,y,z)-u)/q,ny=(fold(x,y+q,z)-u)/q,nz=(fold(x,y,z+q)-u)/q;
     normal.z/=max(.035,nz);normal.x-=normal.z*nx;normal.y-=normal.z*ny;normal.normalize();point.z=u
    }
    if(offset)point.sub(p.position);
    bin.xyz.push(point.x,point.y,point.z);bin.n.push(normal.x,normal.y,normal.z);
    bin.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0)
   }
   if(g.index)for(let i of g.index.array)bin.ix.push(base+i);
   else for(let i=0;i<v.count;i++)bin.ix.push(base+i);
   p.remove(o);if(g!==cube&&g!==sphere)g.dispose()
  }
  for(let [m,b] of bins){
   const g=new T.BufferGeometry();
   for(let [key,list,k] of [['position',b.xyz,3],['normal',b.n,3],['uv',b.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(list,k));
   g.setIndex(b.ix);mesh(p,g,m)
  }
 }
 for(let {p} of hinges)pack(p,false,true);
 for(let w of wheels)pack(w.hub,false);
 pack(shell,true);
 function setDoor(open,side=1,rear=false){
  const door=hinges.find(h=>h.s===side&&h.rear===!!rear);
  if(door)door.p.rotation.y=-side*clamp(open,0,1)*(rear?1.047:1.157)
 }
 function getGrip(i){
  const back=i>=2,s=i%2?-1:1,d=hinges.find(h=>h.s===s&&h.rear===back);
  const z=(back?rear:mid)+.216,{w,b}=section(z);
  return d.p.localToWorld(V(s*(w+.015),b-.121,z).sub(d.p.position))
 }
 modelCache.set(id,{shell,wheels,bodyMat,brakeMat,hinges,setDoor,getGrip,helm,bonnetBadge,steeringBadge})
}
