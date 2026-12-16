"""Use --live to also verify an already running local instance."""
import argparse, gzip, hashlib, http.client, io, json, sys
from pathlib import Path
from types import SimpleNamespace
from serve import Handler, Site, ROOT, CHUNK

class Pipe:
    def __init__(self,req):
        self.incoming=io.BytesIO(req)
        self.outgoing=io.BytesIO()
        self.largest_write=0
    def sendall(self,b):
        self.largest_write=max(self.largest_write,len(b))
        self.outgoing.write(b)
    def makefile(self,*args):return self.incoming
    def settimeout(self,t):pass

def send(site,name,method='GET',body=None,headers=None):
    h={'Host':'example.internal:8787','Accept-Encoding':'gzip','Connection':'close'}
    if headers:h.update(headers)
    msg=b'' if body is None else json.dumps(body).encode()
    if msg:h['Content-Length']=str(len(msg))
    wire=(method+' '+name+' HTTP/1.1\r\n'+''.join(k+': '+v+'\r\n' for k,v in h.items())+'\r\n').encode()+msg
    stream=Pipe(wire)
    Handler(stream,('127.0.0.1',55122),SimpleNamespace(site=site))
    if name.endswith('.mp4'):assert stream.largest_write<=CHUNK
    resp=http.client.HTTPResponse(Pipe(stream.outgoing.getvalue()),method=method)
    resp.begin()
    return resp.status,resp.headers,resp.read()

