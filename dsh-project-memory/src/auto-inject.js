// Silent injection engine（entry Resident block + relevance gating）。
// Safety convention：buildInjection Is pure function testable；Only wiring point is Host agent/pre-step waterfallEvent；
// Any exception/NoneSession cwd returns a valid Decision，never returns undefined（host directly reads Decision.kind）。
// Injection text carries [Memory Inject] prefix，appended as a user message from a plugin source，deduplicated by session fingerprint。
import { createHash } from 'node:crypto'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { ProjectMemoryStore } from './store.js'
import { hasProjectMarker, memoryRootFor, resolveProjectMemoryRoot, rootRejection } from './util/fs.js'
import { textOf } from './util/text.js'
import { stepContent } from './util/task-view.js'
import { insightMatchText, normalizedTokenOverlap } from './similarity.js'
import { createVectorCosine, createVectorRerank, vectorItemsFrom } from './vector-index.js'
import { BoundedMap, SessionCache } from './util/session-cache.js'
import { createVisibleState, ensureVisible, isBlockVisible, isEntryVisible, isItemVisible, isLegacyBodyVisible, lineHash, onSessionEvent, provenanceOf, recordInjected, takeRollback } from './inject-visible.js'
import { SOURCE_KIND, isOwnInjection } from './util/message-source.js'
import { sessionWorkingDir } from './util/session-dir.js'
import { cfgInsight, GlobalStore, defaultGlobalFile, recordHit } from './insight-store.js'
import { projectTags } from './project-profile.js'
import { rankEntriesMergedScored } from './util/search.js'
import { insightToEntry, insightScoringText } from './recall.js'
import { buildReadinessContext, hintQueryText, corpusTermSets, idfCoveragePrepared, matchTrigger, normalizeTrigger, relativeHits } from './readiness.js'
import { activityFromCalls } from './ops.js'
import { appendInjectionAudit, appendShadowAudit, auditRecordFrom, cfgAudit, cfgShadow, shadowRecordFrom } from './audit.js'

export const INJECT_MARK = '[Memory Inject]'

/**
 * Plugin name in injection block header。
 * Message's `source.kind` only the host can see（request serialization only takes `role` And `Content`），Header is Model and GUI User
 * Only place producer visible。Header is not a behavioral contract：Client does not parse it，Criteria do not read it either。
 */
export const PLUGIN_NAME = 'dsh-project-memory'

/**
 * This plugin declares on `message.source` updeclared producer kind。
 * Session format v4 has no `plugin` fallback kind：Host will directly reject `kind === 'plugin'` Message，
 * and rejection occurs at the moment of encoding to disk——entire round fails。
 * Value takes `plugin:<PackageName>`：This is exactly the result of host v3→v4 migration rewriting this plugin's historical messages，New writes and post-migration same
 * ProductionIdentity，Self-trigger gate（isOwnInjection）no need to branch by old/new。
 */
export { SOURCE_KIND, isOwnInjection }

/** Minimum usable length of injection body：If budget won't fit, prefer not to inject（record dropped）——Stub only consumes tokens without conveying information。 */
const MIN_BODY_CHARS = { trigger: 48, hint: 120 }

/** Injection engine config：Layered on top of insight defaults autoContext Budget/gatingParameter。 */
export function cfgEngine(config) {
  const c = (config && config.autoContext) || {}
  const base = cfgInsight(config)
  return {
    ...base,
    maxTokens: typeof c.maxTokens === 'number' ? c.maxTokens : 400,
    entryMaxInsights: typeof c.entryMaxInsights === 'number' ? c.entryMaxInsights : 6,
    // Hint channel relative threshold（Ratio of highest score within layer）：Scale-invariant；Old overlap criterion inevitably trends to zero for long messages（Measured 0.014–0.057）。
    signalMinRatio: typeof c.signalMinRatio === 'number' ? c.signalMinRatio : 0.5,
    // Compatibility gate：When relevanceMin is explicitly configured, still uses old absolute overlap criterion；If not configured, null（uses relative threshold）。
    relevanceMin: typeof c.relevanceMin === 'number' ? c.relevanceMin : null,
    // resident TaskCard shows at most how many"Editing"Files（Pure write weight，Most recent write first）
    editedMax: typeof c.editedMax === 'number' ? c.editedMax : 3,
    // Resident task card master switch（entryOn:false = only entry injection, no task card echo）
    entryOn: c.entryOn !== false,
    // After model writes/maintains todo list、When no new human message yet，Don't echo task card to model again（Save tokens）
    skipEchoSelfTodo: c.skipEchoSelfTodo !== false,
    // Budget audit log level（stderr）。Default off：Budget squeezing out low-priority entries is normal degradation, not a failure，And terminal
    // Is user visible surface，Default printing would flood multiple lines on one startup（Three tiers: off / once / all）。
    budgetLog: ['off', 'once', 'all'].includes(c.budgetLog) ? c.budgetLog : 'off',
    // Cooldown for repeated injection of same insight in this session（Pre-step steps）。0（Default）= If Content unchanged, don't reinject
    // （Host doesn't compress history）；>0 Used forScenarios where history may be externally trimmed。
    reinjectItemsAfter: typeof c.reinjectItemsAfter === 'number' && c.reinjectItemsAfter >= 0 ? c.reinjectItemsAfter : 0,
    // Legacy `trigger.scope` Default **Ignore**（Retain historical data, don't silently change user data）：Author's handwritten values
    // Don't fall into auto-derived profile tag space，When narrowing condition equals death sentence for entry；Explicitly configure 'filter' To restore old semantics。
    legacyScope: c.legacyScope === 'filter' ? 'filter' : 'ignore',
    // Entry channel step interval：At least this many steps between two entry injections（Resident task card unlimited——It's a state snapshot）。
    gateCooldownSteps: typeof c.gateCooldownSteps === 'number' && c.gateCooldownSteps >= 0 ? c.gateCooldownSteps : 2,
    // Per-session entry injection limit（Count / Characters）：This is**Fuse**，Not throttle valve——Throttling by maxTokens And gateCooldownSteps
    // Responsible，These two numbers only guard against pathological runaway。Old default 12 Items / 4000 CharsMeasured 11/81 Sessions hit limit then go permanently silent
    // （1234 Step blind），Longest session used 35 Items / 8640 Chars，So we set 60 / 24000。
    maxItemsPerSession: typeof c.maxItemsPerSession === 'number' && c.maxItemsPerSession >= 0 ? c.maxItemsPerSession : 60,
    maxItemCharsPerSession: typeof c.maxItemCharsPerSession === 'number' && c.maxItemCharsPerSession >= 0 ? c.maxItemCharsPerSession : 24000,
    // Hint channel**Absolute**Coverage floor（IDF-weighted Coverage）：Only when normalized to [0,1]、Has true zero point can we speak of floor。
    // 0.30 Measured counterexample：Real store（43 ItemsSame-source insights）Test scenario at Cov 0.32~0.35 Injected 3 ItemsIrrelevant entries
    // （Same-source corpus shares many words、IDF discriminative power flattened）。0.45 Falls in measured gap（False positives ≤0.35、Next true hit
    // ≥0.49）；Synthetic annotated set at 0.6 Before Precision/recall still 1.00。
    hintMinCoverage: typeof c.hintMinCoverage === 'number' && c.hintMinCoverage >= 0 ? c.hintMinCoverage : 0.45,
    // Hint channel also requires at least this many common words：Single common word（"Plugin"）Can also get Coverage=1.00。
    hintMinMatched: typeof c.hintMinMatched === 'number' && c.hintMinMatched >= 0 ? c.hintMinMatched : 2,
    // Channel silence：When ratio of words in query found in corpus below this，Entire hint channel silent this round
    // （Long sentence only one or two words happen to hit，Coverage inflates to 1.00）。
    hintMinSupport: typeof c.hintMinSupport === 'number' && c.hintMinSupport >= 0 ? c.hintMinSupport : 0.15,
    // Optional vector layer（leanvec）：`vectorDir` No DefaultValue = Default pure lexical；Only constructs rerank when directory/env var/optional dep configured。
    vectorDir: typeof c.vectorDir === 'string' && c.vectorDir ? c.vectorDir : null,
    vectorAlpha: typeof c.vectorAlpha === 'number' && c.vectorAlpha >= 0 && c.vectorAlpha <= 1 ? c.vectorAlpha : 0.5,
    // WriteSide near-duplicate detection independent switch（Default on）。**Doesn't follow vectorAlpha**：Latter is ranking weight，Setting 0 should only disable reranking，
    // Shouldn't also stop 0.9 Auto-merge / 0.7 Near-neighbor hint。
    vectorDedup: c.vectorDedup !== false,
    // Two**Experimental**Knob：No publishable default values（See scoreHints comments），So unset means disabled。
    vectorItemMin: typeof c.vectorItemMin === 'number' && Number.isFinite(c.vectorItemMin) ? c.vectorItemMin : undefined,
    vectorSpeakMin: typeof c.vectorSpeakMin === 'number' && Number.isFinite(c.vectorSpeakMin) ? c.vectorSpeakMin : undefined,
  }
}

