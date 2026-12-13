from pathlib import Path
import os
preview=os.getenv('LAKE_DEV')=='1'
d=Path(__file__).resolve().parent
(d/'dist').mkdir(exist_ok=True)
base=(d/'base.js').read_text(encoding='utf8')
code=(d/'three.module.min.js').read_text(encoding='utf8')
body,export=code.rsplit('export{',1)
names=[s.split(' as ') for s in export.split('}')[0].split(',')]
library='/*'+(d/'LICENSE').read_text()+'*/\nconst THREE=(()=>{'+body+'return {'+','.join(x[-1]+':'+x[0] for x in names)+'}})();'
scene='\n'.join([base]+[(d/(n+'.js')).read_text(encoding='utf8') for n in ['grit','surface','atlas','places','park','habitat','town','forest-quarter','world','districts','scenery','lamps','interiors','festival','foyers','tram','rail','station-life','campus','waterfront','sights','heritage','bridge-walk','west-architecture','east-architecture','grounding','stream','optics','cars','motion','portrait/data','portrait/view','people','actors','coach','detail','coachwork','salon','booths','motorshow','tour','explore','performance','living','conductor','crew','climate','journal','soundscape','runcheck','service','drive','valet','reel','heli','post','arrival','skiff','angling','lake','paths','trail','action-cue','work-pass','silk','wayfinding','recording','play'] if not preview or (d/(n+'.js')).exists()])
scene=scene.replace('  h.pose(0,0,false,cycling)', '  people.fit(h,id,color,cycling,batch);h.pose(0,0,false,cycling)')
import json,gzip,base64
curves=json.loads((d/'motion/curves.json').read_text('utf8'))
assert len(curves)==2 and all(len(clip)==9 and all(len(track)==32 for track in clip) for clip in curves)
scene=scene.replace('/*GAIT_CURVES*/',json.dumps(curves,separators=(',',':')))

model=d/'model'
data=(model/'S9-web.bin').read_bytes()+(model/'S9-web.ao').read_bytes()
frag=(model/'s9.frag').read_text('utf-8-sig')
frag=frag[:frag.index('vec3 background()')]+frag[frag.index('float line2('):]
frag=frag.replace('if(layer==0){frag=vec4(background(),1.);return;}','').replace('vec3(eye.x,layer==2?-eye.y:eye.y,eye.z)','eye')
frag=frag.replace('vec3 panelDisplay()', (d/'dash.glsl').read_text('utf-8-sig')+'\nvec3 panelDisplay()').replace('frame(v,vec2(.144,.255),.126)-frame(v,vec2(.092,.203),.089)','speedDisplay(v)')
# A single initialized result also avoids spurious uninitialized-return warnings in ANGLE D3D11.
panel,rest=frag.split('vec3 panelDisplay(){',1)
aa,bb=rest.split('void main(){',1)
aa=aa.replace('  return c;','  result=c;').replace(' if(P.z<.8){',' vec3 result=vec3(0.);\n if(P.z<.8){').replace(' vec2 v=vec2((P.x-.402)', ' else {\n vec2 v=vec2((P.x-.402)').replace('\n return c;\n}', '\n result=c;\n }\n return result;\n}')
assert 'return result;' in aa and aa.count('result=c;')==2
frag=panel+'vec3 panelDisplay(){'+aa+'void main(){'+bb
frag=frag.replace('in vec3 N;', 'in vec3 N;\nin vec3 wheelSpace;')
frag=frag.replace('if(id==5)c*=.67;', """if(id==5){
  // Object-space tread and moulding rotate with the hub, including while steering.
  float radiusT=length(wheelSpace.yz);
  float lateralT=abs(wheelSpace.x);
  float footprintT=length(fwidth(wheelSpace));
  float sharpT=1.-smoothstep(.001,.007,footprintT);
  float phaseT=atan(wheelSpace.z,wheelSpace.y)/6.2831853+.5;
  float rimT=smoothstep(.271,.294,radiusT)*(1.-smoothstep(.345,.36,radiusT));
  float beadT=abs(fract((radiusT-.277)*33.0)-.5);
  float ridgeT=1.-smoothstep(.014,.072,beadT);
  float knurlT=smoothstep(.15,.35,fract(phaseT*237.+radiusT*26.));
  float shoulderT=smoothstep(.339,.367,radiusT);
  float obliqueT=abs(fract(phaseT*74.+lateralT*9.)-.5);
  float grooveT=min(abs(lateralT-.073),abs(lateralT-.026));
  float cutT=1.-smoothstep(.0018,.0047,grooveT);
  float ribsT=(1.-smoothstep(.025,.12,obliqueT))*smoothstep(.013,.083,lateralT);
  float rubT=hash(floor(142.*wheelSpace));
  float polishT=.5+.5*sin(phaseT*31.416+radiusT*64.);
  float dustT=(.7+.3*polishT)*(.7+.3*rubT)*(.54+.47*sharpT);
  c=c*(.84+.17*nv)+vec3(.0096,.0092,.0086)*dustT*(1.-.72*lqWet);
  c+=vec3(.018,.019,.021)*rimT*sharpT*(.19+.46*ridgeT+.26*knurlT+.26*grain);
  c+=vec3(.011,.012,.014)*fres*shoulderT*(1.+lqWet);
  c*=1.-max(cutT,ribsT)*sharpT*shoulderT*.85;
  c*=.43+.57*smoothstep(.005,.059,P.y);
 }""")
