uniform float speedK;
float digit(vec2 p,int d){
 const int bits[10]=int[10](63,6,91,79,102,109,125,7,127,111);
 int mask=bits[d];
 vec2 h=vec2(.096,.018),v=vec2(.018,.111);
 float s=0.;
 if((mask&1)!=0)s+=frame(p-vec2(0.,.228),h,.012);
 if((mask&2)!=0)s+=frame(p-vec2(.103,.114),v,.012);
 if((mask&4)!=0)s+=frame(p-vec2(.103,-.114),v,.012);
 if((mask&8)!=0)s+=frame(p-vec2(0.,-.228),h,.012);
 if((mask&16)!=0)s+=frame(p-vec2(-.103,-.114),v,.012);
 if((mask&32)!=0)s+=frame(p-vec2(-.103,.114),v,.012);
 if((mask&64)!=0)s+=frame(p,h,.012);
 return min(s,1.);
}
float speedDisplay(vec2 v){
 v.x=-v.x;
 int k=int(clamp(speedK,0.,99.));
 float glyph=0.;
 if(k<10)glyph=digit(v,k);
 else glyph=digit(v+vec2(.154,0.),k/10)+digit(v-vec2(.154,0.),k%10);
 return glyph;
}
