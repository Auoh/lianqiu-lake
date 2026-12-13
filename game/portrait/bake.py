"""Optional Blender bake of the CC0 portrait. See SOURCES.md."""
import bpy, sys, os, json, gzip, base64
from pathlib import Path
import numpy as np
os.chdir(sys.argv[sys.argv.index("--")+1])

def obj(file,body=False):
 vert=[];uv=[];faces=[];groups={};group='all'
 for row in Path(file).read_text(encoding='utf-8').splitlines():
  if row.startswith('v '):vert.append([float(n) for n in row.split()[1:4]])
  if row.startswith('vt '):uv.append([float(n) for n in row.split()[1:3]])
  if row.startswith('g '):group=row[2:].strip()
  if row.startswith('f '):
   ids=[[int(x)-1 for x in n.split('/')[:2]] for n in row.split()[1:]]
   groups.setdefault(group,set()).update(i[0] for i in ids)
   if body and group!='body':continue
   for j in range(1,len(ids)-1):
    faces.append([ids[0],ids[j],ids[j+1]])
 return np.array(vert),np.array(uv),np.array(faces),groups
base,uv,faces,groups=obj('base.obj',True)
def target(name):
 delta=np.zeros_like(base)
 for row in gzip.open(name+'.target.gz','rt'):
  if row.strip() and row[0]!='#':
   k,*xyz=row.split();delta[int(k)]=list(map(float,xyz))
 return delta
points=base+target('asian-female-young')*.82+target('caucasian-female-young')*.18+target('head-oval')*.11+(target('l-eye-scale-incr')+target('r-eye-scale-incr'))*.14
smile=target('mouth-corner-puller')
points+=smile*.38+target('mouth-angles-up')*.39+target('mouth-scale-vert-decr')*.29+target('nose-scale-vert-decr')*.09+target('chin-width-decr')*.19
points+=(target('r-eye-height2-incr')+target('l-eye-height2-incr'))*.1
blink=target('eye-left-closure')+target('eye-right-closure')
brows=target('eyebrows-left-up')+target('eyebrows-right-up')
source=np.stack([points,blink,smile,brows])
def accessory(path):
 objpath=Path(path).with_suffix('.obj')
 vert,tex,fc,_=obj(objpath)
 data=[]
 scale=[1.]*3
 for row in objpath.with_suffix('.mhclo').read_text(encoding='utf8').splitlines():
  tokens=row.split()
  if not tokens:continue
  if '_scale' in tokens[0]:
   ax='xyz'.index(tokens[0][0]);a,b=int(tokens[1]),int(tokens[2]);scale[ax]=abs(points[a,ax]-points[b,ax])/float(tokens[3])
  if len(data)==len(vert):break
  if not tokens[0].isnumeric():continue
  ids=list(map(int,tokens[:3]))
  d=source[:,ids[0]].copy()
  if len(tokens)>1:
   weights=np.array(list(map(float,tokens[3:6])))
   d=np.sum(source[:,ids]*weights[None,:,None],axis=1)
   d[0]+=np.array(list(map(float,tokens[6:])))*scale
  data.append(d)
 assert len(data)==len(vert),(len(data),len(vert))
 return np.stack(data,axis=1),tex,fc

eye=accessory('eyes/high-poly/high-poly')
brow=accessory('eyebrows/eyebrow003/eyebrow003')
lash=accessory('eyelashes/eyelashes01/eyelashes01')

hair=accessory('hair/ponytail01/ponytail01')

def reduce(asset,budget):
 data,tex,fc=asset
 coords=data[0]
 # Drop disconnected helper geometry, preserving the original pose-space indices.
 ids,idx=np.unique(fc[:,:,0],return_inverse=True)
 pos=coords[ids]
 me=bpy.data.meshes.new('Portrait')
 me.from_pydata(pos.tolist(),[],idx.reshape(-1,3).tolist());me.update()
 layer=me.uv_layers.new()
 layer.data.foreach_set('uv',np.ascontiguousarray(tex[fc[:,:,1]].reshape(-1).astype('f')))
 for k in (1,2,3):
  at=me.attributes.new(name='d'+str(k),type='FLOAT_VECTOR',domain='POINT')
  at.data.foreach_set('vector',np.ascontiguousarray(data[k,ids].reshape(-1).astype('f')))
 obj=bpy.data.objects.new('Portrait',me);bpy.context.scene.collection.objects.link(obj)
 if len(fc)>budget:
  mod=obj.modifiers.new(name='Realtime',type='DECIMATE');mod.ratio=budget/len(fc);mod.use_collapse_triangulate=True
  ob=obj.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ob.data
 positions=np.array([p.co[:] for p in me.vertices]);normals=np.array([p.normal[:] for p in me.vertices])
 delta=np.array([[v.vector[:] for v in me.attributes['d'+str(k)].data] for k in (1,2,3)])
 mapped=np.array([[l.vertex_index,*(me.uv_layers.active.data[l.index].uv[:])] for l in me.loops])
 split,ix=np.unique(mapped.round(5),axis=0,return_inverse=True)
 ix=ix.reshape(-1,3);v=split[:,0].astype(int)
 print('mesh',len(fc),len(v),len(ix))
 return positions[v],normals[v],delta[:,v],split[:,1:],ix
