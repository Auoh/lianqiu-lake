"""Offline intranet host, Python 3.9+. Only release files in the manifest are served."""
import argparse, gzip, hashlib, json, math, os, re, socket, threading, time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from heapq import nsmallest

ROOT=Path(__file__).resolve().parent
CHUNK=256*1024

class Film:
    """Verify once per release. Each playback gets its own file position."""
    def __init__(self,path,digest):
        self.path=path
        check=hashlib.sha256()
        with path.open('rb') as src:
            self.stamp=self.identity(src)
            self.length=self.stamp[2]
            for block in iter(lambda:src.read(CHUNK),b''):
                check.update(block)
            if self.identity(src)!=self.stamp or check.hexdigest()!=digest:
                raise ValueError('Invalid asset '+str(path))

    @staticmethod
    def identity(src):
        stat=os.fstat(src.fileno())
        return stat.st_dev,stat.st_ino,stat.st_size,stat.st_mtime_ns

def make_path(raw):
    raw=raw.strip('/')
    if raw and not all(re.fullmatch('[A-Za-z0-9_-]+',s) for s in raw.split('/')):
        raise ValueError('Use a URL path such as /lake/')
    return '/'+raw+'/' if raw else '/'

class Site:
    def __init__(self,base='/',rooms=True):
        self.base=make_path(base)
        self.rooms=rooms
        self.files={}
        self.lock=threading.Lock()
        self.last_sweep=0
        self.players={}
        # Recent, opt-out page activity is independent of rooms and positions.
        # No cookies, network addresses or persistent identifiers are retained.
        self.tabs={}
        self.waves={}
        manifest=json.loads((ROOT/'manifest.json').read_text('utf8'))
        for path,digest in manifest['sha256'].items():
            if path!='index.html' and not re.fullmatch(r'assets/[a-z0-9-]+\.(js|bin|mp4)',path):
                raise ValueError(path)
            source=ROOT/'public'/path
            if path.endswith('.mp4'):
                self.files[path]=(Film(source,digest),None,'video/mp4',digest[:20])
                continue
            data=source.read_bytes()
            if hashlib.sha256(data).hexdigest()!=digest: raise ValueError('Invalid asset '+path)
            if path=='index.html' and rooms:
                data=data.replace(b'data-rooms="off"',b'data-rooms="on"')
            ct={'js':'text/javascript; charset=utf-8','html':'text/html; charset=utf-8','bin':'application/octet-stream'}[path.split('.')[-1]]
            compressed=None if path.endswith('.bin') else gzip.compress(data,9,mtime=0)
            self.files[path]=(data,compressed,ct,hashlib.sha256(data).hexdigest()[:20])
        for path,digest in manifest.get('pwa',{}).items():
            if not re.fullmatch(r'[a-z0-9-]+\.(webmanifest|js|png)',path):
                raise ValueError(path)
            source=ROOT/'public'/path
            data=source.read_bytes()
            if hashlib.sha256(data).hexdigest()!=digest: raise ValueError('Invalid asset '+path)
            ct={'webmanifest':'application/manifest+json; charset=utf-8','js':'text/javascript; charset=utf-8','png':'image/png'}[path.rsplit('.',1)[-1]]
            compressed=None if path.endswith('.png') else gzip.compress(data,9,mtime=0)
            self.files[path]=(data,compressed,ct,digest[:20])
    def online(self,raw):
        try:
            p=json.loads(raw.decode('utf8'))
            if not isinstance(p,dict) or not p.keys()<= {'tab','leave'}:return None
            key=p.get('tab')
            if not isinstance(key,str) or not re.fullmatch('[a-f0-9]{32}',key):return None
            if type(p.get('leave',False)) is not bool:return None
        except (UnicodeError,ValueError,TypeError,RecursionError):return None
        now=time.monotonic()
        with self.lock:
            self.sweep(now)
            if p.get('leave'):
                self.tabs.pop(key,None)
                return {}
            if key not in self.tabs and len(self.tabs)>=8192:return False
            self.tabs[key]=now
            return {'online':len(self.tabs)}
    def pulse(self,raw):
        try:
            packet=json.loads(raw.decode('utf8'))
            p={k:packet[k] for k in ('room','id','x','y','z','a','mode')}
            if not re.fullmatch('[A-Z0-9]{4,12}',p['room']) or not re.fullmatch('[a-z0-9]{8,40}',p['id']):return None
            if p['mode'] not in ('bike','foot','rail','car'):return None
            if type(packet.get('wave',False)) is not bool:return None
            for k,lim in zip('xyza',(365,55,570,7)):
                if type(p[k]) not in (int,float) or not math.isfinite(p[k]) or abs(p[k])>lim:return None
        except (UnicodeError,ValueError,TypeError,KeyError,OverflowError): return None
        now=time.monotonic()
        with self.lock:
            self.sweep(now)
            key=(p['room'],p['id'])
            if packet.get('quit') is True:
                self.players.pop(key,None);self.waves.pop(key,None);return []
            if key not in self.players and len(self.players)>=2048:return False
            if packet.get('wave') and now-self.waves.get(key,-10)>=6:
                self.waves[key]=now
            self.players[key]=(now,p)
            nearest=nsmallest(7,(q for (r,i),(t,q) in self.players.items() if r==p['room'] and i!=p['id'] and now-t<5.2),
                             key=lambda q:(p['x']-q['x'])**2+(p['z']-q['z'])**2)
            # Keep the old list response. Only a boolean flag crosses the wire.
            return [dict(q,wave=True) if now-self.waves.get((q['room'],q['id']),-10)<3.5 else q for q in nearest]
    def sweep(self,now):
        if now-self.last_sweep>=3:
            self.last_sweep=now
            self.players={k:v for k,v in self.players.items() if now-v[0]<12}
            self.tabs={k:t for k,t in self.tabs.items() if now-t<65}
            self.waves={k:t for k,t in self.waves.items() if now-t<6 and k in self.players}