/**
 * giveWritepath（`save_lesson` / `remember`）useOfvector scorer：**not installed/unconfigured thenis null**。
 * AndInjectedpathsharedParseentry（`openEngine`），but**not sharedswitch**：Writededupby `autoContext.vectorDedup`
 * control，unaffected by `vectorAlpha`（sortweight）affect。ReturnOffuncnumberisSyncOf，provide `saveInsight` inwriteTransactionIndirectlycall；
 * Any exceptionallDowngradebecome null，never becauseforOptionalOfvector layerblockWrite。
 * @param {object} config - PluginConfig
 * @param {{storeDir: string|null, items: object[]}} o - persistpositionAndcandidate pool（See vectorItemsFrom）
 * @returns {Promise<((text: string, items: object[]) => Map<string, number>)|null>}
 */
export async function createWriteCosine(config, { storeDir = null, items = [] } = {}) {
  const engine = cfgEngine(config)
  try {
    return await createVectorCosine({ storeDir, items, vectorDir: engine.vectorDir, dedup: engine.vectorDedup })
  } catch {
    return null
  }
}

/**
 * fromonepiece infoinfoColumnTableIntake"human saysOfwords"。
 * onlyrecognize `role=user` **and**（`source.kind === 'user'` OrNone source OfoldHost/Test）：`agent-message`、
 * `subagent-settled`、`tool-jobs`、`time-context`、`runtime-context` allnothuman saysOf。MeasureditemProxyreportInOf
 * "Release/render"oncebywhenbecomeUserintent，Trigger `intent:release` And `intent:render` twoItemsNoneclose procedure。
 * `agent/pre-step` Of `messages` is claimed **delta**，Sessionmiddle usuallynonehuman infoinfo——callshouldFallback to
 * eachSessionCache（See `InjectionSessions.humanText`）。
 * @param {object[]} messages
 * @returns {string} human infoinfobody；nonethen empty string
 */
export function lastUserText(messages) {
  if (!Array.isArray(messages)) return ''
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (!m || m.role !== 'user') continue
    const t = textOf(m)
    if (!t.trim()) continue
    // thisPluginInjectedOfblock alsois role=user：must never take againitwhenQuery（self-trigger）。
    if (isOwnInjection(m.source)) continue
    const kind = m.source && m.source.kind
    if (kind && kind !== 'user') continue
    return t.trim()
  }
  return ''
}

function fingerprint(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 12)
}

function linesOf(list) {
  const out = []
  for (const it of list || []) {
    if (!it || it.archived || it.draft) continue
    const body = it.fix || it.solution || it.choice || (Array.isArray(it.steps) ? `Stepsstep ${it.steps.length} Items` : '')
    out.push(`- [${it.id}] ${it.kind}: ${it.title}${body ? ` — ${String(body).slice(0, 120)}` : ''}`)
  }
  return out
}

/** Taskcardup"Editing"Files（written、Most recent write first，mostmultiple max items）。 */
export function editedFiles(task, max) {
  if (!task || !task.fileMeta) return []
  const meta = task.fileMeta
  // task.files alreadyby taskbridge keep hot order（writteninbefore、by lastWriteAt reverse order）
  return (task.files || []).filter((f) => meta[f] && meta[f].lastWriteAt).slice(0, max)
}

/**
 * isno echo resident Taskcard：recentOncepushintoisModelself todo writeStepsstep、and afternonenew human infoinfotimenot echo
 * （justwriteOfeastwestfeed back again = noise/wavecost token）。keepkeepmutualclose insights Injectedunchanged。
 */
export function shouldEchoTaskCard(task, cfg) {
  if (!task) return false
  const c = cfg || {}
  if (c.skipEchoSelfTodo === false) return true
  const lt = task.lastTodoAt
  const lh = task.lastHumanAt
  if (lt && lh) return !(lt > lh)
  return true
}

/** Taskcard + nondraftTasklevel insights summary（constantresidentblockmainbody）。
 * dedupfingerprint**Packagecontains**“Editing”Row：OtherwiseconstantresidentcardwillstopinnthOnceInjectedtimeOfFilesColumnTable（writeFilesnot changechangefingerprint）。 */
export function buildEntryContent(task, cfg, { withEdited = true } = {}) {
  if (!task) return ''
  const c = cfg || {}
  const steps = (task.steps || []).map((s) => stepContent(s).slice(0, 80))
  // teamanchornot storeStepsstep（HostteamTaskboardonlyisuniqueSource），otherincardupkeeponeemptyOf“progress: ”。
  const progress = steps.length ? `${steps.length} Steps` : (task.teamTaskId ? 'SeeHostteamTaskboard' : '')
  const card = [
    `Task: ${task.title || '(untitled)'}`,
    `progress: ${progress}`,
    ...steps.slice(0, 12).map((s, i) => `  ${i + 1}. ${s}`),
  ]
  const insights = linesOf(task.insights)
  // 0 iscombinemethodValue（= not display）：cfgEngine alreadyreturnonebecomenumberchar，thisIncannotagainuse `||` put 0 topreturnDefault。
  const maxEdited = Number.isFinite(c.editedMax) ? c.editedMax : 3
  const maxInsights = Number.isFinite(c.entryMaxInsights) ? c.entryMaxInsights : 6
  const edited = editedFiles(task, maxEdited)
  const parts = [...card]
  if (withEdited && edited.length) parts.push(`  Editing: ${edited.join(', ')}`)
  if (insights.length) parts.push(`Taskmemory:`, ...insights.slice(0, maxInsights))
  return parts.join('\n')
}

/** candidate pool：project + global + bindTask（same id onlytakeOnce；archive/draftnot intoInjected）。
 * candidateinintoenterMatchbeforestatisticsonegoold trigger → new schema Ofreturnone（idempotent，pureMemory，not write disk）。 */
function insightCandidates(store, globalStore, task, opts) {
  const out = []
  const seen = new Set()
  const push = (it) => {
    if (!it || it.archived || it.draft) return
    const key = it.id || `${it.kind}:${it.title}`
    if (seen.has(key)) return
    seen.add(key)
    out.push(normalizeTrigger(it, { legacyScope: opts?.legacyScope }))
  }
  for (const it of (store ? store.insightItems() : []) || []) push(it)
  for (const it of (globalStore ? globalStore.items() : []) || []) push(it)
  for (const it of (task && task.insights) || []) push(it)
  return out
}

/** oneItems insight OfInjectedbody：procedure givefullStepsstep，remaininggivetitle + conclusion。 */
function insightBody(it) {
  return it.kind === 'procedure' && Array.isArray(it.steps)
    ? `【${it.title}】\n${it.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`
    : `- [${it.id}] ${it.title}${it.fix || it.solution || it.choice ? ` — ${it.fix || it.solution || it.choice}` : ''}`
}

/** ItemsitemleveldedupKey：InjectedbodyOffingerprint（bodychangedoneonlyallowagainInjectedOnce，See cfg.reinjectItemsAfter）。 */
export function insightItemHash(it) {
  return createHash('sha256').update(insightBody(it)).digest('hex').slice(0, 12)
}

/** putbodyfillintoremainingremainderbudget：putnot downthentruncate；connect"haveuseprefix"allkeepnot downthenReturn null（bycallsiderecord dropped）。 */
export function fitBody(body, remaining, min = MIN_BODY_CHARS.hint) {
  if (remaining < min) return null
  if (body.length <= remaining) return body
  return `${body.slice(0, remaining - 1)}…`
}

/**
 * channel 1：authored trigger hit（deterministic、fulltext、Priority 1）。procedure firstatitsit kind（Stepsstepmorecompletewhole）。
 * standardentertransform：only `when`（op / writeitemmark / intentword）canTrigger，guard onlycannarrow；
 * **none `when` OfItemsiteminthisInforevernot hit**（Downgradeforcansendpresent + on demandPull）。
 */
