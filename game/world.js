// Road, bridge and district geometry use the same coordinates as navigation.
const tileHolders=[];
function tile(cx,cz,range,fn){
 const o=group(scene);tileHolders.push({cx,cz,range,o});root=o;fn();flush();root=scene
}
function switchTiles(pos,high){
 for(let b of tileHolders)b.o.visible=Math.hypot(pos.x-b.cx,pos.z-b.cz)<(high?510:b.range);
}
function curveBox(x,z,w,d,color){box(x,G-.144,z,w,.224,d,color,pavers)}
// The arrival crossing stays clear. Both practice lanes share the same local road coordinates.
function parkingSpan(side){return side<0?-58:0}
function parkingApproach(x,z,side){return z===parkingSpan(side)&&x===40*side}
function roads(){
 for(let s of [-1,1]){
  box(s*123,G-.64,0,176,1.08,1110,0x76944e,meadow);
  box(s*302,G-.64,0,104,1.08,1110,0x799653,meadow);
  box(s*336,.09,0,7,2,1100,0x405943);
  for(let z=-550;z<550;z+=2){
   let u=bank(s,z+1),m=channel(z+1),left=m-9,right=m+9;
   for(let [a,b,c] of [[u,36,0x809352],[210,left,0x789858],[right,251,0x789351]]){
    box(s*(a+b)/2,G-.765,z+1,b-a+.04,1.37,2.013,c,meadow);
   }
   box(s*u,G-.71,z+1,.31,1.26,2.018,0x9e9480,quayStone);
   if(abs(z)>69)box(s*(u+1.33),G-.11,z+1,2.8,.125,2.04,0xccb799,pavers);
   for(let edge of [left,right])box(s*edge,G-.77,z+1,.34,1.38,2.025,0x767766,quayStone)
  }
  for(let a of avenues){
   let x=s*a;
   box(x,G-.046,0,9,.089,1040,road,asphalt);
   for(let side of [-1,1]){
    box(x+4.18*side,G+.005,0,.107,.011,1040,0xede7d1,enamel);
    for(let z=-520;z<520;z+=4)if(!spans.some(t=>abs(z+2-t)<9)){
     box(x+4.61*side,G+.021,z+2,.19,.093,3.96,0xb4ad9d);
     if(side>0&&!spans.some(t=>abs(z+2-t)<10.5))box(x,G+.007,z+2,.135,.011,1.85,0xe2b455,enamel)
    }
    curveBox(x+6.05*side,0,3.05,1040,0xd5ccba);
   }
  }
 }
 for(let z of spans){
  if(z===0){
   box(-126.75,G-.066,z,359.5,.139,9,road,asphalt);
   box(190,G-.066,z,233,.139,9,road,asphalt);
   for(let side of [-1,1])box(63.15+10.24*side,G+.019,0,.16,.026,8.95,white)
  }else box(0,G-.066,z,613,.139,9,road,asphalt);
  for(let s of [-1,1]){
   if(z===0){
    box(-126.75,G+.016,z+s*4.17,359.5,.011,.112,0xede7d1,enamel);
    box(190,G+.016,z+s*4.17,233,.011,.112,0xede7d1,enamel)
   }else box(0,G+.016,z+s*4.17,613,.011,.112,0xede7d1,enamel);
   if(z!==0&&z!==-58)curveBox(0,z+5.47*s,613,2,0xd5ccb9);
   else for(let t of [-1,1])curveBox(t*165.3,z+5.47*s,281.8,2,0xd5ccb9);
   for(let a of avenues){
    let x=s*a;
    box(x,G+.019,z,10.83,.016,10.83,road,asphalt);
    for(let side of [-1,1])for(let i=-3;i<=3;i++){
     box(x+i*1.13,G+.037,z+6.1*side,.55,.013,1.71,0xeeeadd,enamel);
     if(parkingApproach(x,z,side))continue;
     box(x+6.1*side,G+.037,z+i*1.13,1.71,.013,.55,0xeeeadd,enamel)
    }
   }
  }
  for(let i=-304;i<=304;i+=4)if((z!==0||i<46||i>74)&&!avenues.some(a=>abs(abs(i)-a)<9.4))box(i,G+.018,z,2.09,.011,.132,0xe5ba52,enamel);
  for(let mid of [0,channel(z),-channel(z)]){
   let w=mid?25:65;
   if(!mid&&(z===0||z===-58))continue;
   box(mid,G-.41,z,w,.71,12.9,0xc2b39a);
   for(let s of [-1,1]){
    for(let i=0;i<=w;i+=2)pole(mid-w/2+i,G+.52,z+s*6.4,.063,1.13,steel);
    for(let h of [.38,1.1])box(mid,G+h,z+s*6.4,w,.089,.11,iron);
    if(!mid){
     if(z===300||z===480){
      for(let a=-2;a<=2;a++){
       arcStrip(t=>[a*11+5.56*cos(t*pi),.06+1.07*sin(t*pi),z+s*6.54],22,.34,.3,creamStone);
       pole(a*11+5.5,.47,z+s*6.44,.64,1.43,creamStone)
      }
     }else if(z===-300||z===178){
      arcStrip(t=>[48*t-24,G+.35+8.6*sin(pi*t),z+s*6.52],60,.62,.54,z<0?0xaa4934:white);
      for(let j=-6;j<=6;j++)beam([j*3,G+.9,z+s*6.45],[j*3+2,G+.35+8.6*cos(pi*(j*3+2)/48),z+s*6.52],.063,.063,steel)
     }else for(let i=-2;i<=2;i++)pole(i*10,.38,z+s*5.95,.85,1.6,0xaa9d8a)
    }
   }
  }
 }
 for(let s of [-1,1])for(let t of [-1,1]){
  let x=s*160,z=t*523;box(x,G-.24,z,307,.267,4,0x899163);
  for(let j=0;j<27;j++)grove(s*(30+j*11),z+rand()*5,8+rand()*7,j%4===0)
 }
}
function quarters(){
 // Special structures around the central café and the main span.
 newBlock(7,63,0,14,17.5,'湖畔咖啡');quays();arches();
 for(let [idx,x,z,w,d,f] of [[3,-64,-17,19,16,5],[3,-89,-28,18,32,7],[3,-62,-35,18,16,5],[2,-68,27,30,35,5],[7,69,28,27,31,6]]){
  let co=stops[idx].color;
  newBlock(idx,x,z,w,d,'研发楼');facade(x,z,w,d,f,co,idx===3?2:1);
  if(idx===3&&x===-89)podium(x,z,w,d,f,co,2);
 }
 newBlock(6,70,-29,30,30,'红豆圆楼');rotunda(70,-29,14.6,5,0xc45135,true);
 let zs=[[337,387,443,512],[337,384,410,443,510],[91,137,215],[87,120,147,210,238],[335,384,413,445,506],[335,382,413,445,506],[24,83,114,148,208,238],[95,144,218]];
 for(let zone of stops){
  let {s,index:i,color,count}=zone,far=abs(zone.z)>255;
  let options=[];
  for(let a of [71,136,191,263])for(let k of zs[i]){
   if(i===6&&k===24&&a===71)continue;
   options.push([a,k])
  }
  if(i===6)options.push([92,239],[92,207],[93,84]);
  let left=count-zone.blocks.length;
  for(let j=0;j<left;j++){
   let [a,b]=options[Math.floor(j*options.length/left)],x=s*a,z=b*Math.sign(zone.z);
   let w=(a===136?23:a===71?30:33)-rand()*4,d=([2,7].includes(i)?37:b>490?18:22)-rand()*3;
   if(a>=90&&a<=93||a===71&&i===6&&(b===239||b===238||b===208||b===83))w=16;
   if(b===445&&a===71)x=s*59;
   let f=([5,3,7,6,4,6,7,5][i]+(j*7%4)-1),co=pick([color,color,0xe1c6a4,0xc88662]);
   if(i===1)co=0xe5e0d2;
   let nextSeed;
   if(i===4){
    // Preserve the same random stream for the next district's façades.
    const original=seed;
    for(let t=0;t<2*(Math.round(w/2.83)+Math.round(d/2.83));t++)rand();
    nextSeed=seed;seed=original;
    [x,z,w,d,f]=forestQuarter.layout[j];co=[0x825538,0x905f47,0x805041,0x8b5b45][j%4]
   }
   let id=newBlock(i,x,z,w,d,zone.title);
   tile(x,z,315,()=>{
    curveBox(x,z,w+7,d+7,0xc8bda7);
    if(j===1&&[0,5,7].includes(i)){rotunda(x,z,min(w,d)*.46,f,co,true)}
    else {
     facade(x,z,w,d,f,co,[3,4,6].includes(i)?2:1);
     if(i===4||i===1)podium(x,z,w,d,f,co,1);
     if(i===4){forestQuarter.finish(j);seed=nextSeed}
     if(i===0||i===5)podium(x,z,w,d,f,co,3);
     if(i===6&&j%6===3)podium(x,z,w,d,f,co,2);
     if(i===2||i===7)for(let n=1;n<=f;n++)box(x,G+3.55*n,z,w+1.1,.22,d+1.17,0xdde4df);
    }
    let facing=a<100?-s:a===136?s:-s;
    placard(id,x+facing*(w/2+.61),G+4.64,z,pi*.5*facing)
   });
  }
 }
}
function square(x,z){
 let r=7.4;
 pole(x,G+.21,z,r+.41,.51,creamStone,stone);pole(x,G+.48,z,r,.13,0x4599a0,glass);
 block(x,z,15.5,15.5,1.4);ringPath(x,G+.58,z,r,r,0xf2ecd6,.27);
 let g=group(scene,x,G+.49,z);streams.push(g);
 root=g;
 for(let i=0;i<20;i++){
  let a=i*pi*.1;
  arcStrip(t=>[(2.4+t*4)*cos(a),.12+2.34*sin(t*pi),(2.4+t*4)*sin(a)],13,.046,.046,0xb8e1ee,lit);
 }
 pole(0,1.7,0,.19,3.4,0xa7d8ea,lit);flush();root=scene
}
function gardens(){
 square(192,-375+21);square(-193,32);square(185,315);
 for(let s of [-1,1]){
  for(let n=-5;n<=5;n++){
   let z0=n*95;
   tile(132*s,z0,275,()=>{
    for(let a of [31,50,150,173,214,247,278,305]){
     for(let j=-4;j<=4;j++){
      let z=z0+j*10+(rand()-.5)*3;
      if(spans.some(t=>abs(z-t)<9)||abs(z)<68&&a<53||abs(z)>518)continue;
      let x=s*(a+rand()*1.4-.7);
      if(a===31)x=s*max(abs(x),bank(s,z)+3.54);
      if(allBuildings.some(b=>abs(x-b.x)<b.w/2+2.6&&abs(z-b.z)<b.d/2+2))continue;
      let h=4.7+rand()*5.2;
      if(j%2===0||a<52)laneTree(x,z,h,rand()<.31);
      else{
       for(let t=0;t<4;t++)draw(boughs,x+rand()*1.6,G+.49,z+t*.8,1.16,.67+rand()*.35,1.45,pick([0x618248,0x57703d,0x838d46]),crown)
      }
     }
    }
    for(let j=0;j<16;j++){
     let z=z0-46+j*6,m=bank(s,z);
     if(onSpan(z,-.7)||abs(z)<67)continue;
     let x=s*(m-.41);
     for(let k=0;k<3;k++)draw(leaf,x-s*rand(),.14,z+k*1.7,.34+rand(),.42+rand()*.44,.55+rand(),pick([0x9c9484,0x726b5e,0x918879]),stone,rand()*pi);
     for(let l=0;l<7;l++)beam([x,.27,z+rand()],[x+.42*rand(),.73+rand()*1.14,z+.71],.055,.062,0x899a56);
    }
    for(let j=0;j<4;j++)for(let a of [34,155,282]){
     let x=s*a,z=z0+j*23-33;if(onSpan(z,-2)||abs(z)<62&&a<40)continue;
     pole(x,G+3.4,z,.068,6.8,0x344141);box(x+s*.69,G+6.8,z,1.53,.085,.22,iron);box(x+s*1.2,G+6.71,z,.62,.08,.203,0xffdf9d,lit)
    }
   })
  }
 }
 // Sports courts on the quieter side of the lake.
 for(let [x,z] of [[-255,37],[259,33],[188,100],[-268,-25]]){
  if(allBuildings.some(b=>abs(x-b.x)<b.w/2+13&&abs(z-b.z)<b.d/2+20))continue;
  box(x,G-.03,z,20,.07,35,0x418573);box(x,G+.013,z,11,.04,24,0x437292);
  for(let s of [-1,1]){
   for(let a of [4.12,5.45])box(x+a*s,G+.046,z,.077,.01,24,white);
   for(let t of [6.4,12])box(x,G+.046,z+t*s,10.96,.01,.071,white)
  }
  box(x,G+.55,z,12,.89,.052,iron);box(x,G+1,z,12,.071,.071,white);block(x,z,12,.08,1.1)
 }
}
// Flush expansion joints at each bridge abutment and recessed storm
// grates. Use the existing stone batch, with no new collision surfaces.
function vergeHardware(){
 for(const z of spans)for(const dir of [-1,1]){
  const x=dir*(z===0||z===-58?23.56:31.7);
  for(const side of [-1,1]){
   const zz=z+side*2.16;
   box(x,G+.009,zz,.161,.009,4.02,0x2a3030);
   for(const offset of [-.069,.069])box(x+offset,G+.014,zz,.031,.011,4.02,0x88867c);
   for(let j=0;j<12;j++)box(x+.017*(j%2?1:-1),G+.018,zz-1.83+j*.33,.058,.009,.079,0x646361)
  }
 }
 for(const dir of [-1,1])for(const a of avenues)for(const side of [-1,1]){
  if(a===40&&side===dir)continue;
  for(let z=-487+17*side;z<510;z+=53){
   if(onSpan(z,-4))continue;
   let x=dir*a+side*4.369;
   box(x,G+.005,z,.261,.015,.76,0x242923);
   for(let j=-4;j<=4;j++)box(x,G+.017,z+.081*j,.259,.016,.025,0x686762)
  }
 }
}
roads();vergeHardware();flush();quarters();flush();gardens();flush();plantShore();