geometry=[]
def append(name,asset,budget,offset,size):
 p,n,d,t,f=reduce(asset,budget)
 scale=np.array([.104,.1,.115])
 xyz=(p-[0.,5.97,.485])*scale
 deltas=d*scale
 if name in ('face','hair'):
  # Soften the temples and drop the leading edge of the swept hairline.
  x,y,z=xyz.T
  mask=np.clip((z+.006)/.049,0,1)*np.clip((y+.008)/.038,0,1)*np.clip((.109-y)/.041,0,1)
  y-=mask*(.006+.002*np.sin(x*85)+.001*np.sin(x*162))
  z+=mask*(.0027 if name=='hair' else .0003)
  if name=='hair':x*=1+.026*mask
 if name=='hair':
  deltas*=0
  # Hold the ponytail above the bag while the player looks around.
  xyz[:,1]-=.42*np.minimum(0,xyz[:,1]+.03)
  xyz[:,2]-=.27*np.minimum(0,xyz[:,2]+.116)
 if name=='brow':
  x,y,z=xyz.T
  y[:]=.0125+(y-.009)*1.01+.001*np.exp(-((np.abs(x)-.014)/.013)**2)-.0011*np.exp(-((np.abs(x)-.039)/.007)**2)
  z+=.00035
 if name=='lash':
  xyz[:,1]*=.86
  xyz[:,2]-=.002
 if name=='eye':deltas*=0
 if name=='face':
  t=t.copy();t[:,0]=(t[:,0]*2048-1228)/820;t[:,1]*=2048/1792
 if name in ('brow','lash'):xyz[:,2]+=.0003
 uvs=((np.stack([t[:,0],1-t[:,1]],1)*size+offset)/[1792,1536])*[1,-1]+[0,1]
 print(name,len(p),len(f),'pos',xyz.min(0).round(4),xyz.max(0).round(4),'uv',uvs.min(0),uvs.max(0))
 if name=='eye':
  print('eye center',xyz[xyz[:,0]>0].mean(0))
 if name=='face':print('ear',xyz[(xyz[:,0]>.074)].mean(0))
 normals=n/scale;normals/=np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),.0001)
 # 16 bit positions, UVs and 8 bit normals plus sparse animated deltas.
 base=np.empty((len(xyz),7),dtype='<u2')
 assert abs(xyz).max()<.327
 base[:,:3]=np.rint(xyz*100000).astype('<i2')
 base[:,3:5]=np.rint(uvs*65535).astype('<u2')
 normal=(np.rint(normals*127).astype('i1')).view('u1')
 base[:,5]=normal[:,0].astype('u2') | (normal[:,1].astype('u2')<<8)
 base[:,6]=normal[:,2]
 raw=base.tobytes()+f.astype('<u2').tobytes()
 changes=[]
 for shift in deltas:
  ids=np.where(np.max(abs(shift),axis=1)>.000015)[0]
  shifts=np.column_stack([ids,np.round(shift[ids]*1000000)]).astype('<i2')
  raw+=shifts.tobytes();changes.append(len(ids))
 geometry.append([name,len(xyz),len(f)*3,*changes,base64.b64encode(raw).decode()])
fc=faces[np.max(points[faces[:,:,0],1],axis=1)>4.85]
fc=fc[uv[fc[:,:,1]].mean(1)[:,0]>.6]
append('face',(source,uv,fc),4130,[0,0],[768,1536])
append('brow',brow,200,[1280,1024],[256,256])
append('lash',lash,380,[1280,1280],[256,256])
append('hair',hair,2900,[768,0],[1024,1024])
append('eye',eye,900,[768,1024],[512,512])
Path('data.js').write_text("const portraitData="+json.dumps([geometry,base64.b64encode(Path('atlas.webp').read_bytes()).decode()],separators=(',',':'))+';\n')
