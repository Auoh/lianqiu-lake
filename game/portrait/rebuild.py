"""Rebake the portrait outside the live build. See SOURCES.md."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from urllib.request import urlopen
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / "tmp" / "portrait"
MANIFEST = json.loads((HERE / 'sources.json').read_text(encoding='utf-8'))
ATLAS = (
    '[0:v]crop=820:1792:1228:256,scale=768:1536:flags=lanczos,format=rgba[a];'
    '[1:v]scale=1024:1024:flags=lanczos,format=rgba,lutrgb=a=round(val/42.5)*42.5[b];'
    '[2:v]scale=512:512:flags=lanczos,format=rgba[c];'
    '[3:v]scale=256:256:flags=lanczos,format=rgba,lutrgb=r=val*0.73+56:g=val*0.75+41:b=val*0.8+35[d];'
    '[4:v]scale=256:256:flags=lanczos,format=rgba,lutrgb=r=val*0.75+46:g=val*0.8+32:b=val*0.8+27[e];'
    '[a][b][c][d][e]xstack=inputs=5:layout=0_0|768_0|768_1024|1280_1024|1280_1280:fill=white,format=bgra'
)
MAPS = [
    'skins/young_asian_female/young_lightskinned_female_diffuse3.png',
    'hair/ponytail01/ponytail01_diffuse.png', 'eyes/materials/brown_eye.png',
    'eyebrows/eyebrow003/eyebrow003.png', 'eyelashes/eyelashes01/eyelashes01.png',
]


def verify(path, expected, read):
    body = path.read_bytes() if path.is_file() else read()
    if hashlib.sha256(body).hexdigest() != expected:
        raise ValueError(f'Unexpected source revision in {path}')
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(body)


def source_files():
    root = 'https://raw.githubusercontent.com/makehumancommunity/mpfb2/' + MANIFEST['mpfbCommit']
    for name, expected in MANIFEST['mpfb'].items():
        verify(CACHE / Path(name).name, expected, lambda: urlopen(root + '/' + name, timeout=45).read())
    archive = CACHE / 'makehuman_system_assets_cc0.zip'
    missing = [name for name in MANIFEST['system'] if not (CACHE / name).exists()]
    if missing and not archive.exists():
        with urlopen(MANIFEST['systemArchive'], timeout=120) as response:
            archive.parent.mkdir(parents=True, exist_ok=True)
            archive.write_bytes(response.read())
    if missing:
        with ZipFile(archive) as pack:
            for name in missing:
                verify(CACHE / name, MANIFEST['system'][name], lambda: pack.read(name))
    for name, expected in MANIFEST['system'].items():
        verify(CACHE / name, expected, (CACHE / name).read_bytes)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--blender', default='blender')
    parser.add_argument('--ffmpeg', default='ffmpeg')
    args = parser.parse_args()
    source_files()
    inputs = [token for name in MAPS for token in ['-i', name]]
    subprocess.run([args.ffmpeg, '-loglevel', 'error', *inputs, '-filter_complex', ATLAS,
                    '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', '-y', 'atlas.webp'],
                   check=True, cwd=CACHE)
    subprocess.run([args.blender, '-b', '-t', '2', '--factory-startup', '--python-exit-code', '1',
                    '--python', str(HERE / 'bake.py'), '--', str(CACHE)], check=True, cwd=CACHE)
    print('Output', CACHE / 'data.js')
    print('Matches current game', (CACHE / 'data.js').read_bytes() == (HERE / 'data.js').read_bytes())