function collectTriggered(cands, ctx) {
  const hits = []
  for (const it of cands) {
    const why = matchTrigger(it.trigger, ctx)
    if (why) hits.push({ it, why })
  }
  hits.sort(
    (a, b) => (a.it.kind === 'procedure' ? 0 : 1) - (b.it.kind === 'procedure' ? 0 : 1)
      || String(a.it.id).localeCompare(String(b.it.id)),
  )
  return hits
}

/**
 * channel 2：stat signal（hintstate、Priority 2）。**dualthreshold**：layerinnermutualpairthresholdValue + IDF-weighted Coverage（Absolutedownlimit）。
 * Queryonlyusehuman infoinfointent + thistimeswriteitemmark：originalbeginToolParameterpositiveis `dcterms→rm`、`*.pptx→discusstextstrokerecord` classFalse positivesOfSource。
 * OptionalOf `rerank` onlychangelayerinnersortAnd `relative` thatoneclose，gate（supportdegree/Coverage/commonwordnumber）stillbywordmethoddecide。
 * @param {{ score: (q: string, cands: object[]) => Map<string, number>, alpha?: number, itemMin?: number, speakMin?: number }} [rerank]
 *   `itemMin` lowatrulenot intohintchannel（onlyworkUsed forhint，dont touch trigger）；`speakMin` reachtoruleexemptatbychannellevel `hintMinSupport` mute。
 *   ⚠ TwoKnob**allNo publishable default values**：itemMin inrealdeliverupdividediscernmentforzero（Absoluteconstantamountnot canport、Scale-invariantamountneitherRow、
 *   perItemsTagnot stable，kappa −0.05）；speakMin Ofpairaccording toAndtruehitonlyseparate 0.016。
 */
function scoreHints({ cands, query, humanText, hintQuery, cfg, dropped, rerank = null }) {
  const hints = []
  // shadowitemrecorduse：thisSteps**fullpart**byevaluatepassdivideOfcandidate + feature + criteriaresult。And hints/dropped divideopencalculate——
  // thattwoclassonlycover"passgetdonemutualpairthresholdValue"Ofpartdivide，missingOfpositiveisofflinereplaythresholdValuetimeneedOfthatbatch。
  const candidates = []
  // truepositiveUsed forevaluatedivideOfQuerytextthis。shadowitemrecordmustkeepdownit：`query`（human infoinfooriginaltext）Anditnotonereturnthing，
  // writeitemmarkdriveOfSteps `query` forempty、candidatebutnonempty。
  const q = hintQueryText(hintQuery)
  if (!cands.length) return { hints, candidates, scoreQuery: q }
  if (typeof cfg.relevanceMin === 'number') {
    // compatiblecontain：Explicit relevanceMin → oldOfAbsolute overlap criteria（old profile Rowforunchanged）
    for (const it of cands) {
      const score = normalizedTokenOverlap(humanText || query || '', insightMatchText(it))
      if (score >= cfg.relevanceMin) hints.push({ it, score, why: `overlap:${score.toFixed(3)}` })
    }
    hints.sort((a, b) => b.score - a.score)
    return { hints, candidates, scoreQuery: q } // old criteria path does not produce shadow candidates
  }
  if (!q) return { hints, candidates, scoreQuery: q }
  const byId = new Map(cands.map((it) => [it.id, it]))
  // CoveragecorpusmustAnd BM25 sortsame origin（insightScoringText），Otherwiseonlyin fix/solution MatchOfword
  // df=0 → supportRatio=0 → wholeItemshintchannelsilent，andsortclearcleargivedonehighdivide。
  const corpus = cands.map((it) => insightScoringText(it))
  // QueryAndCoveragetextthisuse**sameone**FilterafterOfQuery：Otherwiseshrinkwritewillin BM25 Inbyremove、butstillcalculateenterCoverage。
  const scored = rankEntriesMergedScored(cands.map(insightToEntry), [q], cands.length)
  // ---- vectorrepeatqueue（Optional、DefaultClose）：onlychange**sort**And `relative` thatoneclose，absolutedont touch support/Coverage/thin ----
  // Measured（8 fieldscene/24 Itemspool）expect foremptyOfpairaccording tofieldscenepurevector top-1 = 0.38，multipleItemstruehitonly 0.20~0.38，
  // cosineAndtrueValuezoneintervalrepeatstack → anyAbsolutecosinethresholdValueneedwhatputpasspairaccording to、needwhat killdroptruehit；placewithgatecontinuebywordmethoddecide。
  // `rerank.score` Return Map<insightId, cos∈[0,1]>；**QueryNonemethodEncodetimeshouldReturnempty Map**——sortreturntransformreturnpurewordmethod。
  if (rerank && typeof rerank.score === 'function') {
    const alpha = Math.max(0, Math.min(1, typeof rerank.alpha === 'number' ? rerank.alpha : 0.5))
    let cos = null
    try { cos = rerank.score(q, cands) } catch { cos = null } // vector layer any exception must not affect injection
    const top0 = scored[0]?.score || 1
    for (const r of scored) {
      const v = cos instanceof Map ? cos.get(r.entry.insightId) : undefined
      const has = typeof v === 'number' && Number.isFinite(v)
      // firstkeeponecopy**notmergecombine**Of BM25 originaldivide：shadowitemrecordOf `rel` mustcontinueiswordmethodmutualpairdivide，Otherwiseofflinereplaywillbymergecombinedividepollution。
      r.bm25 = r.score
      r.vector = has ? v : null
      // havevectordivideOf：returnoneafterwordmethoddivideAndcosineby α mixcombine；noneOfKeep onlyreturnoneafterwordmethoddivide（missingvectornot waitatnot mutualclose）。
      r.score = has ? (1 - alpha) * (r.score / top0) + alpha * v : r.score / top0
    }
    scored.sort((a, b) => b.score - a.score)
  } else {
    for (const r of scored) r.vector = null
  }
  // corpuswordcollectcombinebuild**Once**againperItemscalculateCoverage：perItems idfCoverage is O(C²) tokenize（MeasuredSingleSteps 147ms → 1.3ms，109×，resultConsistent）。
  const corpusSets = corpusTermSets(corpus)
  const coverage = new Map(cands.map((it, i) => [it.id, idfCoveragePrepared(q, corpus[i], corpusSets)]))
  const qStats = coverage.get(cands[0].id) || { supported: 0, terms: 0 }
  const supportRatio = qStats.terms > 0 ? qStats.supported / qStats.terms : 0
  // Channel silence：QueryInabsolutelargemultiplenumberwordincorpusInnonepairshould → "Coverage 1.00"onlyisfakeimage。itis**comparerate**，longsentenceinsmallcorpusup
  // mustthenlow（selfthenlanguageMeasuredonly 0.11~0.13）。thereforeaddoneItems**Optional**semanticrescue：mentionprovidedonevector layerandlayerinnermosthighcosinereachto
  // `speakMin` timethisroundnot silent。it**not putlooseanyperItemsgate**（Coverage/matched/relative according toold），nonevectortimeRowforunchanged。
  let vectorRescue = false
  if (rerank && typeof rerank.speakMin === 'number') {
    let topCos = 0
    for (const r of scored) if (typeof r.vector === 'number' && r.vector > topCos) topCos = r.vector
    vectorRescue = topCos >= rerank.speakMin
  }
  const channelThin = typeof cfg.hintMinSupport === 'number' && supportRatio < cfg.hintMinSupport && !vectorRescue
  for (const r of relativeHits(scored, { ratioMin: cfg.signalMinRatio })) {
    const it = byId.get(r.entry.insightId)
    if (!it) continue
    const ev = coverage.get(it.id) || { coverage: 0, matched: 0, supported: 0, terms: 0 }
    if (channelThin) {
      dropped.push({ id: it.id, channel: 'hint', reason: `support:${supportRatio.toFixed(2)}` })
      continue
    }
    // Absolutethreshold：Coveragedownlimit + commonwordnumberdownlimit（Querythisbodyveryshorttimedownlimitbycanusewordnumberreceivecollect）。
    if (typeof cfg.hintMinCoverage === 'number' && ev.coverage < cfg.hintMinCoverage) {
      dropped.push({ id: it.id, channel: 'hint', reason: `coverage:${ev.coverage.toFixed(2)}` })
      continue
    }
    // commonwordnumberdownlimitby**QuerythisbodyOfwordnumber**receivecollect（Queryveryshorttimenot strongrequestTwo）：by"corpuscanTableshowOfwordnumber"willinlongmixedQueryupreturntransformbecome 1。
    const needMatched = Math.min(typeof cfg.hintMinMatched === 'number' ? cfg.hintMinMatched : 2, ev.terms)
    if (ev.matched < needMatched) {
      dropped.push({ id: it.id, channel: 'hint', reason: `thin:${ev.matched}` })
      continue
    }
    // item levelcosinegroundboard（Optional）：**onlyworkUsed forhintchannel**——authored trigger isdeterministicfulltextInjectedContract，absolutecannotbyvectorblock。
    // Measured（24 Itemspool）：False positives 0.351 vs truehit 0.530，intervalseparate 0.179；takenot reachvectortimenot setlimit。
    if (rerank && typeof rerank.itemMin === 'number' && typeof r.vector === 'number' && r.vector < rerank.itemMin) {
      dropped.push({ id: it.id, channel: 'hint', reason: `vector:${r.vector.toFixed(2)}` })
      continue
    }
    hints.push({ it, score: r.score, why: `relative:${(r.score / (scored[0].score || 1)).toFixed(2)} cov:${ev.coverage.toFixed(2)}/${ev.matched}` })
  }

  // ---- shadowitemcandidate（onlyread、Nonedeputyworkuse）：replayfullpartbyevaluatedivideOfItemsitem，markoutitcardinwhichoneclose ----
  // realpathis：relative prefilter（downside `relativeHits(scored, …)`）→ loopinner support → Coverage → thin → vector。
  // shadowitemfordonegiveeachItemsallkeeponeRow，put relative puttoendlevelagainjudge（beforesurfaceOfclosefirsthitthenfirstrecord），placewithsameItemscancan
  // inrealpathby relative filterdrop、shadowitembutrecordbecomemoreearlyOfclosecard——by `Decision` returncausethresholdValuetimeneedrecordholdthisbiasdiff。
  // 'cand' not waitat"trueOfInjecteddone"（stillneedpassdedup/budget/coldbut）。
  {
    // Twodividemothermustdivideopen：realcriteria（`relative`）use**mergecombineafter**Ofdivide，andshadowitemrecordOf `rel` promise**wordmethod**mutualpairdivide；
    // sharedwilllet `rel` to 5.925（shouldwhen ≤1），offlinetakeitreplaythresholdValuefullcrooked。
    const top = scored[0]?.score || 0
    let lexTop = 0
    for (const r of scored) {
      const lex = r.bm25 ?? r.score
      if (Number.isFinite(lex) && lex > lexTop) lexTop = lex
    }
    const ratio = typeof cfg.signalMinRatio === 'number' && Number.isFinite(cfg.signalMinRatio) ? cfg.signalMinRatio : 0.5
    for (const r of scored) {
      const it = byId.get(r.entry.insightId)
      if (!it || !Number.isFinite(r.score) || r.score <= 0) continue
      const ev = coverage.get(it.id) || { coverage: 0, matched: 0, supported: 0, terms: 0 }
      const needMatched = Math.min(typeof cfg.hintMinMatched === 'number' ? cfg.hintMinMatched : 2, ev.terms)
      let decision = 'cand'
      if (channelThin) decision = 'support'
      else if (typeof cfg.hintMinCoverage === 'number' && ev.coverage < cfg.hintMinCoverage) decision = 'coverage'
      else if (ev.matched < needMatched) decision = 'thin'
      else if (rerank && typeof rerank.itemMin === 'number' && typeof r.vector === 'number' && r.vector < rerank.itemMin) decision = 'vector'
      else if (r.score < top * Math.max(0, Math.min(1, ratio))) decision = 'relative'
      const cand = {
        id: it.id,
        channel: 'hint',
        // `rel` constfor**wordmethod**mutualpairdivide（dividemotheriswordmethod top）；mergecombineafterOfdivideotherrecord fused，`Decision: 'relative'` stillusemergecombinedivide。
        rel: Number(((r.bm25 ?? r.score) / (lexTop || 1)).toFixed(3)),
        coverage: Number(ev.coverage.toFixed(3)),
        matched: ev.matched,
        support: ev.supported,
        terms: ev.terms,
        decision,
      }
      // onlyinEnablerepeatqueuetimeaddfield：DefaultpathOfrecordAndold versionperbyteConsistent（not refenter undefined Key）。
      if (rerank) {
        cand.fused = Number(r.score.toFixed(3))
        cand.vector = r.vector == null ? null : Number(r.vector.toFixed(3))
        // thisroundisnorelysemanticrescueonlyexemptatby `support` wholeItemsmute（0/1），offlinereplayrelyitdistinguishtwoItemsdoor。
        cand.rescue = vectorRescue ? 1 : 0
      }
      candidates.push(cand)
    }
  }
  return { hints, candidates, scoreQuery: q }
}

