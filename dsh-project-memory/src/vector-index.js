// experience/insight layerOfOptionalvectorIndex（leanvec）：persist + perItemsinvalid + gracefulDowngrade。
// onlyintwo layers do：pool small（MeasuredReal store ≤103 Items）；doc/symbol is 10⁴ magnitude
// （certainreal TS repoLibrary 15.6k Itemsitem），eachQueryfullamountEncodeneed 60s，continuepurewordmethod。
// invalidtwolevel：Modelfingerprint（wordTablehash + Tablebytenumber）changedonefullamount rebuild；ItemsitemtextthishashchangedoneonlyrepeatcalculateoneRow。
// Downgrade：leanvec not canuse / Fileslossbad / embed throwdifferentconstant → Return null Orempty Map，callsidefall backpurewordmethod。
import { createHash } from 'node:crypto'
import { UNTITLED_TITLE, titleOf } from './util/insight-fields.js'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { writeJsonAtomic } from './util/fs.js'

const FILE = 'vectors.json'
const VERSION = 1
const DIM = 256

/**
 * ItemsitemUsed forEncodeOftextthis：onlytaketitle（experienceItemsitemtake problem）。Measuredtitlechangebodyandcollect hit@10 94%，
 * addup 300 charsummaryonly 89%——longtextthisinequalValuepooltransformdownbysparsereleasetowardcorpusequalValue。
 * fallback chainAnd `normalizeInsight` shared `titleOf`：WritepathtakeOfisnormalizeofbeforeOf raw，onlyrecognize title
 * willletQuerytextthischangebecomeemptystring，wholeItemsvectordedupsilentinvalid；IndexsideEncodeOfiswrite diskafterOf title，twoedgesame originonlycancompare。
 */
export function vectorText(it) {
  const title = titleOf(it)
  // occupypossymbolnotinnercontain：EncodeitwaitatletallNonetitleItemsitemcommonsharesamevectortextthis（otherthis cos=1）。
  return title === UNTITLED_TITLE ? '' : title
}

const hashOf = (text) => createHash('sha256').update(String(text)).digest('hex').slice(0, 16)
const keyOf = (it) => (it?.insightId ?? it?.id ?? null)

/**
 * leanvec OfModelfingerprint：wordTableinnercontain sha256 + vectorTablebytenumber。wordTabledecide token id、vectorTablebysame
 * id queuelayout，taskonechangetransformallmustletoldvectorworkwaste。Tablefulltexthashneed ~0.2s，AndsavedownOf 0.4s mutualresist，
 * placewithuse"innercontainhash + bytenumber"nearsimilar；extremerareSeeOfleakjudgedayafteragainEncryptrealfingerprint。
 * @returns {string|null} null = thisdirectorynotonecopycanuseOf leanvec
 */
export function leanvecFingerprint(modelDir) {
  if (!modelDir) return null
  const tj = join(modelDir, 'dist', 'leanvec.tokenizer.json')
  const tb = join(modelDir, 'dist', 'leanvec.f32')
  if (!existsSync(tj) || !existsSync(tb)) return null
  const h = createHash('sha256').update(readFileSync(tj)).digest('hex').slice(0, 16)
  return `l1:${h}:${statSync(tb).size}`
}

/** fromDiskreadreturnoldIndex；Any exceptionallwhenbecome"none"，absolutenot throw。 */
function readSaved(file) {
  try {
    const doc = JSON.parse(readFileSync(file, 'utf8'))
    if (doc?.version !== VERSION || typeof doc.blob !== 'string' || !Array.isArray(doc.ids) || !Array.isArray(doc.hashes)) return null
    const buf = Buffer.from(doc.blob, 'base64')
    // repeatsystemOnceget byteOffset=0 andpairalignedOfnewslowrush：Buffer.from(base64) Ofdownlayer ArrayBuffer cancannot 4 bytepairaligned，directly new Float32Array willthrow。
    const u8 = new Uint8Array(buf)
    const all = new Float32Array(u8.buffer, 0, Math.floor(u8.byteLength / 4))
    const map = new Map()
    for (let i = 0; i < doc.ids.length; i++) {
      const off = i * DIM
      if (off + DIM > all.length) break
      map.set(doc.ids[i], { v: all.subarray(off, off + DIM), h: String(doc.hashes[i] ?? '') })
    }
    return { model: doc.model, dim: doc.dim, map, all }
  } catch {
    return null
  }
}

