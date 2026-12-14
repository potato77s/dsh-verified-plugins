// Insight storage and policy：Single insight entity，Scope layered task(task.insights[]) / project(insights.json) /
// global(global.json)。Deduplication via bidirectional token overlap：≥ dedupOverlap Merge，reinforceBand only reinforces（Doesn't modify body）；
// Promote = field change（No cross-file copy）；Archive = soft delete（archived:true, excluded from recall/injection），Physical delete only on capacity overflow；
// Pre-write filter for key/token/private-key patterns，Hit means reject write。
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { normalizedTokenOverlap, findBestOverlapMatch, insightMatchText } from './similarity.js'
import { LOCK_RETRY_DELAYS, acquireDirLock, readJsonFile, storeKey, writeJsonAtomic } from './util/fs.js'
import { debugPersistence } from './util/persist.js'
import { trackDirty, untrackDirty } from './util/flush.js'
import { backfillDerivedTriggers, deriveTrigger } from './readiness.js'
import { vectorText } from './vector-index.js'
import { tokenize } from './util/search.js'
import { isRecord, isoMs } from './util/value.js'
import { mergeById, trackIdChanges } from './util/merge-by-id.js'
import { UNTITLED_TITLE, pruneKindFields, titleOf } from './util/insight-fields.js'

export const INSIGHT_KINDS = ['lesson', 'decision', 'procedure', 'experience']
export const INSIGHT_SCOPES = ['task', 'project', 'global']

export const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/i,
  /\bsk-[A-Za-z0-9]{20,}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{20,}\b/,
  /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{20,}\b/i,
  /(password|passwd|secret|token|api[_-]?key)\s*[:=]\s*['"][^'"]{8,}['"]/i,
]

/** Detect suspected key/token/private-key pattern Content；Hit returns first matching field name，Otherwise null。 */
export function containsSecretFields(ins, fields = ['title', 'body', 'pattern', 'fix', 'problem', 'solution', 'choice', 'reason', 'steps', 'trigger']) {
  for (const f of fields) {
    const v = ins && ins[f]
    if (!v) continue
    const text = Array.isArray(v) ? v.join('\n') : typeof v === 'object' ? JSON.stringify(v) : String(v)
    for (const re of SECRET_PATTERNS) if (re.test(text)) return f
  }
  return null
}

function num(v, d) {
  return typeof v === 'number' && Number.isFinite(v) ? v : d
}

/** Merge config（Fill defaults on top of config.insight）。 */
export function cfgInsight(config) {
  const c = (config && config.insight) || {}
  const cfg = {
    dedupOverlap: num(c.dedupOverlap, 0.7),
    reinforceBand: num(c.reinforceBand, 0.65),
    // Vector band（Requires leanvec; degrades to pure lexical band if not installed）。Thresholds calibrated by real store：47 Items live Itemsitem、1081 pair
    // cosine max=0.655 / p99=0.531；After rewrite min=0.688 / p50=0.809。0.90 Auto-merge（word-level record again）、
    // 0.70 hint（Real entries zero noise，After rewrite 78% Fall in）、0.65 Start causing collateral damage（1/1081）。**0 = Close**thisItemswith。
    autoMergeCos: num(c.autoMergeCos, 0.9),
    // Auto-merge also requires"First place clearly leads second"，Otherwise when two entries collide on same topic, don't know which to merge。
    autoMergeMargin: num(c.autoMergeMargin, 0.05),
    hintCos: num(c.hintCos, 0.7),
    // `forget` closeKeywordDeleteOfuplimit：Exceeds limit: don't delete, just list candidates。Real delete and no undo——Once `forget 'pnpm'`
    // Wiping dozens of curated memories unacceptable。
    maxForgetMatches: num(c.maxForgetMatches, 10),
    maxProject: num(c.maxProject, 100),
    maxGlobalProcedures: num(c.maxGlobalProcedures, 200),
    promoteConfidence: num(c.promoteConfidence, 0.7),
    globalPromoteTasks: num(c.globalPromoteTasks, 3),
    decayDays: num(c.decayDays, 90),
    globalFile: typeof c.globalFile === 'string' && c.globalFile ? c.globalFile : null,
  }
  if (cfg.reinforceBand > cfg.dedupOverlap) cfg.reinforceBand = cfg.dedupOverlap
  return cfg
}

export function defaultGlobalFile() {
  return path.join(os.homedir(), '.config', 'dsh-project-memory', 'global.json')
}

export function emptyInsightsDoc() {
  return { version: 1, migratedAt: null, items: [] }
}

export function makeInsightId() {
  return `ins_${randomUUID()}`
}

const TEXT_FIELDS = ['title', 'body', 'pattern', 'fix', 'problem', 'solution', 'choice', 'reason']
const ARRAY_FIELDS = ['steps', 'files', 'symbols', 'tags', 'sourceTaskIds']

/** Construct canonical insight from raw input from tools/tests（scope/source/timestamps defined by caller）。 */
export function normalizeInsight(raw, extra = {}) {
  raw = isRecord(raw) ? raw : {}
  const kind = INSIGHT_KINDS.includes(raw.kind) ? raw.kind : 'lesson'
  const now = extra.nowIso || new Date().toISOString()
  const ins = {
    id: extra.id || makeInsightId(),
    kind,
    scope: extra.scope || 'project',
    // Title derivation must Cover `save_lesson` OfThree minimal inputs（title / pattern / choice），Otherwise only given choice
    // Decision will fallbecome `(untitled)`。fallback chainAnd trim/truncateRuleholdin `titleOf` In，`vectorText` callsame：
    // twoside chainonedrift，sameItemsmemoryWriteAndRestartafterthenwillEncodebecometwocopyDifferentOfvectortextthis。
    title: titleOf(raw) || UNTITLED_TITLE,
    source: extra.source || raw.source || 'agent',
    draft: raw.draft === true || extra.draft === true,
    confidence: num(raw.confidence, num(extra.confidence, 0.8)),
    hitCount: 0,
    createdAt: extra.createdAt || now,
    updatedAt: now,
  }
  if (extra.sourceTaskIds) ins.sourceTaskIds = [...extra.sourceTaskIds]
  if (extra.movedFrom) ins.movedFrom = extra.movedFrom
  for (const f of TEXT_FIELDS) {
    if (raw[f] !== undefined && raw[f] !== null && raw[f] !== '') ins[f] = String(raw[f])
  }
  if (Array.isArray(raw.steps) && raw.steps.length) ins.steps = raw.steps.map((s) => String(s))
  for (const f of ARRAY_FIELDS) {
    if (Array.isArray(raw[f]) && raw[f].length) ins[f] = [...new Set(raw[f].map((x) => String(x)))]
  }
  if (raw.trigger && typeof raw.trigger === 'object') {
    // all kind throughuse：when isuniqueTriggersurface / guard onlynarrow / prevents isstandardenterCondition；
    // old field keywords / symbols / actions / paths / scope continueaccept（readiness inMemoryinnerMigrate）。
    const tr = {}
    for (const f of ['keywords', 'symbols', 'actions', 'paths', 'scope']) {
      if (Array.isArray(raw.trigger[f]) && raw.trigger[f].length) tr[f] = raw.trigger[f].map(String)
    }
    const when = raw.trigger.when
    if (when && typeof when === 'object') {
      const w = {}
      for (const f of ['ops', 'writes', 'intents']) {
        if (Array.isArray(when[f]) && when[f].length) w[f] = when[f].map(String)
      }
      if (Object.keys(w).length) tr.when = w
    }
    const guard = raw.trigger.guard
    if (guard && typeof guard === 'object') {
      const g = {}
      for (const f of ['paths', 'not_paths', 'hosts', 'tags']) {
        if (Array.isArray(guard[f]) && guard[f].length) g[f] = guard[f].map(String)
      }
      if (Object.keys(g).length) tr.guard = g
    }
    if (typeof raw.trigger.prevents === 'string' && raw.trigger.prevents.trim()) {
      tr.prevents = raw.trigger.prevents.trim()
    }
    if (Object.keys(tr).length) ins.trigger = tr
  }
  return ins
}

export function unionStrings(base = [], add = []) {
  const out = new Set(base || [])
  for (const x of add || []) if (x !== undefined && x !== null) out.add(String(x))
  return [...out]
}

/**
 * cross scope move（promote/demote）timekeepkeep"makeusetraces"：hitnumber、Createtime、`triggerDerived`
 * （hintchanneltakeitwhenretrieveword）。thissomefieldnot in {@link normalizeInsight} whitenameSingleIn，mustExplicitwithreturn，
 * OtherwiseeachtimesmoveallwillletItemsitem"lookstartcomefromno byusepass"。
 * @param {object} copy - alreadynormalizetonew scope Ofdeputythis
 * @param {object} src - originalItemsitem
 */
