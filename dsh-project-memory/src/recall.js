/**
 * unified recall core（pull side）：one per layerAdapterMapto sameItemsitemContract，each layer own top-k afterMerge。
 * crosslayer notgivefakecancompareOfSingleonedividenumber：bucketinnerreturnone rel againmultiplylayerfirstverify，onlyUsed forhintlevelsort，displaybylayerdividesection。
 * @module dsh-project-memory/recall
 */
import { rankEntriesMergedScored, rankEntriesStreaming, tokenizeRaw, CJK_RANGE } from './util/search.js'
import { CYRILLIC_RANGE } from './util/ru.js'

/**
 * shortlatinslicesegmentnot calculateretrieveevidence（onlyUsed forexperience/insighttwolayer）：`no-op` willcutout `no` / `op`，
 * Twocharmothercausesparsemissingcantakenot lowOf BM25，sufficientwithletchaoscodeQueryhitNoneclosestrokerecord，placewithlatinitemshortat 3 discard。
 * doc/symbol layerisgenerationcodeAndpath，`js` / `id` thiscomethenthathit；westInernot eatthisItems（`ии` / `бд`
 * isrealmeaningword，virtualwordalreadyintokenizestagesegmentby `RU_STOPWORDS` godrop）。twokindmodelstyleoneruleadaptuse。
 */
const MIN_LATIN_QUERY_TERM = 3
/**
 * give experience/insight twolayerOfQuerydoFilter，butnot mentionbeforeworddry：ReturnValuewithafterwillby
 * `rankEntriesMergedScored()` again tokenize，and Snowball worddrynot idempotent（память → памя → пам），
 * mustkeepkeeporiginalwordlettruepositiveOfhitdividedeviceonlyworddryOnce；CJK bigram / latin token iooutunchanged。
 */
function gatedQueryText(q) {
  return tokenizeRaw(String(q ?? ''), { stem: false })
    .filter((t) => CJK_RANGE.test(t) || CYRILLIC_RANGE.test(t) || t.length >= MIN_LATIN_QUERY_TERM)
    .join(' ')
}

/**
 * mostsmallmutualclosepropertygate：hitOfDifferentQuerywordnumbertofew min(2, Querywordnumber)。
 * ⚠ onlypairnonesemanticdivideOfItemsitemperItemsgenerateeffect，not"have rerank thenwholeItemsclosedrop"——vectorrescuereturnOfexactlyis
 * wordmethodweaktonot sufficient 2 itemshitOf，usewordmethodOfsizeitemfilterwaitatputvectorOfpriceValuecutdrop。
 * onlyworkUsed for experience/insight twolayer（shorttitlecorpus）；SinglewordQuery need=1，equivalentat score>0。
 */
function matchedFloor(scored, queries) {
  const qTokens = new Set()
  for (const q of queries) for (const t of tokenizeRaw(String(q ?? ''))) qTokens.add(t)
  const need = Math.min(2, qTokens.size)
  if (need <= 1) return scored
  // `typeof vector === 'number'` onlyinmergecombinetruegiveoutdonelimitedcosinetimefortrue（See fuseVectorHits）。
  return scored.filter((r) => typeof r.vector === 'number' || (r.matched ?? 0) >= need)
}

/** eachlayerfirstverify：insight omithighatnormaldocument；experiencestrokerecord（sameLibrary、kind distinguish）leave tracepriceValueomitlow。 */
export const LAYER_PRIORS = Object.freeze({
  insight: 1.15,
  doc: 1,
  symbol: 1,
  experience: 0.9,
})

