"""PWA app icons drawn with the Python standard library only."""
import math, struct, zlib

CREAM=(244,241,227)
MINT=(144,243,203)
SUN=(255,205,120)


def _chunk(tag,data):
 return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)


def _png(width,height,rgb):
 rows=bytearray()
 stride=width*3
 for y in range(height):
  rows.append(0)
  rows.extend(rgb[y*stride:(y+1)*stride])
 return (b'\x89PNG\r\n\x1a\n'
  +_chunk(b'IHDR',struct.pack('>IIBBBBB',width,height,8,2,0,0,0))
  +_chunk(b'sRGB',b'\x00')
  +_chunk(b'IDAT',zlib.compress(bytes(rows),9))
  +_chunk(b'IEND',b''))


def _background(width,height):
 top=(8,38,48);bottom=(16,78,88);buf=bytearray(width*height*3)
 for y in range(height):
  v=y/(height-1)
  r0=top[0]+(bottom[0]-top[0])*v
  g0=top[1]+(bottom[1]-top[1])*v
  b0=top[2]+(bottom[2]-top[2])*v
  ny=(v-.45)/.62
  row=bytearray()
  for x in range(width):
   nx=(x/(width-1)-.5)/.62
   glow=max(0.0,1.0-(nx*nx+ny*ny))
   glow=glow*glow*.42
   row+=bytes((min(255,int(r0+38*glow)),min(255,int(g0+128*glow)),min(255,int(b0+112*glow))))
  buf[y*width*3:(y+1)*width*3]=row
 return buf


def _fill(buf,width,height,points,color):
 if len(points)<3:return
 edges=[];lo=height;hi=-1
 n=len(points)
 for i in range(n):
  x1,y1=points[i];x2,y2=points[(i+1)%n]
  if abs(y1-y2)<1e-9:continue
  if y1>y2:x1,y1,x2,y2=x2,y2,x1,y1
  edges.append((y1,y2,x1,(x2-x1)/(y2-y1)))
  lo=min(lo,int(math.floor(y1)));hi=max(hi,int(math.ceil(y2)))
 if not edges:return
 lo=max(0,lo);hi=min(height-1,hi);pix=bytes(color)
 for y in range(lo,hi+1):
  cy=y+.5;xs=[]
  for ey0,ey1,ex,slope in edges:
   if ey0<=cy<ey1:xs.append(ex+(cy-ey0)*slope)
  if len(xs)<2:continue
  xs.sort()
  for j in range(0,len(xs)-1,2):
   xa=max(0,int(math.ceil(xs[j]-.5)));xb=min(width,int(math.ceil(xs[j+1]-.5)))
   if xb>xa:
    start=(y*width+xa)*3;buf[start:start+(xb-xa)*3]=pix*(xb-xa)


def _circle(buf,width,height,cx,cy,r,color,steps=20):
 _fill(buf,width,height,[(cx+math.cos(i*math.tau/steps)*r,cy+math.sin(i*math.tau/steps)*r) for i in range(steps)],color)


def _stroke(buf,width,height,points,half,color):
 for i in range(len(points)-1):
  x1,y1=points[i];x2,y2=points[i+1]
  dx=x2-x1;dy=y2-y1;length=math.hypot(dx,dy)
  if length<1e-6:continue
  nx=-dy/length*half;ny=dx/length*half
  _fill(buf,width,height,[(x1+nx,y1+ny),(x2+nx,y2+ny),(x2-nx,y2-ny),(x1-nx,y1-ny)],color)
 for x,y in points:
  _circle(buf,width,height,x,y,half,color,12)


def _quad(p0,p1,p2,steps=28):
 out=[]
 for i in range(steps+1):
  t=i/steps;s=1-t
  out.append((s*s*p0[0]+2*s*t*p1[0]+t*t*p2[0],s*s*p0[1]+2*s*t*p1[1]+t*t*p2[1]))
 return out


def _downsample(buf,source,size,ss):
 out=bytearray(size*size*3);n=ss*ss
 for y in range(size):
  for x in range(size):
   r=g=b=0
   for dy in range(ss):
    base=((y*ss+dy)*source+x*ss)*3
    for dx in range(ss):
     p=base+dx*3;r+=buf[p];g+=buf[p+1];b+=buf[p+2]
   o=(y*size+x)*3
   out[o]=r//n;out[o+1]=g//n;out[o+2]=b//n
 return out


def icon(size,maskable=False):
 ss=2 if size>=128 else 1
 source=size*ss
 buf=_background(source,source)
 k=source*(.58 if maskable else .74)/44
 def P(u,v):return (source/2+(u-22)*k,source/2+(v-18)*k)
 waves=lambda pts,half,color:_stroke(buf,source,source,[P(*p) for p in pts],half*k,color)
 waves(_quad((4,27),(12,24),(22,27))+_quad((22,27),(32,30),(40,27))[1:],.7,MINT)
 waves(_quad((10,32),(16,30),(22,32))+_quad((22,32),(28,34),(34,32))[1:],.65,MINT)
 waves([(2,20),(42,20)],.8,CREAM)
 waves(_quad((2,23),(20,-12),(42,23)),.85,CREAM)
 waves(_quad((2,23),(22,5),(42,23)),.75,CREAM)
 cx,cy=P(34,8.5)
 _circle(buf,source,source,cx,cy,1.9*k,SUN,18)
 if ss>1:return _png(size,size,_downsample(buf,source,size,ss))
 return _png(size,size,buf)


if __name__=='__main__':
 import sys,time
 out=sys.argv[1] if len(sys.argv)>1 else '.'
 from pathlib import Path
 target=Path(out);target.mkdir(parents=True,exist_ok=True)
 start=time.time()
 for name,size,mask in [('pwa-192.png',192,False),('pwa-512.png',512,False),('pwa-512-maskable.png',512,True),('apple-touch-icon.png',180,False)]:
  data=icon(size,mask);(target/name).write_bytes(data);print(name,len(data))
 print('seconds',round(time.time()-start,2))