export function carryUsageFields(copy, src) {
  copy.hitCount = num(src.hitCount, 0)
  if (src.lastHitAt) copy.lastHitAt = src.lastHitAt
  if (src.createdAt) copy.createdAt = src.createdAt
  if (src.triggerDerived) copy.triggerDerived = src.triggerDerived
  if (src.archived) copy.archived = true
  if (src.promoteHold) copy.promoteHold = true
  // `prev` isbycoversqueezedropOfthatoneversion，mustfollowwearingItemsitemgo：promote/demote gowhitenameSingle，leakdoneitthendiscarddone"stillcanstilloriginal"。
  if (src.prev && typeof src.prev === 'object') copy.prev = src.prev
  return copy
}

/**
 * writeonefield，andputbysqueezedropOfoldValuekeepin `prev` Singleslot：onlykeep**upone**Value，justgoodenough"errorcoverafterwritereturn"，
 * O(1)、Noneneedcompressreal，neitherbuildbecomenthtwoitemstruemutualsource。emptyValuenot calculateoldValue（`''`/undefined not write prev）。
 * @param {object} item Itemsitem（originalgroundfixchange）；@param {string} key fieldname；@param {unknown} next newValue
 * @param {string[]} replaced bytruepositivechangemovepassOffieldname，callsideevidencethisreport
 */
function putField(item, key, next, replaced) {
  const old = item[key]
  if (JSON.stringify(old) === JSON.stringify(next)) return
  if (old !== undefined && old !== null && old !== '' && !(Array.isArray(old) && !old.length)) {
    if (!item.prev || typeof item.prev !== 'object' || Array.isArray(item.prev)) item.prev = {}
    item.prev[key] = old
  }
  item[key] = next
  replaced.push(key)
}

/** paneledituseOfSinglefieldWrite：AndAuto-mergeshared `prev` Singleslot，avoid“editafteroldValuenot canstilloriginal”。 */
export function putInsightField(item, key, next) {
  const replaced = []
  putField(item, key, next, replaced)
  return replaced.length > 0
}

/** bureaupart trigger UpgradeAndpaneleditsamesemantic：onlychangepass inbecomemember，when/guard/prevents wait authored surfacekeepkeep。 */
function mergeAuthoredTrigger(existing, incoming) {
  if (!incoming || typeof incoming !== 'object') return existing
  const next = { ...(existing || {}) }
  for (const f of ['keywords', 'scope', 'actions', 'paths', 'symbols']) {
    if (Array.isArray(incoming[f])) next[f] = incoming[f].map(String)
  }
  if (incoming.when && typeof incoming.when === 'object') next.when = incoming.when
  if (incoming.guard && typeof incoming.guard === 'object') next.guard = incoming.guard
  if (typeof incoming.prevents === 'string') next.prevents = incoming.prevents
  return next
}

/** selfmoveMergewillchangewriteOfbodyfield（title alsoininner：0.90 withupOftwoItemstitlethisthennearalmostsamesentence）。 */
const MERGE_FIELDS = ['title', 'pattern', 'fix', 'choice', 'reason', 'problem', 'solution', 'body']

/** `deriveTrigger` Readand store canchangewriteOfbodyfield；elementDatachangetransformnot Triggerrepeatcalculate。 */
const DERIVED_SOURCE_FIELDS = [...MERGE_FIELDS, 'steps']

/** Serializesnapshot：distinguish“sameValueWrite”AndtruepositiveOfbodychangemore。 */
function derivedSourceSnapshot(item) {
  return JSON.stringify(DERIVED_SOURCE_FIELDS.map((f) => item[f]))
}

/** repeatcalculatederiveword（onlywrite triggerDerived）；emptyresultDelete，avoidusepassphasewordcallreturn。 */
export function refreshDerivedTrigger(item) {
  const derived = deriveTrigger(item)
  if (!derived.keywords.length && !derived.actions.length && !derived.paths.length) {
    // oldValueonerulecleardrop：emptyderivecontinuekeepwearingthenisAudit #17 Ofpassphasecallreturn。
    delete item.triggerDerived
    return false
  }
  item.triggerDerived = derived
  return true
}

/**
 * put base MergeintoalreadyhaveItemsitem：**bodytakenewValue**（oldValueinto `prev`），becomemember/Files/symbolandcollect，settrusttakehigh，recordhit。
 * promotepathonlypassbecomemember/Files/symbol/settrust，not passbodyfield，semanticnotchange。
 * @returns {{item: object, replaced: string[]}} bychangemoveOffieldname（providecallsidereport）
 */
export function mergeInto(existing, base, cfg, nowIso) {
  const now = nowIso || new Date().toISOString()
  const before = derivedSourceSnapshot(existing)
  existing.sourceTaskIds = unionStrings(existing.sourceTaskIds, base.sourceTaskIds)
  existing.files = unionStrings(existing.files, base.files)
  existing.symbols = unionStrings(existing.symbols, base.symbols)
  existing.tags = unionStrings(existing.tags, base.tags)
  const replaced = []
  for (const f of MERGE_FIELDS) {
    const b = base[f]
    if (b === undefined || b === null || b === '') continue
    putField(existing, f, String(b), replaced)
  }
  if (Array.isArray(base.steps) && base.steps.length) putField(existing, 'steps', base.steps.map(String), replaced)
  // bodychangedonethenrepeatcalculatederiveword（workpersonmanualwriteOf trigger not move）；onlyandbecomemember/Files/settrusttimesnapshotunchanged，skippass。
  if (derivedSourceSnapshot(existing) !== before) refreshDerivedTrigger(existing)
  if (base.trigger && typeof base.trigger === 'object') putField(existing, 'trigger', mergeAuthoredTrigger(existing.trigger, base.trigger), replaced)
  existing.confidence = Math.max(num(existing.confidence, 0.5), num(base.confidence, 0.5))
  existing.hitCount = (existing.hitCount || 0) + 1
  existing.lastHitAt = now
  existing.updatedAt = now
  if (existing.archived) existing.archived = false // reused → revive
  return { item: existing, replaced }
}

/** in placeUpgradeOfcanwritefield（compareselfmoveMergewide：kind/confidence/files waitExplicitchangemovealsoallow）。 */
const UPDATE_FIELDS = ['title', 'kind', 'body', 'pattern', 'fix', 'problem', 'solution', 'choice', 'reason', 'steps', 'trigger', 'files', 'symbols', 'tags', 'confidence']
const UPDATE_ARRAYS = ['steps', 'files', 'symbols', 'tags']

/** Explicitin placeUpgrade（`save_lesson` with id）：onlymovecallsidegiveOffield，remainingoriginalsample，oldValueinto `prev`。 */
export function applyUpdate(item, raw, nowIso) {
  const now = nowIso || new Date().toISOString()
  const replaced = []
  const before = derivedSourceSnapshot(item)
  const oldKind = item.kind
  for (const f of UPDATE_FIELDS) {
    const v = raw[f]
    if (v === undefined || v === null || v === '') continue
    if (f === 'kind') {
      if (INSIGHT_KINDS.includes(v)) putField(item, 'kind', v, replaced)
      continue
    }
    if (f === 'confidence') {
      const n = num(v, NaN)
      if (Number.isFinite(n)) putField(item, 'confidence', Math.max(0, Math.min(1, n)), replaced)
      continue
    }
    if (UPDATE_ARRAYS.includes(f)) {
      if (!Array.isArray(v) || !v.length) continue
      putField(item, f, [...new Set(v.map((x) => String(x)))], replaced)
      continue
    }
    if (f === 'trigger') {
      if (typeof v === 'object') putField(item, 'trigger', mergeAuthoredTrigger(item.trigger, v), replaced)
      continue
    }
    putField(item, f, String(v), replaced)
  }
  // change kind timecleardropold kind Ofspecialattrfield（procedure keepkeepthroughuse body）：Otherwise lesson→Decision after
  // `fix` willcoverin `choice` beforesurfaceintoenterbody/summary（insightBodyText OfPriorityis fix > choice > …）。
  pruneKindFields(item, oldKind)
  // body（contains steps、cut kind timebycleardropOfold field）trueOfchangedoneonlyrepeatcalculatederiveword；change confidence waitelementDatadont touch。
  if (derivedSourceSnapshot(item) !== before) refreshDerivedTrigger(item)
  item.updatedAt = now
  if (item.archived) item.archived = false
  // ExpliciteditoneItemsdraft = workpersonsurerecognize：reflection produceoutOf draft canby save_lesson with id directlychangebodyandturnpositive。
  if (item.draft === true) item.draft = false
  return replaced
}

