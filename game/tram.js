// The two cab shells are built by conductor.js after the central car.
// Keep their pivot groups independent so each car follows the curve.
const train=new T.Group();scene.add(train);
const articulated=[-1,1].map(s=>({o:group(train),offset:s*12.88}));
const railTire=new T.Quaternion().setFromAxisAngle(V(0,0,1),pi/2);
const coachRoof=new T.CylinderGeometry(1,1,1,16,1,false,-pi/2,pi);
coachRoof.rotateX(-pi/2);
// Continuous EPDM glazing seals with a rounded reveal, shared by both cabs.
function tramSeal(){
 function rect(path,x,y,r){
  path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r);
  path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y);
  path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r);
  path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y);
 }
 const s=new T.Shape(),h=new T.Path();
 rect(s,.5,.5,.111);rect(h,.452,.458,.084);
 s.holes.push(h);
 const g=new T.ExtrudeGeometry(s,{depth:1,curveSegments:3,bevelEnabled:false});
 g.translate(0,0,-.5);return g
}
const trainSeal=tramSeal(),trainPaint=new T.MeshPhongMaterial({shininess:57,specular:0x55504a});
const lampAxis=new T.Quaternion().setFromAxisAngle(V(1,0,0),pi/2);
function underframe(z){
 for(let end of [-1,1]){
  const k=z+end*4.15;
  box(0,.56,k,1.27,.51,2.34,0x181d21);
  for(let s of [-1,1]){
   box(s*.988,.488,k,.117,.16,2.07,0x3c4143);
   for(let side of [-1,1]){
    const t=k+side*.313;
    draw(cyl,s*1.097,.443,t,.109,.279,.109,0x141819);
    for(let n=-2;n<=2;n++)draw(cyl,s*1.097,.436+n*.055,t,.127,.022,.127,0x434345);
    box(s*1.122,.284,t,.21,.034,.32,0x262529)
   }
   box(s*.993,.508,k,.151,.211,.532,0x1f2a2e);
   for(let axle of [-.725,.725]){
    const t=k+axle;
    draw(cyl,s*.77,.444,t,.426,.19,.426,0x32383b,stone,railTire);
    draw(cyl,s*.857,.444,t,.298,.065,.298,0x151e23,stone,railTire);
    draw(cyl,s*1.048,.444,t,.147,.095,.147,0x50595a,stone,railTire);
    draw(cyl,s*1.109,.444,t,.084,.034,.084,0x1e262a,stone,railTire);
   }
  }
 }
}
root=train;
box(0,.815,0,2.53,.474,12.43,0x272f30);
underframe(0);
draw(coachRoof,0,3.405,0,1.363,.37,12.438,0xb7bfc1);
box(0,3.784,0,1.205,.145,8.19,0x505963);
for(let k=-2;k<=2;k++){
 box(0,3.885,k*1.58,1.23,.128,1.406,0x8a9597);
 for(let h=-3;h<=3;h++)box(0,3.962,k*1.58+h*.149,.992,.038,.086,0x41494b);
}
for(let s of [-1,1]){
 box(s*1.351,3.407,0,.05,.074,12.43,0xd4d3c6);
 for(let i=-2;i<=2;i++){
  const v=i*1.63;
  box(s*.674,3.822,v,.058,.152,1.439,0x616665);
  box(s*.724,3.862,v,.035,.04,1.372,0xaeb4ae)
 }
 box(s*1.282,.853,0,.071,.37,12.37,0x30393d);
 for(let k=-2;k<=2;k++)box(s*1.33,.836+k*.064,0,.027,.022,5.4,0x171e20);
 for(let k=-5;k<=5;k++)box(s*1.301,3.474,k*.976,.094,.042,.06,0x69787d);
}
root=scene;flush();train.traverse(o=>o.castShadow=false);train.position.set(29.7,1.46,15);
