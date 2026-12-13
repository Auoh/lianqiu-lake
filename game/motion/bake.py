"""Rebuild compact gait curves in Blender from CMU ASF and AMC source files.

Run from the project directory, see README.md. No network or Blender scene edits.
"""
from pathlib import Path
import hashlib
import json
import math
import re
import sys

from mathutils import Euler, Vector

HERE = Path(__file__).resolve().parent
RAW = Path(sys.argv[sys.argv.index("--") + 1])
SHA = {
    "07.asf": "c29414591d76a34885bff0b04a2666bf9659f869751a2549591c55277cf95b04",
    "07_01.amc": "3ca8e8b834481c97c32e9dd555f8c9023e33b6c52d93c9d556c83570204bf3f2",
    "09.asf": "be10dbce393fd60a2d322410032d618757afcc5bb2f7a508d887c5b0213f1897",
    "09_01.amc": "02c94e8c2d4d2ff05f9a784f06403700c2c9d7caedd9bd92b50284d1a05f2bee",
}


def read(name):
    data = (RAW / name).read_bytes()
    if hashlib.sha256(data).hexdigest() != SHA[name]:
        raise ValueError('Unexpected Vicon take: ' + name)
    return data.decode("ascii")


def xyz(degrees):
    return Euler(tuple(math.radians(x) for x in degrees), "XYZ").to_matrix()


def read_take(subject):
    bones = {}
    raw = read(subject + ".asf").split(":bonedata")[1].split(":hierarchy")[0]
    for body in re.findall(r"\bbegin\b(.*?)\bend\b", raw, re.S):
        props = {s.split()[0]: s.split()[1:] for s in body.splitlines() if s.strip()}
        axes = xyz(map(float, props["axis"][:3]))
        bones[props["name"][0]] = (axes, props.get("dof", []), Vector(tuple(map(float, props["direction"]))))
    frames = {}
    for line in read(subject + "_01.amc").splitlines():
        tokens = line.split()
        if not tokens or line.startswith(("#", ":")):
            continue
        if tokens[0].isdigit():
            frame = frames[int(tokens[0])] = {}
        else:
            frame[tokens[0]] = list(map(float, tokens[1:]))

    def angles(at):
        data = frames[at]

        def rot(name):
            basis, order, _ = bones[name]
            d = dict(zip(order, data[name]))
            return basis @ xyz(d.get(k, 0) for k in ("rx", "ry", "rz")) @ basis.transposed()

        result = list((rot("lowerback") @ rot("upperback") @ rot("thorax")).to_euler("XYZ"))
        for side in ("l", "r"):
            upper = side + "humerus"
            axis = rot(side + "clavicle") @ rot(upper) @ bones[upper][2]
            # In the player's rest pose the arms point down instead of sideways.
            result.extend([math.atan2(-axis.z, -axis.y), math.asin(axis.x),
                           -math.radians(data[side + "radius"][0])])
        return result

    return angles


def cycle(subject, start, period):
    sample = read_take(subject)
    # One left foot strike to the next. Crossfade both sides of the seam.
    def smooth(i):
        f = start + i * period / 32
        w = max(0, 1 - min(i, 32-i) / 4) * .5
        def blur(t):
            values = [sample(round(t) + k) for k in range(-2, 3)]
            return [sum(a*b for a,b in zip(row,(1,2,3,2,1)))/9 for row in zip(*values)]
        centre = blur(f)
        if not w:
            return centre
        other = blur(f + period if i < 16 else f - period)
        return [a + (b - a) * w for a, b in zip(centre, other)]
    take = list(zip(*(smooth(i) for i in range(32))))
    for row in take:
        print(subject, *[round(math.degrees(a),1) for a in (min(row),sum(row)/32,max(row),row[0])])
    return [[round(v * 1000) for v in row] for row in take]


data = [cycle("07", 52, 130), cycle("09", 38, 88)]
(HERE / "curves.json").write_text(json.dumps(data, separators=(",", ":"))+"\n", encoding="utf8")
