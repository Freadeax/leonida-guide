import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import maintenance
import stage


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def batch():
    return {
        "batch_id": "integration-test-only",
        "date": "2026-12-04",
        "sources": {"fixture": {
            "name": "Fixture", "url": "https://example.org",
            "grade": "A", "accessed": "2026-12-04", "evidence": "Nur Testdaten",
        }},
        "entries": {"tipps": [{
            "thema": "Testfall Wartungskern /*ENDE*/",
            "t": "Synthetischer Prüfeintrag",
            "en": {"thema": "Maintenance test", "t": "Synthetic test data"},
            "src": ["fixture"],
        }]},
    }


class StageTest(unittest.TestCase):
    def test_cli_with_current_repo_data_leaves_source_untouched(self):
        site = ROOT / "public"
        originals = {f: digest(site / f) for f in ("nachtrag.js", "lage.js", "tiles/index.json")}
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            batch_path = directory / "batch.json"
            batch_path.write_text(json.dumps(batch()), encoding="utf-8")
            output = directory / "candidate"
            result = subprocess.run(
                [sys.executable, str(ROOT / "tools/stage.py"), "--site", str(site),
                 "--batch", str(batch_path), "--output", str(output)],
                capture_output=True, text=True, check=True,
            )
            report = json.loads(result.stdout)
            self.assertEqual(report, json.loads((output / "report.json").read_text()))
            self.assertEqual(report["added"], {"tipps": 1})
            self.assertEqual(report["base_sha256"], originals["nachtrag.js"])
            self.assertEqual(report["candidate_sha256"], digest(output / "nachtrag.js"))
            source = (site / "nachtrag.js").read_bytes().decode("utf-8")
            candidate = (output / "nachtrag.js").read_bytes().decode("utf-8")
            orig, a, b = maintenance.decode(source)
            new, c, d = maintenance.decode(candidate)
            self.assertEqual((source[:a], source[b:]), (candidate[:c], candidate[d:]))
            self.assertEqual(new["tipps"][:-1], orig["tipps"])
            self.assertEqual(new["positionen"], orig["positionen"])
            self.assertEqual(new["tipps"][-1]["en"]["thema"], "Maintenance test")
            diff = (output / "changes.diff").read_text()
            self.assertIn("+      \"thema\": \"Testfall Wartungskern /*ENDE*/\"", diff)
            self.assertLess(len(diff), 4096)
            self.assertFalse((output / "lage.js").exists())
            self.assertFalse((output / "tiles").exists())
        self.assertEqual(originals, {f: digest(site / f) for f in originals})

    def test_zip_source_remains_byte_identical(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            source = directory / "input.zip"
            with zipfile.ZipFile(source, "w") as archive:
                for name in ("nachtrag.js", "lage.js"):
                    archive.write(ROOT / "public" / name, name)
            before = digest(source)
            report = stage.stage(source, batch(), directory / "candidate")
            self.assertEqual(report["added"], {"tipps": 1})
            self.assertEqual(before, digest(source))

    def test_rejects_output_inside_site_and_existing_output(self):
        site = ROOT / "public"
        with self.assertRaisesRegex(ValueError, "outside source tree"):
            stage.stage(site, batch(), site / "candidate")
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(FileExistsError):
                stage.stage(site, batch(), Path(tmp))

    def test_invalid_batch_creates_no_output(self):
        broken = batch()
        broken["entries"]["tipps"][0]["src"] = "fixture"
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "candidate"
            with self.assertRaisesRegex(ValueError, "missing batch evidence"):
                stage.stage(ROOT / "public", broken, output)
            self.assertFalse(output.exists())
