"""Regression cases for v0.3. All fixtures are fictional and never copied to production."""
import copy
import os
from pathlib import Path
import tempfile
import unittest
import sys

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
import maintenance_v3 as m


def source():
    return {"name":"Synthetic regression fixture, never publish",
            "url":"https://example.invalid/leonida-test","grade":"A",
            "accessed":"2026-12-27","kind":"editorial",
            "platform":"fixture","version":"fixture",
            "locator":"unit test","evidence":"Synthetic local regression evidence, no game claim."}


def place():
    return {"id":"test-v3-new-place","k":"aktiv","typ":"Basketballkorb","q":"e",
            "n":"Synthetischer Feldversuch – niemals übernehmen","r":"Key Lento","t":"Nur technischer Test.",
            "en":{"n":"Synthetic field fixture – never publish","r":"Key Lento","t":"Technical test only."},
            "src":["test-v3-source"]}


def synthetic_batch(sitehash):
    return {"schema_version":3,"batch_id":"test-v3-fixture","date":"2026-12-27",
            "base_site_sha256":sitehash,"sources":{"test-v3-source":source()},
            "entries":{"orte":[place()]}}


class PlanTests(unittest.TestCase):
    def setUp(self):
        old={**place(),"id":"old-place","n":"Anderer Ort","p":[1,2],"g":1,"src":["oldsrc"]}
        old_en={**old,"n":"Different place"}
        def lang(o):
            return {"places":[o],"categories":["aktiv"],"types":["aktiv|Basketballkorb"],"sources":{"oldsrc":{"name":"Old","url":"https://example.invalid/old"}},
                    "lists":{section:[] for section in m.FIELDS if section!="orte"},"limits":[-12000,-11000,6000,12000]}
        self.s={"de":lang(old),"en":lang(old_en)}
        self.n={"importiert":[],"quellen":{},"orte":[],"ergaenzen":{},"log":[],"positionen":{},**{s:[] for s in m.FIELDS if s!="orte"}}
        self.l={}
        self.b=synthetic_batch("base")

    def prep(self):
        return m.prepare(self.n,self.l,self.s,self.b,"base")

    def test_new_positionless_and_source_retention(self):
        n,l,plan=self.prep()
        self.assertEqual(l["test-v3-new-place"],["weg"])
        self.assertEqual(n["orte"][0]["en"],place()["en"])
        self.assertEqual(n["quellen"]["test-v3-source"]["url"],source()["url"])
        self.assertEqual(plan["added"]["orte"],1)
        self.assertEqual(self.n["orte"],[])  # pure dry-run

    def test_stale_base(self):
        self.b["base_site_sha256"]="other"
        with self.assertRaisesRegex(ValueError,"Basis geändert"):self.prep()

    def test_missing_english(self):
        del self.b["entries"]["orte"][0]["en"]["r"]
        with self.assertRaisesRegex(ValueError,"EN-Texte"):self.prep()

    def test_unsafe_source(self):
        self.b["sources"]["test-v3-source"]["grade"]="D"
        with self.assertRaisesRegex(ValueError,"A/B"):self.prep()

    def test_youtube_timecode_required(self):
        self.b["sources"]["test-v3-source"].update(url="https://youtu.be/example",kind="video")
        with self.assertRaisesRegex(ValueError,"Zeitstempel"):self.prep()

    def test_new_id_collision(self):
        self.b["entries"]["orte"][0]["id"]="old-place"
        with self.assertRaisesRegex(ValueError,"kollidiert"):self.prep()

    def test_unknown_type(self):
        self.b["entries"]["orte"][0]["typ"]="Neuer Typ"
        with self.assertRaisesRegex(ValueError,"Untertyp"):self.prep()

    def test_duplicate_candidate(self):
        self.b["entries"]["orte"][0]["n"]="Anderer Ort"
        self.b["entries"]["orte"][0]["r"]="Anderes Gebiet"
        _,_,p=self.prep()
        self.assertEqual(len(p["unresolved"]),1)
        token=p["unresolved"][0]["review_id"]
        self.b["duplicate_reviews"]={token:"Separater Testort mit unabhängigem Beleg"}
        self.assertEqual(self.prep()[2]["unresolved"],[])

    def test_exact_duplicate(self):
        self.b["entries"]["orte"][0]["n"]="Anderer Ort"
        with self.assertRaisesRegex(ValueError,"Exakte Ortsdubletten"):self.prep()

    def test_unknown_link(self):
        self.b["entries"]["orte"][0]["at"]="missing"
        with self.assertRaisesRegex(ValueError,"Unbekannter Ortsverweis"):self.prep()

    def test_position_requires_real_bounds(self):
        self.b["positions"]=[{"id":"test-v3-new-place","p":[99999,0],"g":0,
            "method":"visual-match","evidence":"Synthetische Begründung zur Prüfung der Grenzen.",
            "region":"Fixture","src":["test-v3-source"],"expected":{"p":None,"g":None}}]
        with self.assertRaisesRegex(ValueError,"Spielrasters"):self.prep()

    def test_reject_false_exactness(self):
        self.b["positions"]=[{"id":"test-v3-new-place","p":[1,2],"g":2,
            "method":"visual-match","evidence":"Synthetische Begründung zur Prüfung der Grenzen.",
            "src":["test-v3-source"],"expected":{"p":None,"g":None}}]
        with self.assertRaisesRegex(ValueError,"Kartenanker"):self.prep()

    def test_bilingual_correction_and_preserved_id(self):
        self.b["corrections"]=[{"id":"old-place","fields":{"t":"Korrektur, nur Test"},
            "en":{"t":"Correction, fixture only"},"src":["test-v3-source"],
            "reason":"Synthetischer Korrekturtest, nicht übernehmen",
            "expected":{"de":{"t":"Nur technischer Test."},"en":{"t":"Nur technischer Test."},"src":["oldsrc"]}}]
        n,_,p=self.prep()
        self.assertEqual(list(p["corrected"]),["old-place"])
        self.assertEqual(n["ergaenzen"]["old-place"]["en"]["t"],"Correction, fixture only")

    def test_replayed_batch(self):
        self.n["importiert"]=["test-v3-fixture"]
        with self.assertRaisesRegex(ValueError,"bereits importiert"):self.prep()

    def list_fix(self):
        self.n["tipps"]=[{"thema":"Geld","t":"Alter Testwert","en":{"thema":"Money","t":"Old fixture value"},"src":["oldsrc"],"neu":"2026-11-21"}]
        self.b["entries"]={}
        self.b["list_corrections"]=[{"section":"tipps","fields":{"t":"Neuer Testwert"},"en":{"t":"New fixture value"},
            "src":["test-v3-source"],"reason":"Synthetische Listenkorrektur, nicht übernehmen",
            "expected":{"de":{"thema":"Geld","t":"Alter Testwert"},"en":{"thema":"Money","t":"Old fixture value"},"src":["oldsrc"]}}]

    def test_list_correction_keeps_row_and_sources(self):
        self.list_fix()
        n,_,p=self.prep()
        self.assertEqual(len(n["tipps"]),1)
        self.assertEqual((n["tipps"][0]["t"],n["tipps"][0]["en"],n["tipps"][0]["src"]),
                         ("Neuer Testwert",{"thema":"Money","t":"New fixture value"},["oldsrc","test-v3-source"]))
        self.assertEqual(n["tipps"][0]["neu"],"2026-11-21")
        self.assertEqual(p["listfixed"][0]["old"]["de"]["t"],"Alter Testwert")
        self.assertEqual(self.n["tipps"][0]["t"],"Alter Testwert")  # pure dry-run

    def test_list_correction_stale_or_base_row(self):
        self.list_fix()
        self.b["list_corrections"][0]["expected"]["de"]["t"]="Steht nur in einer Basisdatei"
        with self.assertRaisesRegex(ValueError,"nicht eindeutig gefunden"):self.prep()

    def test_list_correction_needs_english_and_change(self):
        self.list_fix()
        self.b["list_corrections"][0]["en"]={}
        with self.assertRaisesRegex(ValueError,"EN-Texte"):self.prep()
        self.list_fix()
        self.n["tipps"][0]["src"]=["test-v3-source"]
        self.b["list_corrections"][0].update(fields={"t":"Alter Testwert"},en={"t":"Old fixture value"})
        self.b["list_corrections"][0]["expected"]["src"]=["test-v3-source"]
        with self.assertRaisesRegex(ValueError,"keine tatsächliche Korrektur"):self.prep()

    def test_list_correction_blocked_sections_and_twice(self):
        self.list_fix()
        self.b["list_corrections"][0]["section"]="glitches"
        with self.assertRaisesRegex(ValueError,"nicht freigegeben"):self.prep()
        self.list_fix()
        self.b["list_corrections"]*=2
        with self.assertRaisesRegex(ValueError,"nicht eindeutig gefunden|doppelt korrigiert"):self.prep()

    def test_verify_rejects_unexpected_list_change(self):
        fix={"section":"tipps","fields":("thema","t"),
             "old":{"de":{"thema":"Geld","t":"alt"},"en":{"thema":"Money","t":"old"},"src":["a"]},
             "new":{"de":{"thema":"Geld","t":"neu"},"en":{"thema":"Money","t":"new"},"src":["a","b"]}}
        def snap(t_de,t_en,src,extra=()):
            mk=lambda thema,t:{"places":[],"refGroups":{},"lists":{"tipps":[{"thema":thema,"t":t,"src":src},*extra]}}
            return {"de":mk("Geld",t_de),"en":mk("Money",t_en)}
        plan={"new":{},"corrected":{},"moved":{},"lists":{},"listfixed":[fix]}
        self.assertTrue(m.verify_changes(snap("alt","old",["a"]),snap("neu","new",["a","b"]),plan))
        with self.assertRaisesRegex(ValueError,"Listenkorrektur nicht in finalen Daten"):
            m.verify_changes(snap("alt","old",["a"]),snap("alt","old",["a"]),plan)
        other=({"thema":"x","t":"y","src":[]},)
        with self.assertRaisesRegex(ValueError,"Listenlänge|Altbestand"):
            m.verify_changes(snap("alt","old",["a"],other),snap("neu","new",["a","b"]),plan)

    def test_verify_accepts_correction_of_one_language(self):
        # verpassbar keeps no sources at runtime: an unchanged EN text equals old and new state.
        fix={"section":"verpassbar","fields":("n","t"),
             "old":{"de":{"n":"Frist","t":"alt"},"en":{"n":"Deadline","t":"same"},"src":["a"]},
             "new":{"de":{"n":"Frist","t":"neu"},"en":{"n":"Deadline","t":"same"},"src":["a","b"]}}
        def snap(t_de,t_en="same"):
            mk=lambda n,t:{"places":[],"refGroups":{},"lists":{"verpassbar":[{"n":n,"t":t}]}}
            return {"de":mk("Frist",t_de),"en":mk("Deadline",t_en)}
        plan={"new":{},"corrected":{},"moved":{},"lists":{},"listfixed":[fix]}
        self.assertTrue(m.verify_changes(snap("alt"),snap("neu"),plan))
        with self.assertRaisesRegex(ValueError,"Listenkorrektur nicht in finalen Daten"):
            m.verify_changes(snap("alt"),snap("alt"),plan)
        with self.assertRaisesRegex(ValueError,"Listenkorrektur nicht in finalen Daten|Altbestand"):
            m.verify_changes(snap("alt"),snap("neu","changed"),plan)

    def test_source_has_no_unverified_extra_keys(self):
        self.b["sources"]["test-v3-source"]["evil"]=True
        with self.assertRaisesRegex(ValueError,"unbekannt/fehlend"):self.prep()


class RealCheckoutTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site=Path(os.environ.get("LEONIDA_TEST_SITE",str(ROOT/"public"))).resolve()
        if not (cls.site/"index.html").exists():raise unittest.SkipTest("vollständiger Checkout fehlt")
        cls.digest=m.base_hash(cls.site)
        cls.snapshot=m.snapshot(cls.site)

    def test_runtime_all_references_and_tiles(self):
        self.assertTrue(len(self.snapshot["de"]["places"])>0)
        self.assertEqual(self.snapshot["de"]["errors"],[])
        self.assertEqual(self.snapshot["en"]["errors"],[])
        self.assertEqual(self.snapshot["tiles"]["missing"],[])

    def test_staging_regenerates_graph_and_never_mutates_checkout(self):
        s=self.snapshot;ix=m.indexes(s)
        old=ix["de"]["jason-haus"];old_en=ix["en"]["jason-haus"]
        batch=synthetic_batch(self.digest)
        batch["positions"]=[{"id":place()["id"],"p":old["p"],"g":0,"method":"visual-match",
            "evidence":"Synthetische Koordinate ausschließlich für diesen lokalen Test, niemals übernehmen.",
            "src":["test-v3-source"],"expected":{"p":None,"g":None},"region":"Testgebiet"}]
        batch["corrections"]=[{"id":"jason-haus","fields":{"t":"SYNTHETISCH – nicht veröffentlichen"},
            "en":{"t":"SYNTHETIC – never publish"},"src":["test-v3-source"],"reason":"Synthetischer Regressionstest",
            "expected":{"de":{"t":old["t"]},"en":{"t":old_en["t"]},"src":old["src"]}}]
        with tempfile.TemporaryDirectory() as tmp:
            out=Path(tmp)/"candidate"
            result=m.process(self.site,batch,out)
            self.assertEqual(result["status"],"staged-only")
            self.assertEqual(result["after"]["orte"],result["before"]["orte"]+1)
            self.assertEqual(result["after"]["mit_position"],result["before"]["mit_position"]+1)
            self.assertIn("public/access.js",result["files"])
            self.assertIn("research/compass.csv",result["files"])
            self.assertTrue((out/"research/batches-v3/test-v3-fixture.json").is_file())
            self.assertEqual(m.base_hash(self.site),self.digest)

    def test_list_correction_on_real_nachtrag_row(self):
        old,_,_=m.decode((self.site/"nachtrag.js").read_text(encoding="utf-8"))
        row=next(r for r in old["autos"] if r.get("en") and r.get("src"))
        batch=synthetic_batch(self.digest)
        batch["entries"]={}
        batch["list_corrections"]=[{"section":"autos","fields":{"text":"SYNTHETISCH – nicht veröffentlichen"},
            "en":{"text":"SYNTHETIC – never publish"},"src":["test-v3-source"],"reason":"Synthetischer Regressionstest",
            "expected":{"de":{k:row[k] for k in ("titel","text")},"en":{k:row["en"][k] for k in ("titel","text")},"src":row["src"]}}]
        result=m.process(self.site,batch)
        self.assertEqual(result["status"],"dry-run-passed")
        self.assertEqual(result["after"]["listen"],result["before"]["listen"])
        self.assertEqual(list(result["files"]),["public/nachtrag.js","research/batches-v3/test-v3-fixture.json"])
        self.assertEqual(m.base_hash(self.site),self.digest)

    def test_list_correction_rename_checks_base_rows(self):
        old,_,_=m.decode((self.site/"nachtrag.js").read_text(encoding="utf-8"))
        own={m.listkey("autos",r) for r in old["autos"]}
        base=next(r for r in self.snapshot["de"]["lists"]["autos"] if m.listkey("autos",r) not in own)
        row=next(r for r in old["autos"] if r.get("en") and r.get("src"))
        batch=synthetic_batch(self.digest)
        batch["entries"]={}
        batch["list_corrections"]=[{"section":"autos","fields":{"titel":base["titel"]},
            "en":{"titel":"SYNTHETIC – never publish"},"src":["test-v3-source"],"reason":"Synthetischer Regressionstest",
            "expected":{"de":{k:row[k] for k in ("titel","text")},"en":{k:row["en"][k] for k in ("titel","text")},"src":row["src"]}}]
        with self.assertRaisesRegex(ValueError,"Listendublette"):m.process(self.site,batch)

    def test_checkout_output_rejected(self):
        with self.assertRaisesRegex(ValueError,"außerhalb"):
            m.process(self.site,synthetic_batch(self.digest),self.site.parent/"should-never-exist")


if __name__=="__main__":
    unittest.main()