/** specsegmentwordcollect（multiplelanguage、deterministic）：titlehitimmediatelyviewfor"ruleagree/clearSingle"segment。 */
export const NORMATIVE_HEADING =
  /(must|forbid|must not|do not|iron law|convention|spec|rule|convention|checklist|checklist|checklist|rules?|requirements?|must|must not|do not|don't|never)/i

/** specsegmentmentionweighttimesnumber。take 1.5 And CJK shortlanguageaddbecomesame order of magnitude：sufficientwithflipturnwordfreqdiff，not sufficientwithcompresspassstronghit。 */
export const NORMATIVE_PRIOR = 1.5

/**
 * specsegmentfirstverify：doc Itemsitemtitlehitspecwordcollecttimementionweight，remainingconstfor 1。
 * @param {{ title?: string }} entry arbitraryretrieveItemsitem（throughconstantis doc chunk）。
 * @returns {number} 1 Or {@link NORMATIVE_PRIOR}。
 */
export function normativePrior(entry) {
  return NORMATIVE_HEADING.test(String(entry?.title || '')) ? NORMATIVE_PRIOR : 1
}

/**
 * oneItems insight Ofbodytextthis（display、InjectedAndretrievefallback）。orderimmediatelyPriority：
 * fix > choice > solution > pattern/problem > body > steps。
 * @returns {string} SingleRowbody。
 */
export function insightBodyText(ins) {
  const parts = []
  if (ins?.fix) parts.push(ins.fix)
  else if (ins?.choice) parts.push(ins.choice)
  else if (ins?.solution) parts.push(ins.solution)
  else if (ins?.pattern) parts.push(ins.pattern)
  else if (ins?.problem) parts.push(ins.problem)
  else if (ins?.body) parts.push(ins.body)
  if (ins?.reason) parts.push(`reasonby：${ins.reason}`)
  if (Array.isArray(ins?.steps) && ins.steps.length) {
    parts.push(ins.steps.map((s, i) => `${i + 1}. ${s}`).join(' '))
  }
  return parts.filter(Boolean).join(' ')
}

/**
 * insight → statisticsoneretrieveItemsitemContractOfAdapter，repeatuse doc ItemsitemOffieldsemantic，
 * thus title×5 addweight、CJK shortlanguageaddbecome、IDF hitdividefullpartpresentbecomecanuse。
 * @returns {object} retrieveItemsitem（quotaexternalfieldonlyproviderender，not refAndhitdivide）。
 */
export function insightToEntry(ins) {
  const derived = ins?.triggerDerived || {}
  const keywords = [
    ins?.kind,
    ins?.scope,
    ...(Array.isArray(ins?.files) ? ins.files : []),
    ...(Array.isArray(ins?.symbols) ? ins.symbols : []),
    ...(Array.isArray(ins?.tags) ? ins.tags : []),
    // derivetrustnumber（PR3）：onlypromotecallreturn，not refAndforceInjected
    ...(Array.isArray(derived.keywords) ? derived.keywords : []),
    ...(Array.isArray(derived.actions) ? derived.actions : []),
  ].filter(Boolean)
  return {
    id: `insight:${ins?.id}`,
    insightId: ins?.id,
    type: 'insight',
    kind: ins?.kind,
    scope: ins?.scope,
    confidence: ins?.confidence,
    // uponeversionbycoverOffield：pull sideneedcandisplay，Modelonlyknowcancannotwritereturn。
    prev: ins?.prev && typeof ins.prev === 'object' ? ins.prev : undefined,
    files: Array.isArray(ins?.files) ? ins.files : [],
    symbols: Array.isArray(ins?.symbols) ? ins.symbols : [],
    title: String(ins?.title || '(untitled)'),
    summary: insightBodyText(ins).slice(0, 300),
    // retrieveuseterms：pattern/problem/reason is"symptomstate"sidewordaggregate；fix alreadyin summary In，title outsideSinglecalculate 1 copy。
    terms: [ins?.pattern, ins?.problem, ins?.reason, ...(Array.isArray(derived.paths) ? derived.paths : [])].filter(Boolean).join(' '),
    keywords,
    sourcePath: Array.isArray(ins?.files) && ins.files.length ? ins.files[0] : '',
    status: 'exact',
  }
}

/**
 * oneItems insight Ofhitdividetextthis（BM25 And IDF Coveragemustusesame）：
 * Coverage df onceuseotheronecopytextthiscalculate，thus"onlyinsolvemedicineInhaveMatch"OfQuery df=0 → hintchannelwholeroundsilent，
 * andsortgivedoneithighdivide；twocopytextthissame originat `insightToEntry` onlynot willagaindrift。
 * @returns {string}
 */
export function insightScoringText(ins) {
  const e = insightToEntry(ins)
  return [e.title, e.summary, e.terms, ...(e.keywords || [])].filter(Boolean).join('\n')
}

/**
 * callreturncanSeeOf insight：project / global beginendcanSee；task onlyinthatSessionbinddonepairshouldTasktimecanSee
 * （Taskprivate，not leakdewgiveotherOfSession）；twoclassallblock archived And draft:true。
 * `kind:'experience'` alsointhisIn——statisticsonestorageafternonenthtwoitemstruemutualsource，thisfuncnumbernot doexclude。
 * @returns {object[]} canretrieveOf insight Itemsitem。
 */
export function visibleInsights({ store = null, globalStore = null, boundTaskId = null } = {}) {
  const out = []
  for (const it of (store && typeof store.insightItems === 'function' ? store.insightItems() : []) || []) {
    if (!it || it.archived) continue
    if (it.scope === 'task') continue
    if (it.draft === true) continue
    out.push(it)
  }
  for (const it of (globalStore && typeof globalStore.items === 'function' ? globalStore.items() : []) || []) {
    if (!it || it.archived || it.draft === true) continue
    out.push(it)
  }
  if (boundTaskId && store && typeof store.getTask === 'function') {
    const task = store.getTask(boundTaskId)
    // archiveTasknot againtowardbindSessionmentionprovideTasklevel memory（And buildInjection Of task guardsamecriteria）。
    for (const it of (task && !task.archived && task.insights) || []) {
      if (!it || it.archived) continue
      // Tasklevelalsoneedblockdraft：reflection writeOfis draft:true，notsurerecognizebeforenot thatbycallreturn。
      if (it.draft === true) continue
      out.push({ ...it, scope: it.scope || 'task' })
    }
  }
  return out
}

/**
 * vectormergecombine（Optional、DefaultClose）：onlyworkUsed forexperience/insight layer，onlyinfullamount BM25 sequprepeatqueue。
 * edgeboundary：onlyReturn BM25 divide > 0 OfItemsitem，placewithvectoronlyrepeatqueue、not whenAbsolutegate，pullnot intozerowordrepeatstackOfItemsitem。
 * not firsttruncateagainrepeatqueue，Otherwise"wordmethodqueue 20 namebutsemanticverynear"OfItemsitemforeverintonot come；truncateinmergecombineafter。
 * α=0.5：small k upmergecombineexcellentatpurevectorReplace（k=3 64% vs 58%，k=5 72% vs 67%）。
 */
function fuseVectorHits(scored, queries, rerank) {
  if (!rerank || typeof rerank.score !== 'function' || !scored.length) return scored
  const cosOf = new Map()
  for (const q of queries) {
    let m = null
    try { m = rerank.score(q, scored.map((s) => s.item)) } catch { m = null } // vector layer exceptionmust notaffect recall
    if (!(m instanceof Map)) continue
    for (const [id, v] of m) {
      if (typeof v !== 'number' || !Number.isFinite(v)) continue
      if (!cosOf.has(id) || v > cosOf.get(id)) cosOf.set(id, v) // with multi queryof BM25 merge same semantic：take highest
    }
  }
  const alpha = Math.max(0, Math.min(1, typeof rerank.alpha === 'number' ? rerank.alpha : 0.5))
  const top0 = scored[0].score || 1
  const rows = scored.map((s) => {
    const v = cosOf.get(s.item?.insightId) ?? cosOf.get(s.item?.id)
    return { s, v: typeof v === 'number' && Number.isFinite(v) ? v : undefined }
  })
  // oneItemsallno getcosine（EncodeFail / embed throwdifferentconstant / Returnempty Map）→ originalsampleReturn，matchedFloor perItemsgenerateeffect，
  // iooutAndpurewordmethodperfieldConsistent；oldRowforwillinthisInleakpasswordmethodweakhit。
  const withVec = rows.filter((r) => r.v !== undefined)
  if (!withVec.length) return scored
  // missingvectordivideOfItemsitembythisroundalreadyhavecosineOfequalValuepatch（nottake 0 penaltyit）：Real store upcosineMediannumber 0.28，
  // patch 0.5 willlet"havelowcosine"OfItemsitemby"fullynonevector"OfItemsitemcompresshold，And"missingvectornot waitatnot mutualclose"mutualreverse。
  const neutral = withVec.reduce((sum, r) => sum + r.v, 0) / withVec.length
  const fused = rows.map(({ s, v }) => {
    const rel = s.score / top0
    return { item: s.item, matched: s.matched, vector: v, score: (1 - alpha) * rel + alpha * (v === undefined ? neutral : v) }
  })
  fused.sort((a, b) => b.score - a.score)
  return fused
}

/**
 * bylayercallreturn：each layer own top-k，bucketinnerkeepkeeporiginalbegindivideAndlayerinnermutualpairdivide。
 * @param {object} [opts.store] ProjectMemoryStore；mentionprovide doc/symbol poolAnd IDF Cache。
 * @param {object} [opts.globalStore] GlobalStore；mentionprovide global level insight。
 * @param {object[]} [opts.entries] directlygivefixretrievepool（Test/selfdefinefieldscene），priorityat store。
 * @param {string[]|string} [opts.queries] oneItemsOrmultipleItemsQuery（LLM extendchangebodyalsogothisIn）。
 * @param {string[]} [opts.layers] needcallreturnOflayer，Defaultfour layers；`boundTaskId` decide task levelcanSeeproperty。
 * @param {object} [opts.rerank] Optionalvectormergecombinedevice（onlyworkUsed for experience / insight layer）。
 * @returns {{ layers: object[], flat: object[] }} layers fordividebucket，flat fornormalize + firstverifyafterOfcrosslayerhintseq。
 */
export function recallItems(opts = {}) {
  const {
    store = null,
    globalStore = null,
    entries = null,
    queries = [],
    layers = ['doc', 'symbol', 'experience', 'insight'],
    limit = 8,
    boundTaskId = null,
    rerank = null,
  } = opts
  const qs = (Array.isArray(queries) ? queries : [queries]).map((q) => String(q ?? '')).filter(Boolean)
  // experience/insighttwolayerusegodropshortlatinslicesegmentOfQuery（See `gatedQueryText`）；doc/symbol layerAndvectorEncodestilluseoriginalQuery。
  const qsLayers = qs.map(gatedQueryText)
  const want = new Set(layers)
  const idf = store && typeof store.getIdfCache === 'function' ? store.getIdfCache() : {}
  const buckets = []

  if (want.has('doc') || want.has('symbol')) {
    const pool = (entries || (store && typeof store.allEntries === 'function' ? store.allEntries() : []) || [])
      .filter((e) => e && (e.type === 'doc' || e.type === 'symbol') && want.has(e.type))
    // each layer own top-k（not Variable #2）：Oncecrosstypetake top-k willletdocumentputsymbolsqueezeoutresult——
    // 20 Itemshitdocument + 1 Itemshitsymbol、limit 8 timesymbollayerdirectlyinfolose。dividetypeeachtakeOnceagaindividebucket。
    for (const layer of ['doc', 'symbol']) {
      const layerPool = pool.filter((e) => e.type === layer)
      if (!layerPool.length) continue
      const scored = rankEntriesStreaming(layerPool, qs, idf, limit)
      if (!scored.length) continue
      const hits = scored.map(({ entry, score }) => {
        const prior = layer === 'doc' ? normativePrior(entry) : LAYER_PRIORS.symbol
        return { item: entry, score, prior, weightedScore: score * prior }
      })
      hits.sort((a, b) => b.weightedScore - a.weightedScore)
      const top = hits[0].weightedScore || 1
      buckets.push({
        layer,
        prior: LAYER_PRIORS[layer],
        hits: hits.map((h) => ({ ...h, rel: h.weightedScore / top })),
      })
    }
  }

  if (want.has('experience')) {
    // experiencelayer notagainisnthtwoitems store：itthenis `kind:'experience'` Of insight，And insight layersame origin，
    // placewithtwoedgemustmutualrebuke（insight bucketexclude experience），OtherwisesameinnercontainwillinTwodividesectionInoutpresent。
    // `entries` givedonethenusegiveOf，not againby kind twotimesfilter。
    const expPool = entries !== null
      ? entries
      : visibleInsights({ store, globalStore, boundTaskId }).filter((it) => it.kind === 'experience')
    // Andinsight layershared `insightToEntry`：onceby v0.4 Of {problem,solution} hitdivide，and `save_lesson`
    // writeoutOf experience nonethisTwofield，BM25 documentbecomedonethree `undefined`，Queryforever 0 divide。
    // hitdivideuse entry，hitafteragainreplacereturnoriginalbeginItemsitem：renderAndrecordaccountneed problem / sourceFile / id。
    const byId = new Map(expPool.map((it) => [it?.id, it]))
    const expEntries = expPool.map((it) => (it && typeof it.type === 'string' ? it : insightToEntry(it)))
    // havevectortimeinfullamount BM25 sequpmergecombine（See fuseVectorHits），truncateputtomergecombineafter；NonevectortimeAndpurewordmethodperfieldConsistent。
    const ranked = rankEntriesMergedScored(expEntries, qsLayers, rerank ? expEntries.length : limit)
    if (ranked.length) {
      const fused = fuseVectorHits(ranked.map((r) => ({ item: r.entry, score: r.score, matched: r.matched })), qs, rerank)
      // gateinmergecombine**after**、perItemsjudge：getsemanticdivideOfexemptexempt，no getOfaccording tooldbyhitwordnumberfilter。
      const scored = matchedFloor(fused, qsLayers).slice(0, limit)
      const top = scored[0]?.score || 1
      if (scored.length) {
        buckets.push({
          layer: 'experience',
          prior: LAYER_PRIORS.experience,
          hits: scored.map(({ item, score, vector }) => ({
            item: byId.get(item?.insightId) || byId.get(item?.id) || item,
            score,
            vector,
            prior: LAYER_PRIORS.experience,
            weightedScore: score,
            rel: score / top,
          })),
        })
      }
    }
  }

  if (want.has('insight')) {
    const pool = entries !== null
      ? entries.filter((e) => e && e.type === 'insight' && e.kind !== 'experience')
      : visibleInsights({ store, globalStore, boundTaskId }).filter((it) => it.kind !== 'experience').map(insightToEntry)
    const ranked = rankEntriesMergedScored(pool, qsLayers, rerank ? pool.length : limit)
    // Andexperiencebucketsameorder：mergecombine → perItemsgate → truncate；firstgateaftermergewaitatfirstdeletedropwordmethodweakbutsemanticnearOfItemsitem。
    const scored = matchedFloor(fuseVectorHits(ranked.map((r) => ({ item: r.entry, score: r.score, matched: r.matched })), qs, rerank), qsLayers).slice(0, limit)
    const top = scored[0]?.score || 1
    if (scored.length) {
      buckets.push({
        layer: 'insight',
        prior: LAYER_PRIORS.insight,
        hits: scored.map(({ item, score, vector }) => ({ item, score, vector, prior: LAYER_PRIORS.insight, weightedScore: score, rel: score / top })),
      })
    }
  }

  const flat = buckets
    .flatMap((b) => b.hits.map((h) => ({ ...h, layer: b.layer, layerPrior: b.prior, hint: h.rel * b.prior })))
    .sort((a, b) => b.hint - a.hint)
    .slice(0, limit)
  return { layers: buckets, flat }
}