/**
 * vectornearneighbor：take base OftitleaskOptional vector layer，ReturnpoolinnermostlikeOfoneItemsAndnthtwoname。criteriause**cosine**Rather thanwordmethod：Measured
 * 1081 pairIn `insightMatchText` mostlarge 0.256，enoughnot reach 0.70；cosinesamepoolitem max=0.655 / p99=0.531，Nonevector → null。
 * @param {string} text - thistimesneedWriteOftextthis（use {@link vectorText} Ofportpath）
 * @param {object[]} items - candidate pool
 * @param {(text: string, items: object[]) => Map<string, number>} [cosine] - vectorhitdivide（Sync）
 * @returns {{item: object, top1: number, top2: number}|null}
 */
export function vectorNear(text, items, cosine) {
  if (typeof cosine !== 'function' || !text || !Array.isArray(items) || !items.length) return null
  let m = null
  try { m = cosine(text, items) } catch { return null }
  if (!(m instanceof Map)) return null
  let top1 = -1
  let top2 = -1
  let item = null
  // poolinnerdividelayout：give"AbsolutethresholdValue"dothiscorpusOffixmark（See autoMergeTarget）。n ≤ 300，smoothpathcalculatecomplete。
  let n = 0
  let sum = 0
  let sumSq = 0
  for (const it of items) {
    if (!it || it.archived) continue
    const v = m.get(it.id)
    if (typeof v !== 'number' || !Number.isFinite(v)) continue
    n++
    sum += v
    sumSq += v * v
    if (v > top1) {
      top2 = top1
      top1 = v
      item = it
    } else if (v > top2) top2 = v
  }
  if (!item) return null
  // dividelayoutmust**excludecandidateself**：top1 iswaitcheckverifyOfValue，calculateinto μ/σ willputselfOfextremeendValuespreadintosidediff
  // （oneItems 0.92 + threeItems 0.2 willput σ liftto 0.33）。excludeafter μ/σ description"withmachineoneItemshavemultiplelike"，thatonlyiszerofakeset。
  const restN = n - 1
  const restSum = sum - top1
  const restSumSq = sumSq - top1 * top1
  const mu = restN > 0 ? restSum / restN : 0
  const sigma = restN > 1 ? Math.sqrt(Math.max(0, restSumSq / restN - mu * mu)) : 0
  return { item, top1, top2: top2 < 0 ? 0 : top2, mu, sigma, n }
}

/** nearneighborisnoenough"comparehigh"（hintwith）；`hintCos <= 0` = Closethatwith。enoughthenReturngivecallsidereportOfshape。 */
function hintOf(near, cfg) {
  if (!near || !(cfg.hintCos > 0) || near.top1 < cfg.hintCos) return null
  return { id: near.item.id, cos: Number(near.top1.toFixed(3)), title: String(near.item.title || '').slice(0, 40) }
}

/**
 * Auto-mergeOf"poolinnermutualpair"systemnumber：problemsurfacecosineneedsametimehighat `μ + k·σ`。0.9 AbsolutethresholdValueonlyin**currentcorpus +
 * currentModel**downSecurity，andthisItemswithis**breakbadpropertyWrite**：corpusmodelboardtransformwillputrecentneighborcosinewholebodyraise，replaceModel/replaceTable
 * willletcosinesizedegreewholebodyflatmove。take `max(autoMergeCos, μ + k·σ)` onlycancan**receivetight**：current store（122 Items、
 * 7381 pair）mean=0.281 / sd=0.104 → μ+3σ ≈ 0.59 < 0.9，Rowforunchanged。k=3 iszerofakesetdivideposnumber
 * （poolitem ≤300 timewithmachinecollisionupOfmostlargecosine ≈ μ+2.9σ）；againlargewillreturntransformbecome"forevernot Auto-merge"，againsmallwillhitnoise。
 */
const AUTO_MERGE_SIGMA = 3

/**
 * Auto-mergejudge：enoughhigh**and**First place clearly leads second；`autoMergeCos <= 0` = Close。
 * thresholdtake"Absolutedownlimit"And"poolinner μ+k·σ"Ofcomparelargeperson（onlyreceivetightnot putwide，See {@link AUTO_MERGE_SIGMA}）。
 */
function autoMergeTarget(near, cfg) {
  if (!near || !(cfg.autoMergeCos > 0)) return null
  const floor = Math.max(cfg.autoMergeCos, near.mu + AUTO_MERGE_SIGMA * near.sigma)
  if (near.top1 < floor) return null
  if (near.top1 - near.top2 < cfg.autoMergeMargin) return null
  return near
}

/**
 * makeuserecordaccount：Itemsitemby**truepositiveuseto**timeUpgradeactivedegree——Injectedintodoneupcontext，Orby `query_memory` hit。
 * `applyDecay` / `pruneItems` judgeactivedegreelook `lastHitAt || updatedAt || createdAt`，and `lastHitAt`
 * onlyby merge/reinforce write；not recordaccountOfwords，daydaybyInjectedbutno personrepeatwriteOflessonwillin decayDays afterbyarchive。
 * recordaccount**not refAndanyInjectedcriteria**，onlyaffectactivedegree/decayAndofflineSamplesTag；semanticis"exposelighttimesnumber"Rather than"byadopttimesnumber"。
 * onlyrecordnon-archivedItemsitem。ReturnrealboundaryaddoneOfItemsnumber，callsideevidencethisdecideisnowrite disk。
 * @returns {number} byaddoneOfItemsitemnumber
 */
export function recordHit({ store, globalStore, ids, nowIso, delta = 1, restore = null } = {}) {
  const want = new Set((ids || []).filter(Boolean))
  if (!want.size) return 0
  const now = nowIso || new Date().toISOString()
  const step = Number(delta) || 0
  if (!step) return 0
  let n = 0
  const touch = (items) => {
    let c = 0
    for (const it of items || []) {
      if (!it || it.archived || !want.has(it.id)) continue
      const next = Math.max(0, num(it.hitCount, 0) + step)
      if (next === num(it.hitCount, 0)) continue
      it.hitCount = next
      if (step > 0) it.lastHitAt = now
      else if (restore && restore.has(it.id)) {
        // RollbacktoInjectedbeforeOfactivedegree：cannotput“Modelfromno seepass”Ofthistimesexposelightkeepbecome lastHitAt=now。
        const prev = restore.get(it.id)
        if (prev) it.lastHitAt = prev
        else delete it.lastHitAt
      }
      c++
    }
    n += c
    return c
  }
  if (store && typeof store.insightItems === 'function') {
    const items = store.insightItems()
    if (touch(items)) store.replaceInsightItems(items) // mark dirty；persist decided by caller
  }
  if (globalStore && typeof globalStore.items === 'function') {
    if (touch(globalStore.items())) globalStore.markDirty()
  }
  return n
}

export function reinforceOnly(existing, base, nowIso) {
  const now = nowIso || new Date().toISOString()
  existing.sourceTaskIds = unionStrings(existing.sourceTaskIds, base.sourceTaskIds)
  existing.hitCount = (existing.hitCount || 0) + 1
  existing.lastHitAt = now
  existing.updatedAt = now
  if (existing.archived) existing.archived = false
  return existing
}

function allTaskInsights(store, taskVisible = null) {
  const out = []
  for (const t of store.getTasks() || []) {
    if (taskVisible && !taskVisible(t)) continue
    for (const ins of t.insights || []) out.push(ins)
  }
  return out
}

function taskContaining(store, insightId, taskVisible = null) {
  for (const t of store.getTasks() || []) {
    if (taskVisible && !taskVisible(t)) continue
    if ((t.insights || []).some((i) => i.id === insightId)) return t
  }
  return null
}

function removeFromTask(store, insightId) {
  const t = taskContaining(store, insightId)
  if (!t) return
  t.insights = (t.insights || []).filter((i) => i.id !== insightId)
  store.markTasksDirty()
}

// ---- containamountAnddecay（archivegenerationreplaceharddelete） ----

const DAY_MS = 86400000

function activityOf(ins) {
  return isoMs(ins.lastHitAt) || isoMs(ins.updatedAt) || isoMs(ins.createdAt)
}

export function applyDecay(items, cfg, nowIso) {
  const now = nowIso || new Date().toISOString()
  const limit = Date.parse(now) - cfg.decayDays * DAY_MS
  let archived = 0
  for (const it of items) {
    if (!it || it.archived) continue
    // use"recentactivemove"andnot lastHitAt：latteronlyby merge/reinforce write（sametimeadd hitCount），
    // firstjudge `hitCount > 0 → continue` willlet lastHitAt Branchforevernot canreach，decayDays becomedonedeadswitch。
    const last = activityOf(it)
    if (last && last <= limit) {
      it.archived = true
      it.updatedAt = now
      archived++
    }
  }
  return archived
}

/**
 * exceedlimitby"mostnot active"objectreasonDelete，straighttoreturnfalltouplimit，alreadyhave archived Itemsitempriority。
 * noteintent：nonearchivecandeletetime，thisroundarchiveOfItemsitemwillinsameOncecallOfaftercontinueloopInbydeletedrop——
 * `archived` calculatenumberis"firstarchive、withimmediatelybydelete"，not"keepdowndonesoftdeletedeputythis"。
 */
