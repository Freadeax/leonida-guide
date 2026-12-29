// Übersetzer Register → Katalog v2. Liest nur; die Register bleiben die einzige Quelle.
// Jeder Übersetzer liefert {register, sources, entities} in einer gemeinsamen Rohform, die
// devkit/catalog-v2-contract.mjs prüft und ergänzt. Keine Position, keine Stufe wird verändert.
const fail = m => { throw new Error(m); };
const text = x => typeof x === 'string' && x.trim().length > 0;
const pair = (de, en) => text(de) && text(en) ? {de, en} : null;
export const researchSourceId = key => 'research:' + key;

function sources(data, file) {
  return Object.entries(data.sources ?? {}).map(([key, s]) => {
    if (!text(s?.name) || !text(s?.url)) fail(`${file}: Quelle ${key} ohne Name oder URL`);
    return {
      id: researchSourceId(key), name: s.name, url: s.url, kind: s.kind ?? null,
      read: s.read ?? null, accessedAt: s.accessed_at ?? null,
      platform: s.platform ?? 'unknown', version: s.version ?? 'unknown',
    };
  });
}
const legacy = ids => (ids ?? []).map(l => typeof l === 'string' ? {guideId: l, match: 'eindeutig'} : {guideId: l?.id, match: l?.match ?? null});

/** Sammelkarten: research/card-register-…/cards-*.json und der Pilot im source-audit. */
export function adaptCards(data, file) {
  if (!Array.isArray(data.items) || !text(data.set?.id) || !text(data.set?.name)) fail(`${file}: kein Kartenregister (items, set)`);
  const known = new Set(Object.keys(data.sources ?? {}));
  const entities = data.items.map(item => {
    if (!text(item.id) || !text(item.name)) fail(`${file}: Karte ohne id oder name`);
    const occurrences = (item.occurrences ?? []).map((o, i) => {
      const locator = pair(o.locator_de, o.locator_en);
      if (!text(o.region) || !locator) fail(`${file}: ${item.id} Fundort ${i + 1} ohne Gebiet oder Ortsbeschreibung DE/EN`);
      if (o.position != null) fail(`${file}: ${item.id} trägt eine Position; Register dürfen keine setzen`);
      const evidence = (o.source_refs ?? []).map(r => {
        if (!known.has(r.source)) fail(`${file}: ${item.id} verweist auf unbekannte Quelle ${r.source}`);
        return {sourceId: researchSourceId(r.source), locator: r.locator ?? null, kind: r.evidence_kind ?? null};
      });
      if (!evidence.length) fail(`${file}: ${item.id} Fundort ${i + 1} ohne Beleg`);
      return {
        region: o.region, locator, requirement: pair(o.requirement_de, o.requirement_en),
        occurrenceKind: o.occurrence_kind ?? 'primary', positionStatus: o.position_status ?? 'unverified', evidence,
      };
    });
    return {
      id: item.id, kind: 'collectible-reference', subtype: 'card',
      name: {de: item.name, en: item.name}, nameDerived: false,
      group: {id: data.set.id, name: data.set.name},
      variant: item.variant ?? null, grade: item.grade ?? null,
      attributes: {albumNo: Number.isInteger(item.album_no) ? item.album_no : null},
      guideLinks: legacy(item.legacy_ids), occurrences,
    };
  });
  return {
    register: {file, batchId: data.batch_id ?? null, date: data.date ?? null, status: data.status ?? null, subtype: 'card', entries: entities.length, conflicts: (data.conflicts ?? []).length},
    sources: sources(data, file), entities,
  };
}

/** Welche Datei von welchem Übersetzer gelesen wird. Weitere Register folgen in Schritt 2. */
export const ADAPTERS = Object.freeze([
  {subtype: 'card', match: f => /(^|\/)(card-register-[^/]+|source-audit-[^/]+)\/cards-[^/]+\.json$/.test(f), adapt: adaptCards},
]);
export const adapterFor = file => ADAPTERS.find(a => a.match(file)) ?? null;
