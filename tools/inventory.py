"""Read-only inventory of marked Leonida data blocks."""
import argparse
import json
from pathlib import Path
import zipfile

def decode(text):
    start = text.index("/*DATEN*/") + len("/*DATEN*/")
    end = text.index("/*ENDE*/", start)
    return json.loads(text[start:end])

def inventory(site):
    def read(name):
        if site.is_file():
            with zipfile.ZipFile(site) as archive:
                return archive.read(name).decode("utf-8")
        return (site / name).read_text(encoding="utf-8")
    n = decode(read("nachtrag.js"))
    l = decode(read("lage.js"))
    return {"version": n.get("version"), "counts": {k: len(v) for k,v in n.items() if isinstance(v,(list,dict))}, "position_records": len(l), "scope": "generated blocks only"}

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--site", type=Path, default=Path("public"))
    print(json.dumps(inventory(p.parse_args().site), ensure_ascii=False, indent=2))
