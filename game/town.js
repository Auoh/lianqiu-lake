const G=ground,group=(parent=scene,x=0,y=0,z=0)=>{let obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj};
const basic=(color,opts={})=>new T.MeshBasicMaterial({color,...opts}),paint=(color,opts={})=>new T.MeshStandardMaterial({color,...opts});
function mesh(p,g,m,x=0,y=0,z=0){let obj=new T.Mesh(g,m);obj.position.set(x,y,z);p.add(obj);return obj}
function texture(w,h,fn){let cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function sign(str,x,y,z,w,h,rot,bg='#0d635f',fg='#fff8d5'){
 let map=texture(w<3?256:768,w<3?128:192,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(12,12,W-24,H-24);c.fillStyle=fg;c.font='bold 91px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,W/2,H/2+6,W-68)});
 let o=mesh(root,new T.PlaneGeometry(w,h),basic(0xffffff,{map}),x,y,z);o.rotation.y=rot;o.userData.plate={str,bg,fg};return o
}
function block(x,z,w,d,h){solids.push([x,z,w*.5,d*.5,h])}
const green=0x176656,pavement=0xe8d9ba,road=0x50565a,coral=0xd95335,wood=0xa16136;
for(let s of [-1,1]){
 curveBox(s*42,-14,36,106,pavement);
 for(let i=-83;i<=72;i+=2){
 if(spans.some(t=>abs(i-t)<8)||abs(i-26)<20||abs(i+28)<16)continue;
 pole(s*24.25,G+.56,i,.061,1.12,iron);
 for(let y of [.44,1.06])box(s*24.25,G+y,i,.09,.083,2.02,iron);
 }
 for(let z of [-75,-48,-34,-20,-10,11,22,33,46]){
 let x=s*25.3;pole(x,G+2.25,z,.075,4.5,iron);pole(x,G+.45,z,.16,.91,iron);pole(x,G+4.62,z,.24,.52,0xffefb3,lit);pole(x,G+4.94,z,.36,.15,iron);pole(x,G+4.27,z,.27,.18,iron);block(x,z,.35,.35,5.1);
 }
 for(let z of [-73,-47,-40,-24,-16,-10,10,19,28,46,68])for(let x of [32,49]){
 // Preserve the café entrance and the crosswalk. The event replaces only the east-side planter bays.
 if(s>0&&((x===49&&z>=-40&&z<=28)||(x===32&&z>=-16&&z<=-10)))continue;
 let xx=x*s;box(xx,G+.171,z,2.67,.342,2.97,0x89654b,fired);box(xx,G+.357,z,2.58,.075,2.86,0x50432c);
 box(xx,G+.051,z,2.73,.102,3.03,0x534a39);
 for(let t of [-1,1]){
  box(xx+1.323*t,G+.38,z,.115,.083,3.077,0xb8a48a,pavers);
  box(xx,G+.38,z+1.488*t,2.545,.083,.11,0xb8a48a,pavers)
 }
 block(xx,z,2.7,3,1.4);tree(xx,z,5.5+rand()*3.4,rand()<.48);
 for(let q=0;q<19;q++){let dx=xx+rand()*2.3,dz=z+rand()*2.7-1.35;draw(boughs,dx-1.15,G+.6,dz,.391,.36,.381,pick([0x456638,0x587036,0x708042]),crown,q);flowerCluster(dx-1.15,G+.875+.057*sin(q*7),dz,.116,pick([0xffedc2,0xf77a46,0xffc542]),q+z*.15)}
 }
 for(let z of [-72,-49,-38,-27,-15,-8,8,16,23,30,48,69]){if(s>0&&z===-15)continue;let x=s*27.2;
 for(let a of [-1,1])box(x,G+.24,z+a*.81,.61,.48,.083,iron);
 for(let i=-2;i<3;i++)box(x+i*.134,G+.54,z,.117,.061,2.1,i%2?0x8f5435:0xa36139,timber);
 for(let side of [-1,1]){
  box(x+s*.32,G+.728,z+side*.78,.066,.594,.069,iron);
  box(x,G+.052,z+side*.81,.64,.058,.13,0x262d2b);
  for(let k of [-2,0,2])pole(x+k*.134,G+.573,z+side*.81,.012,.01,0x8c8a78);
 }
 for(let j=0;j<3;j++)box(x+s*.32,G+.71+j*.144,z,.081,.12,2.12,j===1?0x8d5938:0xa46138,timber);
 block(x,z,.76,2.17,1.12)}
}
for(let z of [0,-58]){
 box(0,G-.465,z,48, .86,13.4,0xe3d9be);

 for(let side of [-1,1]){
 let zz=z+6.58*side;
 box(0,G-.075,z+side*5.53,49,.14,2.25,0xc1b8a7,pavers);
 box(0,G+.005,z+side*4.56,48.6,.037,.185,0x887f71);
 box(0,G+.007,z+side*6.48,48.6,.042,.205,0x8f887b);
 for(let u=-22;u<=22;u+=4){
  box(u,G+.005,z+side*5.56,.022,.019,1.79,0x685f54);
  box(u+.29,G+.009,z+side*4.72,.42,.018,.143,0x625f5a)
 }

 for(let i=-24;i<=24;i+=1.2)pole(i,G+.53,zz,.042,1.06,iron);
 for(let h of [.52,1.1])box(0,G+h,zz,48,.06,.08,steel);
 }
}
// Walk-in cafe details
// Walk-in cafe with an open central doorway
const wall=(x,z,w,d,h,col)=>{box(x,G+h/2,z,w,h,d,col);block(x,z,w,d,h)};
box(63,G-.033,0,14,.08,17.5,0xc9915c,timber);
for(let i=0;i<19;i++)box(63,G+.012,-8.46+i*.94,14,.013,.018,0x854730);
wall(69.8,0,.38,17.5,5,0xdab281);
for(let s of [-1,1]){
 wall(63,8.56*s,14,.4,5,0xe2c497);wall(56,5.31*s,.38,6.56,1.12,green);
 block(56,5.31*s,.21,6.56,5);
 for(let i=2;i<=8;i+=2)box(56,G+2.6,s*i,.29,4.93,.15,green);
 for(let i=0;i<8;i++){let z=s*(2.44+i*.79);box(55.25,5.36,z,1.83,.19,.79,i%2?white:coral);box(54.4,5.15,z,.16,.37,.79,i%2?white:coral)}
 for(let x of [58.4,62]){let z=5.4*s;pole(x,1.77,z,.09,1,iron);pole(x,2.22,z,.9,.12,wood);block(x,z,1.73,1.73,1.1);for(let dz of [-1.35,1.35]){pole(x,1.54,z+dz,.2,.54,green);pole(x,1.83,z+dz,.43,.13,green);block(x,z+dz,.77,.77,.65)}}
}
box(63,6.46,0,14.72,.46,18.2,green);box(63,6.79,0,15,.22,18.39,white);
box(56,5.87,0,.4,.86,17.36,green);sign('湖 畔 咖 啡',55.73,5.37,0,4.9,1.32,-pi/2);
wall(65,0,1.36,9.2,1.18,wood);box(65,2.49,0,1.55,.18,9.44,0x44342e);
for(let i=-1;i<=1;i+=2){pole(64.75,2.689,i,.073,.218,white);pole(64.75,2.809,i,.081,.031,green);pole(64.75,2.689,i,.076,.092,0xc89262)}
for(let z of [-3,0,3]){pole(64,5.37,z,.026,1.53,iron);pole(64,4.55,z,.44,.27,0xd68338);ball(64,4.41,z,.3,.21,.3,0xffefb7,lit)}
sign('LAKE  •  COFFEE',69.53,4.61,0,4.08,1.15,-pi/2);
const lightCafe=new T.PointLight(0xffd6a2,35,12);lightCafe.position.set(62,4.7,0);scene.add(lightCafe);
for(let s of [-1,1]){let z=6.83*s;pole(53.8,1.72,z,.58,.95,0xb76f48);draw(leaf,53.8,2.77,z,.88,1.21,.88,0x54883c,foliage);block(53.8,z,1.3,1.3,2.2)}
sign('D3  研 发 中 心',-52.46,5.66,-35,6.6,1.44,pi/2);
box(-51.7,4.41,-35,2.2,.25,7,green);
for(let z of [-3.9,3.9])box(47,G+.016,z,6,.018,.14,white);
sign('P',49.9,3.36,-4.72,1.24,1.24,-pi/2,'#2c66a2');
pole(50,2.43,-4.72,.071,2.45,iron);block(50,-4.72,.25,.25,2.8);

flush();