def test():
    manifest=json.loads((ROOT/'manifest.json').read_text('utf8'))
    site=Site('/lake/')
    assert send(site,'/lake')[0]==302
    total=0
    for path,digest in manifest['sha256'].items():
        url=site.base+path
        code,h,data=send(site,url)
        assert code==200 and int(h['Content-Length'])==len(data),path
        if path.endswith(('.html','.js')) or '-preview-' in path:total+=len(data)
        if path.endswith('mp4'):
            assert h['Content-Type']=='video/mp4' and data[4:8]==b'ftyp'
            assert h['Accept-Ranges']=='bytes'
            for pattern,chunk in [('0-511',data[:512]),('-65536',data[-65536:]),('120-',data[120:]),('27-193',data[27:194])]:
                code2,h2,body=send(site,url,headers={'Range':'bytes='+pattern})
                assert code2==206 and int(h2['Content-Length'])==len(chunk) and body==chunk
            code2,h2,body=send(site,url,'HEAD',headers={'Range':'bytes=27-193'})
            assert code2==206 and not body and h2['Content-Length']=='167'
            assert h2['Content-Range']==f'bytes 27-193/{len(data)}'
            for pattern in ('900000000-','-0','512-0','-','0-5,9-14'):
                code2,h2,body=send(site,url,headers={'Range':'bytes='+pattern})
                assert code2==416 and h2['Content-Range']==f'bytes */{len(data)}'
        elif path.endswith('bin'):
            assert not h.get('Content-Encoding') and len(gzip.decompress(data))>1024
            if path.startswith('assets/portrait-'):
                assert len(data)==manifest['models']['portrait']
                parts,atlas=json.loads(gzip.decompress(data))
                assert parts[0][0]=='face' and atlas.startswith('UklGR')
        else:
            assert h['Content-Encoding']=='gzip'
            data=gzip.decompress(data)
        if path=='index.html':
            assert b'data-rooms="on"' in data and h['Cache-Control']=='no-cache'
            data=data.replace(b'data-rooms="on"',b'data-rooms="off"')
        else:assert 'immutable' in h['Cache-Control']
        assert hashlib.sha256(data).hexdigest()==digest
        assert send(site,url,headers={'If-None-Match':h['ETag']})[0]==304
        assert not send(site,url,'HEAD')[2]
    assert abs(total-manifest['first_bytes_gzip'])<64
    pwa=manifest.get('pwa',{})
    assert set(pwa)>={'manifest.webmanifest','sw.js','pwa-192.png','pwa-512.png','pwa-512-maskable.png','apple-touch-icon.png'}
    for path,digest in pwa.items():
        url=site.base+path
        code,h,data=send(site,url)
        assert code==200 and int(h['Content-Length'])==len(data),path
        if path.endswith('.png'):
            assert h['Content-Type']=='image/png' and data[:8]==b'\x89PNG\r\n\x1a\n' and not h.get('Content-Encoding')
        else:
            assert h['Content-Encoding']=='gzip'
            data=gzip.decompress(data)
        assert h['Cache-Control']=='no-cache',path
        assert hashlib.sha256(data).hexdigest()==digest,path
        assert send(site,url,headers={'If-None-Match':h['ETag']})[0]==304,path
        if path=='manifest.webmanifest':
            m=json.loads(data)
            assert m['display']=='fullscreen' and m['start_url']=='./' and m['scope']=='./' and m['orientation']=='landscape'
            assert m['background_color']==m['theme_color']=='#0b353e'
            assert {i['src'] for i in m['icons']}>={'./pwa-192.png','./pwa-512.png','./pwa-512-maskable.png'}
        if path=='sw.js':
            text=data.decode('utf8')
            assert "location.origin" in text and "lakebound-" in text
            for name in manifest['sha256']:
                if not name.endswith('.mp4'):assert './'+name in text, name
            for name in pwa:assert './'+name in text, name
    page=send(site,'/lake/',headers={'Accept-Encoding':'gzip;q=0'})[2]
    assert b'data-rooms="on"' in page
    assert b'<link rel="manifest" href="./manifest.webmanifest">' in page
    assert b'apple-touch-icon' in page and b'viewport-fit=cover' in page
    assert send(site,'/lake/healthz')[2]==b'ok\n'
    assert send(site,'/lake/serve.py')[0]==404 and send(site,'/api/room')[0]==404
    def join(i,r='TEST',quit=False):
        return dict(id='player00'+str(i),room=r,mode='car',x=i,y=1,z=0,a=1,quit=quit)
    def ask(i,r='TEST',quit=False):
        code,_,b=send(site,'/lake/api/room','POST',join(i,r,quit),{'Origin':'http://example.internal:8787'})
        assert code==200
        return json.loads(b)
    assert not ask(0) and ask(1)[0]['x']==0 and ask(0)[0]['x']==1
    assert not ask(2,'OTHER')
    ask(1,quit=True)
    assert not ask(0)
    key='/lake/api/online'
    def count(tab):
        code,_,response=send(site,key,'POST',{'tab':tab})
        assert code==200
        return json.loads(response)
    assert count('a'*32)==count('a'*32)=={'online':1}
    assert count('b'*32)=={'online':2}
    assert send(site,key,'POST',{'tab':'b'*32,'leave':True})[0]==200
    assert count('a'*32)=={'online':1}
    for invalid in ({'tab':'bad'},{'tab':'a'*32,'x':10},{'tab':'c'*32,'leave':'yes'},{'id':'player00'}):
        assert send(site,key,'POST',invalid)[0]==400
    assert send(site,key,'POST',{'tab':'a'*32},{'Sec-Fetch-Site':'cross-site'})[0]==403
    assert send(site,key)[0]==404
    assert send(site,'/lake/api/room','POST',dict(join(1),wave='free text'))[0]==400
    assert send(site,'/lake/api/room','POST',dict(join(1),wave=True))[0]==200
    assert ask(0)[0]['wave'] is True
    assert 'wave' not in ask(1)[0] and not ask(3,'AWAY')
    # Emulate an expired greeting without waiting. A second wave within
    # the 6-second cooldown must not make it visible again.
    other=('TEST',join(1)['id'])
    site.waves[other]-=4
    assert send(site,'/lake/api/room','POST',dict(join(1),wave=True))[0]==200
    assert 'wave' not in ask(0)[0]
    ask(1,quit=True)
    assert other not in site.waves
    for i in range(12,0,-1):ask(i)
    assert [q['x'] for q in ask(0)]==list(range(1,8))
    assert send(site,'/lake/api/room','POST',join(3),{'Origin':'https://other.invalid'})[0]==403
    assert send(site,'/lake/api/room','POST',join(3,'!'))[0]==400
    site.sweep(site.last_sweep+20);assert not site.players
    site.sweep(site.last_sweep+70);assert not site.tabs
    solo=Site('/',False)
    assert send(solo,'/api/room','POST',join(3))[0]==404
    assert send(solo,'/api/online','POST',{'tab':'a'*32})[0]==404
    assert b'data-rooms="off"' in gzip.decompress(send(solo,'/')[2])
    print('PASS release hashes, HTTP handler, gzip, etag, subpath, rooms, anonymous tabs, wave, solo. First load:',total,'bytes')
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--live',type=int,metavar='LOCAL_PORT')
    p.add_argument('--base',default='/')
    a=p.parse_args()
    test()
    if a.live:
        con=http.client.HTTPConnection('127.0.0.1',a.live,timeout=5)
        path=Site(a.base).base
        manifest=json.loads((ROOT/'manifest.json').read_text('utf8'))
        for suffix in ['healthz','']+list(manifest['sha256'])[1:]+list(manifest.get('pwa',{})):
            con.request('GET',path+suffix,headers={'Accept-Encoding':'gzip'})
            r=con.getresponse();data=r.read()
            if r.getheader('Content-Encoding')=='gzip':data=gzip.decompress(data)
            assert r.status==200 and data,suffix
            print('OK',suffix or 'index',len(data))
        con.close()
        print('PASS local HTTP')

