"""Leonida maintenance v0.3. Never edits the checkout or publishes. Python 3.10+ and Node."""
from __future__ import annotations

import argparse
import copy
import datetime as dt
import difflib
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import unicodedata
from pathlib import Path
from urllib.parse import urlparse

VERSION = 3
HERE = Path(__file__).resolve().parent
MARKER_START, MARKER_END = "/*DATEN*/", "/*ENDE*/"
FIELDS = {
    "orte": ("n", "r", "t"),
    "tipps": ("thema", "t"),
    "glitches": ("n", "t"),
    "bugs": ("n", "loesung"),
    "autos": ("titel", "text"),
    "lager": ("titel", "text"),
    "patches": ("inhalt",),
}
EXTRA = {
    "orte": {"id", "k", "typ", "q", "at"},
    "tipps": set(),
    "glitches": {"status", "q", "at"},
    "bugs": {"schwere", "plattform"},
    "autos": {"q", "at"},
    "lager": {"q", "at"},
    "patches": {"version", "datum", "plattform"},
}
BLOCK_IDS = {"constructor", "__proto__", "prototype"}
# Text corrections of list rows that the generated nachtrag.js itself carries.
# Glitches (status merge by name), jagd and patches stay out on purpose.
LIST_CORRECTABLE = {
    "tipps": ("thema", "t"),
    "bugs": ("n", "loesung"),
    "autos": ("titel", "text"),
    "lager": ("titel", "text"),
    "verpassbar": ("n", "t"),
}


def fail(msg):
    raise ValueError(msg)


def require(cond, msg):
    if not cond:
        fail(msg)


def nonempty(x, minimum=1):
    return isinstance(x, str) and len(x.strip()) >= minimum


def identifier(x):
    return isinstance(x, str) and re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}", x) and x not in BLOCK_IDS