class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    server_version='Lakebound'
    sys_version=''
    timeout=15
    def log_message(self,*args): pass
    def handle(self):
        # Browsers cancel open ranges when switching chapters or closing a film.
        try:super().handle()
        except (ConnectionAbortedError,ConnectionResetError,BrokenPipeError):
            self.close_connection=True
    def send(self,code,data=b'',kind='text/plain; charset=utf-8',policy='no-store',headers=None,*,length=None):
        self.send_response(code)
        if code!=304:self.send_header('Content-Length',str(len(data) if length is None else length))
        self.send_header('Content-Type',kind)
        self.send_header('Cache-Control',policy)
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','same-origin')
        for k,v in (headers or {}).items():self.send_header(k,v)
        if self.close_connection:self.send_header('Connection','close')
        self.end_headers()
        if self.command!='HEAD' and data:self.wfile.write(data)
    def send_film(self,film,policy,headers):
        length=film.length
        low,high=0,length-1
        headers['Accept-Ranges']='bytes'
        requested=self.headers.get('Range')
        if requested:
            match=re.fullmatch(r'bytes=(\d{0,16})-(\d{0,16})',requested)
            if not match or not any(match.groups()):return self.send(416,headers={'Content-Range':f'bytes */{length}'})
            left,right=match.groups()
            low=int(left) if left else max(0,length-int(right))
            high=min(length-1,int(right)) if left and right else length-1
            if low>high:return self.send(416,headers={'Content-Range':f'bytes */{length}'})
            headers['Content-Range']=f'bytes {low}-{high}/{length}'
        try:src=film.path.open('rb')
        except OSError:return self.send(503)
        with src:
            # Never serve a replacement under a previously verified immutable URL.
            if film.identity(src)!=film.stamp:return self.send(503)
            remaining=high-low+1
            self.send(206 if requested else 200,kind='video/mp4',policy=policy,headers=headers,length=remaining)
            if self.command=='HEAD':return
            src.seek(low)
            while remaining:
                block=src.read(min(CHUNK,remaining))
                if not block:
                    self.close_connection=True
                    return
                self.wfile.write(block)
                remaining-=len(block)
    def do_GET(self):
        site=self.server.site
        url=urlsplit(self.path).path
        if url in ('/',site.base[:-1]) and site.base!='/':
            return self.send(302,headers={'Location':site.base})
        if not url.startswith(site.base):return self.send(404)
        path=url[len(site.base):] or 'index.html'
        if path=='healthz':return self.send(200,b'ok\n')
        item=site.files.get(path)
        if not item:return self.send(404)
        raw,zipped,kind,digest=item
        accepts=self.headers.get('Accept-Encoding','').lower()
        compressed=zipped is not None and any(s.strip().split(';')[0]=='gzip' and not re.search(r';\s*q=0(?:\.0*)?\s*$',s) for s in accepts.split(','))
        tag='"'+digest+('-gz' if compressed else '')+'"'
        headers={'ETag':tag,'Vary':'Accept-Encoding'}
        policy='no-cache' if not path.startswith('assets/') else 'public, max-age=31536000, immutable'
        if self.headers.get('If-None-Match')==tag:return self.send(304,kind=kind,policy=policy,headers=headers)
        if kind=='video/mp4':return self.send_film(raw,policy,headers)
        if compressed:headers['Content-Encoding']='gzip'
        self.send(200,zipped if compressed else raw,kind,policy,headers)
    do_HEAD=do_GET
    def do_POST(self):
        self.close_connection=True
        site=self.server.site
        path=urlsplit(self.path).path
        if not site.rooms or path not in (site.base+'api/room',site.base+'api/online'):return self.send(404)
        if self.headers.get('Transfer-Encoding'):return self.send(400)
        if self.headers.get('Sec-Fetch-Site','same-origin') not in ('same-origin','none'):return self.send(403)
        origin=self.headers.get('Origin')
        try:
            if origin and urlsplit(origin).netloc.lower()!=self.headers.get('Host','').lower():return self.send(403)
            n=int(self.headers.get('Content-Length','0'))
        except ValueError:return self.send(400)
        if not 0<n<=800:return self.send(400)
        raw=self.rfile.read(n)
        if len(raw)!=n:return self.send(400)
        data=site.online(raw) if path==site.base+'api/online' else site.pulse(raw)
        if data is None:return self.send(400)
        if data is False:return self.send(503)
        self.close_connection=self.headers.get('Connection','').lower()=='close' or self.request_version!='HTTP/1.1'
        self.send(200,json.dumps(data,separators=(',',':')).encode(),'application/json')
