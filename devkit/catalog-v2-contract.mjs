// Katalog v2: Entitäten, Vorkommen und Belege. Wird aus dem Guide-Export, dem handgepflegten
// Verzeichnis (v1) und den Registern gebaut. Reine Referenzdaten: keine neuen Positionen,
// keine Spiel-IDs, keine angehobene Belegstufe. v1 (catalog-contract.mjs) bleibt unverändert.
import {createHash} from 'node:crypto';
import {validateExport} from '../tools/developer_export.mjs';
import {validateRegistry} from './catalog-contract.mjs';

export const CATALOG_V2 = 'leonida.developer-catalog/v2';
export const KINDS = Object.freeze(['building-reference', 'item-reference', 'vehicle-reference', 'place-reference', 'service-reference', 'collectible-reference', 'weapon-reference', 'activity-reference']);
export const VERIFICATION = Object.freeze(['legacy-guide-reference', 'candidate-read', 'ingame-reported']);
export const RELATIONS = Object.freeze(['reference', 'alternate-copy', 'related-reference', 'register-match']);
const ID = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;

const fail = m => { throw new Error(m); };
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const exact = (x, keys) => obj(x) && Object.keys(x).length === keys.length && keys.every(k => Object.hasOwn(x, k));
const text = x => typeof x === 'string' && x.trim().length > 0;
const pair = x => exact(x, ['de', 'en']) && text(x.de) && text(x.en);
const stable = x => typeof x === 'string' && x.length <= 96 && ID.test(x);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const entityUid = id => 'leonida:entity:' + id;
export const occurrenceUid = (id, n) => `leonida:occurrence:${id}#${n}`;
export const claimUid = id => 'leonida:claim:' + id;

const ENTITY = ['id', 'uid', 'kind', 'subtype', 'name', 'nameDerived', 'mode', 'group', 'variant', 'verification', 'grade', 'attributes', 'origin', 'occurrences', 'license', 'engineReference', 'gameVersion'];
const GUIDE_OCC = ['type', 'uid', 'guideId', 'relation', 'match', 'sourceIds'];
const CANDIDATE_OCC = ['type', 'uid', 'region', 'locator', 'requirement', 'occurrenceKind', 'position', 'positionStatus', 'evidence'];
const SOURCE = ['id', 'name', 'url', 'kind', 'read', 'accessedAt', 'platform', 'version'];
const CLAIM = ['id', 'uid', 'topic', 'statement', 'amountUsd', 'amountInRegisterOnly', 'condition', 'limit', 'sourcePatch', 'platform', 'glitchDependent', 'evidenceLevel', 'conflicts', 'verification', 'subjectEntityId', 'origin', 'evidence'];
const REGISTER = ['file', 'batchId', 'date', 'status', 'subtype', 'entries', 'conflicts'];

function stats(guide, entities, sources, claims) {
  const occ = entities.flatMap(e => e.occurrences);
  const linked = new Set(occ.filter(o => o.type === 'guide').map(o => o.guideId));
  return {
    guideOccurrences: guide.records.length, positioned: guide.stats.withPosition,
    entities: entities.length,
    registryEntities: entities.filter(e => e.origin.type === 'registry').length,
    candidateEntities: entities.filter(e => e.verification === 'candidate-read').length,
    entitiesWithGuideOccurrence: entities.filter(e => e.occurrences.some(o => o.type === 'guide')).length,
    guideLinks: occ.filter(o => o.type === 'guide').length,
    candidateOccurrences: occ.filter(o => o.type === 'candidate').length,
    claims: claims.length, researchSources: sources.length,
    mappedGuideOccurrences: linked.size, unmappedGuideOccurrences: guide.records.length - linked.size,
  };
}

/**
 * full: vollständiger geprüfter Guide-Export. registry: devkit/entity-registry.json (v1).
 * adapted: Ergebnisse der Register-Übersetzer. includeCandidates=false liefert nur das Verzeichnis.
 */