/**
 * Open（Ornewbuild）vectorIndex。
 * @param {object} o
 * @param {string|null} o.dir persistdirectory（throughconstantisitemitem store directory）；null → onlyinMemoryIn
 * @param {object[]} o.items needbuildIndexOfItemsitem（experience + insighttwolayercombineonecopy，id mutualnot Conflict）
 * @param {(text: string) => Float32Array|null} o.embed leanvec OfEncodefuncnumber
 * @param {string} o.model Modelfingerprint（See {@link leanvecFingerprint}）
 * @returns {{score: Function, flush: Function, stats: object}|null} null = not canuse → callsidefall backpurewordmethod
 */
export function openVectorIndex({ dir = null, items = [], embed, model, dim = DIM } = {}) {
  if (typeof embed !== 'function' || !model || dim !== DIM) return null
  const file = dir ? join(dir, FILE) : null
  const saved = file ? readSaved(file) : null
  const usable = saved && saved.model === model && saved.dim === dim ? saved : null
  const entryMap = new Map() // key -> { v: Float32Array, h: string }
  let reused = 0
  let computed = 0
  let dirty = false
  /**
   * thisProcessinnerbydeletedropOf id：`forget()` ofafter immediatelymakecallsidestilltakewearingoldItemsitemColumnTable，alsocannotreEncodewritereturn
   * （longresidentProcessIn store cancanstillholdhavealreadydeleteItemsitemOfrefuse；"deletedonealsoactivepasscome"comparenot deletemoredifficultqueuequery）。
   */
  const dropped = new Set()

  const ensure = (it) => {
    const key = keyOf(it)
    if (!key || dropped.has(key)) return null
    const text = vectorText(it)
    if (!text) return null
    const h = hashOf(text)
    const prev = usable?.map.get(key)
    if (prev && prev.h === h) {
      if (!entryMap.has(key)) { entryMap.set(key, prev); reused++ }
      return prev.v
    }
    if (entryMap.has(key) && entryMap.get(key).h === h) return entryMap.get(key).v
    let v = null
    try { v = embed(text) } catch { v = null }
    if (!v) return null
    entryMap.set(key, { v, h })
    computed++
    dirty = true
    return v
  }

  /**
   * persist（onlyinhavechangetransformtimewrite；Failnot affectthistimesRun）。⚠ not builddirectory：This isCacheWrite，`score()`
   * inreadpathuptuneit，`mkdirSync(recursive)` willin"passed wrong root"timeatarbitrarycanwritepositioncreate
   * `<root>/.dsh-project-memory`，positiveisneedneed"rootexistsproperty"guardrailOforiginalcause；directoryinWritesideearlyAlready exists。
   */
  const flush = () => {
    if (!dirty || !file) return false
    try {
      if (!existsSync(dirname(file))) return false
      const keys = [...entryMap.keys()]
      const all = new Float32Array(keys.length * dim)
      const hashes = []
      keys.forEach((k, i) => { all.set(entryMap.get(k).v, i * dim); hashes.push(entryMap.get(k).h) })
      writeJsonAtomic(file, {
        version: VERSION, model, dim, ids: keys, hashes,
        blob: Buffer.from(all.buffer, all.byteOffset, all.byteLength).toString('base64'),
      })
      dirty = false
      return true
    } catch {
      return false // disk not writable etc：still usable this time，just need to recalculate next time
    }
  }

  /**
   * fromIndexInremoveifdryRow（`forget` aftercall）。not needneedLoadModel，alsostandimmediatelywrite disk：Deletepromiseis
   * "truedelete"，andvectorRowistitleOf 256 maintainequalValuepooltransform，keepwearingthennottruedelete。
   * @param {string[]} ids
   * @returns {number} realboundaryremoveOfRownumber
   */
  const forget = (ids) => {
    let n = 0
    for (const id of ids || []) {
      if (!id) continue
      // two placesall mustdelete：`usable` isOpentimeOfsnapshot，`ensure()` fromitrepeatuseoldRow；onlydelete entryMap Ofwordsdowntimes score willrepeatactive。
      let hit = false
      if (usable?.map?.delete(id)) hit = true
      if (entryMap.delete(id)) hit = true
      if (hit) { n++; dirty = true; dropped.add(id) }
    }
    if (n) flush()
    return n
  }

  /**
   * And auto-inject / recall TwoconnectseamagreefixOfsameSign：Return Map<id, cos>。
   * QueryNonemethodEncode、OrItemsitemNonetextthis/Nonevector → thatItemsnot into Map（callsideevidencethisDowngrade，not when 0 dividepenaltyit）；
   * sametimeuse `insightId` And `id` logrecord，compatiblecontaintwolayereachOf id agreefix。
   */  const score = (q, cands) => {
    const out = new Map()
    let qv = null
    try { qv = embed(typeof q === 'string' ? q : String(q ?? '')) } catch { qv = null }
    if (!qv) return out
    for (const it of cands || []) {
      const v = ensure(it)
      if (!v) continue
      let s = 0
      for (let i = 0; i < dim; i++) s += qv[i] * v[i]
      const key = keyOf(it)
      out.set(key, s)
      if (it?.id && it.id !== key) out.set(it.id, s)
    }
    flush()
    return out
  }

  // firsttimesOpentimeputgivefixItemsitemfullpartpairaligned（repeatuseoldRow / patchcalculatemissingRow）andstandimmediatelywrite disk：0.4s OfBuildbecomethis
  // mustinthistimesSessionstoredowncome。（mustplace in flush defineafter：const arrowheadfuncnumbermentionbeforecallwill TDZ。）
  for (const it of items) ensure(it)
  flush()

  return {
    score,
    flush,
    forget,
    stats: {
      file, model, dim,
      persisted: entryMap.size,
      reusedFirstOpen: reused,
      computedFirstOpen: computed,
      loadedFromDisk: Boolean(usable),
    },
  }
}