export function pruneItems(items, max, nowIso, { protectedIds = new Set() } = {}) {
  const now = nowIso || new Date().toISOString()
  let removed = 0
  let archivedNow = 0
  while (items.length > max) {
    const arch = items.filter((i) => i && i.archived && !protectedIds.has(i.id)).sort((a, b) => activityOf(a) - activityOf(b))
    if (arch.length) {
      const victim = arch[0]
      const idx = items.indexOf(victim)
      if (idx !== -1) items.splice(idx, 1)
      removed++
    } else {
      const sorted = items.filter((i) => i && !protectedIds.has(i.id)).sort((a, b) => activityOf(a) - activityOf(b) || num(a.confidence, 0) - num(b.confidence, 0))
      const victim = sorted[0]
      if (!victim) break
      victim.archived = true
      victim.updatedAt = now
      archivedNow++
    }
  }
  return { removed, archived: archivedNow }
}

// ---- Global storage（~/.config/dsh-project-memory/global.json） ----

/** ProcessinnerbyFilespathrepeatuse；wholecopydocumentreadchangewrite，Tworealexamplewillmutualmutualcover。 */
const globalStoreCache = new Map()

function normalizeDoc(doc) {
  if (doc && typeof doc === 'object' && Array.isArray(doc.items)) {
    if (typeof doc.version !== 'number') doc.version = 1
    // manualchange/oldVersioncancanput null mixinto items：callsidelargeamountmakeuse `it.id` / `it.archived`，one null
    // then canletGlobalcallreturnOrcontainamounttrimwholesegmentthrow error。And project level `_loadInsights` OfFilterkeepholdConsistent。
    doc.items = doc.items.filter((it) => it && typeof it === 'object' && !Array.isArray(it))
    return doc
  }
  return emptyInsightsDoc()
}

export class GlobalStore {
  constructor(file) {
    this.file = file
    this.doc = null
    this._dirty = false
    this._baseIds = new Set()
    this._deletedIds = new Set()
    /** thisProcessnewbuildOf id：Diskmissingtimeonlyitpluralthatpatchwrite，OtherwisewillputpairsidedeletedropOfItemsitemrepeatactive。 */
    this._createdIds = new Set()
    /** upOnce commit isnotrueOfwrite disk（Lockcompetetime false）；callsideevidencethissuch asrealreport。 */
    this.lastCommitOk = true
    this._lockWarned = false
    /** LockcompeteafterOflimitedtimesdelayRetry（And ProjectMemoryStore.save samesetsectionbeat）。 */
    this._retryTimer = null
    this._retryAttempts = 0
    /**
     * readFail（non ENOENT）afterOfonlyreadDowngrade：thistimeMemoryInisemptyLibrary，anywrite diskallwillputDiskupOfwholeLibrarycoverdrop。
     * And ProjectMemoryStore Of `_readOnly` samemeaning，PermissionfixgoodaftersameProcesscanselfheal。
     */
    this._readOnly = false
    this._readOnlyWarned = false
  }

  load() {
    // wholecopydocumentreadchangewrite：samepathmustsharedrealexample，OtherwiseTwoTool/Sessionhand overerrortimeafterwritecoverfirstwrite。
    // And ProjectMemoryStore Of storeCache samesemantic，thisInonlybypathCache。
    // Windows/macOS largesmallwritenot sensitive：sameone global.json OftwokindwritemethodcannotandstoreTworealexample。
    // itemitem store alreadyhavesamenamereturnone（storeCacheAlias），thisInPreviouslyleakdone。
    const key = storeKey(path.resolve(this.file))
    const hot = globalStoreCache.get(key)
    if (hot) {
      this.doc = hot.doc
      this._dirty = hot._dirty
      return hot
    }
    this.doc = normalizeDoc(readJsonFile(this.file, null, {
      onReadError: (err) => {
        this._readOnly = true
        this._warnReadOnly(err)
      },
    }))
    // And project levelConsistent：global Itemsitemalsoneedpatchderive trigger（hintchanneluseitpromotecallreturn；deterministic、idempotent）。
    if (backfillDerivedTriggers(this.doc)) this.markDirty()
    this._baseIds = new Set(this.doc.items.map((it) => it?.id).filter(Boolean))
    globalStoreCache.set(key, this)
    return this
  }

  items() {
    return this.doc.items
  }

  markDirty() {
    this._dirty = true
    // exit/Uninstalltime flushDirtyStores() onlytimeshistory tracked collectcombine：not inthisInlogrecord，query_memory thisclass
    // "onlychangeMemory、not immediately commit"Ofpath（hitrecordaccount、derive trigger returnfill）thenwillinProcessexittimediscarddrop。
    trackDirty(this)
  }

  /**
   * exit/UninstallpathOfSyncfallback（See util/flush.js）。`commit()` ReturnOfis `fn` OfReturnValue，
   * cannotwhenSuccesstrustnumber；thisInreceivecollectbecome boolean，Otherwise flushDirtyStores() willputwriteSuccessOf store calculatebecome 0。
   */
  flushPending(timeoutMs = 1500) {
    if (!this._dirty) return true
    this.commit(undefined, { timeoutMs })
    return this.lastCommitOk === true
  }

  /** readFailalertonlyhitOnce（each store realexample）。 */
  _warnReadOnly(err) {
    if (this._readOnlyWarned) return
    this._readOnlyWarned = true
    const why = err ? ` (${err.code || err.message || err})` : ''
    console.error(
      `[dsh-project-memory] global store ${this.file} is unreadable${why}; writes are disabled until permissions are fixed. `
      + 'Nothing was overwritten.',
    )
  }

  /** Diskrecanread（OrFilesalreadybydeletedrop）immediatelysolveexceptonlyread，letPermissionfixgoodafterNoneneedRestart。 */
  _recoveredFromReadOnly() {
    try {
      readFileSync(this.file)
    } catch (err) {
      if (err?.code !== 'ENOENT') return false
    }
    this._readOnly = false
    return true
  }

  /** LockcompeteFailafterOflimitedtimesdelayRetry：noneRetrythenwillpermanentdiscardthistimesWrite。 */
  _scheduleRetry() {
    const delays = LOCK_RETRY_DELAYS
    if (this._retryTimer || this._retryAttempts >= delays.length) return
    const delay = delays[this._retryAttempts++]
    this._retryTimer = setTimeout(() => {
      this._retryTimer = null
      try {
        this.commit(undefined, { timeoutMs: 2000 })
      } catch (err) {
        console.error(`[dsh-project-memory] deferred global save failed: ${err?.message || err}`)
      }
    }, delay)
    this._retryTimer.unref?.()
  }

  /**
   * changemoreCommit：fn(this.doc) afteraddLock、MergeotheroneProcessOfDiskState、originalitemwrite disk。
   * @param {(doc: object, store: GlobalStore) => any} [fn]
   * @param {{ timeoutMs?: number }} [options] waitLockuplimit（Default 15s：positivesurepropertyrelySyncwaitwait，not relyRetry）
   */
  commit(fn, options = {}) {
    const res = fn ? fn(this.doc, this) : undefined
    // readFail（non ENOENT）timewholeLibraryinnercontainunknown：rejectwrite disk，OtherwisewilluseMemoryInOfemptyLibrarycoverDiskupOfwholeLibrary。
    // eachtimeswritebeforeRetryOnceread，PermissionfixgoodaftersameProcessselfheal（And ProjectMemoryStore Consistent）。
    if (this._readOnly && !this._recoveredFromReadOnly()) {
      this.lastCommitOk = false
      trackDirty(this)
      this._warnReadOnly()
      return res
    }
    if (!this._dirty && res === undefined) return res
    // thisProcessfrombaselineIndeletedropOf id（removeMemory directly splice，noneSingleuniqueOfDelete API）。
    const current = new Set(this.doc.items.map((it) => it?.id).filter(Boolean))
    trackIdChanges(this._baseIds, current, {
      deleted: this._deletedIds,
      created: this._createdIds,
    })
    const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 15000
    const release = acquireDirLock(path.dirname(this.file), { timeoutMs })
    if (!release) {
      this.lastCommitOk = false
      trackDirty(this)
      if (!this._lockWarned) {
        this._lockWarned = true
        debugPersistence(`[dsh-project-memory] global store ${this.file} is busy (another dsh process is writing); this write is pending.`)
      }
      this._scheduleRetry()
      return res
    }
    try {
      const rawDisk = readJsonFile(this.file, null)
      const merged = mergeById({
        diskItems: isRecord(rawDisk) && Array.isArray(rawDisk.items) ? rawDisk.items : null,
        localItems: this.doc.items,
        deletedIds: this._deletedIds,
        createdIds: this._createdIds,
      })
      if (merged) {
        this.doc.items = merged
      } else {
        // Filesmissing/not canread/lossbad（readJsonFile alreadyputlossbadpieceBackup）time，cannotput"empty doc"whenbecome
        // "pairendputallItemsitemalldeletedone"：that timeputwholeLibraryoldItemsitemsilentcleardrop。keepkeepMemoryInOfcompletewholedeputythisrepeatwrite。
        // itemitem store insamefieldscenealsoiskeepkeepMemorywholecopywritereturn（See _mergeAuxFromDisk Of isRecord guard）。
        this.doc.items = this.doc.items.filter((it) => isRecord(it) && it.id)
      }
      writeJsonAtomic(this.file, this.doc)
      this._dirty = false
      this._baseIds = new Set(this.doc.items.map((it) => it?.id).filter(Boolean))
      this._createdIds.clear()
      this.lastCommitOk = true
      this._retryAttempts = 0
      untrackDirty(this)
    } catch (err) {
      // nonLockoriginalcauseOfwriteFail：StateAndLockcompetepathConsistent（lastCommitOk=false + intoexit flush）。
      this.lastCommitOk = false
      trackDirty(this)
      throw err
    } finally {
      release()
    }
    return res
  }
}