for line in ['uniform int layer;','uniform mat4 invVP;','uniform sampler2D reflected;','uniform bool withMirror;']:frag=frag.replace(line,'')
scene=scene.replace('/*GRIT*/',json.dumps(base64.b64encode((d/'grit.ktx2').read_bytes()).decode())).replace('/*FRAG*/',json.dumps(frag)).replace('/*PACKED*/',json.dumps(base64.b64encode(gzip.compress(data,7,mtime=0)).decode())).replace('/*VIEWS*/',json.dumps(json.loads((model/'cameras.json').read_text('utf-8-sig'))[10:13]))
for level in ['road','far']:
    payload=b''.join((model/('S9-'+level+'.'+ext)).read_bytes() for ext in ('bin','ao'))
    scene=scene.replace('/*'+level.upper()+'*/',json.dumps(base64.b64encode(gzip.compress(payload,7,mtime=0)).decode()))
for level in ['road','far','web']:
    payload=b''.join((model/('S9T-'+level+'.'+ext)).read_bytes() for ext in ('bin','ao'))
    scene=scene.replace('/*T'+level.upper()+'*/',json.dumps(base64.b64encode(gzip.compress(payload,7,mtime=0)).decode()))
# Captions are tiny. The longer technical films are range-readable HTTP assets, never part of the startup bundle.
subtitles={f.stem:json.loads(f.read_text('utf8')) for f in sorted((d/'narration'/'stems').glob('*.json'))}
scene=scene.replace('/*SUBTITLES*/',json.dumps(subtitles,ensure_ascii=False))
clips=json.loads((d.parent/'media.json').read_text('utf8'))
# MP4s are an optional local content pack. Never generate requests for absent media.
clips={key:path for key,path in clips.items() if (d.parent/'site/public'/path).is_file()}
scene=scene.replace('/*CLIPS*/',json.dumps(clips)).replace('/*TRAILCSS*/',json.dumps((d/'trail.css').read_text('utf8')))
scene=scene.replace('/*CUECSS*/',json.dumps((d/'action-cue.css').read_text('utf8')))
recording='<style>'+(d/'recording.css').read_text('utf8')+'</style>'+(d/'recording.html').read_text('utf8')
scene=scene.replace('/*RECORDER_UI*/',json.dumps(recording,ensure_ascii=False))
page=(d/'page.html').read_text(encoding='utf8').replace('<!--BOOK-->',(d/'journal.html').read_text('utf-8-sig')+(d/'theatre.html').read_text('utf-8-sig')).replace('/*THREE*/',library).replace('/*SCENE*/',scene)
(d/'dist/index.html').write_text(page,encoding='utf8')
