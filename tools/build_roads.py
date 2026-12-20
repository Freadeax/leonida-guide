"""python3 tools/build_roads.py /path/to/gtageolib/data
Adapted data © gtadb.org and all contributors, CC BY 4.0.
https://github.com/rolux/gtageolib/tree/c79b8b458c16ca8e2a7dc1b31cd84b53c0a030b6/data
"""
import base64
import hashlib
import json
from pathlib import Path
import sys


def build(base):
    def read(name, digest):
        data = (base / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"{name} differs from reviewed 2026-12-17 input")
        return data

    source = json.loads(read("routes.json", "bdc2d5fb6d57a9993f84d2502c9628bb2a212c94ca538f1834b5bd3c7b9fc111"))
    terrain = read("terrain_10m.bin", "491b84b6a31300f6bcb44a2345632ea538e40b1b2e1902ea86f8c9300de5bf20")
    land = bytearray(len(terrain) // 8)
    for i, value in enumerate(terrain):
        if value:
            land[i // 8] |= 1 << (i % 8)
    nodes = source["roads"]["nodes"]
    def mask(*names):
        return sum(1 << source["node_flags"].index("PNF_" + name) for name in names)
    exclude = mask("WaterNode", "NoGps", "AirportTaxi", "AirportRunway")
    ramp = mask("HighwayExitRoad", "HighwaySlipRoad")
    circle = mask("Roundabout")
    xyz, segments, index = [], [], {}
    def node(i):
        if i not in index:
            index[i] = len(index)
            xyz.extend(round(v * 10) for v in nodes[i][:3])
        return index[i]

    for ids, kind, name, mph, forward, backward, _ in source["roads"]["ways"]:
        if source["classes"][kind] in ("restricted", "train_track", "bike_lane", "unnamed_13"):
            continue
        if not (forward or backward):
            continue
        for a,b in zip(ids,ids[1:]):
            f,g = nodes[a][3],nodes[b][3]
            if a == b or (f | g) & exclude:
                continue
            flags = int(forward > 0) + 2 * int(backward > 0) + 4 * bool(f & ramp and g & ramp) + 8 * bool(f & g & circle)
            segments.extend([node(a),node(b),kind,name,mph,flags])
    payload = dict(version=1, credit="gtadb.org and all contributors (CC BY 4.0), filtered and quantized",
                   names=source['names'], classes=source['classes'], xyz=xyz, edges=segments,
                   land=base64.b64encode(land).decode())
    print(len(index), "nodes", len(segments)//6, "edges")
    return payload


if __name__ == "__main__":
    path = Path(__file__).resolve().parents[1] / "public" / "roads-20261217.json"
    path.write_text(json.dumps(build(Path(sys.argv[1])),separators=(',',':'))+'\n', encoding='ascii')
