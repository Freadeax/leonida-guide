"""python tools/compare_compass.py /path/to/locations.json  (after node tools/compass.mjs)"""
import csv
import hashlib
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

raw = Path(sys.argv[1]).read_bytes()
print("Open GTA 6 Map SHA-256", hashlib.sha256(raw).hexdigest())
locations = json.loads(raw)
refs = {o["id"]: (round(o["x"] * 32 - 16384), round(16384 - o["y"] * 32)) for o in locations}
grid = defaultdict(list)
for key, (x, y) in refs.items():
    grid[x // 100, y // 100].append(key)


def compare(row):
    if not row["X"]:
        return "Kein Punkt", "", ""
    x, y = int(row["X"]), int(row["Y"])
    ref = row["OGM"]
    if ref:
        if ref not in refs:
            return "Referenz fehlt", ref, ""
        d = math.dist((x, y), refs[ref])
        return ("ID bis 2 m" if d <= 2 else "ID prüfen"), ref, round(d, 1)
    # This is purely a neighbourhood search. It must not move or confirm a pin.
    candidates = (key for i in range(-1, 2) for j in range(-1, 2)
                  for key in grid[x // 100 + i, y // 100 + j])
    d, near = min(((math.dist((x, y), refs[key]), key) for key in candidates),
                  default=(math.inf, ""))
    if d > 100:
        return "Kein Nachbar bis 100 m", "", ""
    return "Nur räumlich", near, round(d, 1)


with open("research/compass.csv", encoding="utf-8") as source, open(
    "research/compass-comparison.csv", "w", encoding="utf-8", newline=""
) as target:
    writer = csv.writer(target, lineterminator="\n")
    writer.writerow(["ID", "Vergleich", "OGM-ID oder nächster Nachbar", "Distanz_m"])
    counts = Counter()
    for row in csv.DictReader(source):
        result = compare(row)
        counts[result[0]] += 1
        writer.writerow([row["ID"], *result])
    print(counts)