export function buildCatalogV2(full, registry, adapted = [], {includeCandidates = false} = {}) {
  validateRegistry(registry, full);
  const records = new Map(full.records.map(r => [r.id, r]));
  const guideOcc = (l, relation, match) => {
    const r = records.get(l.guideId) ?? fail('Alt-ID nicht im Bestand: ' + l.guideId);
    return {type: 'guide', uid: r.uid, guideId: r.id, relation, match, sourceIds: [...r.sourceIds]};
  };
  const entities = registry.entities.map(e => ({
    id: e.id, uid: entityUid(e.id), kind: e.kind, subtype: null, name: {...e.name}, nameDerived: false, mode: 'story',
    group: null, variant: null, verification: 'legacy-guide-reference', grade: null, attributes: {},
    origin: {type: 'registry', file: 'devkit/entity-registry.json'},
    occurrences: e.links.map(l => guideOcc(l, l.relation, null)),
    license: null, engineReference: null, gameVersion: null,
  }));
  const sources = new Map(), registers = [], claims = [];
  if (includeCandidates) for (const a of adapted) {
    registers.push({...a.register});
    for (const s of a.sources) {
      const old = sources.get(s.id);
      if (old && (old.url !== s.url || old.name !== s.name)) fail('Quellen-ID mit abweichendem Inhalt: ' + s.id);
      if (!old) sources.set(s.id, {...s});
    }
    // Aussagen hängen noch an keiner Entität: es gibt keine Entitäten für Händler oder Fahrzeuge der Wirtschaft.
    for (const c of a.claims ?? []) claims.push({id: c.id, uid: claimUid(c.id), topic: c.topic, statement: c.statement, amountUsd: c.amountUsd, amountInRegisterOnly: c.amountInRegisterOnly, condition: c.condition, limit: c.limit, sourcePatch: c.sourcePatch, platform: c.platform, glitchDependent: c.glitchDependent, evidenceLevel: c.evidenceLevel, conflicts: c.conflicts, verification: 'candidate-read', subjectEntityId: null, origin: {type: 'register', file: a.register.file}, evidence: c.evidence});
    for (const e of a.entities) entities.push({
      id: e.id, uid: entityUid(e.id), kind: e.kind, subtype: e.subtype, name: {...e.name}, nameDerived: e.nameDerived, mode: 'story',
      group: e.group ? {...e.group} : null, variant: e.variant, verification: 'candidate-read', grade: e.grade, attributes: {...e.attributes},
      origin: {type: 'register', file: a.register.file},
      occurrences: [
        ...e.guideLinks.map(l => guideOcc(l, 'register-match', l.match)),
        ...e.occurrences.map((o, i) => ({type: 'candidate', uid: occurrenceUid(e.id, i + 1), region: o.region, locator: o.locator, requirement: o.requirement, occurrenceKind: o.occurrenceKind, position: null, positionStatus: o.positionStatus, evidence: o.evidence})),
      ],
      license: null, engineReference: null, gameVersion: null,
    });
  }
  entities.sort((a, b) => compare(a.id, b.id));
  registers.sort((a, b) => compare(a.file, b.file));
  claims.sort((a, b) => compare(a.id, b.id));
  const src = [...sources.values()].sort((a, b) => compare(a.id, b.id));
  const payload = {guide: full, registers, sources: src, entities, claims, stats: stats(full, entities, src, claims)};
  const bundle = {schema: CATALOG_V2, contentSha256: digest(payload), ...payload};
  validateCatalogV2(bundle);
  return bundle;
}

