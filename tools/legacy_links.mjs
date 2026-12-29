// Lesende Prüfung: passen die Alt-IDs der Register-Kandidaten zum tatsächlichen Bestand?
// Aufruf:  node tools/legacy_links.mjs [--json]
// Liest die Register (wie tools/register_summary.mjs) und den endgültigen DE/EN-Bestand
// (wie npm run inventory). Schreibt und importiert nichts und bewertet nicht, ob eine Zuordnung
// inhaltlich stimmt. Exit 1 bei Alt-IDs, die es im Bestand nicht gibt, oder wenn ein Einzelobjekt
// (Karte, Korb, Stuntsprung) mehreren Registereinträgen fest zugeordnet ist.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {findFiles} from './register_summary.mjs';
import {snapshot} from './site_inventory.mjs';

// Bestandstypen, bei denen ein Datensatz genau ein Spielobjekt meint. Waffen zählen über k,
// dort dürfen Fundorte mehrere Varianten nennen.
export const EINZELTYPEN = Object.freeze(['Sammelkarte', 'Basketballkorb', 'Stuntsprung']);
export const artVon = o => EINZELTYPEN.includes(o.typ) ? o.typ : o.k === 'waffe' ? 'Waffe' : null;

// Sammelt {id, match, ziel}; reine Text-IDs gelten im Register als feste Zuordnung.
export function sammleLinks(wert, ziel = null, links = []) {
  if (Array.isArray(wert)) wert.forEach(v => sammleLinks(v, ziel, links));
  else if (wert && typeof wert === 'object') {
    const hier = typeof wert.id === 'string' ? wert.id : typeof wert.name === 'string' ? (ziel ? ziel + ' / ' : '') + wert.name : ziel;
    for (const [k, v] of Object.entries(wert)) {
      if (k === 'legacy_ids' && Array.isArray(v)) for (const l of v) links.push(typeof l === 'string' ? {id: l, match: 'eindeutig', ziel: hier} : {id: l?.id, match: l?.match, ziel: hier});
      else if (k !== 'sources') sammleLinks(v, hier, links);
    }
  }
  return links;
}
// Bewusst nicht zugeordnete Alt-Einträge, die ein Register ausdrücklich nennt.
export function sammleOffene(data) {
  return [data.legacy_unmapped, ...[data.legacy_inventory].flat().map(i => i?.unmapped)].flat().map(o => typeof o === 'string' ? o : o?.legacy_id ?? o?.id).filter(Boolean);
}

export function pruefe(register, orte) {
  const bestand = new Map(orte.map(o => [o.id, o]));
  const links = register.flatMap(r => sammleLinks(r.data).map(l => ({...l, datei: r.datei})));
  const genannt = new Set(register.flatMap(r => sammleOffene(r.data)));
  const fest = new Map();
  for (const l of links) if (l.match === 'eindeutig') fest.set(l.id, new Set([...(fest.get(l.id) ?? []), l.ziel]));
  const unbekannt = [...links.filter(l => !bestand.has(l.id)).map(l => ({id: l.id ?? null, ziel: l.ziel, datei: l.datei})), ...[...genannt].filter(id => !bestand.has(id)).map(id => ({id, ziel: null, datei: 'legacy_unmapped'}))];
  const mehrfach = [...fest].filter(([id, z]) => z.size > 1 && EINZELTYPEN.includes(bestand.get(id)?.typ)).map(([id, z]) => ({id, ziele: [...z]}));
  const verlinkt = new Set(links.map(l => l.id));
  const arten = {};
  for (const o of orte) {
    const art = artVon(o);
    if (!art) continue;
    const a = arten[art] ??= {bestand: 0, fest: 0, unsicher: 0, im_register_als_offen: [], ohne_vermerk: []};
    a.bestand++;
    if (fest.has(o.id)) a.fest++;
    else if (verlinkt.has(o.id)) a.unsicher++;
    else (genannt.has(o.id) ? a.im_register_als_offen : a.ohne_vermerk).push({id: o.id, n: o.n});
  }
  return {
    schema: 'leonida.research.legacy-links/v1',
    notice: 'Technischer Abgleich von Kandidaten mit dem Bestand. Kein Import, keine Aussage über die inhaltliche Richtigkeit.',
    ok: !unbekannt.length && !mehrfach.length, zuordnungen: links.length, unbekannt, mehrfach, arten,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const wurzel = fileURLToPath(new URL('..', import.meta.url)), research = path.join(wurzel, 'research');
  const register = findFiles(research).map(p => ({datei: path.relative(research, p), data: JSON.parse(fs.readFileSync(p, 'utf8'))}));
  const r = pruefe(register, snapshot(path.join(wurzel, 'public')).de.places);
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 1));
  else {
    for (const [art, a] of Object.entries(r.arten)) {
      console.log(`${art}: ${a.bestand} im Bestand · ${a.fest} fest · ${a.unsicher} unsicher · ${a.im_register_als_offen.length} im Register als offen vermerkt · ${a.ohne_vermerk.length} ohne Vermerk`);
      for (const o of a.im_register_als_offen) console.log('       offen: ' + o.id + ' · ' + o.n);
      for (const o of a.ohne_vermerk) console.log('       ohne Vermerk: ' + o.id + ' · ' + o.n);
    }
    for (const u of r.unbekannt) console.log(`FEHLER ${u.datei}: Alt-ID ${u.id} nicht im Bestand (${u.ziel})`);
    for (const m of r.mehrfach) console.log(`FEHLER Alt-ID ${m.id} mehreren Einträgen fest zugeordnet: ${m.ziele.join(', ')}`);
    console.log(`${r.zuordnungen} Zuordnungen · ${r.ok ? 'ohne Fehler' : 'mit Fehlern'} · nichts importiert`);
  }
  if (!r.ok) process.exitCode = 1;
}