// ---- SingleItemssave：scope route ----

/**
 * by id inthree home InfindoneItems（global → project → eachTaskOf task.insights[]）。`id` isGlobalKey，
 * Modelnot thatfordonechangeoneItemsmemoryfirstmessclearitinwhichonelayer；scope useItemsitemselfdeclareOf。
 * @returns {{scope: string, item: object, taskId?: string}|null}
 */
export function findInsightAnywhere({ store, globalStore, taskVisible = null } = {}, id) {
  if (!id) return null
  if (globalStore && typeof globalStore.items === 'function') {
    const it = globalStore.items().find((i) => i && i.id === id)
    if (it) return { scope: it.scope || 'global', item: it }
  }
  if (store && typeof store.insightItems === 'function') {
    const it = store.insightItems().find((i) => i && i.id === id)
    if (it) return { scope: it.scope || 'project', item: it }
  }
  const tasks = store && typeof store.getTasks === 'function' ? store.getTasks() || [] : []
  for (const t of tasks) {
    // TasklevelItemsitembyTaskcanSeepropertyFilter：other teamOfprivatememorycannotbyone id stringto（change/deletesameItemspath）。
    if (taskVisible && !taskVisible(t)) continue
    const it = (t.insights || []).find((i) => i && i.id === id)
    if (it) return { scope: it.scope || 'task', item: it, taskId: t.id }
  }
  return null
}

/** oneItemsmemoryUsed forcloseKeywordMatchOffulltext（insight Andoldexperiencestrokerecordsharedonesetportpath）。 */
function memoryText(it) {
  if (!it) return ''
  return [it.title, it.problem, it.pattern, it.fix, it.solution, it.choice, it.reason, it.body, ...(Array.isArray(it.steps) ? it.steps : [])]
    .filter(Boolean)
    .join(' ')
}

/**
 * closeKeywordMatchdegree：**QuerysideCoverage**（hitword / Querywordnumber），alonguseoldexperiencelayer `removeExperience` Ofportpath。
 * not use `normalizedTokenOverlap`（twosidetakelarge）：DeleteQuerythroughconstantonlyoneword，takelargewillbylongbodysparsereleasetoconnectnear 0，
 * "deletedrop pnpm thatItems"thenforeverdeletenot drop。
 */
function queryCoverage(query, text) {
  const q = tokenize(query)
  if (!q.length) return 0
  const t = new Set(tokenize(text))
  if (!t.size) return 0
  let hit = 0
  for (const x of q) if (t.has(x)) hit++
  return hit / q.length
}

/**
 * recentDeleteOfkeepkeepItemsnumber。Deletestillis**truedelete**（"no undo" unchanged）：thisInonlyputjustdeletedropOfItemsitembylayertraceaddinto
 * samedirectoryOf {@link DELETED_FILE}，rollmovekeepkeep 5 Items。5 enoughcover"justdeleteerroroneItems/onebatch"Ofwindowport，alsonot sufficientwithindiskup
 * longphasekeepbodydeputythis；bylayerdivideFilesisfordoneAndeachtruemutualsourcesame origin，deleteLibrary/movehometimenot willpairnot up。
 */
export const DELETED_KEEP = 5

/** Deleteleave traceFilesname（And store samedirectory）。 */
export const DELETED_FILE = 'deleted.json'

/** certainlayer store directorydownOfleave traceFilesAbsolutepath。 */
export function deletedFilePath(dir) {
  return dir ? path.join(dir, DELETED_FILE) : null
}

/**
 * putimmediatelywillbydeleteOfItemsitemwriteintoeachlayerOfleave traceFiles（rollmovekeepkeeprecent {@link DELETED_KEEP} Items）。
 * Contract：**forevernot throw、forevernot blockDelete**，leave traceissidepath，writeFailonlydiscardleave trace。
 * @param {{store?: object, globalStore?: object}} stores - Two store；byItemsitemOf `home` choosedirectory
 * @param {Array<object>} entries - completewholeItemsitemdeputythis，mustwith `home` AndOptional `taskId`
 * @returns {string[]} realboundaryWriteOfleave traceFilespath（dedup）
 */
export function recordDeleted({ store, globalStore } = {}, entries = []) {
  const now = new Date().toISOString()
  const byDir = new Map()
  for (const e of entries) {
    if (!e || !e.id) continue
    const dir = e.home === 'global'
      ? (globalStore && globalStore.file ? path.dirname(globalStore.file) : null)
      : (store ? store.dir : null)
    if (!dir) continue
    const batch = byDir.get(dir) || []
    batch.push({ ...e, deletedAt: now })
    byDir.set(dir, batch)
  }
  const written = []
  for (const [dir, batch] of byDir) {
    const file = deletedFilePath(dir)
    let prev = []
    try {
      const doc = JSON.parse(readFileSync(file, 'utf8'))
      if (doc && Array.isArray(doc.items)) prev = doc.items
    } catch {
      // firsttimesDelete（FilesNot exist）Orleave traceFileslossbad：fromemptyStart，not causesidepathDatawithcrashDelete。
    }
    try {
      writeJsonAtomic(file, { version: 1, updatedAt: now, items: [...batch, ...prev].slice(0, DELETED_KEEP) })
      written.push(file)
    } catch {
      // writenot intogo（onlyreaddisk / Permission）thenputdiscardleave trace：Deletethisbodyaccording toconstantintoRow。
    }
  }
  return [...new Set(written)]
}

/**
 * fulllayerDelete：task embedded / project / global，onesetcriteria、Oncecall。pairModelcomesaythisthiscomethenisonepiecething——
 * "putthatItemsrecorderrorOfdeletedrop"，itnot thatfirstmessclearselfinwhichitemslayer。
 * @param {object} o
 * @param {string} o.idOrQuery - precisesure id，OrUsed forMatchOfcloseKeyword
 * @param {number} [o.maxMatches] - closeKeywordhituplimit；exceedrule**oneItemsallnot delete**，onlyreportcandidate
 * @param {(task: object) => boolean} [o.taskVisible] - TasklevelItemsitemOfcanSeepropertyFilter（teamseparateaway）；missingsavenot Filter
 * @returns {{ok: boolean, removed?: object[], matches?: object[], tooMany?: boolean, keptIn?: string[]}}
 */
export function removeMemory({ store, globalStore, idOrQuery, maxMatches = 10, taskVisible = null } = {}) {
  const query = String(idOrQuery ?? '').trim()
  if (!query) return { ok: false, removed: [], matches: [] }
  const at = (home, item, taskId) => ({
    id: item.id,
    home,
    taskId,
    title: String(item.title || item.problem || '(untitled)').slice(0, 60),
  })
  const pools = { project: [], global: [], task: [] }
  for (const it of (store && typeof store.insightItems === 'function' ? store.insightItems() : []) || []) pools.project.push(at('project', it))
  for (const it of (globalStore && typeof globalStore.items === 'function' ? globalStore.items() : []) || []) pools.global.push(at('global', it))
  for (const t of (store && typeof store.getTasks === 'function' ? store.getTasks() : []) || []) {
    // other teamOfTasklevelItemsitemnot inDeletecandidateIn：by id / closeKeywordallcannotdeletetothisSessionlooknot SeeOfTask。
    if (taskVisible && !taskVisible(t)) continue
    for (const it of t.insights || []) pools.task.push(at('task', it, t.id))
  }

  // 1) precisesure id：directlydeletethatoneItems，not docloseKeywordMatch（id isModelmanualInuniqueNonedivergencemeaningOfKey）
  const byId = []
  for (const [home, list] of Object.entries(pools)) {
    const hit = list.find((x) => x.id === query)
    if (hit) byId.push({ ...hit, home })
  }
  if (byId.length) {
    const keptIn = removeEntries({ store, globalStore }, byId)
    return { ok: true, removed: byId, keptIn }
  }

  // 2) closeKeyword：QuerysideCoverage ≥ 0.5（Andoldexperiencelayersamecriteria）
  const matches = []
  const textOf = (x) => {
    if (x.home === 'project') return memoryText((store.insightItems() || []).find((it) => it.id === x.id))
    if (x.home === 'global') return memoryText((globalStore.items() || []).find((it) => it.id === x.id))
    const task = store.getTask(x.taskId)
    return memoryText((task?.insights || []).find((it) => it.id === x.id))
  }
  for (const list of Object.values(pools)) {
    for (const x of list) if (queryCoverage(query, textOf(x)) >= 0.5) matches.push(x)
  }
  if (matches.length > maxMatches) return { ok: false, tooMany: true, matches, removed: [] }
  const keptIn = removeEntries({ store, globalStore }, matches)
  return { ok: true, removed: matches, keptIn }
}

