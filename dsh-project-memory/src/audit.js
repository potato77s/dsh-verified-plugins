// InjectedAudit：Put each real entry into contextInjectedDecision completed JSONL，For offline review。
// Contract：Only write a row when there is a DecisionRow（dropped Dropped alone not written）；Any exception swallowed，
// Absolutely no effectHostRequest；SingleFilesOver limit rotates in place `.1`，No background task introducedTask。
import { appendFileSync, existsSync, mkdirSync, renameSync, statSync } from 'node:fs'
import path from 'node:path'
import { ensureSelfIgnoreDir, hasProjectMarker } from './util/fs.js'

export const AUDIT_FILE = 'injection-audit.jsonl'
const DEFAULT_MAX_BYTES = 256 * 1024

// Shadow record separate from main auditFiles：Main audit only records realInjectedSteps，Silent steps leave no trace；Shadow writes every step，
// With all candidates and criteria，For offline threshold replayValue、Accumulate"Feature → Should it be Injected"OfSamples。
export const SHADOW_FILE = 'admission-shadow.jsonl'
// 512KB Rather than 2MB：Keep only `.1` One generation，Hard limit is 2×shadow + 2×audit ≈1.5MB（Previously 4.6MB，
// MeasuredIn this plugin store 3.1M/4.2M Are logs）；Each row ~1.5KB Still has ~680 Step window。
const DEFAULT_SHADOW_MAX_BYTES = 512 * 1024

/**
 * Max candidates per shadow row：90.6% Volume is `candidates`（Measured 210 Row / 965KB，
 * Candidates occupy 875KB），Real store per step 40~60 Items（Median 42）。Candidates sorted by score descending、`cand` Must be at front，
 * So keep all cand + fill by rank，Cut off tail that Coverage/relative would block；
 * Truncated amount recorded in `candidatesTotal`。
 */
const SHADOW_MAX_CANDIDATES = 16

/**
 * Two bypass logs shareConfig normalization，Only difference is switch name / limit key / default value。
 * `!== false`：Unconfigured = on；`> 0`：0 / negative / NaN All treated as unconfigured，Fall back to default limit notDisable。
 */
function cfgSideLog(config, { enabledKey, maxKey, defaultMaxBytes }) {
  const c = (config && config.autoContext) || {}
  return {
    enabled: c[enabledKey] !== false,
    maxBytes: typeof c[maxKey] === 'number' && c[maxKey] > 0 ? c[maxKey] : defaultMaxBytes,
  }
}

/** Audit config：Default on，Explicit `auditLog: false` Turns off。 */
export function cfgAudit(config) {
  return cfgSideLog(config, { enabledKey: 'auditLog', maxKey: 'auditMaxBytes', defaultMaxBytes: DEFAULT_MAX_BYTES })
}

export function auditFileFor(memoryDir) {
  return path.join(memoryDir, AUDIT_FILE)
}

/** Shadow record config：Default on（It only writes to disk, does not enter prompt, does not cost tokens），Explicit `shadowLog: false` Turns off。 */
export function cfgShadow(config) {
  return cfgSideLog(config, { enabledKey: 'shadowLog', maxKey: 'shadowMaxBytes', defaultMaxBytes: DEFAULT_SHADOW_MAX_BYTES })
}

export function shadowFileFor(memoryDir) {
  return path.join(memoryDir, SHADOW_FILE)
}

/**
 * One step shadow record（Pure function, unit testable）：Writes every step (including zero Injected steps)，And brings all candidates
 * Criteria features and scenarios，Can answer offline"What would be Injected with different threshold"、Accumulate training samples。
 * @param {object} input { sessionId, root, step, query, scoreQuery, ops, writes, reasons, dropped, candidates, silence }
 */