/**
 * fromTwo store receivecollectneedbuildIndexOfItemsitem：insight layer（itemitem + Global）。Andhintchannel/callreturnseeOfpoolitemsame origin；
 * archiveItemsitemnot into（not willbycallreturn）。`kind:'experience'` Of insight alsoinInsurface，statisticsonestorageafternot againhaventhtwoitemspoolitem。
 */
export function vectorItemsFrom(store, globalStore) {
  const out = []
  try { if (typeof store?.insightItems === 'function') out.push(...store.insightItems()) } catch { /* store shape not guaranteed */ }
  try { if (typeof globalStore?.items === 'function') out.push(...globalStore.items()) } catch { /* same as above */ }
  return out.filter((it) => it && !it.archived)
}

/** leanvec RuntimeonlyinProcessinnerLoadOnce（77 MB Table + wordTableIndex Map，Load ~90ms、constantresident ~120MB）。 */
let runtimeCache = null
/**
 * same `(dir, fingerprint)` OfConcurrencyfirsttimesLoadonlydoOnce：noneittimeTwocalleach load Once，
 * afterCompleteOfputbeforeone `close()`，andbeforeonealreadyputclosePackageold `lv` OfIndexputinto `indexCache`，
 * thusafterOfvectordivideforeverisempty Map straighttoProcessRestart。coldstartOf injection AndWritededupwillcollisionup。
 */
const runtimeLoading = new Map()
/** vectorIndexby (storeDir, Runtime key) Cache；Itemsitemadd deletechangeby `score()` InOfperItemspairalignedlazyHandle。 */
const indexCache = new Map()
/**
 * "Parsedirectory + Modelfingerprint"OfProcessinnermemory：`leanvecFingerprint()` need sha256 onecopy 1.94MB wordTable（~10ms），
 * and `createVectorRerank` eachoneStepsInjectedallwillcall——not CachetheniseachStepswhitepay 10ms。
 * Keytake"Explicitly configureset + EnvironmentVariable"OfComposite：twopersonallno changethenneed notrepeatcalculate。
 */
