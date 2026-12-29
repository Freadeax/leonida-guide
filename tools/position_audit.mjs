// Positions-Audit (Roadmap-Aufgabe map-quality, P1). Nur lesend auf public/.
// Aufruf:  node tools/position_audit.mjs [public] [--output NEUE_DATEI.json] [--date JJJJ-MM-TT]
// Setzt, schätzt oder verschiebt keine Position. Es listet nur auf, was im Bestand fehlt
// oder unsicher ist, und sortiert nach einer festen, hier dokumentierten Regel.
//
// Drei getrennte Begriffe (nicht vermischen):
//   Position  = Kartenpunkt des Eintrags selbst (Feld p, Genauigkeit g).
//   Zugang    = modellierter Straßenpunkt in der Nähe (access.js); kein Fundort.
// Der Text zu jedem Grundcode steht einmal unter regel.gruende.
//   Start     = Referenzstart des Zugangsmodells (Jasons Haus); kein Missionsstart.
// Ob ein Eintrag fachlich einen Missions-Start, ein Ziel oder einen Zugang meint,
// steht in public/ortsbezug.js (wege, lage). Ohne Eintrag dort rät das Audit nicht (rolle_im_bestand: null).
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {snapshot} from './site_inventory.mjs';

export const SCHEMA = 'leonida.research.position-audit/v1';

// Typen, die in research/coverage-targets.json als 100-%-Register geführt werden
// (gleiche Zuordnung wie tools/coverage.mjs).
export const HUNDERT_TYPEN = Object.freeze(['Sammelkarte', 'Basketballkorb', 'Stuntsprung', 'Unter-Brücke', 'Messerflug', 'BASE-Sprung']);

// Gründe mit Gewicht. Höher = dringender. Die Zahl ist eine Sortierhilfe, keine Wahrscheinlichkeit.
export const GRUENDE = Object.freeze({
  'ohne-position':           {gewicht: 6, text: 'kein eigener Kartenpunkt (p fehlt)'},
  'quellen-uneins':          {gewicht: 5, text: 'Quellenlage q="u": Quellen widersprechen sich'},
  'kein-autozugang':         {gewicht: 4, text: 'kein Straßenpunkt im Zugangsmodell (Auto, 180 m)'},
  'autozugang-ohne-rundweg': {gewicht: 3, text: 'Straßenpunkt vorhanden, aber Hin- und Rückweg ab Jasons Haus im Modell nicht belegt'},
  'zugang-nicht-berechnet':  {gewicht: 3, text: 'Kartenpunkt vorhanden, aber kein Eintrag in access.js'},
  'lage-ungefaehr':          {gewicht: 2, text: 'Kartenpunkt ist nur eine Näherung im Gebiet (g=0)'},
  'ein-beleg':               {gewicht: 1, text: 'Quellenlage q="e": als Einzelbeleg geführt'},
  'lage-nahe-anker':         {gewicht: 1, text: 'Kartenpunkt liegt in der Nähe eines Ankers, nicht darauf (g=1)'},
});
const LAGE = {0: 'ungefaehr-im-gebiet', 1: 'nahe-anker', 2: 'kartenanker'};
const ZUGANG = {0: 'kein-zugang', 1: 'zugang-ohne-rundweg', 2: 'rundweg-ab-jason'};

// Relevanz: 1 = zählt für 100 %, 2 = Waffen, 3 = übriges.
export function relevanz(o, gruppenIds) {
  if (gruppenIds.has(o.id)) return {stufe: 1, grund: 'Mitglied einer Sammelziel-/Scan-/Flamingo-Gruppe'};
  if (o.k === 'samm') return {stufe: 1, grund: 'Kategorie samm (Sammelobjekt)'};
  if (HUNDERT_TYPEN.includes(o.typ)) return {stufe: 1, grund: 'Typ mit 100-%-Sollregister: ' + o.typ};
  if (o.k === 'waffe') return {stufe: 2, grund: 'Kategorie waffe'};
  return {stufe: 3, grund: 'übriges'};
}

