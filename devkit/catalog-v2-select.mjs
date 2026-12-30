// Auswahl aus einem Katalog v2: filtern, als eigenständiges kleines Dokument oder als CSV ausgeben.
// Die Auswahl verändert keine Einträge; sie nennt den Fingerabdruck des Katalogs, aus dem sie stammt.
import {createHash} from 'node:crypto';
import {validateCatalogV2} from './catalog-v2-contract.mjs';

export const SELECTION_V2 = 'leonida.developer-catalog-selection/v2';
export const FILTER_KEYS = Object.freeze(['kind', 'subtype', 'group', 'verification', 'id', 'topic', 'inGuide']);
const fail = m => { throw new Error(m); };
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const list = v => v == null ? [] : [...new Set(Array.isArray(v) ? v : [v])].sort();

function normalize(filter = {}) {
  for (const k of Object.keys(filter)) if (!FILTER_KEYS.includes(k)) fail('Unbekannter Filter: ' + k);
  if (filter.inGuide != null && typeof filter.inGuide !== 'boolean') fail('inGuide muss true oder false sein');
  const f = {kind: list(filter.kind), subtype: list(filter.subtype), group: list(filter.group), verification: list(filter.verification), id: list(filter.id), topic: list(filter.topic), inGuide: filter.inGuide ?? null};
  if (Object.values(f).some(v => Array.isArray(v) && v.some(x => typeof x !== 'string' || !x))) fail('Filterwerte müssen Text sein');
  return f;
}
const has = (wanted, value) => !wanted.length || wanted.includes(value);

/**
 * Filter (alle Bedingungen müssen zutreffen, mehrere Werte je Bedingung sind Alternativen):
 * kind, subtype, group (Gruppen-ID), verification, id (Entität oder Aussage), inGuide (true/false), topic (Aussagen).
 * Entitätsfilter wählen keine Aussagen und umgekehrt; ohne Filter kommt alles.
 */
export function selectCatalog(catalog, filter = {}) {
  validateCatalogV2(catalog);
  const f = normalize(filter);
  const entityFilter = f.kind.length || f.subtype.length || f.group.length || f.inGuide !== null;
  const claimFilter = f.topic.length > 0;
  const entities = claimFilter && !entityFilter && !f.id.length ? [] : catalog.entities.filter(e =>
    has(f.kind, e.kind) && has(f.subtype, e.subtype) && has(f.group, e.group?.id) && has(f.verification, e.verification) && has(f.id, e.id)
    && (f.inGuide === null || e.occurrences.some(o => o.type === 'guide') === f.inGuide));
  const claims = entityFilter && !claimFilter ? [] : catalog.claims.filter(c => has(f.topic, c.topic) && has(f.verification, c.verification) && has(f.id, c.id));
  const known = new Set([...catalog.entities.map(e => e.id), ...catalog.claims.map(c => c.id)]);
  const missing = f.id.filter(id => !known.has(id));
  if (missing.length) fail('Unbekannte Kennung: ' + missing.join(', '));
  const used = new Set([...entities.flatMap(e => e.occurrences).flatMap(o => o.type === 'candidate' ? o.evidence.map(v => v.sourceId) : []), ...claims.flatMap(c => c.evidence.map(v => v.sourceId))]);
  const payload = {
    catalogSha256: catalog.contentSha256, guideRevision: catalog.guide.revision, filter: f,
    sources: catalog.sources.filter(s => used.has(s.id)), entities, claims,
    counts: {entities: entities.length, claims: claims.length, sources: used.size},
  };
  return {schema: SELECTION_V2, contentSha256: digest(payload), ...payload};
}

/** Prüft Form, Zählung, Quellenabschluss und Fingerabdruck einer Auswahl (ohne den vollen Katalog). */
export function validateSelection(s) {
  const keys = ['schema', 'contentSha256', 'catalogSha256', 'guideRevision', 'filter', 'sources', 'entities', 'claims', 'counts'];
  if (s === null || typeof s !== 'object' || Object.keys(s).length !== keys.length || keys.some(k => !Object.hasOwn(s, k)) || s.schema !== SELECTION_V2 || ![s.sources, s.entities, s.claims].every(Array.isArray)) fail('Invalid selection');
  if (!/^[a-f0-9]{64}$/.test(s.catalogSha256) || JSON.stringify(normalize(s.filter)) !== JSON.stringify(s.filter)) fail('Invalid selection header');
  const sources = new Set(s.sources.map(x => x.id));
  const used = new Set([...s.entities.flatMap(e => e.occurrences).flatMap(o => o.type === 'candidate' ? o.evidence.map(v => v.sourceId) : []), ...s.claims.flatMap(c => c.evidence.map(v => v.sourceId))]);
  if (sources.size !== s.sources.length || sources.size !== used.size || [...used].some(id => !sources.has(id))) fail('Selection sources are not exactly the cited ones');
  if (s.entities.some(e => e.occurrences.some(o => o.type === 'candidate' && o.position !== null))) fail('Candidate occurrence must not carry a position');
  if (s.counts?.entities !== s.entities.length || s.counts?.claims !== s.claims.length || s.counts?.sources !== s.sources.length) fail('Selection counts mismatch');
  const {schema, contentSha256, ...payload} = s;
  if (digest(payload) !== contentSha256) fail('Selection fingerprint mismatch');
  return true;
}

const cell = v => { const t = v == null ? '' : String(v); return /[",\n\r]/.test(t) ? '"' + t.replaceAll('"', '""') + '"' : t; };
const csv = (head, rows) => [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';

/** Eine Zeile je Entität. Vorkommen werden gezählt; Einzelheiten stehen im JSON. */
export function entitiesCsv(entities) {
  return csv(['uid', 'kind', 'subtype', 'name_de', 'name_en', 'name_derived', 'group_id', 'group_name', 'variant', 'verification', 'grade', 'guide_occurrences', 'candidate_occurrences', 'first_region', 'origin_file'],
    entities.map(e => {
      const c = e.occurrences.filter(o => o.type === 'candidate');
      return [e.uid, e.kind, e.subtype, e.name.de, e.name.en, e.nameDerived, e.group?.id, e.group?.name, e.variant, e.verification, e.grade, e.occurrences.length - c.length, c.length, c[0]?.region, e.origin.file];
    }));
}

/** Eine Zeile je Aussage. Beträge sind Quellenangaben, keine bestätigten Werte. */
export function claimsCsv(claims) {
  return csv(['uid', 'topic', 'statement_de', 'statement_en', 'amount_min_usd', 'amount_max_usd', 'amount_unit', 'amount_open_ended', 'amount_in_register_only', 'condition_de', 'condition_en', 'limit_de', 'limit_en', 'source_patch', 'glitch_dependent', 'evidence_level', 'conflicts', 'sources_read', 'sources_snippet'],
    claims.map(c => [c.uid, c.topic, c.statement.de, c.statement.en, c.amountUsd?.min, c.amountUsd?.max, c.amountUsd?.unit, c.amountUsd?.openEnded, c.amountInRegisterOnly, c.condition?.de, c.condition?.en, c.limit?.de, c.limit?.en, c.sourcePatch, c.glitchDependent, c.evidenceLevel, c.conflicts, c.evidence.filter(v => v.kind === 'read').length, c.evidence.filter(v => v.kind === 'snippet').length]));
}