class Server(ThreadingHTTPServer):
    request_queue_size=128
    def service_actions(self):
        now=time.monotonic()
        with self.site.lock:self.site.sweep(now)
        if not getattr(self,'watch',False) or now<self.next_read:return
        self.next_read=now+1.5
        try:
            stamp=(ROOT/'manifest.json').stat().st_mtime_ns
            if stamp==self.stamp:return
            candidate=Site(self.site.base,False)
            if stamp!=(ROOT/'manifest.json').stat().st_mtime_ns:return
        except (OSError,KeyError,ValueError,TypeError):
            return
        # Commit only after all files pass their manifest hashes. Keep the
        # previous hashed assets alive for tabs still playing the last build.
        prior=self.site.files
        previous=self.active_paths
        self.active_paths=set(candidate.files)
        for path in previous-candidate.files.keys():
            if path.startswith('assets/'):candidate.files[path]=prior[path]
        self.site=candidate
        self.stamp=stamp
        print('New release ready. Refresh the game.',flush=True)
def run():
    p=argparse.ArgumentParser()
    p.add_argument('--host',default=os.getenv('HOST_IP','127.0.0.1'))
    p.add_argument('--port',type=int,default=int(os.getenv('PORT','8787')))
    p.add_argument('--base',default=os.getenv('BASE_PATH','/'))
    rooms=p.add_mutually_exclusive_group()
    rooms.add_argument('--solo',dest='rooms',action='store_false')
    rooms.add_argument('--rooms',dest='rooms',action='store_true')
    p.set_defaults(rooms=os.getenv('ROOMS','0')=='1')
    p.add_argument('--watch',action='store_true',help='Reload local solo build after a validated update')
    opt=p.parse_args()
    if opt.watch and (opt.host!='127.0.0.1' or opt.rooms):p.error('Watch mode is for local solo only')
    stamp=(ROOT/'manifest.json').stat().st_mtime_ns
    site=Site(opt.base,opt.rooms)
    with Server((opt.host,opt.port),Handler) as server:
        server.site=site
        server.watch=opt.watch
        server.next_read=0
        server.stamp=stamp
        server.active_paths=set(site.files)
        port=server.server_port
        if opt.host=='0.0.0.0':
            hosts={'127.0.0.1'}
            try:hosts.update(socket.gethostbyname_ex(socket.gethostname())[2])
            except OSError:pass
        else:hosts={opt.host}
        print('Lakebound  /  '+('Solo' if not opt.rooms else 'Optional rooms'),flush=True)
        for h in sorted(hosts):print('http://'+h+':'+str(port)+site.base,flush=True)
        print('Ctrl+C to stop',flush=True)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':run()