/** by home putItemsitemfromeachtruemutualsourceInremove；Deletebeforefirstput**completewholeItemsitem**writeintoleave traceFiles。 */
function removeEntries({ store, globalStore }, entries) {
  // entries is at() Ofsummary（only id/home/title），leave traceneedbody：by id returntruemutualsourcetakecompletewholepairimage，
  // orderin splice ofbefore，takenot reachthenskippassleave trace（not blockDelete）。
  const full = []
  for (const e of entries) {
    if (e.home === 'project') {
      const it = (store.insightItems() || []).find((x) => x.id === e.id)
      if (it) full.push({ ...it, home: 'project' })
    } else if (e.home === 'global') {
      const it = (globalStore.items() || []).find((x) => x.id === e.id)
      if (it) full.push({ ...it, home: 'global' })
    } else if (e.home === 'task') {
      const task = store.getTask(e.taskId)
      const it = (task?.insights || []).find((x) => x.id === e.id)
      if (it) full.push({ ...it, home: 'task', taskId: e.taskId })
    }
  }
  const keptIn = recordDeleted({ store, globalStore }, full)

  const projectIds = new Set()
  const globalIds = new Set()
  const taskIds = new Map()
  for (const e of entries) {
    if (e.home === 'project') projectIds.add(e.id)
    else if (e.home === 'global') globalIds.add(e.id)
    else if (e.home === 'task') taskIds.set(e.taskId, [...(taskIds.get(e.taskId) || []), e.id])
  }
  if (projectIds.size) store.replaceInsightItems(store.insightItems().filter((i) => !projectIds.has(i.id)))
  if (globalIds.size) {
    const items = globalStore.items()
    for (let i = items.length - 1; i >= 0; i--) if (globalIds.has(items[i].id)) items.splice(i, 1)
    globalStore.markDirty()
  }
  for (const [taskId, ids] of taskIds) {
    const task = store.getTask(taskId)
    if (!task) continue
    task.insights = (task.insights || []).filter((i) => !ids.includes(i.id))
    store.markTasksDirty()
  }
  return keptIn
}

/**
 * statisticsoneentry。scope: task needneed taskId（store innermustexists）；project go store Of insights document；
 * global go globalStore。`raw.id` givefixtimego**in placeUpgrade**（ignore scope route：Itemsitemkeepinoriginal home，
 * onlycoverExplicitgiveOffield，oldValueinto `prev`）。`cosine` givefixtimeEnableVector band：≥ autoMergeCos andcollarfirstnthtwoname
 * ≥ autoMergeMargin → Auto-merge；≥ hintCos → newbuildbutreportnearneighbor id；allnot givethenispurewordmethodRowfor。
 * `taskVisible(task)` givefixtime，by id UpgradeAndcrossTaskdeduponlyconsidercanSeeTask（teamseparateaway）；missingsavenot Filter。
 * Return { ok, action, id, replaced, near, hint }。
 */
export function saveInsight({ store, globalStore, raw, scope, taskId, cfg, source = 'agent', nowIso, cosine = null, taskVisible = null }) {
  if (!isRecord(raw)) return { ok: false, error: 'innercontainmust bepairimage（cannotis null/numberGroup/Charsstring）' }
  const cfg2 = cfg || cfgInsight({})
  const now = nowIso || new Date().toISOString()
  const secretField = containsSecretFields(raw)
  if (secretField) {
    return { ok: false, error: `innercontaindoubtsimilarPackagecontainsKey/token/private keyformData（field: ${secretField}），alreadyrejectWrite` }
  }
  if (raw && raw.id) {
    const found = findInsightAnywhere({ store, globalStore, taskVisible }, raw.id)
    if (!found) return { ok: false, error: `findnot reachneedUpgradeOfItemsitem: ${raw.id}（cancanalreadybyDelete/promote；use query_memory resurerecognize id）` }
    const wasDraft = found.item.draft === true
    const replaced = applyUpdate(found.item, raw, now)
    if (found.scope === 'global') globalStore.markDirty()
    else if (found.scope === 'task') store.markTasksDirty()
    else store.replaceInsightItems(store.insightItems())
    const hint = replaced.length
      ? `alreadyin placeUpgrade（coverfield：${replaced.join('/')}，oldValuein prev）`
      : wasDraft ? 'alreadysurerecognizedraft（draft=false）' : 'nonefieldchangetransform'
    return {
      ok: true,
      action: 'updated',
      id: raw.id,
      scope: found.scope,
      replaced,
      hint: wasDraft && replaced.length ? `${hint}；draftalreadysurerecognize` : hint,
    }
  }
  const s = scope || 'project'
  if (!INSIGHT_SCOPES.includes(s)) return { ok: false, error: `illegal scope: ${s}` }
  if (s === 'global') {
    if (!globalStore) return { ok: false, error: 'global storagenotInitialize' }
    const res = upsertIntoPool(globalStore.items(), raw, cfg2, now, { source, scope: 'global', cosine })
    if (res.action === 'created') pruneItems(globalStore.items(), cfg2.maxGlobalProcedures, now, { protectedIds: new Set([res.id]) })
    globalStore.markDirty()
    return { ok: true, ...res, scope: 'global', hint: res.hint || buildHint(res) }
  }
  if (s === 'task') {
    if (!store || !taskId) return { ok: false, error: 'task levelWriteneedneed taskId' }
    const task = store.getTask(taskId)
    if (!task) return { ok: false, error: `TaskNot exist: ${taskId}` }
    // archiveTask = alreadyStopcontinuedo：writeintogoOfItemsitemin recall（visibleInsights）Inforevernot canSee，
    // mustletcallsidefirst select_task solvearchive，andnotreport“Saved”afterstone sinkslargesea。
    if (task.archived) return { ok: false, error: `Taskalreadyarchive: ${taskId}（first select_task solvearchiveagainWrite）` }
    return saveTaskInsight(store, globalStore, task, raw, cfg2, now, source, cosine, taskVisible)
  }
  return saveProjectInsight(store, globalStore, raw, cfg2, now, source, cosine)
}

/**
 * in items poolinner upsert：Vector band（Auto-merge/hint）priority，itstimeswordmethodwith（Merge/reinforce/newbuild）。
 * raw needalreadypassciphertextCheck。
 */
function upsertIntoPool(items, raw, cfg, nowIso, extra = {}) {
  const base = { ...raw, source: extra.source, sourceTaskIds: extra.sourceTaskIds || raw.sourceTaskIds }
  const text = insightMatchText(base)
  const near = vectorNear(vectorText(base), items, extra.cosine)
  const target = autoMergeTarget(near, cfg)
  if (target) {
    const { replaced } = mergeInto(target.item, base, cfg, nowIso)
    return { action: 'auto-merged', id: target.item.id, replaced, cos: Number(target.top1.toFixed(3)) }
  }
  const hit = findBestOverlapMatch(text, items)
  if (hit && hit.score >= cfg.dedupOverlap) {
    const { replaced } = mergeInto(hit.item, base, cfg, nowIso)
    return { action: 'merged', id: hit.item.id, replaced }
  }
  if (hit && hit.score >= cfg.reinforceBand) {
    reinforceOnly(hit.item, base, nowIso)
    return { action: 'reinforced', id: hit.item.id }
  }
  const ins = normalizeInsight(base, { scope: extra.scope || 'project', source: extra.source, nowIso })
  refreshDerivedTrigger(ins)
  items.push(ins)
  const hint = hintOf(near, cfg)
  return hint ? { action: 'created', id: ins.id, near: hint } : { action: 'created', id: ins.id }
}

// ---- scope = project ----

