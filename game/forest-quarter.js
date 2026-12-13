// Orientation from LQ-104, proportions recomposed around the existing river,
// railway turn and accessible crossings. None of these centres are GPS data.
// Each row describes a main hall and one or two attached projecting wings.
// [centre X,Z, length, depth, storeys, wings[[side, offset, bayWidth, extension, storeys]]]
const forestQuarter=(()=>{
 const layout=[
  [-78,-379,31,18,4,[[1,-7,9,7.4,3],[-1,8,8,5.4,2]]],
  [-69,-330,25,20,3,[[-1,6,9,11.2,3]]],
  [-71,-433,28,24,5,[[1,-8,9.5,8.8,2],[-1,-8,9.5,8.1,3]]],
  [-136,-438,22,26,4,[[1,-5,9,9.4,3]]],
  [-136,-383,20,20,3,[[-1,-5,7.8,6,2],[-1,5.5,7,5.1,2]]],
  [-136,-328,21,17,5,[[-1,4.6,9,8,4]]],
  [-193,-326,28,19,3,[[-1,9,7.5,7.2,2],[-1,-9,7.5,7.2,2]]],
  [-193,-384,28,20,5,[[-1,-7,10.1,7.3,4]]],
  [-188,-438,26,22,4,[[1,1,10.8,8.6,3],[-1,1,10.8,7.6,3]]],
  [-265,-447,24,25,4,[[1,-6,9,11,2]]],
  [-263,-388,29,32,6,[[1,6,12,9.5,4],[-1,-6,12,10,4]]],
  [-260,-326,24,18,3,[[-1,-5,12,5.6,2]]]
 ];
 const metal=0x4b3c31,copper=0xac7c59,glassTint=0x425858,plinth=0x776e62;
 const wings=[];
 function finish(n){
  const [X,Z,w,d,f,list]=layout[n];
  const umber=[0x805845,0x684837,0x78533c,0x84553b][n%4];
  for(const [s,dx,m,span,floors] of list){
   const x=X+dx,z=Z+s*(d*.5+span*.5),y=3.55*floors,end=z+s*span*.5;
   const shade=s>0?0x4a6570:glassTint;
   box(x,G+y*.5,z,m-.18,y,span-.19,shade,glazed);
   block(x,z,m+.51,span+.39,y+.7);wings.push([n+1,x,z,m,span]);
   box(x,G+.23,z,m+.32,.56,span+.15,plinth);
   for(let k=0;k<=floors;k++){
    const h=G+k*3.55;
    box(x,h+.084,z,m+.42,.31,span+.3,umber,fired);
    box(x,h+.221,z,m+.63,.065,span+.42,copper)
   }
   const bays=Math.round(m/1.46),sideBays=Math.round(span/1.61);
   for(let j=0;j<=bays;j++){
    const u=x+m*(j/bays-.5);
    box(u,G+y/2,end,.128,y,.28,metal);
    if(j%2===0)box(u,G+y*.5,end+s*.21,.067,y,.19,copper)
   }
   for(const v of [-1,1]){
    const xx=x+v*m*.5;
    for(let a=1;a<=sideBays;a++)box(xx,G+y/2,end-s*a*span/sideBays,.231,y,.112,umber,timber);
    for(let k=0;k<floors;k++)box(xx,G+2.58+k*3.55,z,.164,.087,span,metal)
   }
   // Sawtooth gable. Clips the diamond lattice to the actual roof angle.
   const slope=.64+.066*(n%4),r=m/2,apex=y+r*slope;
   draw(podium.gable,x,G+y+.177,z,r,slope*r,span+.093,0x303e42,stone);
   for(const v of [-1,1]){
    const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),-v*Math.atan(slope));
    const roofLength=(r+.34)*Math.hypot(1,slope);
    draw(cube,x+v*(r+.34)*.5,G+(apex+y)/2+.11,z,roofLength,.18,span+.76,0x493e36,stone,q);
    draw(cube,x+v*(r+.34)*.5,G+(apex+y)/2+.01,end+s*.413,roofLength,.305,.174,0x906346,timber,q);
    for(let j=1;j<13;j++){
     const a=r*(j/6.5-1),t=(r-v*a)/2,plane=end+s*(.121+.038*v);
     beam([x+a,G+y+.18,plane],[x+a+t*v,G+y+.18+t*slope,plane],.093,.061,copper)
    }
   }
   box(x,G+apex+.29,z,.252,.212,span+.881,metal);
   // Sill and narrow light strip under the canopy.
   box(x,G+3.55,end+s*.28,m+.12,.191,.72,metal);
   box(x,G+3.438,end+s*.459,m-.32,.028,.059,0xffdf9f,lit);
   if(floors>=3)for(let k=0;k<bays;k+=2){
    const u=x+m*((k+.5)/bays-.5);
    box(u,G+3.98,end+s*.34,m/bays*.91,.409,.432,0x735341,timber);
    for(let j=-1;j<=1;j++)draw(boughs,u+j*.383,G+4.236,end+s*.37,.36,.25+.098*sin(n+j),.243,j?0x637441:0x506338,crown,j)
   }
  }
 }
 return {layout,finish,wings}
})();