/**
 * BuildInjectedinnercontain（not writedisk、Nonedeputyworkuse）。
 * deliverContract：**authored trigger（all kind）= deterministicfulltextInjected，Priority 1；stat signal = truncatehint，Priority 2**。
 * budgetqueueprocess：constantresidentTaskcard → trigger hit → hint；eachoneStepsallrecord `reasons`（whyInjected）And `dropped`
 * （whyno Injected），let"Injected/notInjected"canAudit。
 * @param {object} opts { query, readiness, task, store, globalStore, projectTagsList, cfg, skipItem? }
 * @param {(it: object) => boolean} [opts.skipItem] Itemsitemleveldedup：Return true OfItemsitemdirectlyexitqueueprocess
 *   （thisSessionalreadyInjectedpassandbodynotchange）。inqueueprocessbeforeFilter，savedownOfbudgetkeepgivenewItemsitem。
 * @returns {{ text: string, labels: string[], reasons: object[], dropped: object[] }}
 */
export function buildInjection(opts) {
  const { query, globalStore, cfg } = opts
  // archiveTasknot“currentTask”：immediatelymakecallsidestilltakewearingoldbind，alsocannotechoTaskcardOrTasklevel insights。
  const task = opts.task && !opts.task.archived ? opts.task : null
  const store = opts.store || null
  const tags = opts.projectTagsList || []
  // thenthreadupcontextcancan**alreadyviaBuildpass**（injectForStep firstBuild、againpassgivethisIn）。twotimesBuildwillputnthonetimesOf
  // `actions` whenbecome"callsidedeclareOfAction"retrusttask——scattertextInOf file-delete willbypasspass PRE_ACTION_OPS Filter。
  // structuretransformmarkrecord：with ops + intentOps OfupcontextisBuildartifact，onlypatch tags，not againrereturnone。
  const built = opts.readiness && Array.isArray(opts.readiness.ops) && Array.isArray(opts.readiness.intentOps)
  const ctx = built
    ? { ...opts.readiness, tags: [...new Set([...(opts.readiness.tags || []), ...tags])] }
    : buildReadinessContext({ ...(opts.readiness || { humanText: query || '' }), tags })
  const labels = []
  const reasons = []
  const dropped = []
  const parts = []
  // budgetonlycanisuplimit，notitemmark。twoItemsquotadivideopen：stepBudget isSingleround（constantresidentblock + Itemsitem）commonshareOf maxTokens；
  // itemBudget isItemsitemstillreceiveOfSessionCharsquota，**constantresidentblocknot occupythisItems**（It's a state snapshot，documentclearsayunaffected bylimit）。
  const quotaChars = typeof opts.maxChars === 'number' ? opts.maxChars : Infinity
  const maxItems = typeof opts.maxItems === 'number' ? opts.maxItems : Infinity
  const skipItems = opts.skipItems === true
  // 0 iscombinemethodValue（= not giveInjectedbudget）：cannotuse `|| 400` putExplicitOf 0 topreturnDefaultValue。
  const maxTokens = typeof cfg.maxTokens === 'number' && Number.isFinite(cfg.maxTokens) ? cfg.maxTokens : 400
  const stepBudget = Math.max(0, maxTokens * 3)
  const itemBudget = Math.max(0, Math.min(stepBudget, quotaChars))

  const skipItem = typeof opts.skipItem === 'function' ? opts.skipItem : null
  const cands = insightCandidates(store, globalStore, task, cfg).filter((it) => !(skipItem && skipItem(it)))

  // twoItemschannel：authored trigger（deterministic、fulltext、Priority 1）→ stat signalhint（Priority 2）。
  const triggered = collectTriggered(cands, ctx)
  if (skipItems) {
    // Sessionlevellimitflowhit：Itemsitemchannelthisroundwholebodysilent，butput"thisthatInjectedwhat"recordinto dropped——not dosilentDowngrade。
    for (const { it } of triggered) dropped.push({ id: it.id, channel: 'trigger', reason: opts.silenceReason || 'cooldown' })
  }
  // procedure not intohintchannel：itonlygo authored trigger fulltextchannel。hintchannelnone trigger.scope OfprofileFilter，
  // putintocomethenwaitatbypasspassworkusedomain（willcomeneedputwide，firstputthatsetFiltermoveintohintchannel）。
  const consumed = new Set(triggered.map((t) => t.it.id))
  // limitflowhittime**according tooldevaluatedivide**（onlycalculatenot Injected，`place()` stillby skipItems skippass）：shadowitemrecordneedcananswer"thisSteps
  // such asresultnot limitflowwillInjectedwhat"——thatpositiveislimitflowphaseintervalmostneedneedanswerOfproblem。
  const hintCands = cands.filter((it) => !consumed.has(it.id) && it.kind !== 'procedure')
  const { hints, candidates, scoreQuery } = scoreHints({
    cands: hintCands,
    query,
    humanText: ctx.humanText,
    hintQuery: [ctx.intent || ctx.humanText || '', ...(ctx.targets || [])].filter(Boolean).join(' '),
    cfg,
    dropped,
    rerank: opts.rerank || null,
  })

  // constantresidentblocktextthis。dedupfingerprintPackagecontains“Editing”Row：OtherwisethisItemsconstantresidentStateonlywillinotherOfItemsitemchangetransformtimesmoothwithUpgrade，
  // ModelwillonestraightseeoldFilesColumnTable；onlyhotpointFilescollectcombine/orderchangetransformtimeonlyrepeatsendwholeblock。
  const echo = stepBudget > 0 && cfg.entryOn !== false && shouldEchoTaskCard(task, cfg)
  const entry = echo ? buildEntryContent(task, cfg) : ''
  let used = entry.length
  let itemUsed = 0
  let itemCount = 0

  /** putoneGroupcandidatebyPriorityputintoremainingremainderbudget：putnot downOfinto dropped（quota / budget），not silent。 */
  const place = (channel, list, minChars, labelOf) => {
    for (const { it, why } of list) {
      if (itemCount >= maxItems) {
        dropped.push({ id: it.id, channel, reason: 'quota' })
        continue
      }
      // Itemsitemsametimereceive"Singleroundremainingremainder"And"SessionCharsremainingremainder"constraint；constantresidentblockonlyoccupybeforeperson。
      const remaining = Math.min(stepBudget - used, itemBudget - itemUsed)
      const body = fitBody(insightBody(it), remaining, minChars)
      if (body === null) {
        // withoutnumberchar：`budget` noneamountoutline，"stillremaining 38 Chars、thisItemsmostfewneed 120" And"rootthisno budget"inlogInlonggetonesample。
        dropped.push({ id: it.id, channel, reason: 'budget', remaining, need: minChars })
        continue
      }
      used += body.length + 1
      itemUsed += body.length + 1
      itemCount++
      parts.push(body)
      labels.push(labelOf(it))
      reasons.push({ id: it.id, channel, why, hash: insightItemHash(it), chars: body.length })
    }
  }
  // limitflowhittimeItemsitemchannelwholebodysilent：triggered alreadyinupsiderecordinto dropped，thisInno longer repeatqueueprocess。
  if (!skipItems) {
    place('trigger', triggered, MIN_BODY_CHARS.trigger, (it) => it.kind)
    place('hint', hints, MIN_BODY_CHARS.hint, () => 'hint')
  }

  // budgetlayerendbureauwritereturncandidate。`Decision` is**thresholdlayer**conclusion，`Outcome` is**budgetlayer**conclusion，Both orthogonal：
  // "passdonefullpartthresholdbutno Injected"mustcanreturncause。
  {
    const outcomeById = new Map()
    for (const r of reasons) outcomeById.set(`${r.channel}\u0000${r.id}`, 'injected')
    for (const d of dropped) {
      const key = `${d.channel}\u0000${d.id}`
      if (!outcomeById.has(key)) outcomeById.set(key, d.reason)
    }
    for (const c of candidates) {
      c.outcome = skipItems ? 'idle'
        : c.decision !== 'cand' ? 'gate'
          : outcomeById.get(`hint\u0000${c.id}`) || 'unscheduled'
    }
  }

  const total = [entry, ...parts].filter(Boolean)
  // earlyreturnalsomustwithup candidates/scoreQuery：empty blocknot waitat"nonecandidate"（NoneTaskcard + fullpartbybudgetsqueezedropthenisthiskindshape）。
  if (!total.length) {
    return { text: '', entry, labels, reasons, dropped, candidates, scoreQuery, itemChars: itemUsed }
  }
  // wholeblockonlyreceiveSingleroundbudget（maxTokens）constraint；SessionItemsitemquotaalreadyin place() InSingleuniquebuttonpass。
  const clamp = (t) => (t.length > stepBudget ? `${t.slice(0, stepBudget)}\n…(truncate)` : t)
  const dedupeText = clamp([entry, ...parts].filter(Boolean).join('\n'))
  return { text: clamp(total.join('\n')), entry, labels, reasons, dropped, candidates, scoreQuery, dedupeText, itemChars: itemUsed }
}