export function validateCatalogV2(b) {
  if (!exact(b, ['schema', 'contentSha256', 'guide', 'registers', 'sources', 'entities', 'claims', 'stats']) || b.schema !== CATALOG_V2 || ![b.registers, b.sources, b.entities, b.claims].every(Array.isArray)) fail('Invalid catalog v2 contract');
  validateExport(b.guide);
  const records = new Map(b.guide.records.map(r => [r.id, r]));
  const sourceIds = new Set();
  for (const s of b.sources) {
    if (!exact(s, SOURCE) || !/^research:[a-zA-Z0-9._-]+$/.test(s.id) || sourceIds.has(s.id) || !text(s.name) || !/^(https:\/\/|research\/)/.test(s.url)) fail('Invalid or duplicate research source'); // research/… = eigene Prüfdatei im Repo
    sourceIds.add(s.id);
  }
  const files = new Set();
  for (const r of b.registers) {
    if (!exact(r, REGISTER) || !text(r.file) || files.has(r.file) || !Number.isInteger(r.entries) || !Number.isInteger(r.conflicts)) fail('Invalid register entry');
    files.add(r.file);
  }
  const ids = new Set(), uids = new Set(), perRegister = new Map();
  for (const e of b.entities) {
    if (!exact(e, ENTITY) || !stable(e.id) || ids.has(e.id) || e.uid !== entityUid(e.id) || !KINDS.includes(e.kind) || !pair(e.name) || typeof e.nameDerived !== 'boolean' || e.mode !== 'story' || !VERIFICATION.includes(e.verification) || !obj(e.attributes) || !Array.isArray(e.occurrences)) fail('Invalid or duplicate entity: ' + e?.id);
    ids.add(e.id);
    if (e.subtype !== null && !/^[a-z][a-z0-9-]*$/.test(e.subtype)) fail('Invalid subtype: ' + e.id);
    if (e.group !== null && !(exact(e.group, ['id', 'name']) && stable(e.group.id) && text(e.group.name))) fail('Invalid group: ' + e.id);
    if (e.variant !== null && !text(e.variant)) fail('Invalid variant: ' + e.id);
    if (e.grade !== null && !['A', 'B', 'C', 'D'].includes(e.grade)) fail('Invalid grade: ' + e.id);
    if (Object.values(e.attributes).some(v => v !== null && !['string', 'number', 'boolean'].includes(typeof v))) fail('Invalid attributes: ' + e.id);
    // Unbekanntes bleibt leer: es gibt heute keinen Beleg für Lizenz, Spielversion oder technische Namen.
    if (e.license !== null || e.engineReference !== null || e.gameVersion !== null) fail('Unsupported game metadata: ' + e.id);
    if (!exact(e.origin, ['type', 'file']) || !text(e.origin.file)) fail('Invalid origin: ' + e.id);
    if (e.origin.type === 'registry') {
      if (e.verification !== 'legacy-guide-reference' || !e.occurrences.length || e.occurrences.some(o => o.type !== 'guide')) fail('Registry entity needs guide occurrences only: ' + e.id);
    } else if (e.origin.type === 'register') {
      if (e.verification !== 'candidate-read' || !files.has(e.origin.file)) fail('Register entity without register: ' + e.id);
      perRegister.set(e.origin.file, (perRegister.get(e.origin.file) ?? 0) + 1);
    } else fail('Invalid origin: ' + e.id);
    const linked = new Set(); let n = 0;
    for (const o of e.occurrences) {
      if (o?.type === 'guide') {
        const r = records.get(o.guideId);
        if (!exact(o, GUIDE_OCC) || !r || o.uid !== r.uid || linked.has(o.guideId) || !RELATIONS.includes(o.relation) || JSON.stringify(o.sourceIds) !== JSON.stringify(r.sourceIds)) fail('Missing, duplicate or stale guide occurrence: ' + e.id);
        if ((o.relation === 'register-match') !== (e.origin.type === 'register')) fail('Relation does not fit origin: ' + e.id);
        linked.add(o.guideId);
      } else if (o?.type === 'candidate') {
        n++;
        if (!exact(o, CANDIDATE_OCC) || o.uid !== occurrenceUid(e.id, n) || uids.has(o.uid) || (o.region !== null && !text(o.region)) || (o.locator !== null && !pair(o.locator)) || (o.region === null && o.locator === null) || (o.requirement !== null && !pair(o.requirement)) || !text(o.occurrenceKind) || !text(o.positionStatus)) fail('Invalid candidate occurrence: ' + e.id);
        // Ein Kandidat bekommt durch den Katalog nie eine Position.
        if (o.position !== null) fail('Candidate occurrence must not carry a position: ' + e.id);
        if (!Array.isArray(o.evidence) || !o.evidence.length || o.evidence.some(v => !exact(v, ['sourceId', 'locator', 'kind']) || !sourceIds.has(v.sourceId))) fail('Candidate occurrence without known evidence: ' + e.id);
        uids.add(o.uid);
      } else fail('Invalid occurrence: ' + e.id);
    }
  }
  const claimIds = new Set(), evidenceOk = v => Array.isArray(v) && v.length > 0 && v.every(x => exact(x, ['sourceId', 'locator', 'kind']) && sourceIds.has(x.sourceId));
  for (const c of b.claims) {
    if (!exact(c, CLAIM) || !/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/.test(c.id) || claimIds.has(c.id) || c.uid !== claimUid(c.id) || !text(c.topic) || !pair(c.statement) || c.verification !== 'candidate-read') fail('Invalid or duplicate claim: ' + c?.id);
    claimIds.add(c.id);
    const a = c.amountUsd;
    if (a !== null && !(exact(a, ['min', 'max', 'unit', 'openEnded']) && [a.min, a.max].every(x => x === null || Number.isFinite(x)) && (a.min !== null || a.max !== null) && (a.min === null || a.max === null || a.min <= a.max) && text(a.unit) && typeof a.openEnded === 'boolean')) fail('Invalid claim amount: ' + c.id);
    if (typeof c.amountInRegisterOnly !== 'boolean' || (c.amountInRegisterOnly && a !== null)) fail('Invalid claim amount flag: ' + c.id);
    if ([c.condition, c.limit].some(x => x !== null && !pair(x)) || !text(c.sourcePatch) || !text(c.platform) || typeof c.glitchDependent !== 'boolean' || !Number.isInteger(c.conflicts) || c.conflicts < 0) fail('Invalid claim fields: ' + c.id);
    if (c.subjectEntityId !== null && !ids.has(c.subjectEntityId)) fail('Claim subject is not an entity: ' + c.id);
    if (!exact(c.origin, ['type', 'file']) || c.origin.type !== 'register' || !files.has(c.origin.file)) fail('Claim without register: ' + c.id);
    if (!evidenceOk(c.evidence)) fail('Claim without known evidence: ' + c.id);
    perRegister.set(c.origin.file, (perRegister.get(c.origin.file) ?? 0) + 1);
  }
  for (const r of b.registers) if (perRegister.get(r.file) !== r.entries) fail('Register count mismatch: ' + r.file);
  const used = new Set([...b.entities.flatMap(e => e.occurrences).flatMap(o => o.type === 'candidate' ? o.evidence.map(v => v.sourceId) : []), ...b.claims.flatMap(c => c.evidence.map(v => v.sourceId))]);
  const expected = stats(b.guide, b.entities, b.sources, b.claims);
  if (!exact(b.stats, Object.keys(expected)) || Object.keys(expected).some(k => b.stats[k] !== expected[k])) fail('Catalog v2 counts mismatch');
  if (digest({guide: b.guide, registers: b.registers, sources: b.sources, entities: b.entities, claims: b.claims, stats: b.stats}) !== b.contentSha256) fail('Catalog v2 fingerprint mismatch');
  return {unusedSources: b.sources.filter(s => !used.has(s.id)).length};
}