export function shadowRecordFrom(input) {
  const reasons = Array.isArray(input.reasons) ? input.reasons : []
  const candidates = Array.isArray(input.candidates) ? input.candidates : []
  const dropped = Array.isArray(input.dropped) ? input.dropped : []
  // `support` / `terms` Is query-level quantity，Constant per item within half step（Measured 139/139 Steps），Mention row level saves ~23%。
  const first = candidates[0]
  const slim = candidates.map((c) => ({
    id: c.id,
    rel: c.rel,
    coverage: c.coverage,
    matched: c.matched,
    // `Decision` Is threshold layer conclusion，`Outcome` Is budget layer conclusion，Both orthogonal（See auto-inject.js）。
    decision: c.decision,
    outcome: c.outcome,
  }))
  // Candidates **only hint channel**（Trigger results in `Injected` / `dropped` In），So no longer record per item channel。
  const bounded = slim.length <= SHADOW_MAX_CANDIDATES ? slim : (() => {
    const keep = new Set()
    for (const c of slim) if (c.decision === 'cand') keep.add(c.id)
    for (const c of slim) {
      if (keep.size >= SHADOW_MAX_CANDIDATES) break
      keep.add(c.id)
    }
    return slim.filter((c) => keep.has(c.id))
  })()
  return {
    at: new Date().toISOString(),
    session: input.sessionId || null,
    root: input.root || null,
    step: typeof input.step === 'number' ? input.step : null,
    // Human message truncation save：Without it cannot judge"Whether this should be Injected"——Tag must replay to scene at that time。
    query: typeof input.query === 'string' ? input.query.slice(0, 300) : '',
    // **Actual query text used for scoring（Intent + write target combined），And `query` Different：Write target driven step query is empty、Candidates not empty；Missing it cannot offline replay criteria。
    scoreQuery: typeof input.scoreQuery === 'string' ? input.scoreQuery.slice(0, 300) : '',
    // query Source：This step delta / SessionCache last human message / None——Review must first distinguish"Originally no intent"And"Source taken wrong"。
    querySource: ['delta', 'session'].includes(input.querySource) ? input.querySource : 'none',
    ops: (Array.isArray(input.ops) ? input.ops : []).slice(0, 12),
    // All action words parsed from human message（Including `PRE_ACTION_OPS` Filtered out），Keep to answer"Why this was not Injected"，And"What happens if certain action type returned"。
    opsIntent: (Array.isArray(input.opsIntent) ? input.opsIntent : []).slice(0, 12),
    writes: (Array.isArray(input.writes) ? input.writes : []).slice(0, 12),
    injected: reasons.map((r) => ({ id: r.id, channel: r.channel, why: r.why })),
    // QueryLevel support：Corpus can demonstrate how many words in query（`terms` Is query word count），Channel silence criteria uses this。
    support: typeof first?.support === 'number' ? first.support : null,
    terms: typeof first?.terms === 'number' ? first.terms : null,
    // candidates Of `Decision` Only says passed or not threshold，Whether enters context depends on `Outcome`
    // （Injected / budget / quota / idle / gate / unscheduled），Both orthogonal。
    candidates: bounded,
    // Total candidates before truncation：Log reader can see how many cut this step。
    candidatesTotal: candidates.length,
    // TriggerChannel dropped not in candidates（Candidates only collect hint channel），Single column；Bounded，Avoid long candidate pool blowing upRow。
    dropped: dropped.slice(0, 40),
    droppedTotal: dropped.length,
    silence: input.silence || null,
    ...(input.reconcile ? { reconcile: input.reconcile } : {}),
  }
}

/**
 * Audit only for"Already exists"Or"With project marker"Root build store directory：Otherwise opening session in container dir leaves only audit log
 * Empty store（`PROJECT_MARKERS` Does not contain store directory，It itself does not make root a project root，But empty dir is still garbage）。
 * Marker criteria `hasProjectMarker`，And `rootNotice` Consistent。
 * @param {string} memoryDir `<root>/.dsh-project-memory`
 * @param {string} [root] project root；Omitted falls back to `path.dirname(memoryDir)`
 */
function auditDirReady(memoryDir, root) {
  if (existsSync(memoryDir)) return true
  return hasProjectMarker(root || path.dirname(memoryDir))
}

/**
 * Two bypass logs share append：Dir gate / mkdir / rotate / swallow exception only this implementation，
 * Caller only declares file name and default limit（Separate write one place adds guardrail other place misses）。
 * @returns {boolean} Whether WriteSuccess（Only for test assertion）
 */