// eachSessionStateOfSessionnumberuplimit：alleachSessionTableshared。
const SESSION_STATE_MAX = 200
// SingleSessionalreadyInjectedItemsitemTableOfItemsnumberuplimit。
const INJECTED_ITEMS_MAX = 600
// SingleSessionkeepkeepOf tool/call observation windowport（enoughcover"recentfewStepsdoing what"）。
const OBSERVED_CALLS_MAX = 8

/**
 * InjectedengineOf「eachSessiononecopy」State。
 * fullpartTableallby SessionCache managecontainamount，containamountonlyinthisIndefineOnce。
 */
class InjectionSessions {
  constructor() {
    const cache = (create) => new SessionCache({ maxSessions: SESSION_STATE_MAX, create })
    // uptimesInjectedfingerprint：useSingleitemsVariablewillletConcurrencySessionmutualmutualsuppresssystemInjected。
    this.lastText = cache()
    // uptimesbudgetdiscardSign：budgetputItemsitemsqueezeoutgotimemustleave traceOnce，andnotsilent（degraded canSeeproperty）。
    this.lastDropped = cache()
    // Itemsitemleveldedupmemory：insightId → { hash, step }。InjectedMessagekeepin append-only OfhistoryIn，placewith
    // "wholeblockfingerprintchangedone"not waitat"innercontainallisnewOf"：slidemovewindowport / TaskcardUpgradeallwillletsame procedure byrepeatsend
    // （Measured 66 StepsInjected 20 times，same 1732 charrepeatsend 3 times）。
    this.items = cache(() => new BoundedMap(INJECTED_ITEMS_MAX))
    // thisroundInjectedbeforeOf lastHitAt：HostdiscardthisItemsInjectedtimeneedonestartRollback，OtherwiseItemsitemwillkeepdown“justusepass”Offakeactivedegree。
    this.hitAt = cache(() => new Map())
    // SessionStepsnumber：for reinjectItemsAfter mentionprovidetimeaxis。
    this.step = cache(() => 0)
    // SessionlevelItemsitemquota：Count / Characters / uptimes"ItemsitemInjected"OfStepsnumber。constantresidentTaskcardnot occupyquota——
    // It's a state snapshot，bylimitflowOfismemoryItemsitemOfPush。
    this.quota = cache(() => ({ items: 0, chars: 0, lastStep: -Infinity }))
    // reverseshouldwindowport：thisSessionrecentobservetoOf tool/call（ParameterInhave git commit / npm publish / changemoveOfpath）。
    // Hostnone"ToolExecutebeforeblockscreenshot"hookitem，placewithThis is pre-step outsideuniquecangetOfActionfact。
    this.observed = cache(() => [])
    // thisSessionmostafteroneItems**trueperson**infoinfo。`agent/pre-step` getOfis claimed delta，Sessionmiddle usuallyisitemProxyreport /
    // job Notify / timesnapshot（Measured 386 StepsInonly 31 Stepshavetrueperson query）。intentisSessionState，notthisStepsjustgoodreceivetoOftextthis。
    this.humanText = cache()
    // thisSessionisnoalreadythroughtell"memoryrootispushfixOf"（Sessionworkdirectory，Noneitemitemmarkrecord）。StatedeclareonlysendOnce。
    this.rootNoticed = cache(() => false)
    // InjectedcanSeeproperty（D3-2）：surface istruemutualsource，Cacheonlydo fallback。
    this.visible = cache(() => createVisibleState())
    this._all = Object.values(this)
  }