// Prioritätsstufe (1 = zuerst bearbeiten):
//   1  ohne Position ODER Quellen uneins, und 100-%-relevant
//   2  ohne Position ODER Quellen uneins, und Waffe
//   3  ohne Position ODER Quellen uneins, übriges
//   4  positioniert, aber kein Autozugang / kein belegter Rundweg / Zugang nicht berechnet
//   5  nur ungefähre Lage und/oder nur Einzelbeleg
// Ohne eigene Position, aber mit geklärter Lage (kein Einzelort oder kartierter Verweis): Stufe 5.
export const GEKLAERT = Object.freeze(['ohne-ort', 'mehrere', 'verweis']);
export function prioritaet(gruende, relevanzStufe, lage = null) {
  if (gruende.includes('ohne-position') && !gruende.includes('quellen-uneins') && GEKLAERT.includes(lage)) return 5;
  if (gruende.includes('ohne-position') || gruende.includes('quellen-uneins')) return relevanzStufe;
  if (gruende.some(g => ['kein-autozugang', 'autozugang-ohne-rundweg', 'zugang-nicht-berechnet'].includes(g))) return 4;
  return 5;
}

export function gruendeFuer(o) {
  const g = [];
  if (!o.p) g.push('ohne-position');
  if (o.q === 'u') g.push('quellen-uneins');
  if (o.q === 'e') g.push('ein-beleg');
  if (o.p) {
    if (!Array.isArray(o.access)) g.push('zugang-nicht-berechnet');
    else if (o.access[0] === 0) g.push('kein-autozugang');
    else if (o.access[0] === 1) g.push('autozugang-ohne-rundweg');
    if (o.g === 0) g.push('lage-ungefaehr');
    if (o.g === 1) g.push('lage-nahe-anker');
  }
  return g;
}