function appendJsonlRecord({ memoryDir, record, cfg, root, fileFor, defaultMaxBytes }) {
  const c = cfg || {}
  if (c.enabled === false) return false
  if (!memoryDir || !record) return false
  if (!auditDirReady(memoryDir, root)) return false
  try {
    mkdirSync(memoryDir, { recursive: true })
    // Audit creates dir before load()；Add this row，Otherwise new store first process lifecycle
    // `.gitIgnore` Absent，Shadow log may be `git add -A` Taken away。
    ensureSelfIgnoreDir(memoryDir)
    const file = fileFor(memoryDir)
    rotateIfOversized(file, c.maxBytes || defaultMaxBytes)
    appendFileSync(file, `${JSON.stringify(record)}\n`)
    return true
  } catch {
    // Bypass contract：Cannot write does not affect this round Injected，Even less affect hostRequest
    return false
  }
}

/**
 * Append one shadow row。Same contract as main audit：Any exception swallowed，Absolutely no effectHostRequest。
 * @returns {boolean} Whether WriteSuccess（Only for test assertion）
 */
export function appendShadowAudit(memoryDir, record, cfg, root) {
  return appendJsonlRecord({ memoryDir, record, cfg, root, fileFor: shadowFileFor, defaultMaxBytes: DEFAULT_SHADOW_MAX_BYTES })
}

/**
 * OnceInjectedAudit record（Pure function, unit testable）：Fields only answer two questions——
 * InjectedWhat happened（Injected）、Why not Injected others（dropped）。
 * @param {object} input { sessionId, root, step, text, labels, reasons, dropped }
 */
export function auditRecordFrom(input) {
  const reasons = Array.isArray(input.reasons) ? input.reasons : []
  const dropped = Array.isArray(input.dropped) ? input.dropped : []
  return {
    at: new Date().toISOString(),
    session: input.sessionId || null,
    root: input.root || null,
    step: typeof input.step === 'number' ? input.step : null,
    chars: typeof input.text === 'string' ? input.text.length : 0,
    labels: Array.isArray(input.labels) ? [...input.labels] : [],
    injected: reasons.map((r) => ({
      id: r.id,
      channel: r.channel,
      why: r.why,
      chars: typeof r.chars === 'number' ? r.chars : null,
    })),
    // `budget` Dropped with dimensions（Remaining / Need），Must land as-is，Otherwise"Fine cracks diagnosable"Only lives in memory。
    // Only drop key for entries with numbers——Most drops have no dimensions，Should not pay two for them null。
    // Truncated same caliber as shadow：1000 Candidates whole row can reach 113KB，Single row eats half audit window。
    dropped: dropped.slice(0, 40).map((d) => ({
      id: d.id,
      channel: d.channel,
      reason: d.reason,
      ...(typeof d.remaining === 'number' ? { remaining: d.remaining } : {}),
      ...(typeof d.need === 'number' ? { need: d.need } : {}),
    })),
    droppedTotal: dropped.length,
    // SessionLevel quota snapshot and"Why silent this round"：Injected frequency itself is observable metric，Should not only rely on feeling。
    budget: input.budget || null,
    silence: input.silence || null,
    ...(input.reconcile ? { reconcile: input.reconcile } : {}),
  }
}

/**
 * Append one audit row。Return whether WriteSuccess（Caller need not care，Only for test assertion）。
 * @param {string} memoryDir Project memory directory（`<root>/.dsh-project-memory`）
 * @param {object} record {@link auditRecordFrom} Artifact
 * @param {{enabled?: boolean, maxBytes?: number}} [cfg] {@link cfgAudit} Artifact
 */
export function appendInjectionAudit(memoryDir, record, cfg, root) {
  return appendJsonlRecord({ memoryDir, record, cfg, root, fileFor: auditFileFor, defaultMaxBytes: DEFAULT_MAX_BYTES })
}

function rotateIfOversized(file, maxBytes) {
  try {
    if (statSync(file).size < maxBytes) return
    renameSync(file, `${file}.1`)
  } catch {
    // FilesNot exist（First write）OrRotate fail：Next append will recreate files；Fail no rotate
  }
}