  clear() {
    for (const cache of this._all) cache.clear()
  }
}

/**
 * recordSessionInOftwoclassfact：
 *  - `user/message`（**truepersonOf**）→ eachSessionmostafteroneItemshuman infoinfo。itisSessionState，notthisStepsincreaseamount；
 *  - `tool/call` → recent 8 timescall，ops.js fromstructuretransformParameterParse op / writeitemmark / host。
 * twopersonallonlyfrom**Event**Income，not againputarbitraryToolOfParameterconcatbecometextthisagainParse（that timelet subagent hintwordInOf
 * "Delete/Migrate"changebecomeparentSessionOfAction）。
 */
function installCallObserver(ctx, sessions) {
  ctx.on('session/event', (session, event) => {
    try {
      const sessionId = session && session.id
      if (!sessionId || !event) return
      if (typeof event.type === 'string' && event.type.startsWith('compaction/')) {
        sessions.visible.ensure(sessionId).dirty = true
        return
      }
      if (event.type === 'user/message') {
        const data = event.data || {}
        const source = data.source
        // selfInjectedblocknotpersonwords：logrecordcanSeepropertyafterReturn，avoiddownoneStepstakeInjectedbodyagainretrieve（self-trigger）。
        if (isOwnInjection(source)) {
          onSessionEvent(sessions.visible.ensure(sessionId), event)
          return
        }
        const kind = source && source.kind
        // Notify / relay / job / timesnapshotallnothuman saysOf；None source OfoldHostbypersonwordsHandle（And lastUserText sameportpath）。
        if (kind && kind !== 'user') return
        const text = textOf({ content: data.content })
        if (text.trim()) sessions.humanText.set(sessionId, text.trim())
        return
      }
      if (event.type !== 'tool/call') return
      const data = event.data || {}
      const calls = sessions.observed.ensure(sessionId)
      calls.push({ name: String(data.name || ''), arguments: String(data.arguments || '') })
      if (calls.length > OBSERVED_CALLS_MAX) calls.shift()
    } catch {
      // observeFailAbsolutely no effectHostRequest
    }
  })
}

/** Register agent/pre-step Listen，towardeachStepsRequestOf enter decidestrategytraceaddmemoryinfoinfo（Default on）。
 * HostwaterfalllayoutEventSignis (payload, next)：payload.agent.session mentionprovideSession（header.cwd=project root）。
 * Any exception/NoneSession cwd → originalsampleReturnDefaultdecidestrategy，zerodeputyworkuse，absolutenot letHostRequestreceiveaffect。 */
export function installAutoInject(ctx, config) {
  const auto = (config && config.autoContext) || {}
  if (auto.enabled === false) return
  const cfg = cfgEngine(config)
  // Audit configsame cfg：InstalltimeParseOnce（And autoContext remainingswitchConsistent）。
  const audit = cfgAudit(config)
  const shadow = cfgShadow(config)
  const sessions = new InjectionSessions()

  installCallObserver(ctx, sessions)
  if (typeof ctx.effect === 'function') {
    ctx.effect(() => () => sessions.clear())
  }
  ctx.on('agent/pre-step', async (payload, next) => {
    // HostContractis waterfall(payload, next)，next onefixexists；butHostVersiondriftOrEventbywhennormalEventcalltime，
    // next missingwillletthisListendevice reject。morecauselifeOfisReturn undefined：Host agent.ts directlyread `Decision.kind`，
    // willcrashdropwholeSteps → Nonemethodreturnrepeat。thereforetwokindsituationallreturntransformforonecombinemethodOf enter decidestrategy。
    const fallback = () => ({ kind: 'enter', messages: (payload && payload.messages) || [] })
    const decision = typeof next === 'function' ? await next() : fallback()
    if (!decision) return fallback()
    if (decision.kind !== 'enter') return decision
    try {
      return (await injectForStep({ payload, decision, config, cfg, audit, shadow, sessions })) || decision
    } catch (err) {
      console.error(`[dsh-project-memory] auto-inject skipped: ${err?.message || err}`)
      return decision
    }
  })
}

/** alreadythen「Sessionrootnot Security」hintpassOfdirectory：eachProcess、eachrootonlyhintOnce。 */
const warnedUnsafeRoots = new Set()

function warnUnsafeSessionRoot(root, rejection) {
  if (warnedUnsafeRoots.has(root)) return
  warnedUnsafeRoots.add(root)
  const field = rejection?.field ? `; adjust \`${rejection.field}\` under \`- id: project-memory\` if this is intentional` : ''
  console.error(
    `[dsh-project-memory] session cwd ${root} is not a project root (${rejection?.reason || 'home / system / package-manager prefix'}${field}); ` +
      'project memory and its audit logs are disabled for this session. Start dsh inside a project directory to enable them.',
  )
}

/**
 * one pre-step OfInjecteddecidestrategy：ParseSession → queueprocess → mustneedtimeconstructinfoinfo。
 * Return null TableshowthisStepsNonethingcando（hand overreturnoriginaldecidestrategy）。
 */