function saveProjectInsight(store, globalStore, raw, cfg, now, source, cosine) {
  const items = store.insightItems()
  const res = upsertIntoPool(items, raw, cfg, now, { source, scope: 'project', cosine })
  store.replaceInsightItems(items) // all mark dirty（created/merged/auto-merged/reinforced all changed array）
  applyDecay(items, cfg, now)
  const pruned = pruneItems(items, cfg.maxProject, now, { protectedIds: new Set([res.id]) })
  const promoted = promoteProjectToGlobal(store, globalStore, cfg, now)
  return { ok: true, ...res, scope: 'project', hint: buildHint(res, pruned, promoted) }
}

function buildHint(res, pruned, promoted) {
  const bits = []
  if (res.action === 'created') bits.push('alreadynewbuild')
  else if (res.action === 'merged') bits.push('alreadyAndalreadyhaveItemsitemMerge')
  else if (res.action === 'reinforced') bits.push('nearrepeatrepeat，alreadyreinforcehit')
  else if (res.action === 'auto-merged') bits.push(`mutualsimilardegree ${res.cos}，alreadyAuto-mergealreadyhaveItemsitem`)
  if (Array.isArray(res.replaced) && res.replaced.length) {
    bits.push(`coverfield ${res.replaced.join('/')}（oldValuekeepin prev：usesameone id againwriteOnceimmediatelycanwritereturn）`)
  }
  if (res.near && res.near.id !== res.id) {
    bits.push(`nearneighbor ${res.near.id}（mutualsimilardegree ${res.near.cos}：《${res.near.title}》）——ifThis issameItemsknowrecognize，with id=${res.near.id} againwriteOnceimmediatelycanin placecover；surerecognizepasstimeOfuse forget deletedropit`)
  }
  if (pruned && pruned.removed) bits.push(`containamountCleanup ${pruned.removed} Items`)
  if (promoted) bits.push(`selfmovepromote global ${promoted} Items`)
  return bits.length ? bits.join('；') : ''
}

// ---- scope = task ----

function saveTaskInsight(store, globalStore, task, raw, cfg, now, source, cosine, taskVisible = null) {
  // reflectionproduceoutis**waitsurerecognizedraft**：onlyfallincurrentTask，absolutenot refAnd project/global/crossTaskOfselfmoveMergeOr
  // selfmovepromote，OtherwiseoneItems LLM generatebecomeOf draft canwithcoverworkpersonmanualwriteOf project levelknowrecognize。
  const draftOnly = raw.draft === true || source === 'reflect'
  const base = { ...raw, source, sourceTaskIds: [task.id] }
  const text = insightMatchText(base)
  if (!draftOnly) {
    // 1) alreadyhave project levelknowrecognize → hangbecomemember/hit，not againin task layerrepeatrepeatstore
    const pjItems = store.insightItems()
    const pjNear = vectorNear(vectorText(base), pjItems, cosine)
    const pjTarget = autoMergeTarget(pjNear, cfg)
    if (pjTarget) {
      const { replaced } = mergeInto(pjTarget.item, base, cfg, now)
      store.replaceInsightItems(pjItems)
      applyDecay(pjItems, cfg, now)
      pruneItems(pjItems, cfg.maxProject, now, { protectedIds: new Set([pjTarget.item.id]) })
      const promoted = promoteProjectToGlobal(store, globalStore, cfg, now)
      return { ok: true, action: 'auto-merged', id: pjTarget.item.id, scope: 'project', replaced, cos: Number(pjTarget.top1.toFixed(3)), hint: `mutualsimilardegree ${pjTarget.top1.toFixed(3)}，alreadyAuto-merge project levelalreadyhaveItemsitem${replaced.length ? `（override charsegment ${replaced.join('/')}）` : ''}${promoted ? '；alreadyselfmovepromote global' : ''}` }
    }
    const pjHit = findBestOverlapMatch(text, pjItems)
    if (pjHit && pjHit.score >= cfg.dedupOverlap) {
      const { replaced } = mergeInto(pjHit.item, base, cfg, now)
      store.replaceInsightItems(pjItems)
      applyDecay(pjItems, cfg, now)
      pruneItems(pjItems, cfg.maxProject, now, { protectedIds: new Set([pjHit.item.id]) })
      const promoted = promoteProjectToGlobal(store, globalStore, cfg, now)
      return { ok: true, action: 'linked-project', id: pjHit.item.id, scope: 'project', replaced, hint: `thatknowrecognizealreadyin project level，tiredcalculatenth ${(pjHit.item.sourceTaskIds || []).length} itemsTaskhit${promoted ? '；alreadyselfmovepromote global' : ''}` }
    }
    // 2) alreadyhave global levelknowrecognize → sameonlyhanghit
    if (globalStore) {
      const glNear = vectorNear(vectorText(base), globalStore.items(), cosine)
      const glTarget = autoMergeTarget(glNear, cfg)
      if (glTarget) {
        const { replaced } = mergeInto(glTarget.item, base, cfg, now)
        globalStore.markDirty()
        return { ok: true, action: 'auto-merged', id: glTarget.item.id, scope: 'global', replaced, cos: Number(glTarget.top1.toFixed(3)), hint: `mutualsimilardegree ${glTarget.top1.toFixed(3)}，alreadyAuto-merge global levelalreadyhaveItemsitem${replaced.length ? `（override charsegment ${replaced.join('/')}）` : ''}` }
      }
      const glHit = findBestOverlapMatch(text, globalStore.items())
      if (glHit && glHit.score >= cfg.dedupOverlap) {
        const { replaced } = mergeInto(glHit.item, base, cfg, now)
        globalStore.markDirty()
        return { ok: true, action: 'linked-global', id: glHit.item.id, scope: 'global', replaced, hint: `thatknowrecognizealreadyin global level，tiredcalculatenth ${(glHit.item.sourceTaskIds || []).length} itemsTaskhit` }
      }
    }
    // 3) crossTaskpooldedup（samepitonlykeeponecopy，sourceTaskIds accumulate）。nondraftWritenot getputbodyandinto draft，
    // OtherwisenewknowrecognizeforeverstopinwaitreviewState。poolitemonlyreceivecallpersoncanSeeOfTask：crossqueuededupwillletother teamOfprivateItemsitem
    // bythisItemsWritechangewrite（andin hint InreturnshowitOf id），teamseparateawayinthisInalsoneedbecomestand。
    const pool = allTaskInsights(store, taskVisible).filter((it) => it.draft !== true)
    const poolNear = vectorNear(vectorText(base), pool, cosine)
    const poolTarget = autoMergeTarget(poolNear, cfg)
    if (poolTarget) {
      const { replaced } = mergeInto(poolTarget.item, base, cfg, now)
      store.markTasksDirty()
      const holder = taskContaining(store, poolTarget.item.id, taskVisible)
      if (holder) {
        const promoted = promoteAllTasksToProject(store, globalStore, cfg, now)
        return { ok: true, action: 'auto-merged', id: poolTarget.item.id, taskId: holder.id, scope: 'task', replaced, cos: Number(poolTarget.top1.toFixed(3)), hint: `mutualsimilardegree ${poolTarget.top1.toFixed(3)}，alreadyAuto-mergeTask ${holder.id} OfalreadyhaveItemsitem${replaced.length ? `（override charsegment ${replaced.join('/')}）` : ''}${promoted ? `；selfmovepromote project ${promoted} Items` : ''}` }
      }
    }
    const hit = findBestOverlapMatch(text, pool)
    if (hit && hit.score >= cfg.dedupOverlap) {
      const { replaced } = mergeInto(hit.item, base, cfg, now)
      const holder = taskContaining(store, hit.item.id, taskVisible)
      if (holder) {
        store.markTasksDirty()
        const holderId = holder.id
        const promoted = promoteAllTasksToProject(store, globalStore, cfg, now)
        const size = (hit.item.sourceTaskIds || []).length
        return {
          ok: true,
          action: 'merged',
          id: hit.item.id,
          taskId: holderId,
          replaced,
          hint: `crossTaskdedup：andenterTask ${holderId} alreadyhaveItemsitem（present ${size} itemsTaskhit）${replaced.length ? `，covercharsegment ${replaced.join('/')}` : ''}${promoted ? `；selfmovepromote project ${promoted} Items` : ''}`,
        }
      }
    }
  }
  if (draftOnly) {
    // sameTaskOfrepeatrepeatreflectionKeep onlyonecopydraft；crossTasknot Merge（eachTaskOfauditupcontextindependent）。
    const existingDrafts = (task.insights || []).filter((it) => it && it.draft === true)
    const hit = findBestOverlapMatch(text, existingDrafts)
    if (hit && hit.score >= cfg.dedupOverlap) {
      const { replaced } = mergeInto(hit.item, base, cfg, now)
      store.markTasksDirty()
      return { ok: true, action: 'merged', id: hit.item.id, taskId: task.id, replaced, hint: 'alreadyMergetothisTaskalreadyhavedraft' }
    }
  }
  // 4) newbuildatcurrentTask
  if (!Array.isArray(task.insights)) task.insights = []
  const ins = normalizeInsight(raw, { scope: 'task', source, nowIso: now, sourceTaskIds: [task.id], confidence: raw.confidence })
  task.insights.push(ins)
  store.markTasksDirty()
  return { ok: true, action: 'created', id: ins.id, taskId: task.id, hint: 'alreadysavetoTasklevel（draft/private）' }
}

