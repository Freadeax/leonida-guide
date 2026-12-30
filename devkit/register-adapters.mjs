// Übersetzer Register → Katalog v2. Liest nur; die Register bleiben die einzige Quelle.
// Jeder Übersetzer liefert {register, sources, entities} in einer gemeinsamen Rohform, die
// devkit/catalog-v2-contract.mjs prüft und ergänzt. Keine Position, keine Stufe wird verändert.
const fail = m => { throw new Error(m); };
const text = x => typeof x === 'string' && x.trim().length > 0;
const pair = (de, en) => text(de) && text(en) ? {de, en} : null;
// Schlüssel wie „pp“ kommen in mehreren Registern mit verschiedenen Seiten vor; dort trägt die ID den Bereich.
export const researchSourceId = (key, scope = null) => 'research:' + (scope ? scope + '.' : '') + key;

function sources(data, file, scope = null) {
  return Object.entries(data.sources ?? {}).map(([key, s]) => {
    if (!text(s?.name) || !text(s?.url)) fail(`${file}: Quelle ${key} ohne Name oder URL`);
    return {
      id: researchSourceId(key, scope), name: s.name, url: s.url, kind: s.kind ?? null,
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

const COUNTIES = Object.freeze({'vice-dale': 'Vice-Dale County', mariana: 'Mariana County', kelly: 'Kelly County', leonard: 'Leonard County', lummox: 'Lummox County', ambrosia: 'Ambrosia County'});
const county = (slug, file) => text(slug) ? {id: 'story.county.' + slug, name: COUNTIES[slug] ?? fail(`${file}: unbekanntes County ${slug}`)} : null;
const noPosition = (e, file) => { if (e.position != null) fail(`${file}: ${e.id} trägt eine Position; Register dürfen keine setzen`); };
const meta = (data, file, subtype, entries, conflicts) => ({file, batchId: data.batch_id ?? null, date: data.date ?? null, status: data.status ?? null, subtype, entries, conflicts});

/** Basketballkörbe: ein Korb = eine Entität mit genau einem Kandidaten-Vorkommen. Der Name wird abgeleitet. */
export function adaptHoops(data, file) {
  if (!Array.isArray(data.entries)) fail(`${file}: kein Korbregister (entries)`);
  const known = new Set(Object.keys(data.sources ?? {})), ZAEHLT = new Set(['basis', 'eindeutig', 'ausschluss', 'unsicher']);
  const entities = data.entries.map(e => {
    const locator = pair(e.locator?.de, e.locator?.en), group = county(e.county, file);
    if (!text(e.id) || !text(e.area) || !text(e.landmark) || !locator || !group) fail(`${file}: Korb ${e.id} ohne Gebiet, Ortsmarke, County oder Ortsbeschreibung DE/EN`);
    noPosition(e, file);
    const evidence = Object.entries(e.match ?? {}).filter(([, m]) => ZAEHLT.has(m)).map(([key, m]) => {
      if (!known.has(key)) fail(`${file}: ${e.id} verweist auf unbekannte Quelle ${key}`);
      const ord = e.source_ordinals?.[key];
      return {sourceId: researchSourceId(key, 'hoop'), locator: ord == null ? null : String(ord), kind: 'match-' + m};
    });
    if (!evidence.length) fail(`${file}: ${e.id} ohne Beleg`);
    return {
      id: e.id, kind: 'activity-reference', subtype: 'hoop',
      name: {de: `Basketballkorb: ${e.area} – ${e.landmark}`, en: `Basketball hoop: ${e.area} – ${e.landmark}`}, nameDerived: true,
      group, variant: null, grade: null,
      attributes: {pagesReadConfirming: e.pages_read_confirming ?? null, conflict: e.conflict != null, ingameVerified: e.ingame_verified === true},
      guideLinks: legacy(e.legacy_ids),
      occurrences: [{region: `${group.name} · ${e.area}`, locator, requirement: null, occurrenceKind: 'primary', positionStatus: e.position_status ?? 'unverified', evidence}],
    };
  });
  return {register: meta(data, file, 'hoop', entities.length, data.entries.filter(e => e.conflict != null).length), sources: sources(data, file, 'hoop'), entities};
}

/** Stuntsprünge: Name ist der Ingame-Name; die Ortsbeschreibung ist der Startpunkt, soweit eine Quelle ihn nennt. */
export function adaptStunts(data, file) {
  if (!Array.isArray(data.entries)) fail(`${file}: kein Stuntregister (entries)`);
  const known = new Set(Object.keys(data.sources ?? {}));
  const entities = data.entries.map(e => {
    const group = county(e.county, file);
    if (!text(e.id) || !text(e.name) || !group) fail(`${file}: Sprung ${e.id} ohne Name oder County`);
    noPosition(e, file);
    const start = (e.start ?? [])[0] ?? null, detail = new Set((e.start ?? []).map(s => s.src));
    const evidence = (e.listed_in ?? []).map(key => {
      if (!known.has(key)) fail(`${file}: ${e.id} verweist auf unbekannte Quelle ${key}`);
      const ord = e.source_ordinals?.[key];
      return {sourceId: researchSourceId(key, 'stuntjump'), locator: ord == null ? null : String(ord), kind: detail.has(key) ? 'listed-with-detail' : 'listed'};
    });
    if (!evidence.length) fail(`${file}: ${e.id} ohne Beleg`);
    return {
      id: e.id, kind: 'activity-reference', subtype: 'stuntjump', name: {de: e.name, en: e.name}, nameDerived: false,
      group, variant: null, grade: null,
      attributes: {identityPagesRead: e.identity_pages_read ?? null, detailPagesRead: e.detail_pages_read ?? null, ingameVerified: e.ingame_verified === true},
      guideLinks: legacy(e.legacy_ids),
      occurrences: [{region: text(e.area?.en) ? `${group.name} · ${e.area.en}` : group.name, locator: start ? pair(start.de, start.en) : null, requirement: pair(e.access?.de, e.access?.en), occurrenceKind: 'primary', positionStatus: e.position_status ?? 'unverified', evidence}],
    };
  });
  return {register: meta(data, file, 'stuntjump', entities.length, 0), sources: sources(data, file, 'stuntjump'), entities};
}

/** Waffen: Grundwaffe und jede Variante sind eigene Entitäten; das Vorkommen beschreibt den Erwerb (ohne Gebiet). */
export function adaptWeapons(data, file) {
  if (!Array.isArray(data.weapons)) fail(`${file}: kein Waffenregister (weapons)`);
  const known = new Set(Object.keys(data.sources ?? {}));
  const one = (w, base) => {
    if (!text(w.id) || !text(w.name)) fail(`${file}: Waffe ohne id oder name`);
    const cls = base?.class ?? w.class, acq = w.acquisition ?? {}, locator = pair(acq.de, acq.en);
    if (!text(cls)) fail(`${file}: ${w.id} ohne Klasse`);
    const evidence = (w.src ?? []).map(key => known.has(key) ? {sourceId: researchSourceId(key), locator: null, kind: 'listed'} : fail(`${file}: ${w.id} verweist auf unbekannte Quelle ${key}`));
    if (!evidence.length) fail(`${file}: ${w.id} ohne Beleg`);
    return {
      id: w.id, kind: 'weapon-reference', subtype: base ? 'weapon-variant' : 'weapon', name: {de: w.name, en: w.name}, nameDerived: false,
      group: {id: 'story.weaponclass.' + cls, name: cls}, variant: null, grade: null,
      attributes: {baseEntityId: base?.id ?? null, acquisitionKind: acq.kind ?? null, shopPriceUsd: Number.isFinite(acq.shop_price_usd) ? acq.shop_price_usd : null, missable: typeof w.missable === 'string' ? w.missable : null, edition: typeof w.edition === 'string' ? w.edition : null},
      guideLinks: legacy(w.legacy_ids),
      // Ohne Erwerbstext DE/EN entsteht kein Vorkommen; die Belege bleiben dann nur im Register.
      occurrences: locator ? [{region: null, locator, requirement: null, occurrenceKind: 'acquisition-' + (acq.kind ?? 'unknown'), positionStatus: w.position_status ?? base?.position_status ?? 'unverified', evidence}] : [],
    };
  };
  const entities = data.weapons.flatMap(w => [one(w, null), ...(w.variants ?? []).map(v => one(v, w))]);
  return {register: meta(data, file, 'weapon', entities.length, (data.conflicts ?? []).length), sources: sources(data, file), entities};
}

/**
 * Wirtschaft: keine Dinge mit Fundort, sondern Aussagen (Preis, Bedingung, Grenze) mit Belegen.
 * Beträge sind Angaben der Quellen, keine bestätigten Werte; Widersprüche bleiben im Register.
 */
export function adaptEconomy(data, file) {
  if (!Array.isArray(data.claims)) fail(`${file}: keine Wirtschaftsdaten (claims)`);
  const known = new Set(Object.keys(data.sources ?? {}));
  const ref = (key, kind, id) => known.has(key) ? {sourceId: researchSourceId(key, 'economy'), locator: null, kind} : fail(`${file}: ${id} verweist auf unbekannte Quelle ${key}`);
  const claims = data.claims.map(c => {
    const statement = pair(c.claim?.de, c.claim?.en);
    if (!text(c.id) || !text(c.topic) || !statement) fail(`${file}: Aussage ${c.id} ohne Thema oder Text DE/EN`);
    const evidence = [...(c.src_read ?? []).map(k => ref(k, 'read', c.id)), ...(c.src_snippet ?? []).map(k => ref(k, 'snippet', c.id))];
    if (!evidence.length) fail(`${file}: ${c.id} ohne Beleg`);
    // Nur einfache Formen (Spanne, Obergrenze, Einzelwert mit Einheit) werden übernommen.
    // Tabellen und Beispiellisten bleiben im Register und werden als solche gekennzeichnet.
    const a = c.amount_usd, num = Number.isFinite;
    const amount = a == null || !text(a.unit) ? null
      : num(a.usd) ? {min: a.usd, max: a.usd, unit: a.unit, openEnded: false}
      : num(a.min) || num(a.max) ? {min: num(a.min) ? a.min : null, max: num(a.max) ? a.max : null, unit: a.unit, openEnded: a.open_ended === true}
      : null;
    if (amount && amount.min !== null && amount.max !== null && amount.min > amount.max) fail(`${file}: ${c.id} mit unlesbarem Betrag`);
    return {
      id: c.id, topic: c.topic, statement,
      amountUsd: amount, amountInRegisterOnly: a != null && amount === null,
      condition: pair(c.condition?.de, c.condition?.en), limit: pair(c.cooldown_or_limit?.de, c.cooldown_or_limit?.en),
      sourcePatch: c.source_patch ?? 'unknown', platform: c.platform ?? 'unknown', glitchDependent: c.glitch_dependent === true,
      evidenceLevel: c.evidence_level ?? null, conflicts: (c.conflicts ?? []).length, evidence,
    };
  });
  return {register: meta(data, file, 'economy-claim', claims.length, claims.filter(c => c.conflicts > 0).length), sources: sources(data, file, 'economy'), entities: [], claims};
}

/** Welche Datei von welchem Übersetzer gelesen wird. Übersichtsdateien ohne Einträge haben keinen. */
export const ADAPTERS = Object.freeze([
  {subtype: 'card', match: f => /(^|\/)(card-register-[^/]+|source-audit-[^/]+)\/cards-[^/]+\.json$/.test(f), adapt: adaptCards},
  {subtype: 'hoop', match: f => /(^|\/)basketball-register-[^/]+\/hoops\.json$/.test(f), adapt: adaptHoops},
  {subtype: 'stuntjump', match: f => /(^|\/)stunt-register-[^/]+\/jumps\.json$/.test(f), adapt: adaptStunts},
  {subtype: 'weapon', match: f => /(^|\/)weapon-register-[^/]+\/weapons\.json$/.test(f), adapt: adaptWeapons},
  {subtype: 'economy-claim', match: f => /(^|\/)economy-catalog-[^/]+\/economy\.json$/.test(f), adapt: adaptEconomy},
]);
export const adapterFor = file => ADAPTERS.find(a => a.match(file)) ?? null;