async function injectForStep({ payload, decision, config, cfg, audit, shadow, sessions }) {
  // Hostalready abort OfRequestnot needagaindoInjected/recordaccount：pre-step afterHoststillhave abort Check，infoinfocancanrootthisnot will append。
  if (payload?.signal?.aborted) return null
  const session = payload && payload.agent && payload.agent.session
  // AndToolsidesameportpathOf「current working directory」：0.2.1+ go workingDirectory project（cd afterwillchange），oldHostreturnreturn
  // header.cwd。fewdonethisSteps，cd afterAuditAndlazyIndexwill fallinTwoDifferentOf store In。
  const cwd = sessionWorkingDir(session, { agent: payload?.agent })
  const sessionId = session && session.id
  if (!cwd || !sessionId) return null
  const visibleState = sessions.visible.ensure(sessionId)
  const surfaceReady = ensureVisible(session, visibleState)
  const reconcile = {
    source: surfaceReady ? 'surface' : 'cache',
    visibleItems: visibleState.items.size,
    visibleBlocks: visibleState.blocks.size,
    degraded: visibleState.degraded,
    genSupported: visibleState.genSupported,
  }
  // Session cwd hitinnersetnameSingle / roots.deny / roots.exclude timewholeItemschainpathstopinthisIn：not read store（historylegacykeepOf
  // huge store lightis load() then can OOM），alsonot writeAudit——`appendShadowAudit` InOf mkdirSync positiveisput
  // `.dsh-project-memory` makeintohomedirectory、intoandTrigger"directoryselfmarkrecord → homedirectorybyLockbecomeitemitem"OfthatoneSteps。
  const rejection = rootRejection(cwd, config)
  if (rejection) {
    warnUnsafeSessionRoot(cwd, rejection)
    return null
  }
  // memoryrootAndlazyIndex/ToolsidesamesetParse：itemitemmarkrecordpriority，itstimesisSecurityOfSessionworkdirectory。
  // fewdonethisSteps，sameoneSessionOfAuditlogAndlazyIndexwill fallinTwoDifferentOf store In。
  const root = resolveProjectMemoryRoot(cwd, config)
  if (!root) return null

  // intentis**SessionState**：firstlookThis step delta havenonenew human infoinfo，nonerulereturnreturnthisSessionmostafteroneItems。claimed delta
  // middle usuallyonly tool result / itemProxyreport / job Notify，takeitpluralwhenQuerythenis"thisStepsdoing what"useerrordoneSource。
  const deltaHuman = lastUserText(decision.messages)
  const rememberedHuman = sessions.humanText.peek(sessionId) || ''
  const query = deltaHuman || rememberedHuman
  const querySource = deltaHuman ? 'delta' : rememberedHuman ? 'session' : 'none'
  const memoryRoot = memoryRootFor(root, config.memoryDir)
  const store = new ProjectMemoryStore(memoryRoot).load()
  const globalStore = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()
  const boundTaskId = store.getBoundTaskId(sessionId)
  const task = boundTaskId ? store.getTask(boundTaskId) : null

  // TwowindowportMergeintosameonethenthreadupcontext：human infoinfo（firstsend）+ alreadyobserveAction（reverseshould）。Actionplane**only**fromstructuretransform
  // tool/call returnone，not againputfullpartParameterconcatbecome actionText（that timeput subagent hintword/remember bodywhenbecomeAction）。
  const observed = sessions.observed.ensure(sessionId)
  const activity = activityFromCalls(observed)
  const readiness = buildReadinessContext({
    humanText: query || '',
    ops: activity.ops,
    targets: activity.targets,
    hosts: activity.hosts,
  })

  const stepNo = sessions.step.ensure(sessionId) + 1
  sessions.step.set(sessionId, stepNo)
  const quota = sessions.quota.ensure(sessionId)
  // Compress/historydiscardlosetimeskippasscoldbut：OtherwiseInjectedinfoinfojustbyReplacedrop，stillneedagainwait N Stepsonlyfill back。
  // onlylook“ItemsitemisnostillcanSee”，cannotput blocks alsocalculateintocome：CompresscancanonlykeepdownmostafteroneItems card-only
  // Injected（Or root notice），thistimeoneItemsitemallno done，butcausefor blocks.size>0 andforevernot returnzero。
  const historyLost = surfaceReady && !visibleState.items.size && !visibleState.legacy.size
  // CompressputInjectedinfoinforeplacedropdone：quotaalsomustfollowwearingreturnzero。onlyskippasscoldbutnot enough——quota onlyincreasenot reduce，hitfull
  // maxItemsPerSession OfSessionCompressafterwillpermanentloseclear（Itemsitemchannelonestraightsilent）。
  if (historyLost) {
    quota.items = 0
    quota.chars = 0
    quota.lastStep = null
  }
  reconcile.historyLost = historyLost
  // Itemsitemleveldedup：surface canusetimelook"isnostillincanSeeupcontextIn"，Otherwisefall backProcessCache。
  const seenItems = sessions.items.ensure(sessionId)
  // uponeStepsOfInjectedno into surface：firstRollbackquota/coldbut/hit，againcalculatethisStepsOf silence——OtherwisethisStepswillwithwearing
  // alreadyviahitfullOfoldquotadirectlysilent（Rollbackwaitatno do）。
  const rollback = takeRollback(visibleState)
  if (rollback) {
    quota.items = Math.max(0, quota.items - rollback.ids.length)
    quota.chars = Math.max(0, quota.chars - rollback.chars)
    // thistimesInjectedno sendgenerate：coldbutOfstartpointalsoreturnreturn，OtherwisedownoneStepswillwith“coldbutmid”againtimessilent。
    if (quota.lastStep === rollback.step) quota.lastStep = null
    for (const id of rollback.ids) {
      const rec = seenItems.get(id)
      if (rec && rec.step === rollback.step) seenItems.delete(id)
    }
    try {
      const restore = sessions.hitAt.peek(sessionId)
      recordHit({ store, globalStore, ids: rollback.ids, delta: -1, restore })
      sessions.hitAt.delete(sessionId)
      if (store.hasContent) store.save()
      globalStore.commit()
    } catch {
      /* rollback failure does not affect this step injection */
    }
  }
  const silence = sessionSilence({ cfg, quota, stepNo, ignoreCooldown: historyLost })
  const skipItem = surfaceReady
    ? makeVisibleSkipItem(visibleState, seenItems, stepNo, cfg.reinjectItemsAfter || 0)
    : makeSkipItem(seenItems, stepNo, cfg.reinjectItemsAfter || 0)

  const built = buildInjection({
    query: query || '',
    readiness,
    task,
    store,
    globalStore,
    projectTagsList: projectTags(root),
    cfg,
    skipItem,
    skipItems: silence.reason !== null,
    silenceReason: silence.reason || 'cooldown',
    maxItems: silence.itemsLeft,
    maxChars: silence.charsLeft,
    // Optional vector layer：not installed/unconfigured thenis null → hintchannelAndpurewordmethodperfieldConsistent（gate、InjectedItemsnumberallunchanged，onlylayerinnersort
    // usetocosine）。constructFailalsoin createVectorRerank innerpartswallowandReturn null。
    rerank: await createVectorRerank({
      storeDir: memoryRoot,
      items: vectorItemsFrom(store, globalStore),
      vectorDir: cfg.vectorDir,
      alpha: cfg.vectorAlpha,
      // Two experimental knobs：not configthenis undefined → pairshouldOfgatewholesegmentnot Execute（DefaultpathAndold versionConsistent）
      itemMin: cfg.vectorItemMin,
      speakMin: cfg.vectorSpeakMin,
    }),
  })

  // notInjected ≠ Nonethingsendgenerate：causebudgetbysqueezedropOfItemsitemby cfg.budgetLog leave trace（Default off，See cfgEngine）。
  // leave tracestillthenrecordaccount（dedup + uplimit），onlyisDefaultnot externalleaktoUserOfendend。
  recordDropped({ sessions, sessionId, dropped: built.dropped, budgetLog: cfg.budgetLog })

  // shadowitemrecord：**eachSteps**allwriteoneRow（containszeroInjectedOfsilentStepsAndpairaccording toGroup），withfullpartcandidateOfcriteriafeature。mainAuditonlyintrueOf
  // Injectedtimewrite，silentStepszerotraces → logNonemethodofflinereplay"replaceitemsthresholdValuewillhowsample"。onlywritedisk、not into prompt、not flower token。
  appendShadowAudit(memoryRoot, shadowRecordFrom({
    sessionId,
    root,
    step: stepNo,
    query: query || '',
    querySource,
    ops: readiness.ops,
    opsIntent: readiness.intentOps,
    writes: readiness.targets,
    reasons: built.reasons,
    candidates: built.candidates,
    scoreQuery: built.scoreQuery,
    dropped: built.dropped,
    silence: silence.reason,
    reconcile,
  }), shadow, root)

  // memoryrootthroughtell：rootis**pushfix**Of（SessionworkdirectoryandNoneanyitemitemmarkrecord）time，nthOnceInjectedbeforetellModel"memoryexistswhich、
  // howwhatchange"。itisStatedeclare（AndconstantresidentTaskcardsameclass），onlysendOnce、not occupyItemsitemquota；but maxTokens: 0
  // OfContractis"fullynot Injected"，Statedeclarealsocannotbypasspass。
  const notice = cfg.maxTokens > 0 ? rootNotice({ root, sessionId, sessions, config }) : null

  const fp = built.text ? fingerprint(built.dedupeText ?? built.text) : fingerprint(notice || '')
  const entryHash = built.entry ? fingerprint(built.entry) : null
  const injectedText = notice ? (built.text ? `${notice}\n${built.text}` : notice) : built.text
  // Itemsitemlevelcoldbut（reinjectItemsAfter>0）Andblocklevelfingerprintmustpairaligned：ItemsitemlevelalreadyputRow、blockbodyno changetime，
  // blocklevel fp willput“thatrepeatsend”judgebecome“no changetransform”。Hostexternalparttrimhistorytime，thisswitchthiscomethenisfordonerepeatsend。
  const reinjectDue = cfg.reinjectItemsAfter > 0 && built.reasons.some((r) => {
    const rec = seenItems.get(r.id)
    return rec && Number.isFinite(rec.step) && stepNo - rec.step >= cfg.reinjectItemsAfter
  })
  const blockSeen = surfaceReady ? isBlockVisible(visibleState, fp) : fp === sessions.lastText.peek(sessionId)
  // ItemsitemfullbyskippasstimebodyonlyremainingTaskcard：cardthisbodyalsoneedcanreconcile，Otherwise“ItemsitemInjectedOfdownoneSteps/Restart”willrepeatrepeatsendonetimescard。
  const cardSeen = surfaceReady && entryHash ? isEntryVisible(visibleState, entryHash) : false
  const seenThisStep = built.reasons.length === 0 && built.entry ? (blockSeen || cardSeen) : blockSeen
  if (!injectedText || (!reinjectDue && seenThisStep)) return null
  sessions.lastText.set(sessionId, fp)
  const itemCount = built.reasons.length
  const summary = itemCount
    ? `memory inject: ${itemCount} item(s)${built.entry ? ' + task card' : ''}`
    : built.entry ? 'memory inject: task card' : 'memory root notice'

  // Buildphaseintervalalsocancanby abort：inrecordaccount/writedisk/AuditofbeforeagainsurerecognizeOnce。
  if (payload?.signal?.aborted) return null
  // onlyrecordtrueOfintodoneupcontextOfthatfewItems：dropped Ofno bysee，cannotrecordaccount（Otherwisewithafterforevernot againInjected）。
  for (const r of built.reasons) {
    if (r && r.id && r.hash) seenItems.set(r.id, { hash: r.hash, step: stepNo })
  }
  // Sessionquotaonlyby"Itemsitem"infoconsume；Taskcardnot calculate（OtherwiseTaskonemultiplethenputmemorysqueezeno done）。
  if (built.reasons.length) {
    quota.items += built.reasons.length
    quota.chars += typeof built.itemChars === 'number' ? built.itemChars : 0
    quota.lastStep = stepNo
  }

  // makeuserecordaccount：Injectedintoupcontext = thisItemsmemorybyusetodone。mustinthisInExplicitwrite disk——Injectedpathnot willgotoanyitsit
  // save()，onlymarkdirtywaitatProcessexitthendiscard。recordaccountFailAbsolutely no effectInjected（AndAuditsameagreefix）。
  if (built.reasons.length) {
    try {
      const ids = built.reasons.map((r) => r.id)
      const prevHitAt = new Map()
      for (const it of [...store.insightItems(), ...globalStore.items()]) {
        if (it && ids.includes(it.id)) prevHitAt.set(it.id, it.lastHitAt || null)
      }
      if (recordHit({ store, globalStore, ids })) {
        // ifthisStepsOfInjectedwithafterbyHostdiscard，Rollbackneedconnect lastHitAt onestartRestoretoInjectedbefore。
        sessions.hitAt.set(sessionId, prevHitAt)
        // onlythisrootIntruehaveeastwestonlywrite disk。OtherwiseOnce**Global** insight Ofhitthenwillforonefromno by
        // IndexpassOfcontaindevicedirectorybuildoutwholeitems store（`save()` will mkdir）。Auditsidesamenot build，See audit.js。
        if (store.hasContent) store.save()
        globalStore.commit()
      }
    } catch {
      /* ignore：accounting is side channel，must not burden injection */
    }
  }

  // S0 viewtest：onlyrecordtrueOfintodoneupcontextOfthatOnce（dropped Dropped alone not written，OtherwiseeachStepsspam）。
  appendInjectionAudit(memoryRoot, auditRecordFrom({
    sessionId,
    root,
    step: stepNo,
    text: injectedText,
    labels: built.labels,
    reasons: built.reasons,
    dropped: built.dropped,
    budget: { items: quota.items, chars: quota.chars, lastStep: Number.isFinite(quota.lastStep) ? quota.lastStep : null },
    silence: silence.reason,
    reconcile,
  }), audit, root)

  const message = injectionMessage(injectedText, summary, provenanceOf(fp, built.reasons, cfg.maxItemsPerSession, entryHash))
  if (surfaceReady) recordInjected(visibleState, message, { chars: built.itemChars, step: stepNo, reasons: built.reasons })
  return { ...decision, messages: [...decision.messages, message] }
}