def iso(x):
    require(isinstance(x, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", x), "ISO-Datum erforderlich")
    dt.date.fromisoformat(x)


def object_keys(obj, required, optional=()):
    require(isinstance(obj, dict), "JSON-Objekt erforderlich")
    require(set(required) <= obj.keys() <= set(required) | set(optional),
            f"Pflichtfelder {sorted(required)}; unbekannt/fehlend: {sorted((set(required)-obj.keys()) | (obj.keys()-set(required)-set(optional)))}")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def file_sha(p):
    with p.open("rb") as f:
        h = hashlib.sha256()
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def base_hash(site):
    """Fingerprint all shipped files, including tiles. Symlinks forbidden."""
    h = hashlib.sha256()
    for p in sorted(site.rglob("*")):
        require(not p.is_symlink(), f"Symlink im Arbeitsstand: {p}")
        if p.is_file():
            h.update((p.relative_to(site).as_posix() + "\0" + file_sha(p) + "\n").encode())
    return h.hexdigest()


def decode(s):
    # The explanatory comment contains escaped marker tokens; decode the actual marker.
    a = s.index(MARKER_START) + len(MARKER_START)
    a += len(s[a:]) - len(s[a:].lstrip())
    obj, end = json.JSONDecoder().raw_decode(s, a)
    require(s[end:].lstrip().startswith(MARKER_END), "Ungültiges Ende des Datenblocks")
    require(isinstance(obj, dict), "Datenblock ist kein Objekt")
    return obj, a, end


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def pretty(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2, allow_nan=False) + "\n"


def encode(s, obj):
    _, a, b = decode(s)
    result = s[:a] + compact(obj) + s[b:]
    require(decode(result)[0] == obj, "Daten-Roundtrip fehlgeschlagen")
    return result


def normalized(s):
    return " ".join(re.findall(r"\w+", unicodedata.normalize("NFKC", s or "").casefold()))


def ratio(a, b):
    return difflib.SequenceMatcher(None, normalized(a), normalized(b), autojunk=False).ratio()


def snapshot(site, overlay=None):
    cmd = ["node", str(HERE / "maintenance_snapshot.mjs"), str(site)]
    if overlay:
        cmd.append(str(overlay))
    run = subprocess.run(cmd, check=True, capture_output=True, timeout=120)
    data = json.loads(run.stdout)
    require(not data["de"]["errors"] and not data["en"]["errors"],
            f"Referenz-/Datenfehler: {data['de']['errors'][:8]} / {data['en']['errors'][:8]}")
    require(not data["mismatches"], f"DE/EN Strukturabweichung: {data['mismatches'][:8]}")
    require(not data["tiles"]["missing"] and not data["tiles"]["packErrors"],
            f"Fehlende Kacheln: {data['tiles']}")
    return data


def indexes(snap):
    return {lang: {o["id"]: o for o in snap[lang]["places"]} for lang in ("de", "en")}


def summary(snap):
    de = snap["de"]
    return {
        "orte": len(de["places"]),
        "mit_position": sum(o["p"] is not None for o in de["places"]),
        "quellen": len(de["sources"]),
        "ortsverweise_de": de["links"],
        "listen": {k: len(v) for k, v in de["lists"].items()},
        "kacheln": snap["tiles"],
    }


def validate_source(sid, src, batch_date):
    require(identifier(sid), f"Ungültige Quellen-ID {sid}")
    object_keys(src, ("name", "url", "grade", "accessed", "evidence", "kind", "platform", "version", "locator"),
                ("published",))
    for k in ("name", "url", "platform", "version", "locator"):
        require(nonempty(src[k]), f"Quelle {sid}: {k} fehlt")
    require(nonempty(src["evidence"], 12), f"Quelle {sid}: konkreter Nachweis fehlt")
    url = urlparse(src["url"])
    require(url.scheme == "https" and url.hostname and "." in url.hostname and not re.search(r"\s",src["url"]) and not url.username and not url.password, f"Quelle {sid}: öffentliche HTTPS-URL nötig")
    require(src["grade"] in ("A", "B"), f"Quelle {sid}: nur redaktionell freigegebene A/B")
    require(src["kind"] in ("official", "editorial", "video", "community", "own-test"), f"Quelle {sid}: Typ unbekannt")
    if url.hostname in ("youtu.be","youtube.com","www.youtube.com","m.youtube.com"):
        require(src["kind"]=="video", f"Quelle {sid}: YouTube als Video kennzeichnen")
    if src["kind"] == "video":
        require(re.search(r"\b\d{1,2}:\d{2}(?::\d{2})?\b", src["locator"]), f"Quelle {sid}: Video-Zeitstempel fehlt")
    iso(src["accessed"])
    require(src["accessed"] <= batch_date, f"Quelle {sid}: Abruf nach Batchdatum")
    if "published" in src:
        iso(src["published"])
        require(src["published"] <= src["accessed"], f"Quelle {sid}: Veröffentlichungsdatum nach Abruf")


def validate_src(src, sources, used):
    require(isinstance(src, list) and src and all(isinstance(s, str) and s in sources for s in src)
            and len(src) == len(set(src)), "Eindeutige Batch-Quellen für jede Änderung erforderlich")
    used.update(src)


def bilingual(obj, fields):
    require(all(nonempty(obj.get(k)) for k in fields), "DE-Texte fehlen")
    require(isinstance(obj.get("en"), dict) and set(obj["en"]) == set(fields) and
            all(nonempty(obj["en"][k]) for k in fields), "EN-Texte fehlen/enthalten unerwartete Felder")


def quality(q, refs, sources):
    require(q in ("e", "m", "u"), "Quellenlage q=e/m/u erforderlich")
    if q in ("m", "u"):
        require(len({urlparse(sources[s]["url"]).hostname for s in refs}) >= 2,
                "Mehrquellen-/widersprüchliche Einstufung braucht zwei verschiedene Quellhosts")


def listkey(section, row):
    if section == "patches":
        return "|".join(str(row.get(k, "")) for k in ("version", "datum", "plattform"))
    if section == "tipps":
        return normalized(str(row.get("thema", "")) + " " + str(row.get("t", "")))
    return normalized(row.get(FIELDS[section][0]) or "")


def candidate_token(section, a, b):
    return section + ":" + sha((str(a) + "\n" + str(b)).encode())[:20]


def add_candidates(candidates, section, label, old_label, name_a, name_b, score):
    token = candidate_token(section, label, old_label)
    candidates[token] = {
        "review_id": token, "section": section, "new": label, "existing": old_label,
        "new_text": name_a[:180], "existing_text": name_b[:180], "similarity": round(score, 3),
    }


def check_graph(places):
    links={key: row.get("at") for key,row in places.items() if row.get("at")}
    for start in links:
        seen=set()
        current=start
        while current in links:
            require(current not in seen, f"Zyklischer Ortsverweis: {start}")
            seen.add(current)
            current=links[current]
            require(current in places, f"Unbekannter Ortsverweis {current}")


def prepare(original, locations, snap, batch, sitehash):
    """Pure candidate construction. Full runtime verification follows."""
    object_keys(batch, ("schema_version", "batch_id", "date", "base_site_sha256", "sources", "entries"),
                ("corrections", "positions", "list_corrections", "duplicate_reviews"))
    require(type(batch["schema_version"]) is int and batch["schema_version"] == VERSION, "Nur Schema v3")
    require(identifier(batch["batch_id"]), "Ungültige Batch-ID")
    iso(batch["date"])
    require(batch["base_site_sha256"] == sitehash, "Basis geändert: neue Inventur und Neuprüfung erforderlich")
    require(batch["batch_id"] not in original["importiert"], "Batch bereits importiert")
    sources = batch["sources"]
    require(isinstance(sources, dict) and sources, "Keine Quellen")
    n, l = copy.deepcopy(original), copy.deepcopy(locations)
    for sid, source in sources.items():
        validate_source(sid, source, batch["date"])
        value={k:source[k] for k in ("name","url")}
        for source_map in (snap["de"]["sources"], n["quellen"]):
            if sid in source_map:
                require(all(source_map[sid].get(k)==value[k] for k in value), f"Quellenkollision {sid}")
        if sid not in snap["de"]["sources"] or sid in n["quellen"]:
            n["quellen"][sid] = value

    entries=batch["entries"]
    corrections=batch.get("corrections", [])
    positions=batch.get("positions", [])
    reviews=batch.get("duplicate_reviews", {})
    require(isinstance(entries, dict) and entries.keys() <= FIELDS.keys(), "Nachtragskategorie nicht unterstützt")
    require(all(isinstance(rows,list) for rows in entries.values()), "Listen erforderlich")
    require(isinstance(corrections,list) and isinstance(positions,list) and isinstance(reviews,dict), "Änderungslisten/Dublettenprüfungen ungültig")
    require(all(nonempty(reason, 12) for reason in reviews.values()), "Dublettenfreigabe braucht Begründung")

    ix=indexes(snap)
    known=copy.deepcopy(ix["de"])
    known_en=copy.deepcopy(ix["en"])
    used=set()
    candidates={}
    new={}
    added={}
    corrected={}
    moved={}
    expected_lists={}
    for section, rows in entries.items():
        oldrows=list(snap["de"]["lists"].get(section, []))
        keys={listkey(section,r) for r in oldrows} if section!="orte" else set()
        for row in rows:
            object_keys(row, (*FIELDS[section],"en","src"), EXTRA[section])
            bilingual(row,FIELDS[section])
            validate_src(row["src"],sources,used)
            if "at" in row:
                require(identifier(row["at"]), "Ungültiger Ortsverweis")
            if section in ("orte","glitches","autos","lager"):
                quality(row.get("q"),row["src"],sources)
            if section=="orte":
                ident=row.get("id")
                require(identifier(ident) and ident not in known, f"Orts-ID fehlt/kollidiert: {ident}")
                require(row.get("k") in snap["de"]["categories"] and row.get("k")+"|"+str(row.get("typ")) in snap["de"]["types"],
                        "Neuer Untertyp/Kategorie benötigt eigene UI-/Übersetzungsintegration")
                for oid, other in known.items():
                    same_type=row["k"]==other["k"] and row["typ"]==other["typ"]
                    a=ratio(row["n"],other["n"])
                    b=ratio(row["r"],other.get("r"))
                    e=ratio(row["en"]["n"],known_en[oid].get("n"))
                    if same_type and (max(a,e)>=.88 and b>=.65 or max(a,e)==1) or (max(a,e)==1 and b==1):
                        require(not (same_type and max(a,e)==1 and b==1), f"Exakte Ortsdubletten-Kandidatur: {ident}/{oid}")
                        add_candidates(candidates,section,ident,oid,row["n"],other["n"],max(a,e))
                n["orte"].append({**copy.deepcopy(row),"neu":batch["date"]})
                l[ident]=["weg"]  # no inferred coordinates
                known[ident]={**copy.deepcopy(row),"p":None,"g":None}
                known_en[ident]={**known[ident],**row["en"]}
                new[ident]=row
            else:
                key=listkey(section,row)
                require(key not in keys, f"Exakter Listendubletten-Kandidat: {section}: {key[:100]}")
                if section=="patches":
                    require(all(nonempty(row.get(k)) for k in ("version","datum","plattform")), "Patch-ID unvollständig")
                    iso(row["datum"])
                    require(row["datum"]<=batch["date"], "Patch nach Batchdatum")
                if section=="glitches":
                    require(row.get("status") in ("aktiv","behoben","unklar"), "Unbekannter Glitchstatus")
                if section=="bugs":
                    require(row.get("schwere") in ("kritisch","mittel","gering") and nonempty(row.get("plattform")),
                            "Bug-Plattform/Schweregrad fehlt")
                if section!="patches":
                    for old in oldrows:
                        a=listkey(section,row); b=listkey(section,old)
                        score=ratio(a,b)
                        if score>=.9:
                            add_candidates(candidates,section,a,b,a,b,score)
                keys.add(key);oldrows.append(row)
                n[section].append({**copy.deepcopy(row),"neu":batch["date"]})
                expected_lists.setdefault(section,[]).append(row)
            added[section]=added.get(section,0)+1
    # Keep every existing ID and allow only explicitly observed bilingual text corrections.
    def add_place_sources(ident, refs):
        if ident in new:
            target=next(o for o in n["orte"] if o["id"]==ident)
        else:
            target=n["ergaenzen"].setdefault(ident,{})
        target["src"]=list(dict.fromkeys([*target.get("src",[]),*refs]))
        target["neu"]=batch["date"]
        return target

    for c in corrections:
        object_keys(c,("id","fields","en","src","reason","expected"))
        ident=c["id"]
        require(ident in ix["de"] and ident not in corrected, f"Unbekannt/doppelt korrigiert: {ident}")
        require(nonempty(c["reason"],12),"Korrekturbegründung fehlt")
        require(isinstance(c["fields"],dict) and set(c["fields"])<={"n","r","t"}, "Nur Name/Lagebeschreibung/Detailtext korrigierbar")
        bilingual({**c["fields"],"en":c["en"]},tuple(c["fields"]))
        validate_src(c["src"],sources,used)
        expected={"de":{k:ix["de"][ident].get(k) for k in c["fields"]},
                  "en":{k:ix["en"][ident].get(k) for k in c["fields"]},
                  "src":ix["de"][ident]["src"]}
        require(c["expected"]==expected,f"Veraltete Erwartung für {ident}")
        require(any(c["fields"][k]!=expected["de"][k] or c["en"][k]!=expected["en"][k] for k in c["fields"]) or
                bool(set(c["src"])-set(expected["src"])), f"Keine tatsächliche Korrektur: {ident}")
        if "n" in c["fields"] or "r" in c["fields"]:
            edited={**known[ident],**c["fields"]}
            for oid,other in known.items():
                if oid==ident or edited["k"]!=other["k"] or edited["typ"]!=other["typ"]: continue
                a=ratio(edited["n"],other["n"]);b=ratio(edited.get("r"),other.get("r"))
                if a>=.88 and b>=.65 or a==1:
                    add_candidates(candidates,"korrektur",ident,oid,edited["n"],other["n"],a)
            known[ident]=edited
        target=add_place_sources(ident,c["src"])
        target.update(c["fields"])
        if c["en"]: target["en"]={**target.get("en",{}),**c["en"]}
        corrected[ident]=c
    limits=snap["de"]["limits"]
    for p in positions:
        object_keys(p,("id","p","g","method","evidence","src","expected"),("anchor","region"))
        ident=p["id"]
        require(ident in known and ident not in moved, f"Unbekannt/doppelt positioniert: {ident}")
        validate_src(p["src"],sources,used)
        require(nonempty(p["evidence"],20),"Konkreter Positionsnachweis fehlt")
        require(p["method"] in ("visual-match","landmark-anchor","ingame"),"Positionsmethode fehlt")
        pt=p["p"]
        require(isinstance(pt,list) and len(pt)==2 and all(type(v) is int for v in pt) and
                limits[0]<=pt[0]<limits[2] and limits[1]<=pt[1]<limits[3],"Koordinaten außerhalb des Spielrasters / keine Integer")
        g=p["g"];require(type(g) is int and g in (0,1,2),"Ungültige Genauigkeit")
        require(g!=2 or p["method"]=="landmark-anchor" and nonempty(p.get("anchor")),"g=2 nur benannter Kartenanker")
        require(g!=0 or nonempty(p.get("region")),"Ungefähre Position benötigt Gebietsname")
        old=ix["de"].get(ident,{})
        require(p["expected"]=={"p":old.get("p"),"g":old.get("g")},"Veraltete Positionserwartung")
        require(p["expected"]!={"p":pt,"g":g},"Position unverändert")
        l[ident]=[*pt,g,p.get("anchor"),p.get("region")]
        n["positionen"].pop(ident,None) # lage.js is the authoritative generated overlay
        add_place_sources(ident,p["src"])
        moved[ident]=p

    listfixed=[]
    touched=set()
    list_corrections=batch.get("list_corrections", [])
    require(isinstance(list_corrections,list),"Listenkorrekturen ungültig")
    for c in list_corrections:
        object_keys(c,("section","fields","en","src","reason","expected"))
        section=c["section"]
        require(section in LIST_CORRECTABLE, f"Listenkorrektur für {section} nicht freigegeben")
        allowed=LIST_CORRECTABLE[section]
        require(nonempty(c["reason"],12),"Korrekturbegründung fehlt")
        require(isinstance(c["fields"],dict) and c["fields"] and set(c["fields"])<=set(allowed),
                f"{section}: nur {'/'.join(allowed)} korrigierbar")
        bilingual({**c["fields"],"en":c["en"]},tuple(c["fields"]))
        validate_src(c["src"],sources,used)
        exp=c["expected"]
        object_keys(exp,("de","en","src"))
        require(isinstance(exp["de"],dict) and isinstance(exp["en"],dict) and
                set(exp["de"])==set(allowed)==set(exp["en"]) and isinstance(exp["src"],list),
                f"{section}: Erwartung braucht alle Textfelder DE/EN und die bisherigen Quellen")
        hits=[i for i,row in enumerate(n.get(section,[]))
              if all(row.get(k)==exp["de"][k] for k in allowed) and
              all((row.get("en") or {}).get(k)==exp["en"][k] for k in allowed) and
              row.get("src",[])==exp["src"]]
        require(len(hits)==1, f"{section}: erwarteter Nachtragseintrag nicht eindeutig gefunden ({len(hits)} Treffer); "
                "Einträge aus Basisdateien korrigiert 0.3 nicht")
        require((section,hits[0]) not in touched, f"{section}: Eintrag doppelt korrigiert")
        touched.add((section,hits[0]))
        row=n[section][hits[0]]
        new_de={**exp["de"],**c["fields"]}
        new_en={**exp["en"],**c["en"]}
        require(new_de!=exp["de"] or new_en!=exp["en"] or bool(set(c["src"])-set(exp["src"])),
                f"{section}: keine tatsächliche Korrektur")
        # A renamed row must not collide with any runtime row, base files included.
        keyof=(lambda r: listkey(section,r)) if section in FIELDS else (lambda r: normalized(r.get(allowed[0]) or ""))
        key=keyof(new_de)
        if key!=keyof(exp["de"]):
            others=[other for i,other in enumerate(n[section]) if i!=hits[0]]
            require(all(keyof(other)!=key for other in [*others,*snap["de"]["lists"].get(section,[])]),
                    f"{section}: Korrektur erzeugt eine Listendublette")
        row.update(c["fields"])
        row["en"]={**row["en"],**c["en"]}
        row["src"]=list(dict.fromkeys([*exp["src"],*c["src"]]))
        row["korrigiert"]=batch["date"]
        listfixed.append({"section":section,"fields":allowed,
                          "old":{"de":exp["de"],"en":exp["en"],"src":exp["src"]},
                          "new":{"de":new_de,"en":new_en,"src":row["src"]}})

    require(added or corrected or moved or listfixed,"Leerer Batch")
    require(used==set(sources),f"Unbenutzte Batchquellen: {sorted(set(sources)-used)}")
    check_graph(known)
    for section, rows in expected_lists.items():
        for row in rows:
            require(not row.get("at") or row["at"] in known, f"{section}: unbekannter Ortsverweis")
    require(set(reviews)<=set(candidates),"Veraltete Dublettenfreigaben")
    unresolved=[v for k,v in candidates.items() if k not in reviews]
    n["importiert"].append(batch["batch_id"])
    n["log"].append({"datum":batch["date"],"version":"Wartung 0.3",
                     "de":[f"{sum(added.values())} neue Einträge, {len(corrected)+len(listfixed)} Korrekturen, {len(moved)} Positionen"],
                     "en":[f"{sum(added.values())} new entries, {len(corrected)+len(listfixed)} corrections, {len(moved)} positions"]})
    return n,l,{"added":added,"new":new,"corrected":corrected,"moved":moved,"lists":expected_lists,"listfixed":listfixed,
                 "duplicates":list(candidates.values()),"unresolved":unresolved}


def verify_changes(before, after, plan, *, derived=False):
    a,b=indexes(before),indexes(after)
    expected_ids=set(a["de"])|set(plan["new"])
    for lang in ("de","en"):
        require(set(b[lang])==expected_ids,f"{lang}: Ortsbestand unerwartet verändert")
        require(after[lang]["refGroups"]==before[lang]["refGroups"], f"{lang}: Sammlungsreferenzen geändert")
        for ident, old in a[lang].items():
            new=b[lang][ident]
            allow={"access"} if derived else set()
            c=plan["corrected"].get(ident)
            p=plan["moved"].get(ident)
            if c: allow|=set(c["fields"])|{"src"}
            if p: allow|={"p","g","anker","gebiet","src"}
            changed={k for k in old if old[k]!=new[k]}
            require(changed<=allow,f"{lang}/{ident}: unbeabsichtigte Änderung {sorted(changed-allow)}")
            require(set(old["src"])<=set(new["src"]), f"{lang}/{ident}: bestehende Quellen verloren")
        for ident,row in plan["new"].items():
            o=b[lang][ident]; texts=row if lang=="de" else row["en"]
            require(all(o[k]==texts[k] for k in FIELDS["orte"]) and o["k"]==row["k"] and
                    set(row["src"])<=set(o["src"]) and o.get("at")==row.get("at"),
                    f"{lang}/{ident}: neuer Ort oder Übersetzung überschrieben")
            require(o["legend"]==b["de"][ident]["legend"],f"{ident}: Legende für neuen Ort DE/EN inkonsistent")
            if ident not in plan["moved"]:
                require(o["p"] is None and o["access"] is None,f"{ident}: unerwarteter Pin/Zugang")
        for ident,c in plan["corrected"].items():
            o=b[lang][ident]; fields=c["fields"] if lang=="de" else c["en"]
            require(all(o[k]==v for k,v in fields.items()) and set(c["src"])<=set(o["src"]),
                    f"{lang}/{ident}: spätere Datenebene überschreibt Korrektur – manuelle Integration prüfen")
        for ident,p in plan["moved"].items():
            o=b[lang][ident]
            require(o["p"]==p["p"] and o["g"]==p["g"] and set(p["src"])<=set(o["src"]),
                    f"{lang}/{ident}: spätere Datenebene überschreibt Position – nicht importiert")
            require(o.get("anker")==p.get("anchor") and ("region" not in p or o.get("gebiet")==p["region"]), f"{lang}/{ident}: Lageanker/Gebiet überschrieben")
            if derived: require(o["access"] is not None,f"{ident}: Zugangsdaten fehlen")
        fixed=plan.get("listfixed",[])
        for section, rows in plan["lists"].items():
            actual=after[lang]["lists"][section]
            require(len(actual)==len(before[lang]["lists"][section])+len(rows),
                    f"{lang}/{section}: unerwartete Listenänderung")
            for row in rows:
                texts={k:row[k] for k in FIELDS[section]} if lang=="de" else row["en"]
                identity={k:row[k] for k in ("version","datum","plattform") if section=="patches"}
                require(any(all(o.get(k)==v for k,v in {**texts,**identity}.items()) and
                            set(row["src"])<=set(o.get("src",[])) for o in actual),
                        f"{lang}/{section}: Listeneintrag/Quellen nicht in finalen Daten")
        # No growth for untouched lists; later overlays must not drop previous entries.
        # A list correction replaces exactly one old row by its corrected text; everything else stays.
        for section, old in before[lang]["lists"].items():
            remaining=list(old)
            actual=after[lang]["lists"][section]
            for fix in (f for f in fixed if f["section"]==section):
                with_src=section!="verpassbar"  # the runtime keeps no sources for this list
                def same(row,state):
                    return (all(row.get(k)==state[lang][k] for k in fix["fields"]) and
                            (not with_src or row.get("src",[])==state["src"]))
                hits=[i for i,row in enumerate(remaining) if same(row,fix["old"])]
                require(len(hits)==1, f"{lang}/{section}: zu korrigierender Eintrag fehlt in den Laufzeitdaten oder ist mehrdeutig")
                del remaining[hits[0]]
                # A correction may leave one language (or, without sources, both observable
                # texts of it) untouched; the old state can only vanish where it changed.
                changed=(any(fix["old"][lang][k]!=fix["new"][lang][k] for k in fix["fields"]) or
                         (with_src and fix["old"]["src"]!=fix["new"]["src"]))
                if changed:
                    ok=sum(same(row,fix["new"]) for row in actual)==1 and not any(same(row,fix["old"]) for row in actual)
                else:
                    ok=sum(same(row,fix["new"]) for row in actual)==sum(same(row,fix["old"]) for row in old)
                require(ok, f"{lang}/{section}: Listenkorrektur nicht in finalen Daten")
            require(len(actual)==len(old)+len(plan["lists"].get(section,[])), f"{lang}/{section}: unerwartete Listenlänge")
            pool=list(actual)
            for row in remaining:
                require(row in pool, f"{lang}/{section}: Altbestand verändert")
                pool.remove(row)
    return True


def regenerate_compass(site, overlay):
    """Reuse the checked-in graph generator, writing only to a disposable tree."""
    generator=site.parent/"tools"/"compass.mjs"
    require(generator.is_file(),"tools/compass.mjs fehlt – kein reproduzierbarer Straßenzugang")
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp); public=root/"public"; public.mkdir(); (root/"research").mkdir()
        for file in site.glob("*.js"):
            shutil.copyfile(overlay/file.name if (overlay/file.name).exists() else file,public/file.name)
        road=site/"roads-20261217.json"
        require(road.is_file(),"Straßendaten fehlen")
        shutil.copyfile(road,public/road.name)
        # Its referenced public/research paths are relative to cwd, not the original checkout.
        proc=subprocess.run(["node",str(generator)],cwd=root,check=True,capture_output=True,timeout=240)
        shutil.copyfile(public/"access.js",overlay/"access.js")
        return (root/"research"/"compass.csv").read_bytes(),proc.stdout.decode("utf-8").strip()


def process(site, batch, output=None):
    site=site.resolve()
    require(site.is_dir() and (site/"index.html").is_file(),"Vollständiges public-Verzeichnis erforderlich")
    if output is not None:
        output=output.resolve()
        require(output!=site.parent and site.parent not in output.parents,"Staging muss außerhalb des Repo-Baums liegen")
        require(not output.exists(),"Staging-Verzeichnis existiert bereits")
    digest=base_hash(site)
    before=snapshot(site)
    original=(site/"nachtrag.js").read_bytes().decode("utf-8")
    locfile=(site/"lage.js").read_bytes().decode("utf-8")
    old,_,_=decode(original);loc,_,_=decode(locfile)
    n,l,plan=prepare(old,loc,before,batch,digest)
    report={
        "status":"duplicate-review-required" if plan["unresolved"] else "planned",
        "base_site_sha256":digest,"schema_version":VERSION,"batch_id":batch["batch_id"],
        "added":plan["added"],"corrected":sorted(plan["corrected"]),"positions":sorted(plan["moved"]),
        "list_corrections":[{"section":f["section"],"old":f["old"]["de"],"new":f["new"]["de"]} for f in plan["listfixed"]],
        "duplicate_candidates":plan["duplicates"],"unresolved":plan["unresolved"],
        "before":summary(before),
    }
    if plan["unresolved"]:
        return report
    with tempfile.TemporaryDirectory() as tmp:
        temp=Path(tmp);overlay=temp/"public";overlay.mkdir()
        (overlay/"nachtrag.js").write_bytes(encode(original,n).encode())
        (overlay/"lage.js").write_bytes(encode(locfile,l).encode())
        for file in overlay.iterdir():
            subprocess.run(["node","--check",str(file)],check=True,capture_output=True,timeout=30)
        initial=snapshot(site,overlay)
        verify_changes(before,initial,plan)
        outputs={}
        needs_compass=any(plan[k] for k in ("new","corrected","moved"))
        if needs_compass:
            csv,log=regenerate_compass(site,overlay)
            outputs["research/compass.csv"]=csv
            report["compass"]=log
        candidate=snapshot(site,overlay)
        verify_changes(before,candidate,plan,derived=needs_compass)
        report["after"]=summary(candidate)
        for file in overlay.iterdir():
            value=file.read_bytes()
            if value==(site/file.name).read_bytes(): continue
            outputs["public/"+file.name]=value
        if "research/compass.csv" in outputs:
            path=site.parent/"research"/"compass.csv"
            if path.exists() and outputs["research/compass.csv"]==path.read_bytes(): del outputs["research/compass.csv"]
        evidence_file="research/batches-v3/"+batch["batch_id"]+".json"
        require(not (site.parent/evidence_file).exists(),"Belegdatei existiert bereits")
        outputs[evidence_file]=pretty(batch).encode()
        require(base_hash(site)==digest,"Quellstand während des Staging geändert – abgebrochen")
        report.update(status="staged-only" if output else "dry-run-passed",after=summary(candidate),
                      files={path:{"sha256":sha(value),"bytes":len(value)} for path,value in sorted(outputs.items())},
                      required_checks=["python3 -m unittest discover -s tests","npm run check","npm run check:webkit","npm run build"],
                      checked=["JS syntax","DE+EN data runtime","IDs, references, sources","tile assignment z0-6","expected final changes"],
                      limitations=["Keine externe Quellenwahrheit geprüft","Keine Browser-/Publish-Abnahme ausgeführt"])
        if output:
            review="".join(difflib.unified_diff(pretty(old).splitlines(keepends=True),pretty(n).splitlines(keepends=True),
                                                "nachtrag.json BASE","nachtrag.json CANDIDATE"))
            review+="".join(difflib.unified_diff(pretty(loc).splitlines(keepends=True),pretty(l).splitlines(keepends=True),
                                                 "lage.json BASE","lage.json CANDIDATE"))
            output.mkdir(parents=True,exist_ok=False)
            try:
                for name,value in outputs.items():
                    dest=output/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(value)
                (output/"review.diff").write_text(review,encoding="utf-8")
                (output/"report.json").write_text(pretty(report),encoding="utf-8")
            except Exception:
                shutil.rmtree(output);raise
    return report


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=("inventory","inspect","plan","stage"))
    parser.add_argument("--site",type=Path,required=True)
    parser.add_argument("--batch",type=Path)
    parser.add_argument("--output",type=Path)
    parser.add_argument("--id")
    args=parser.parse_args()
    site=args.site.resolve()
    try:
        if args.command in ("inventory","inspect"):
            s=snapshot(site)
            result={"schema_version":VERSION,"base_site_sha256":base_hash(site),**summary(s)}
            if args.command=="inspect":
                require(args.id,"inspect benötigt --id")
                idx=indexes(s);require(args.id in idx["de"],"Orts-ID unbekannt")
                result["place"]={lang:idx[lang][args.id] for lang in ("de","en")}
        else:
            require(args.batch,"--batch fehlt")
            require(args.command!="stage" or args.output,"stage benötigt --output")
            require(args.command!="plan" or args.output is None,"plan schreibt keine Dateien")
            batch=json.loads(args.batch.read_text(encoding="utf-8"))
            result=process(site,batch,args.output if args.command=="stage" else None)
        print(pretty(result),end="")
        return 2 if result.get("unresolved") else 0
    except (ValueError,KeyError,TypeError,OSError,subprocess.SubprocessError) as err:
        parser.exit(1,f"Wartung abgebrochen: {err}\n")
    return 0


if __name__=="__main__":
    raise SystemExit(main())