const resolveCache = new Map()

/**
 * Parse leanvec directory：Explicitly configureset > EnvironmentVariable `DSH_LEANVEC_DIR` > asOptionalDependency。
 * threepersonalltakenot reach → null（callsidefall backpurewordmethod，This isnormalpathnotError）。
 */
async function resolveLeanvecDir(explicit) {
  const cand = []
  if (typeof explicit === 'string' && explicit) cand.push(explicit)
  if (typeof process.env.DSH_LEANVEC_DIR === 'string' && process.env.DSH_LEANVEC_DIR) cand.push(process.env.DSH_LEANVEC_DIR)
  try {
    const { createRequire } = await import('node:module')
    const req = createRequire(import.meta.url)
    try { cand.push(dirname(req.resolve('leanvec/package.json'))) } catch { cand.push(dirname(dirname(req.resolve('leanvec')))) }
  } catch {
    // notInstall leanvec：**normal**，notthereforeobstacle——OptionalDependencyOfmeaningtheninthisIn
  }
  for (const d of cand) if (leanvecFingerprint(d)) return d
  return null
}

/**
 * ParsecurrentcanuseOf leanvec directory（not LoadModel，onlydo memo passOfParse + fingerprint）。
 * give `pm_stats` thisclass"onlythinkknowopenno open"Ofcallsideuse。
 * @returns {Promise<{dir: string|null, fingerprint: string|null}>}
 */
export async function resolveVectorLayer(vectorDir = null) {
  const rk = `${typeof vectorDir === 'string' ? vectorDir : ''}\u0000${process.env.DSH_LEANVEC_DIR ?? ''}`
  let resolved = resolveCache.get(rk)
  if (resolved === undefined) {
    const dir = await resolveLeanvecDir(vectorDir)
    resolved = { dir, fingerprint: dir ? leanvecFingerprint(dir) : null }
    resolveCache.set(rk, resolved) // record even if not installed：avoid repeat every step resolve of IO
  }
  return resolved
}

/**
 * Parsedirectory + LoadRuntime + Open（Orrepeatuse）Index。Does not contain alpha——repeatqueueAndWritesidededupsharedthislayer，
 * `alpha` onlybelong tobeforeperson（sortweightnot thatcontroldedupisnowork）。
 * @returns {Promise<{index: object, fingerprint: string, dir: string}|null>}
 */
async function openEngine({ storeDir = null, items = [], vectorDir = null } = {}) {
  const { dir, fingerprint } = await resolveVectorLayer(vectorDir)
  if (!dir || !fingerprint) return null
  try {
    const runtimeKey = `${dir}\u0000${fingerprint}`
    let runtime = runtimeCache?.key === runtimeKey ? runtimeCache : null
    if (!runtime) {
      let pending = runtimeLoading.get(runtimeKey)
      if (!pending) {
        pending = (async () => {
          const mod = await import(pathToFileURL(join(dir, 'src', 'embed.mjs')).href)
          const lv = mod.loadLeanvec({
            table: join(dir, 'dist', 'leanvec.f32'),
            tokenizer: join(dir, 'dist', 'leanvec.tokenizer.json'),
            // 8 MB ≈ 8,000 Row：firsttimesbuildIndexneedconnectcontinueEncodeuphundredItems，CachecanputwithmachinereadspreadflatbecomeOnce。Querysidenot relyit。
            cacheBytes: 8 * 1024 * 1024,
          })
          return { key: runtimeKey, dir, fingerprint, lv }
        })()
        runtimeLoading.set(runtimeKey, pending)
      }
      try {
        runtime = await pending
      } finally {
        runtimeLoading.delete(runtimeKey)
      }
      if (runtimeCache?.key !== runtimeKey) {
        const previous = runtimeCache
        runtimeCache = runtime
        if (previous && previous !== runtime) {
          // oldRuntimeupOfIndexoneruleworkwaste：closePackageInOf `lv` horseupwillby close()，keepwearingonlywillsilentReturnemptyvectordivide。
          // firstclearCache，againclose fd（Windows up pnpm Replace node_modules needneedthis close）。
          for (const [ck, entry] of indexCache) if (entry.runtime === previous) indexCache.delete(ck)
          try { previous.lv.close?.() } catch { /* old version does not have close() */ }
        }
      }
    }
    // key InwithRuntimedirectory：sameModelfromTwopathLoadtime，cannottakeonecopy index Of embed closePackageServiceotheroneRuntime。
    const ck = `${storeDir ?? ''}\u0000${runtimeKey}`
    // Indexby (storeDir, Runtime) Cache；Itemsitemadd deletechangeby score() InOfperItemspairalignedlazyHandle，not needneedby items Signrebuild。
    let entry = indexCache.get(ck)
    if (!entry) {
      const index = openVectorIndex({ dir: storeDir, items, embed: (t) => runtime.lv.embed(t), model: fingerprint })
      if (!index) return null
      entry = { index, runtime }
      indexCache.set(ck, entry)
    }
    return { index: entry.index, fingerprint, dir }
  } catch {
    return null // any exception degradestopure lexical，never because optionalofvector layer makes recall fail
  }
}

