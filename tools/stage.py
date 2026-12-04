"""Generate a reviewable patch outside the source tree; never publish."""
import argparse
import copy
import difflib
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

import maintenance as m


def stage(site, batch, output):
    site = site.resolve()
    output = output.resolve()
    if output == site or site in output.parents:
        raise ValueError("output must be outside source tree")
    if output.exists():
        raise FileExistsError(output)

    source, positions = m.read_site(site)
    original, _, _ = m.decode(source)
    candidate = copy.deepcopy(original)
    added = m.plan(candidate, m.decode(positions)[0], batch)
    generated = m.encode(source, candidate)
    if m.decode(generated)[0] != candidate:
        raise ValueError("roundtrip failed")

    # Compare formatted JSON, since the wire format stores the entire block on one line.
    def lines(data):
        return json.dumps(data, ensure_ascii=False, indent=2).splitlines(keepends=True)
    review = "".join(difflib.unified_diff(
        lines(original), lines(candidate), fromfile="Nachtragsdaten (Basis)",
        tofile="Nachtragsdaten (Vorschau)",
    ))
    with tempfile.TemporaryDirectory() as tmp:
        js_file = Path(tmp) / "nachtrag.js"
        js_file.write_bytes(generated.encode("utf-8"))
        subprocess.run(["node", "--check", str(js_file)], check=True)

    def digest(value):
        return hashlib.sha256(value.encode("utf-8")).hexdigest()
    report = {
        "added": added, "base_sha256": digest(source),
        "candidate_sha256": digest(generated), "node_syntax": "passed",
        "status": "staged only; full repository checks required",
    }
    output.mkdir(parents=True, exist_ok=False)
    try:
        (output / "nachtrag.js").write_bytes(generated.encode("utf-8"))
        (output / "changes.diff").write_text(review, encoding="utf-8")
        (output / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    except OSError:
        shutil.rmtree(output)
        raise
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--batch", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    batch = json.loads(args.batch.read_text(encoding="utf-8"))
    print(json.dumps(stage(args.site, batch, args.output), indent=2))
