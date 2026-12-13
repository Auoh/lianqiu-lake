"""Create two independent web roots from the existing single-file release."""
import base64, hashlib, gzip, json, re, shutil
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
D=Path(__file__).resolve().parent
G=D.parent/'game'
ROOT=D.parent.parent
def read(name):
 return (D/name).read_text('utf-8-sig')
def splice(s,left,right,insert):
 a=s.index(left);b=s.index(right,a+len(left))
 return s[:a]+insert+s[b:]
def once(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
def make(lite):
 out=D.parent/'site'
 www=out/'public'
 assets=www/'assets'
 assets.mkdir(parents=True,exist_ok=True)
 html=(G/'dist/index.html').read_text('utf8')
 bundle=re.findall(r'<script>([\s\S]*?)</script>',html)
 assert len(bundle)==3
 _,engine,game=bundle
 files={}
 def asset(tag,data,ext='js'):
  if isinstance(data,str):data=data.encode('utf8')
  path='assets/'+tag+'-'+hashlib.sha256(data).hexdigest()[:16]+'.'+ext
  files[path]=data;return './'+path
 # Each clip is kept out of the game bundle and fetched when the user presses play.
 start=game.index('const exhibitClips=')+len('const exhibitClips=')
 payload,span=json.JSONDecoder().raw_decode(game[start:])
 media={}
 for url in payload.values():
  if not re.fullmatch(r'\./assets/film-[a-z0-9-]+\.mp4',url):raise ValueError(url)
  k=url[2:]
  if k not in media:
   digest=hashlib.sha256((www/k).read_bytes()).hexdigest()
   assert digest.startswith(k[-20:-4]),'Incorrect asset '+k
   media[k]=digest
 models={}
 packed=(G/'portrait/data.js').read_text('utf8').strip()
 raw=packed[len('const portraitData='):-1]
 assert len(json.loads(raw))==2
 binary=gzip.compress(raw.encode(),9,mtime=0)
 portrait=asset('portrait',binary,'bin')
 models['portrait']=len(binary)
 game=once(game,packed,'const portraitData=[];')
 for var,brand in [('packedTouring','s9t'),('packedS9','s9')]:
  token=re.search('const '+var+r'=(\[[^\]]+\])',game).group(1)
  refs=[]
  for level,s in enumerate(json.loads(token)):
   if lite and level==2: refs.append(None);continue
   binary=base64.b64decode(s);gzip.decompress(binary)
   t=brand+'-'+['preview','road','hq'][level]
   refs.append(asset(t,binary,'bin'));models[t]=len(binary)
  game=once(game,token,json.dumps(refs))
 game=splice(game,' const data=pack[i];',' const n=new DataView(bytes)',' const bytes=await lakeBoot.bytes(pack[i]);\n')
 game=splice(game,' await Promise.all([decodeLOD(1)','\n}\nconst inverseCar',read('levels.js'))
 game=splice(game,' if(close&&!v.levels[2].length)',' for(let i=0;i<3;i++)for(let o of v.levels[i])',read('stream-model.js').replace('if(s9Loaded&&near','if(lakeBoot.painted&&near'))
 game=once(game,'function selectModel(id,col=models[id].shade){',"""function selectModel(id,col=models[id].shade){
 $('meshInfo').textContent='';
 if(executive(id))modelCache.get(id).focus=0;""")
 game=once(game,'const ready=Promise.all([loadS9(2),loadS9(0)])',"""lakeBoot.stage(73,'正在准备车辆和小火车…');
 const ready=Promise.all([loadS9(2),loadS9(0)])""")
 game=once(game,"last=mark=performance.now();frame(last);$('loading').hidden=true","""lakeBoot.stage(93,'正在绘制第一帧…');last=mark=performance.now();frame(last);$('loading').hidden=true;lakeBoot.painted=true;
 requestAnimationFrame(()=>people.loadPortrait("""+json.dumps(portrait)+"""));""")
 game=once(game,"$('loading').hidden=true;$('err').hidden=false;$('err').textContent='请使用启用硬件加速的新版 Chrome 或 Edge 打开。'+e.message;throw e","lakeBoot.fail('无法进入园区。'+e.message);console.error(e);throw e")
 game=once(game,"if(crew.room){result.textContent=", """if(!modelCache.get(2).levels[1].length){
   const b=$('testGo');b.disabled=true;result.textContent='准备测试用车…';
   modelCache.get(2).ensure(1).then(ok=>{b.disabled=false;if(ok&&settings.open)start();else result.textContent=ok?'':'行驶模型暂不可用，请稍后重试。'});return
  }
  if(crew.room){result.textContent=""")
 game=game.replace("fetch('/api/room'","fetch('./api/room'")
 game=once(game,"list.forEach(accept)","for(const k of peers.keys())if(!list.some(p=>p.id===k))remove(k);list.forEach(accept)")
 game=once(game,"function init(){\n  if(data.wins[6])", """function init(){
  if(!lakeBoot.rooms)$('tab2').hidden=true;
  if(data.wins[6])""")
 game=once(game,"$('joinRoom').onclick=()=>{","$('joinRoom').onclick=()=>{if(!lakeBoot.rooms)return;")
 game=once(game,'const T=THREE,',"lakeBoot.stage(48,'正在生成桥梁、建筑和水面…');\nconst T=THREE,")
 page=once(html,'<html lang="zh-CN">','<html lang="zh-CN" data-rooms="off">')
 page=page[:page.index('<div id="loading">')]+read('welcome.html')
 page=page.replace('<div id="gHint">','<div id="meshInfo"></div><div id="gHint">')
 # Keep developer notes in the kit. Remove only whole-line JS/GLSL comments from the web payload.
 game=re.sub(r'(?m)^[ \t]*//[^\n]*$', '', game)
 links=[asset('boot',read('boot.js')),asset('three',engine),asset('lake',game)]
 page=page.replace('</head>','<link rel="icon" href="data:,"></head>')+'\n'+''.join('<script src="'+url+'"></script>' for url in links)+'</body></html>'
 files['index.html']=page.encode()
 paths=[]
 for path,data in files.items():
  (www/path).write_bytes(data);paths.append('public/'+path)
 for f in ['serve.py','Dockerfile','compose.yaml','check.py','.dockerignore']:
  shutil.copyfile(D/f,out/f);paths.append(f)
 shutil.copyfile(G/'LICENSE',out/'THREE-LICENSE.txt');paths.append('THREE-LICENSE.txt')
 htmljs=sum(len(gzip.compress(v,9,mtime=0)) for k,v in files.items() if not k.endswith(('bin','mp4')))
 first=htmljs+sum(v for k,v in models.items() if k.endswith('preview'))
 print('Lakebound','first',first,'with road',first+models['s9t-road'],'models',models)
 assert first<900000 and len(page)<40000
 report={'first_bytes_gzip':first,'default_after_road_bytes':first+models['s9t-road'],'models':models,'sha256':dict(media,**{k:hashlib.sha256(v).hexdigest() for k,v in files.items()})}
 (out/'manifest.json').write_text(json.dumps(report,indent=2),'utf8');paths.append('manifest.json')
if __name__=='__main__':make(False)