/**
 * constructgive `recallItems` / `buildInjection` useOf rerank。leanvec not canuse → null；
 * installdonethenhavevector、not installedthenpurewordmethod，differenceonlyinsort：gateAndReturnItemsnumberallunchanged。
 * @param {string|null} [o.storeDir] persistposition（throughconstantisitemitem store directory）；null → onlyinMemoryIn
 * @param {object[]} [o.items] buildIndexOfItemsitem（See {@link vectorItemsFrom}）
 * @param {string|null} [o.vectorDir] leanvec directory（Explicitly configuresetpriority）
 * @param {number} [o.alpha] mergecombineweight；Measured 0.5 insmall k upmostexcellent
 * @param {number} [o.itemMin] cosinedownlimit（Experimental）；[o.speakMin] channellevelsemanticrescuethresholdValue（Experimental，not setrulenot Enable）
 * @returns {Promise<{score: Function, alpha: number, itemMin?: number, speakMin?: number, stats: object}|null>}
 */
export async function createVectorRerank({ storeDir = null, items = [], vectorDir = null, alpha = 0.5, itemMin, speakMin } = {}) {
  // forceClose：`vectorDir: 'off'`（Or alpha=0）oneruleReturn null，connectModelallnot Load——Testfixedbaseline、
  // lineupqueuequery"isnotvector layercauseOf"all mustrelyit。
  if (typeof vectorDir === 'string' && vectorDir.trim().toLowerCase() === 'off') return null
  if (alpha === 0) return null
  const eng = await openEngine({ storeDir, items, vectorDir })
  if (!eng) return null
  const a = typeof alpha === 'number' && alpha >= 0 && alpha <= 1 ? alpha : 0.5
  // `itemMin` / `speakMin` onlyExplicitly configuresettimeonlyintoReturnValue：No publishable default values，not setimmediatelywholesegmentlogicnot Execute。
  const out = { score: eng.index.score, alpha: a, stats: eng.index.stats }
  if (typeof itemMin === 'number' && Number.isFinite(itemMin)) out.itemMin = itemMin
  if (typeof speakMin === 'number' && Number.isFinite(speakMin)) out.speakMin = speakMin
  return out
}

/**
 * Writeside（nearrepeatrepeatchecktest）useOfcosinehitdividedevice。leanvec not canuse / Explicitclosedrop → null。
 * And `createVectorRerank` deliberatedivideopen：`vectorAlpha` issortweight，setbecome 0 not thatconnectwithclosedropWritededup
 * （old implementationrepeatusesameonefuncnumber，put 0.9 Auto-merge / 0.7 Near-neighbor hintonestartsilentstopdrop）。switchis `vectorDedup`。
 * @returns {Promise<((text: string, items: object[]) => Map<string, number>)|null>}
 */