export function audit(places, refGroups = {groups: {}, flamingos: []}, meta = {}) {
  const gruppenIds = new Set([...Object.values(refGroups.groups ?? {}).flat(), ...(refGroups.flamingos ?? [])].filter(Boolean));
  const byId = new Map(places.map(o => [o.id, o]));
  const eintraege = [];
  for (const o of places) {
    const gruende = gruendeFuer(o);
    if (!gruende.length) continue;
    const rel = relevanz(o, gruppenIds);
    const ziel = o.at ? byId.get(o.at) : null;
    eintraege.push({
      id: o.id,
      name: o.n,
      kategorie: o.k,
      typ: o.typ ?? null,
      quellenlage: o.q ?? null,
      quellen_anzahl: Array.isArray(o.src) ? o.src.length : 0,
      gruende,
      prioritaet: prioritaet(gruende, rel.stufe, o.lage),
      relevanz: rel.stufe,
      relevanz_grund: rel.grund,
      dringlichkeit: gruende.reduce((n, g) => n + GRUENDE[g].gewicht, 0),
      position: {
        vorhanden: !!o.p,
        lage: o.lage ?? null,
        lage_art: o.p ? LAGE[o.g] ?? null : null,
        ortsangabe_im_bestand: o.r ?? null,
        verweis_auf: o.at ?? null,
        verweis_ziel_positioniert: o.at ? !!ziel?.p : null,
      },
      zugang: o.p && Array.isArray(o.access) ? {
        auto: ZUGANG[o.access[0]] ?? null, fuss: ZUGANG[o.access[1]] ?? null, rad: ZUGANG[o.access[2]] ?? null,
        abstand_modell_auto: typeof o.access[3] === 'number' ? o.access[3] : null,
        strasse_auto: o.access[4] || null,
      } : null,
      rolle_im_bestand: o.wege?.length ? o.wege.map(w => w.rolle) : null,
    });
  }
  eintraege.sort((a, b) => a.prioritaet - b.prioritaet || a.relevanz - b.relevanz || b.dringlichkeit - a.dringlichkeit || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const zaehle = fn => eintraege.reduce((n, e) => n + (fn(e) ? 1 : 0), 0);
  const hat = g => e => e.gruende.includes(g);
  const proGrund = Object.fromEntries(Object.keys(GRUENDE).map(g => [g, zaehle(hat(g))]));
  const proPrio = Object.fromEntries([1, 2, 3, 4, 5].map(p => [p, zaehle(e => e.prioritaet === p)]));
  const ohne = eintraege.filter(hat('ohne-position'));
  return {
    schema: SCHEMA,
    mode: 'story',
    date: meta.date ?? null,
    status: 'review-required',
    notice: 'Lesendes Audit des Bestands. Keine Position gesetzt, geschätzt oder verschoben. Zugang ist ein Modellwert (access.js), keine Ingame-Prüfung. q beschreibt die Quellenlage, nicht die Richtigkeit.',
    bestand: {sha256_orte: meta.sha256 ?? null, eintraege: places.length, mit_position: places.filter(o => o.p).length},
    regel: {
      relevanz: {1: '100-%-relevant (Sammelgruppe, Kategorie samm oder Typ ' + HUNDERT_TYPEN.join('/') + ')', 2: 'Waffen (Kategorie waffe)', 3: 'übriges'},
      prioritaet: {1: 'ohne Position oder Quellen uneins · 100-%-relevant', 2: 'ohne Position oder Quellen uneins · Waffe', 3: 'ohne Position oder Quellen uneins · übriges', 4: 'positioniert, Autozugang fehlt oder Rundweg nicht belegt', 5: 'nur ungefähre Lage und/oder Einzelbeleg, oder ohne Position mit geklärter Lage'},
      sortierung: 'prioritaet, relevanz, dringlichkeit (Summe der Grundgewichte, absteigend), id',
      gruende: Object.fromEntries(Object.entries(GRUENDE).map(([k, v]) => [k, v])),
    },
    zahlen: {
      gelistet: eintraege.length,
      ohne_befund: places.length - eintraege.length,
      ohne_position: ohne.length,
      ohne_position_mit_verweis: ohne.filter(e => e.position.verweis_auf).length,
      ohne_position_nach_relevanz: Object.fromEntries([1, 2, 3].map(r => [r, ohne.filter(e => e.relevanz === r).length])),
      ohne_position_nach_lage: Object.fromEntries(['ohne-ort', 'mehrere', 'verweis', 'offen', 'ungeklaert'].map(l => [l, ohne.filter(e => (e.position.lage ?? 'ungeklaert') === l).length])),
      pro_grund: proGrund,
      pro_prioritaet: proPrio,
      q_e_mit_mehreren_quellen: zaehle(e => e.quellenlage === 'e' && e.quellen_anzahl > 1),
    },
    eintraege,
  };
}

// Kopf eingerückt, danach ein Eintrag je Zeile: lesbare Diffs, kleine Datei.
export function format(r) {
  const {eintraege, ...kopf} = r;
  return JSON.stringify(kopf, null, 1).replace(/\n}$/, ',\n "eintraege": [\n' + eintraege.map(e => '  ' + JSON.stringify(e)).join(',\n') + '\n ]\n}\n');
}

export function loadAudit(site = 'public', meta = {}) {
  const x = snapshot(site);
  const sha256 = createHash('sha256').update(JSON.stringify(x.de.places)).digest('hex');
  return audit(x.de.places, x.de.refGroups, {...meta, sha256});
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    let site = 'public', output = null, date = null;
    while (args.length) {
      const a = args.shift();
      if (a === '--output') output = args.shift();
      else if (a === '--date') date = args.shift();
      else if (a.startsWith('--')) throw Error('Aufruf: position_audit.mjs [public] [--output NEUE_DATEI.json] [--date JJJJ-MM-TT]');
      else site = a;
    }
    if (date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw Error('--date braucht JJJJ-MM-TT');
    const r = loadAudit(site, {date});
    if (output) {
      const ziel = resolve(output), sperre = resolve(site);
      if (ziel === sperre || ziel.startsWith(sperre + '/')) throw Error('Ausgabe nicht in den Bestand schreiben');
      fs.writeFileSync(ziel, format(r), {flag: 'wx'});
      console.log('Positions-Audit geschrieben: ' + JSON.stringify(r.zahlen));
    } else process.stdout.write(format(r));
  } catch (e) { console.error('Positions-Audit: ' + e.message); process.exitCode = 1; }
}