/**
 * 「memoryrootispushfixOf」Oncepropertythroughtell。
 *
 * TriggerCondition：rootis**Securitydirectorybutselfnoneanyitemitemmarkrecord**（fromSessionworkdirectory，andnot `.git`/`package.json`
 * thisclassdeclare）。thistimePluginwillby cwd build `.dsh-project-memory`——mustletModelknow，Otherwiseitonlylookgettomemoryfrom
 * oneselfno pointfixpassOfposition。throughtellonlysendOnce，andAndconstantresidentTaskcardsameclass：isStatedeclare，not occupyItemsitemquota。
 * closedropit：`autoContext.rootNotice: false`。
 */
function rootNotice({ root, sessionId, sessions, config }) {
  if (config?.autoContext?.rootNotice === false) return null
  if (sessions.rootNoticed.peek(sessionId)) return null
  if (hasProjectMarker(root)) return null
  sessions.rootNoticed.set(sessionId, true)
  return (
    `memory root: ${root} (inferred from the session working directory; no project marker found). ` +
    'If project memory should live elsewhere, pass `root: <dir>` to index_repo / watch_repo / remember / query_memory, ' +
    'or restart dsh inside the project directory.'
  )
}

/**
 * Sessionlevellimitflow：coldbutStepsnumber / ItemsitemItemsnumber / ItemsitemChars。threetaskonetouchtop → Itemsitemchannelwholebodysilent，
 * butthisround"thisthatInjectedwhat"stillwillinto dropped（not dosilentDowngrade）。
 */
function sessionSilence({ cfg, quota, stepNo, ignoreCooldown = false }) {
  const cooling = !ignoreCooldown && Number.isFinite(quota.lastStep) && stepNo - quota.lastStep < cfg.gateCooldownSteps
  const itemsLeft = Math.max(0, cfg.maxItemsPerSession - quota.items)
  const charsLeft = Math.max(0, cfg.maxItemCharsPerSession - quota.chars)
  const reason = cooling ? 'cooldown'
    : itemsLeft === 0 ? 'session-items'
      : charsLeft === 0 ? 'session-chars' : null
  return { reason, itemsLeft, charsLeft }
}

/**
 * oldinfoinfo（None provenance）cancanOftwokindwholeRowwritemethod：TaskcardOf `- [id] kind: title — body120`
 * AndInjectedbodyOf `- [id] title — fix/solution/choice`。bodychangedone → hash change → allowrepeatsend。
 */
function legacyItemHashes(it) {
  const tail = it.fix || it.solution || it.choice
  const suffixed = tail ? ` — ${tail}` : ''
  return [
    lineHash(`- [${it.id}] ${it.title}${suffixed}`),
    lineHash(`- [${it.id}] ${it.kind || 'lesson'}: ${it.title}${tail ? ` — ${String(tail).slice(0, 120)}` : ''}`),
  ]
}

/** surface canSeetimeOfItemsitemdedup；cooldown tophasestillallowrepeatsend。 */
function makeVisibleSkipItem(state, seen, stepNo, cooldown) {
  return (it) => {
    const visible = isItemVisible(state, it.id, insightItemHash(it), legacyItemHashes(it))
      // old procedure bodynone id：wholeblocktextthisConsistentalsocalculatestillcanSee。
      || (it.kind === 'procedure' && isLegacyBodyVisible(state, insightBody(it)))
    if (!visible) return false
    if (cooldown === 0) return true
    const rec = seen.get(it.id)
    return !rec || stepNo - rec.step < cooldown
  }
}

/** Itemsitemleveldedupcriteria：SessionInInjectedpassandbodynotchange → skippass。cooldown=0 permanenthaveeffect，>0 goStepsnumbercoldbut。 */
function makeSkipItem(seen, stepNo, cooldown) {
  return (it) => {
    const rec = seen.get(it.id)
    if (!rec || rec.hash !== insightItemHash(it)) return false
    return cooldown === 0 || stepNo - rec.step < cooldown
  }
}

/** budgetdiscardOfleave trace（cfg.budgetLog）：once=eachSessionfirsttimes，all=discardCompositeeachchangeOnce。 */
function recordDropped({ sessions, sessionId, dropped, budgetLog }) {
  if (!dropped || !dropped.length || budgetLog === 'off') return
  const signature = dropped.map((d) => `${d.id}:${d.reason}`).join(',')
  const previous = sessions.lastDropped.peek(sessionId)
  if (previous === signature) return
  sessions.lastDropped.set(sessionId, signature)
  if (budgetLog === 'all' || previous === undefined) {
    console.error(
      `[dsh-project-memory] auto-inject degraded: ${dropped.length} insight(s) kept out by budget — `
      + dropped.map((d) => `${d.id}(${d.reason})`).join(', '),
    )
  }
}

/** traceaddOfInjectedinfoinfo：must bewith source Ofcompletewholeinfoinfo——bare {role,Content} willletHostread message.source timecrash。 */
function injectionMessage(text, summary, memory) {
  const source = { kind: SOURCE_KIND, form: 'notice', summary }
  if (memory) source.memory = memory
  return createUserMessage({
    content: [{ type: 'text', text: `\n\n${INJECT_MARK} ${PLUGIN_NAME} · auto-context\n${text}` }],
    // HostpairnththreesideProductionpersonOf `snapshot` onlydotraceadd，not willuseafteroneItemsReplacebeforeoneItems（onlyitselfOf runtime-context
    // go replace）。placewiththisIndeclare `notice`：such asrealTableshow“thisStepsInjectedWhat happened”，not let UI promisetakegenerationfirstbeforesnapshot。
    source,
  })
}