export async function createVectorCosine({ storeDir = null, items = [], vectorDir = null, dedup = true } = {}) {
  if (dedup === false) return null
  if (typeof vectorDir === 'string' && vectorDir.trim().toLowerCase() === 'off') return null
  const eng = await openEngine({ storeDir, items, vectorDir })
  if (!eng) return null
  return (text, cands) => eng.index.score(text, cands)
}

/**
 * DeleteifdryItemsitemOfvectorRow（`forget` aftercall）。not LoadModel：onlyreadFiles、Filter id、originalitemrepeatwrite，
 * andSynccleardropProcessinnerCacheIndexInOfsamenameRow（Otherwisedowntimes flush willputitwritereturngo）。
 * @param {{dir: string|null, ids: string[]}} o
 * @returns {number} removeOfRownumber（exhaustforceandfor，absolutenot throw）
 */
export function forgetVectorRows({ dir = null, ids = [] } = {}) {
  const want = new Set((ids || []).filter(Boolean))
  if (!dir || !want.size) return 0
  let n = 0
  // ① ProcessinnerCache：by storeDir prefixfindpairshouldOfIndex（one store onegeneralonlyonecopy）
  for (const [ck, entry] of indexCache) {
    if (!ck.startsWith(`${dir}\u0000`)) continue
    if (entry?.index && typeof entry.index.forget === 'function') n += entry.index.forget([...want])
  }
  // ② Disk：FilesmaybeotherOfProcesswriteOf，Singleuniqueagainclearonetimes（idempotent）
  const file = join(dir, FILE)
  try {
    if (!existsSync(file)) return n
    const doc = JSON.parse(readFileSync(file, 'utf8'))
    if (!doc || !Array.isArray(doc.ids) || typeof doc.blob !== 'string') return n
    const keep = []
    for (let i = 0; i < doc.ids.length; i++) if (!want.has(doc.ids[i])) keep.push(i)
    if (keep.length === doc.ids.length) return n
    const buf = Buffer.from(doc.blob, 'base64')
    const u8 = new Uint8Array(buf)
    const stride = Number.isInteger(doc.dim) && doc.dim > 0 ? doc.dim : DIM
    const all = new Float32Array(u8.buffer, 0, Math.floor(u8.byteLength / 4))
    const next = new Float32Array(keep.length * stride)
    keep.forEach((src, i) => next.set(all.subarray(src * stride, src * stride + stride), i * stride))
    writeJsonAtomic(file, {
      ...doc,
      ids: keep.map((i) => doc.ids[i]),
      hashes: keep.map((i) => doc.hashes?.[i] ?? ''),
      blob: Buffer.from(next.buffer, next.byteOffset, next.byteLength).toString('base64'),
    })
    n = Math.max(n, doc.ids.length - keep.length)
  } catch {
    // lossbad/not canwrite：DeletepromiseonlypairItemsitemthisbodyResponsible，vectorCachebrokenwillindowntimesrebuild
  }
  return n
}

/**
 * IndexStatesummary（not LoadModel）：give `pm_stats` useOfcanviewtestamount——Rownumber、oldoldRow
 * （FilesInhave、store Inalreadynone）、bodyaccumulate、ModelfingerprintAndwrite disktime。
 */
export function vectorIndexSummary({ dir = null, items = [] } = {}) {
  const live = new Set((items || []).map((it) => (it?.insightId ?? it?.id)).filter(Boolean))
  const summary = { file: dir ? join(dir, FILE) : null, rows: 0, live: live.size, stale: 0, bytes: 0, updatedAt: null, model: null }
  if (!dir) return summary
  try {
    const st = statSync(summary.file)
    summary.bytes = st.size
    summary.updatedAt = st.mtime.toISOString()
    const doc = JSON.parse(readFileSync(summary.file, 'utf8'))
    summary.model = typeof doc?.model === 'string' ? doc.model : null
    for (const id of Array.isArray(doc?.ids) ? doc.ids : []) {
      summary.rows++
      if (!live.has(id)) summary.stale++
    }
  } catch {
    // none/baddone：rows=0，uplayerevidencethissay"stillnotbuildstand"
  }
  return summary
}