// ---- Promote = field change ----

/**
 * task poolScan：same insight hit ≥2 itemsTask and confidence ≥ promoteConfidence → upgrade project。
 * firstAnd project alreadyhaveItemsitemdedup（repeatrepeatruleandbecomememberanddelete task deputythis），Otherwisemove。
 * @returns promoteItemsnumber
 */
export function promoteAllTasksToProject(store, globalStore, cfg, now) {
  const tasks = store.getTasks() || []
  let promoted = 0
  const promotedIds = new Set()
  for (const task of tasks) {
    const list = task.insights || []
    for (const ins of [...list]) {
      if (ins.scope && ins.scope !== 'task') continue
      // draftmustfirstbysurerecognize；selfmovepromotebypasspassauditthenwaitatput reflection Ofguesstestchangebecomeitemitemresourceproduce。
      if (ins.draft === true || ins.archived || ins.promoteHold) continue
      const members = new Set(ins.sourceTaskIds || [])
      if (members.size < 2) continue
      if (num(ins.confidence, 0) < cfg.promoteConfidence) continue
      // And project alreadyhaveresourceproducededup：same id firstMerge（historydirtyData），againbymutualsimilardegree；bodywithmoveTaken away。
      const pjItems = store.insightItems()
      const sameId = pjItems.find((it) => it && it.id === ins.id)
      const pjHit = sameId ? { item: sameId, score: 1 } : findBestOverlapMatch(insightMatchText(ins), pjItems)
      if (pjHit && pjHit.score >= cfg.dedupOverlap) {
        mergeInto(pjHit.item, ins, cfg, now)
        store.replaceInsightItems(pjItems)
        removeFromTask(store, ins.id)
        promotedIds.add(pjHit.item.id)
        promoted++
        continue
      }
      const moved = carryUsageFields(
        normalizeInsight(ins, { scope: 'project', source: ins.source, nowIso: now }),
        ins,
      )
      moved.id = ins.id
      moved.draft = false
      moved.lastHitAt = now
      moved.confidence = num(ins.confidence, cfg.promoteConfidence)
      moved.movedFrom = { scope: 'task', id: ins.id, at: now }
      pjItems.push(moved)
      store.replaceInsightItems(pjItems)
      removeFromTask(store, ins.id)
      promotedIds.add(moved.id)
      promoted++
    }
  }
  if (promoted) {
    const items = store.insightItems()
    applyDecay(items, cfg, now)
    pruneItems(items, cfg.maxProject, now, { protectedIds: promotedIds.size === 1 ? promotedIds : new Set() })
    promoteProjectToGlobal(store, globalStore, cfg, now)
  }
  return promoted
}

/** project Scan：sourceTaskIds ≥ globalPromoteTasks → upgrade global。ReturnmoveItemsnumber。 */
export function promoteProjectToGlobal(store, globalStore, cfg, now) {
  if (!globalStore) return 0
  const items = store.insightItems()
  let moved = 0
  const movedIds = new Set()
  for (const ins of [...items]) {
    if (ins.scope && ins.scope !== 'project') continue
    if (ins.draft === true || ins.archived || ins.promoteHold) continue
    const members = new Set(ins.sourceTaskIds || [])
    if (members.size < cfg.globalPromoteTasks) continue
    const glItems = globalStore.items()
    const sameId = glItems.find((it) => it && it.id === ins.id)
    const glHit = sameId ? { item: sameId, score: 1 } : findBestOverlapMatch(insightMatchText(ins), glItems)
    if (glHit && glHit.score >= cfg.dedupOverlap) {
      mergeInto(glHit.item, ins, cfg, now)
    } else {
      const movedIns = carryUsageFields(
        normalizeInsight(ins, { scope: 'global', source: ins.source, nowIso: now }),
        ins,
      )
      movedIns.id = ins.id
      movedIns.draft = false
      movedIns.lastHitAt = now
      movedIns.confidence = num(ins.confidence, cfg.promoteConfidence)
      movedIns.movedFrom = { scope: 'project', id: ins.id, at: now }
      glItems.push(movedIns)
    }
    items.splice(items.indexOf(ins), 1)
    movedIds.add(ins.id)
    moved++
  }
  if (moved) {
    store.replaceInsightItems(items)
    // promoteonlyincreasenot reduce global：not inthisInreceiveport，maxGlobalProcedures thenshapesamevirtualset。
    pruneItems(globalStore.items(), cfg.maxGlobalProcedures, now, { protectedIds: movedIds.size === 1 ? movedIds : new Set() })
    globalStore.markDirty()
  }
  return moved
}

// ---- Downgrade（reversetoward，PR3 UI makeuse） ----

/**
 * fallpointdedup：same id Ornearrepeatrepeat（≥ dedupOverlap）Merge，Otherwise push；SourceDelete/containamountreceiveportbycallsidedo。
 * promote/DowngradeAndpanelOffouritemsitemmarkpoolsharedthiscopy，avoid store AndCommandlayereachhaveonesetdedupRule。
 */
export function mergeOrPushInto({ targetPool, copy, cfg, nowIso }) {
  // same id mustcompare id andnotmutualsimilardegree：'ins_dup' alreadyinitemmarkpooltimeagainmovesame id，fingerprintclassfieldcancancauseaftercomeedit
  // anddividecross，relymutualsimilardegreewillleakjudge——same id issurefixfact，directlyMerge。
  const sameId = targetPool.find((it) => it && it.id === copy.id)
  if (sameId) {
    mergeInto(sameId, copy, cfg, nowIso)
    return { merged: true, target: sameId }
  }
  const hit = findBestOverlapMatch(insightMatchText(copy), targetPool)
  const threshold = cfg?.dedupOverlap ?? 0.7
  if (hit && hit.score >= threshold) {
    mergeInto(hit.item, copy, cfg, nowIso)
    return { merged: true, target: hit.item }
  }
  targetPool.push(copy)
  return { merged: false, target: copy }
}

export function demoteToProject(store, globalStore, id, nowIso, cfg = cfgInsight({})) {
  if (!globalStore) return { ok: false, error: 'global storagenotInitialize' }
  const now = nowIso || new Date().toISOString()
  const idx = globalStore.items().findIndex((i) => i.id === id)
  if (idx === -1) return { ok: false, error: `global NonethisItemsitem: ${id}` }
  const ins = globalStore.items()[idx]
  const items = store.insightItems()
  const copy = carryUsageFields(normalizeInsight(ins, { scope: 'project', nowIso: now }), ins)
  copy.id = `${ins.id}_d${Date.now().toString(36)}`
  copy.movedFrom = { scope: 'global', id: ins.id, at: now }
  copy.promoteHold = true
  const { merged, target } = mergeOrPushInto({ targetPool: items, copy, cfg, nowIso: now })
  // Downgradeonlyincreasenot reduce project：sameneedreceiveport maxProject；bymoveOfItemsitemmustexemptexempt。
  pruneItems(items, cfg.maxProject, now, { protectedIds: new Set([target.id]) })
  store.replaceInsightItems(items)
  globalStore.items().splice(idx, 1)
  globalStore.markDirty()
  return { ok: true, action: 'demoted', id: target.id, merged, target, hint: 'alreadyDowngradereturn project' }
}

export function demoteToTask(store, taskId, id, nowIso, cfg = cfgInsight({})) {
  const now = nowIso || new Date().toISOString()
  const task = store.getTask(taskId)
  if (!task) return { ok: false, error: `TaskNot exist: ${taskId}` }
  const items = store.insightItems()
  const idx = items.findIndex((i) => i.id === id)
  if (idx === -1) return { ok: false, error: `project NonethisItemsitem: ${id}` }
  const ins = items[idx]
  if (!Array.isArray(task.insights)) task.insights = []
  const copy = carryUsageFields(normalizeInsight(ins, { scope: 'task', nowIso: now }), ins)
  copy.id = `${ins.id}_d${Date.now().toString(36)}`
  copy.movedFrom = { scope: 'project', id: ins.id, at: now }
  copy.promoteHold = true
  const { merged, target } = mergeOrPushInto({ targetPool: task.insights, copy, cfg, nowIso: now })
  items.splice(idx, 1)
  store.replaceInsightItems(items)
  store.markTasksDirty()
  return { ok: true, action: 'demoted', id: target.id, merged, target, hint: 'alreadyDowngradetoTasklevel' }
}

/** convenientshortcut：directlypairnormalizeaftertextthiscalculaterepeatstack（Testuse）。 */
export function overlapOf(a, b) {
  return normalizedTokenOverlap(String(a), String(b))
}
