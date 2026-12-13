"""Local viewer. No WSL, no install and no persistent system changes."""
import sys,os,json,http.client,hashlib,threading,webbrowser,subprocess,time
from pathlib import Path
D=Path(__file__).resolve().parent
SITE=D/'site'
HOST='127.0.0.1'
def main():
 if '--check' in sys.argv:return subprocess.call([sys.executable,'-B',str(SITE/'check.py')])
 page='Harmony' if '--harmony' in sys.argv else ('Play' if '--play' in sys.argv else 'Films')
 if '--offline' in sys.argv:
  os.startfile(str(D/(page+'.html')))
  return 0
 sys.path.insert(0,str(SITE))
 from serve import Site,Server,Handler
 game=Site('/',False)
 route={'Harmony':'?tour=harmony-film','Play':'','Films':'?tour=films'}[page]
 def ok(port):
  c=http.client.HTTPConnection(HOST,port,timeout=.8)
  try:
   c.request('GET','/healthz')
   if c.getresponse().read(12)!=b'ok\n':return False
   c.request('GET','/')
   r=c.getresponse()
   return r.status==200 and r.read(160000)==game.files['index.html'][0]
  except (OSError,http.client.HTTPException):return False
  finally:c.close()
 def show(port):
  url=f'http://{HOST}:{port}/'+route
  print('Lakebound   '+url,flush=True)
  if '--no-open' not in sys.argv:webbrowser.open(url)
 for port in (8788,8789,8790):
  if ok(port): show(port);return 0
  try:server=Server((HOST,port),Handler)
  except OSError:continue
  with server:
   server.site=game;server.watch=True;server.stamp=(SITE/'manifest.json').stat().st_mtime_ns
   server.next_read=0;server.active_paths=set(game.files)
   worker=threading.Thread(target=server.serve_forever,daemon=True);worker.start()
   if not ok(port):
    server.shutdown();continue
   print('服务已验证，关闭此窗口即可停止。按 Ctrl+C 退出。',flush=True)
   show(port)
   try:
    while worker.is_alive():worker.join(1)
   except KeyboardInterrupt:server.shutdown()
   return 0
 print('端口不可达，改用本地文件打开。')
 if '--no-open' not in sys.argv:os.startfile(str(D/(page+'.html')))
 return 0
if __name__=='__main__':sys.exit(main())
