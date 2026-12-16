"""Build the HTTP site and disk launchers with Python 3.9+ and the standard library."""
from pathlib import Path
import sys,subprocess as sp,json,re,base64,hashlib,gzip,shutil
D=Path(__file__).resolve().parent
P=D/'site'/'public'
def run(script):sp.run([sys.executable,'-B',str(D/script)],cwd=D,check=True)
if __name__=='__main__':
 run('game/build.py');run('intranet/build.py')
 run('site/check.py')
 manifest=json.loads((P.parent/'manifest.json').read_text())['sha256']
 html=(P/'index.html').read_text('utf8')
 boot,engine,game=[(P/f).read_text('utf8') for f in re.findall(r'<script src="([^"]+)"></script>',html)]
 # Keep the disk entry fully detailed from the first frame without a file:// fetch.
 game,count=re.subn(r'requestAnimationFrame\(\(\)=>people\.loadPortrait\("\./assets/portrait-[0-9a-f]+\.bin"\)\);','',game)
 assert count==1 and game.count('const portraitData=[];')==1
 game=game.replace('const portraitData=[];',(D/'game/portrait/data.js').read_text('utf8').strip())
 binaries={}
 for f in re.findall(r'"(\./assets/[^"]+?\.bin)"',game):
  blob=(P/f).read_bytes()
  gzip.decompress(blob)
  binaries[f]=base64.b64encode(blob).decode()
 assert len(binaries)==6
 boot=boot[:boot.index(' async function download')]+"""
 const localParts=__DATA__;
 async function download(path){
  const arr=Uint8Array.from(atob(localParts[path]),c=>c.charCodeAt(0));
  return new Response(new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
""".replace('__DATA__',json.dumps(binaries))+boot[boot.index(' function bytes'):]
 boot=boot.replace("if(location.protocol==='file:')","if(false)").replace(" stage(28,"," lakeBoot.ok=true;stage(28,")
 boot=boot.replace("if(!native&&typeof navigator!=='undefined'&&'serviceWorker' in navigator&&","if(false&&'serviceWorker' in navigator&&")
 boot=boot.replace("正在加载练秋湖街区","正在打开本地园区")
 # Relative file media is streamed by the browser. Never embed the 880 MB of video into JavaScript.
 game=game.replace('./assets/film-','./site/public/assets/film-')
 game=game.replace("const tour=typeof URLSearchParams==='function'?new URLSearchParams(location.search).get('tour'):null;","const tour=new URLSearchParams(location.search).get('tour')||document.documentElement.dataset.tour;")
 assert 'document.documentElement.dataset.tour' in game
 (D/'local.js').write_text(boot+'\n'+engine+'\n;if(lakeBoot.ok)(()=>{\n'+game+'\n})();\n','utf8')
 for entry,mode in [('Play',''),('Films','films'),('Harmony','harmony-film')]:
  page=html[:html.index('<script src=')].replace('<html lang="zh-CN"','<html data-tour="'+mode+'" lang="zh-CN"')+'<script src="./local.js"></script></body></html>'
  # The single-file launchers have no sibling manifest, service worker or icons.
  page=re.sub(r'<link rel="manifest"[^>]*>|<meta name="theme-color"[^>]*>|<meta name="mobile-web-app-capable"[^>]*>|<meta name="apple-mobile-web-app[^>]*>|<link rel="apple-touch-icon"[^>]*>','',page)
  assert 'data-tour=' in page and 'manifest.webmanifest' not in page
  (D/(entry+'.html')).write_text(page,'utf8')
 print('OK Play.html / Films.html / Harmony.html. HTTP optional.')
