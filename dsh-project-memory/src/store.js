import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { tokenizeRaw, makeSearchText } from './util/search.js'
import { LOCK_RETRY_DELAYS, acquireDirLock, ensureSelfIgnoreDir, readJsonFile, storeKey, unlinkWithRetry, writeJsonAtomic } from './util/fs.js'
import { debugPersistence } from './util/persist.js'
import { trackDirty, untrackDirty } from './util/flush.js'
import { backfillDerivedTriggers } from './readiness.js'
import { isRecord, isoMs, newerIso } from './util/value.js'
import { mergeById, trackIdChanges } from './util/merge-by-id.js'
import { recencyMs } from './util/task-view.js'

const FORMAT_FILE = 'format.json'
const INDEX_FILE = 'index.json'
const ENTRIES_FILE = 'entries.json'
const EXPERIENCE_FILE = 'experience.json'
const TASKS_FILE = 'tasks.json'
const BINDING_FILE = 'binding.json'
const WATCH_FILE = 'watch.json'
const INSIGHTS_FILE = 'insights.json'
const SHARDS_DIR = 'shards'
/** ≤0.5.10 Of TS enhanced resultCachedirectory；0.5.11 deprecate and self-healCleanup。 */
const LEGACY_TYPE_CACHE_DIR = 'type-cache'
/**
 * empty team anchorOfrecycle period。teamanchor mirrorHostTask，but"empty shell"（noneanyTasklevel memory）onlyisWriteby
 * dedup/left after promoteOftraces：HostOfDeleteEventnot onedefinitely reacheachProcess（lead offline、teamPluginUninstall），
 * exceedthistime、nonebind、alsononememory，thenrecycle；havememoryOfanchoronerulekeepkeep（thatisknowrecognize，notmirrorlikegarbage）。
 */
const STALE_TEAM_ANCHOR_MS = 30 * 24 * 60 * 60 * 1000

const storeCache = new Map()
/**
 * `storeKey(ParseafterOfdirectory)` → `storeCache` InrealboundarymakeuseOfKey。Windows/macOS OfFilessystemlargesmallwritenot sensitive：
 * `D:\proj\.dsh-project-memory` And `d:\PROJ\.DSH-PROJECT-MEMORY` issameonedirectory，butCharsstringDifferent。
 * nonethislayerothernamethenwillgivesameoneobjectreason store buildtwocopyrealexample——double copyMemory，andoneedgenotwrite diskOfItemsitemotheroneedgelooknot See
 * （`load()` isfromdiskupreadOf）。CacheKeythisbodystillkeephold"realParsepath"form：itwilloutpresentinalerttextcaseanddiagnoseiooutIn，
 * statisticsonechangebecomesmallwritewillletthissomeiooutAndUserseeOfpathnot Consistent。
 */
const storeCacheAlias = new Map()
/** SinglerealexampleexceedbudgetOfalertonlyhitOnce（key = ParseafterOf store directory）。 */
const warnedOverBudget = new Set()
/** Itemsitemnumberuplimit（fallback）。 */
const STORE_CACHE_MAX = 32
/**
 * resident keepMemoryOfbudgetuplimit。SingleitemslargerepoLibrary store Measuredresident keep 68MB（`load()` after）～110MB（materialize
 * `searchText` + buildIndexafter），32 itemsthenisfew GB。portpathSee `_estimateResidentBytes`。
 */
let STORE_CACHE_MAX_BYTES = 256 * 1024 * 1024
/** eachround save mostmultiplepatchwritemultiplefewitemswaitcompressrealOfolddivideslice（Bounded，avoidupgradelevelafterOncerepeatwritewholeLibrary）。 */
const COMPACT_BATCH = 200

/** ParseafterOfrealdirectory + itinCacheInOfKey（largesmallwriteothernamehittimeis**firstinsertenter**Ofthatcopywritemethod）。 */
function cacheKeyFor(dir) {
  const resolved = path.resolve(dir)
  return { resolved, key: storeCacheAlias.get(storeKey(resolved)) ?? resolved }
}

/**
 * oneValueOfresident keepbyte：shapeopeneliminate + CharsstringOf**Encodebytenumber**。use `Buffer.byteLength()` Rather than
 * `String.length`：UTF-8 pair CJK biashigh（3 byte vs Memory 2 byte），pair ASCII precisesure，Measuredtwoend ±13%。
 * recursivereturnusedeepdegreeuplimitRather than `Set` goloop：pairimagechartfrom `JSON.parse` thisthenNoneloop，andfast ~30%
 * （70119 ItemsitemMeasured 36ms vs 52ms）。
 */
const RESIDENT_OBJ_BYTES = 60
const RESIDENT_ARR_BYTES = 40
const RESIDENT_KEY_BYTES = 40
const RESIDENT_STR_BYTES = 16
const RESIDENT_MAX_DEPTH = 8

/**
 * precisesurecalculateamountOfVersionpoke：entries buildbecome + `searchText` materializeState + assistcollectcombineinnercontain，threemaintainmissingonenot can。
 */
function residentStampOf(store) {
  return `${store._entriesVersion}:${store._materializeVersion}:${store._auxVersion}`
}

/**
 * precisesurecalculateamountOf**Triggerupper bound**：textthisCharsnumber × 4 + skeletonconstantnumber。precisesurecalculateamountneedtimeshistoryfullLibraryCharsstring（80k Itemsitem
 * Measured ~40ms），andmultiplenumberLoadaway 256MB budgetfar、peroutnot cancansendgenerate，placewithfirstcalculateupper bound。
 * systemnumbertakekeepguard：rathercanmultiplegoOnceprecisesurecalculateamountalsocannotputbudgetcalculateloose（realcorpusupper bound/precisesureValue 1.16~1.74×）。
 * twoItemsleg：`_textChars`（entries，Replacestyletiredcalculate）And `auxCharsOf()`（assistcollectcombine，`load()` afterstillwillwritelarge）。
 */
const RESIDENT_BOUND_PER_CHAR = 4
const RESIDENT_SKELETON_BYTES = 1024

function residentBoundBytes(store) {
  const stamp = residentStampOf(store)
  if (store._residentStamp === stamp) return store._residentBytes
  return RESIDENT_SKELETON_BYTES + (store._textChars + auxCharsOf(store)) * RESIDENT_BOUND_PER_CHAR
}

/**
 * writepathOftextthisamountestimatecalculate（onlyUsed forupper bound）：`searchText` + not initsinnerOffield + eachItemsOfKey/JSON openeliminate；
 * alreadyin `searchText` InOffieldnot double count。
 */
function entryTextChars(entries) {
  let sum = 0
  for (const entry of entries) {
    sum += 160
    sum += (entry.searchText || '').length
    sum += (entry.text || '').length
    sum += (entry.id || '').length + (entry.relPath || '').length
  }
  return sum
}

/** onlyprovideTestAndmarkfix：upper boundportpath（must ≥ `_estimateResidentBytes`，Otherwisebytebudgetwillbycalculateloose）。 */
export function _residentBoundBytesForTest(store) {
  return residentBoundBytes(store)
}

/**
 * resident keepamountOfpairimagecharttimeshistory。precisesureportpathAndupper boundportpath**sharedthiscopy**，avoidtwocopyimplementdrift。
 * `charsOnly` fortruetimeonlytake `length` Charsnumber，isSecurityOfupper bound：×4 afterstill ≥ UTF-8 truebytenumber
 * （one UTF-16 codeelementmostmultiple 3 byte，Proxypair 2 codeelement / 4 byte）。
 */
function residentSizeOf(value, charsOnly, depth = 0) {
  if (depth > RESIDENT_MAX_DEPTH) return 0
  const type = typeof value
  if (type === 'string') return RESIDENT_STR_BYTES + (charsOnly ? value.length : Buffer.byteLength(value))
  if (type === 'number' || type === 'bigint') return 16
  if (type === 'boolean' || value === null) return 8
  if (Array.isArray(value)) {
    let sum = RESIDENT_ARR_BYTES
    for (const item of value) sum += 8 + residentSizeOf(item, charsOnly, depth + 1)
    return sum
  }
  if (type === 'object') {
    let sum = RESIDENT_OBJ_BYTES
    for (const key in value) sum += RESIDENT_KEY_BYTES + residentSizeOf(value[key], charsOnly, depth + 1)
    return sum
  }
  return 0
}

/** precisesureportpath：MemoryInkeepdownOfpairimagechart，bytruebytenumber（`_estimateResidentBytes` use）。 */
function residentBytesOf(value) {
  return residentSizeOf(value, false, 0)
}

/**
 * upper boundportpath：onlynumberChars（`auxCharsOf` use）。assistcollectcombineItemsitemnumbersmall，pernoderequestandOfcostcanignore；
 * entries havefewten thousandItems，stillgoincreaseamountrecordaccountOf `_textChars`。
 */
function residentCharsOf(value) {
  return residentSizeOf(value, true, 0)
}

/**
 * assistcollectcombineOftextthisamount（upper boundportpath），by `_auxVersion` memorytransform。`_textChars` onlyfollow entries，
 * andassistcollectcombinein `load()` afterstillwillbywritelarge，not intoupper boundthenwillinalreadyexceedbudgettimeskippasscalculateamountAndperout
 * （MeasuredSingle store upper bound 1024 B、realboundary 19.08 MB）。`evictStoreCache` pairwholeitemsCacheper store
 * requestand，not memorytransformwaitateachtimescoldLoadrepeatcalculateonetimes。
 */
function auxCharsOf(store) {
  if (store._auxStamp === store._auxVersion) return store._auxChars
  store._auxChars =
    residentCharsOf(store.insights) +
    residentCharsOf(store.tasks) +
    residentCharsOf(store.binding) +
    residentCharsOf(store.watchlist)
  store._auxStamp = store._auxVersion
  return store._auxChars
}

/**
 * Singleitems store Ofresident keepestimatecalculate：number**MemoryInkeepdownOfpairimagechart**，byVersionmemorytransform。not usereaddisktextthisamountreplacecalculate——
 * `searchText` needto `allEntries()` onlymaterialize，beforeafterestimateoutTwonumber（Measured 76MB → 107MB），andby
 * `withoutPersistedDerived` deletedropOffieldalsowillbycalculateintogo。`_entriesVersion` And `_materializeVersion`
 * allrefAndinvalid；Oncefullamounttimeshistory 70119 Itemsitem ~40ms，peroutalsowilltimeshistorywholeitemsCache，placewithmustmemorytransform。
 */
export function _estimateResidentBytes(store) {
  const stamp = residentStampOf(store)
  if (store._residentStamp !== stamp) {
    store._residentBytes =
      residentBytesOf(store.entries) +
      residentBytesOf(store.files) +
      residentBytesOf(store.tasks) +
      residentBytesOf(store.insights) +
      residentBytesOf(store.watchlist) +
      residentBytesOf(store.binding)
    store._residentStamp = stamp
  }
  return store._residentBytes
}

/** by LRU perout，straighttosametimefullsufficientItemsnumberAndbytebudget；justaddenterOf keepKey immediatelymakeexceedbudgetalsokeepkeep。 */
function evictStoreCache(keepKey) {
  // ItemsnumberexceeduplimitOrupper boundalreadyexceedbytebudgetonlydoprecisesurecalculateamount；widesurplustimeOncepairimagecharttimeshistoryallnot do。
  let exact = storeCache.size > STORE_CACHE_MAX
  if (!exact) {
    let bound = 0
    for (const store of storeCache.values()) bound += residentBoundBytes(store)
    exact = bound > STORE_CACHE_MAX_BYTES
  }
  let total = 0
  if (exact) for (const store of storeCache.values()) total += _estimateResidentBytes(store)
  while (storeCache.size > STORE_CACHE_MAX || (exact && total > STORE_CACHE_MAX_BYTES)) {
    const oldest = storeCache.keys().next().value
    if (oldest === undefined || oldest === keepKey) break
    if (exact) total -= _estimateResidentBytes(storeCache.get(oldest))
    // peroutbeforefirstwrite disk：Taskhotpoint/human infoinfodelaytoreturncombineEndonly flush，directlydiscardrealexamplewilldiscardnotwrite diskOfchangemore。
    const evicted = storeCache.get(oldest)
    if (evicted && evicted.hasDirty()) {
      try {
        evicted.save()
      } catch (err) {
        console.error(`[dsh-project-memory] evicted store save failed: ${err?.message || err}`)
      }
    }
    storeCache.delete(oldest)
    // othernamefollowwearingonestartdelete：keepwearingwillletdownOnce `load()` hitonealreadyviaNot existOfKey。
    storeCacheAlias.delete(storeKey(oldest))
  }
  // no doprecisesurecalculateamountthennot reportSinglerealexampleexceedbudget：trueexceedbudgettimedownOnceLoadwillgotothisInandsuch asrealalert。
  if (!exact) return
  // keepKey exemptexemptishaveintentOf（justLoadOf store mustimmediatelycanuse）；costisSinglerealexampleexceedbudgettimebudgetnot againis
  // upper bound，placewitheachthissampleOf store each root alertOnce。
  const kept = _estimateResidentBytes(storeCache.get(keepKey))
  if (kept > STORE_CACHE_MAX_BYTES && !warnedOverBudget.has(keepKey)) {
    warnedOverBudget.add(keepKey)
    console.error(
      `[dsh-project-memory] store ${keepKey} Singlerealexampleresident keepagree ${Math.round(kept / 1048576)}MB，` +
        `exceed storeCache budget ${Math.round(STORE_CACHE_MAX_BYTES / 1048576)}MB；` +
        'justLoadOf store not perout（haveintentexemptexempt），multiple root fieldscenedownother store willbymorefreqcomplexgroundperout。',
    )
  }
}

/** onlyprovideTest：temporarytimenarrowbytebudget（ReturnRestorefuncnumber），exemptgetTesttruegodivideconfig 256MB Charsstring。 */
export function _setStoreCacheBudgetForTest(bytes) {
  const previous = STORE_CACHE_MAX_BYTES
  STORE_CACHE_MAX_BYTES = bytes
  return () => {
    STORE_CACHE_MAX_BYTES = previous
  }
}

/** onlyprovideTest：currentCache key Of LRU order（mostoldinbefore）。 */
export function _storeCacheKeysForTest() {
  return [...storeCache.keys()]
}

/** onlyprovideTest：clearemptyProcessinner store Cache，letdownOnce load trueOfgoDisk。 */
export function _clearStoreCacheForTest() {
  storeCache.clear()
  storeCacheAlias.clear()
}

/** alreadythen"NonemethodMigrateOfold store"alertpassOfdirectory：avoideachtimes load() allbrushoneRow。 */
const migrationWarned = new Set()

/**
 * crossProcessTaskMergetimeOfFileshotpointandcollect：twosideeachtiredaddcalculatenumber，wholeItemsTasktwochooseonewillputotheronesidenewincreaseOfFilessilentRollback。
 * calculatenumbertake max（sameFilestwoedgeeachaddOncetimeNonemethoddistinguishRetryAndrealtwotimes，rathercanfewrecordnot canRollback），timetakemostnew。
 */
function mergeTaskFileState(a, b) {
  const meta = {}
  for (const task of [a, b]) {
    if (!task || !isRecord(task)) continue
    const src = isRecord(task.fileMeta) ? task.fileMeta : {}
    for (const rel of Array.isArray(task.files) ? task.files : []) {
      if (typeof rel !== 'string' || !rel) continue
      const prev = meta[rel] || { n: 0, writes: 0, reads: 0 }
      const cur = isRecord(src[rel]) ? src[rel] : {}
      const next = {
        ...prev,
        ...cur,
        n: Math.max(prev.n || 0, cur.n || 0),
        writes: Math.max(prev.writes || 0, cur.writes || 0),
        reads: Math.max(prev.reads || 0, cur.reads || 0),
      }
      // cannotfirst `...cur` againConditioncover：ConditionforfaketimekeepdownOfpositiveis cur Ofoldtime。timetakemostnewmustExplicitcalculatecalculate。
      const writeAt = newerIso(cur.lastWriteAt, prev.lastWriteAt) >= 0
        ? (cur.lastWriteAt || prev.lastWriteAt)
        : (prev.lastWriteAt || cur.lastWriteAt)
      const readAt = newerIso(cur.lastReadAt, prev.lastReadAt) >= 0
        ? (cur.lastReadAt || prev.lastReadAt)
        : (prev.lastReadAt || cur.lastReadAt)
      if (writeAt) next.lastWriteAt = writeAt
      else delete next.lastWriteAt
      if (readAt) next.lastReadAt = readAt
      else delete next.lastReadAt
      meta[rel] = next
    }
  }
  const files = Object.keys(meta).sort((x, y) => {
    const A = meta[x]
    const B = meta[y]
    const aw = A.lastWriteAt ? 1 : 0
    const bw = B.lastWriteAt ? 1 : 0
    if (aw !== bw) return bw - aw
    if (aw) return String(B.lastWriteAt).localeCompare(String(A.lastWriteAt))
    return String(B.lastReadAt || '').localeCompare(String(A.lastReadAt || ''))
  }).slice(0, 100)
  const trimmed = {}
  for (const rel of files) trimmed[rel] = meta[rel]
  return { files, fileMeta: trimmed }
}

/**
 * MergesameTaskintwocopysnapshotInOf `insights`：with**uptimeswrite diskOf id baseline**dothreesidejudge，baselinenone、
 * thisgroundhave → thisgroundnewincrease；baselinehave、thisgroundnone → thisgroundDelete（not repeatactive）；twoedgeallhave → `updatedAt` newpersonwin。
 * cannotonlybyTask `updatedAt` chooseoneside：TaskItemsitemWritenot  bump Tasktimepoke，willwholesegmentcoverotheroneedge。
 * @param {object} local
 * @param {object} disk
 * @param {Set<string>} base
 * @returns {object[]}
 */
function mergeTaskInsights(local, disk, base) {
  const localItems = Array.isArray(local?.insights) ? local.insights : []
  // threesidejudgefoldbecometwocopy id collectcombinehand overgive mergeById：baselinehave、thisgroundnone = thisgrounddeletedone（tombstone）；
  // thisgroundhave、baselinenone = thistimesnewbuild（Diskmissingtimeallowpatchwrite）；twoedgeallhavetimeby updatedAt takenew。
  const localIds = new Set(localItems.map((it) => it?.id).filter(Boolean))
  const baseIds = base || new Set()
  return mergeById({
    diskItems: Array.isArray(disk?.insights) ? disk.insights : [],
    localItems,
    deletedIds: new Set([...baseIds].filter((id) => !localIds.has(id))),
    createdIds: new Set([...localIds].filter((id) => !baseIds.has(id))),
  }) || []
}

/**
 * write diskOf entry Keep only**not canpushguideOffact**，threederivefieldforevernot writedisk：`linkedSymbols` iscrossentity
 * derive（takedecideatsymbolTablecurrentState，Readphaseby src/link.js solvecalculate），`searchText` isselfderive（onlyDependency
 * this entry，by `allEntries()` inMemoryInmaterialize），`typeSig` isenhancedeviceOfimplementfinesection。old store Of
 * thissomefieldLoadtimestripdrop，downtimeswritediskselfthencompressreal。
 */
const PERSISTED_DERIVED = ['linkedSymbols', 'searchText', 'typeSig']
const PERSISTED_DERIVED_SET = new Set(PERSISTED_DERIVED)

/** havenonederivefieldneedstrip。nonethengozerodivideconfigpath（absolutelargemultiplenumberItemsitem、AndallnewwriteOfdivideslice）。 */
function hasPersistedDerived(entry) {
  for (const key of PERSISTED_DERIVED) if (key in entry) return true
  return false
}

/**
 * by**nonderiveKeyrebuild**onepairimage。not use `delete`：Deleteattrpropertywillput entry pushinto V8 charclassicmodelstyle，
 * aftereachattrpropertyallchangebecomehashTableitem。thisrepoLibraryrealItemsitemshapeMeasured `delete` after 1196 B/Items、rebuildafter
 * 436 B/Items（20k Items / --expose-gc）。`undefined` ValueOfKeyneitherrepeatsystem（`typeSig` is enhancer
 * Ofimplementfinesection，JSON InthisthenNot exist）。
 */
function rebuildWithoutDerived(entry) {
  const out = {}
  for (const key of Object.keys(entry)) {
    if (PERSISTED_DERIVED_SET.has(key)) continue
    const value = entry[key]
    if (value === undefined) continue
    // JSON.parse canwithput `__proto__` changebecomeselfhaveattrproperty，andassignValuewillgochangePrototype —— Explicitdefine。
    if (key === '__proto__') Object.defineProperty(out, key, { value, enumerable: true, writable: true, configurable: true })
    else out[key] = value
  }
  return out
}

/**
 * ReturnDoes not containderivefieldOfItemsitem（Load/writediskshared）。nonederivefieldtime**originalpairimageReturn**（zerodivideconfighotpath），
 * havederivefieldtimerebuildandnot `delete`（avoid V8 charclassicmodelstyle）。LoadpathrepeatuseReturnValueimmediatelycan，writediskpath
 * cannotmoveMemorypairimage。
 */
function withoutPersistedDerived(entry) {
  if (!entry || typeof entry !== 'object') return entry
  if (!hasPersistedDerived(entry)) return entry
  return rebuildWithoutDerived(entry)
}

/** onlyprovideTest：Load/writediskpathOfstripawayimplement（MemoryshapebyTestuse --expose-gc degreeamount）。 */
export function _stripPersistedDerivedForTest(entry) {
  return withoutPersistedDerived(entry)
}

// readdiskcriteria（ENOENT / readFail / lossbadseparateaway）onlyin util/fs.js Of readJsonFile IndefineOnce；
// thisInonlyconnectthis store Oftwopiecedeputyworkuse：readErrorinto `_readErrors`（TriggeronlyreadDowngrade）AndreaddiskCharsnumbercalculateamount。
function loadJson(filePath, fallback, counter, errorSink) {
  return readJsonFile(filePath, fallback, {
    onReadError: (err) => {
      errorSink?.add(filePath)
      debugPersistence(`[dsh-project-memory] cannot read ${filePath}: ${err?.code || err?.message || err}`)
    },
    // onlyprovide `residentBoundBytes` judgeneednot needprecisesurecalculateamount。
    onChars: (chars) => { if (counter) counter.chars += chars },
  })
}

function shardRelPath(dir, rel) {
  return path.join(dir, SHARDS_DIR, createHash('sha256').update(rel).digest('hex') + '.json')
}

const BUCKET_TARGET_BYTES = 32 * 1024
const BUCKET_COUNT_MAX = 4096

/** itemmarksizebucketOfpath；`bucketCount` changetransformtimeIndexwillwholebodyrepeatqueue。 */
function bucketRelPath(dir, index) {
  return path.join(dir, SHARDS_DIR, `bucket-${String(index).padStart(5, '0')}.json`)
}

/** sourceFiles → uniquebucket：sha256(relPath) before 4 byte mod bucketCount。 */
function bucketIndexOf(rel, count) {
  if (count <= 1) return 0
  const digest = createHash('sha256').update(rel).digest()
  return digest.readUInt32BE(0) % count
}

function chooseBucketCount(bytes) {
  return Math.max(1, Math.min(BUCKET_COUNT_MAX, Math.ceil(bytes / BUCKET_TARGET_BYTES)))
}

/** fullamountrepeatqueuetimeOfbodyaccumulateestimatecalculate（onlyinMigrate/expandcontaintimerunOnce，not intooutdayconstant save）。 */
function estimateShardBytes(files, entries) {
  let total = 0
  for (const rel of Object.keys(files)) {
    total += 96 + rel.length + JSON.stringify(files[rel]).length
    total += JSON.stringify((entries[rel] || []).map(withoutPersistedDerived)).length
  }
  return total
}

/**
 * watch.json dedup：Windows/macOS up `D:\proj` And `d:\PROJ` issameoneobjectreasondirectory，CharsstringbutDifferent。
 * samedirectorywritetwoItemswilllet watch eachroundscantwotimes、`watch_repo({watch:false})` alsoonlydeletedropitsmidoneItems（otheroneItems
 * downtimesstartalsorepeatactive）。keepkeepnthOnceoutpresentOfwritemethod（UserseeOfformunchanged）。
 * @param {unknown} list
 * @returns {string[]}
 */
function dedupeWatchRoots(list) {
  const seen = new Set()
  const out = []
  for (const root of Array.isArray(list) ? list : []) {
    if (typeof root !== 'string' || !root) continue
    const key = storeKey(root)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(root)
  }
  return out
}

/** numberItemsitembut**not **materialize searchText：stats/overview onlyreportnumberamount，not thatforOncestatisticscalculateputwholeLibraryretrievetextthisbuildoutcome。 */
function countEntries(store) {
  let n = 0
  const entries = store?.entries
  if (!entries || typeof entries !== 'object') return n
  for (const list of Object.values(entries)) if (Array.isArray(list)) n += list.length
  return n
}

export class ProjectMemoryStore {
  constructor(memoryDir) {
    this.dir = memoryDir
    this.files = {}
    this.entries = {}
    this.experience = []
    this.insights = { version: 1, migratedAt: null, items: [] }
    this.tasks = []
    this.binding = {}
    this.watchlist = []
    this._dirtyShards = new Set()
    this._removedShards = new Set()
    /** divideslicelayout：v3 = itemmarksizehashbucket；v2 = oneFilesone shard（Migratephase）。 */
    this._layout = 'v3'
    this._bucketCount = 0
    this._bucketSize = BUCKET_TARGET_BYTES
    this._needsShardRewrite = false
    this._formatDoc = null
    this._formatDirty = false
    /** non ENOENT readFail：wholeLibrarysetonlyread，any save allnot write，avoidput“readnot reach”whenemptyLibrarycover。 */
    this._readErrors = new Set()
    this._readOnly = false
    this._readOnlyWarned = false
    /** distanceuptimesbucketnumbercheckstandardtiredcalculateOf shard changemorenumber：avoideachtimes save alldo O(N) bodyaccumulateestimatecalculate。 */
    this._shardOpsSinceResize = 0
    /** LoadtimeOfdivideslice hash：crossProcesswriteConflictchecktestOfbasestandard。 */
    this._baseFileSha = new Map()
    /** thisgroundDeleteleave trace：MergeotheroneProcessOfDiskStatetimecannotputitpluralrepeatactive。 */
    this._deletedInsightIds = new Set()
    this._deletedTaskIds = new Set()
    this._deletedBindings = new Set()
    /** Load/uptimesSuccesswrite disktimeOfSessionbind：crossProcessMergetimedistinguish“thisgroundchanged”And“onlyisoldsnapshot”。 */
    this._baseBinding = new Map()
    this._removedWatch = new Set()
    /** uptimeswrite disk/LoadtimeOf insight id collectcombine：originalground splice OfDeletealso must be ablebyMergelogiclookSee。 */
    this._baseInsightIds = new Set()
    /** task.id → uptimeswrite disk/LoadtimethatTaskOf insight id collectcombine（TasklevelItemsitemOfMergebaseline，See mergeTaskInsights）。 */
    this._baseTaskInsightIds = new Map()
    /** task.id → Load/uptimeswrite disktimeOf archived：onlylook updatedAt willputExplicitarchive/solvearchiveRollback。 */
    this._baseTaskArchived = new Map()
    /**
     * thisProcess**newbuild**OfItemsitem。"DisknonebutMemoryhave"maybenewbuild（needpatchwrite）alsomaybe**pairsidedeletedone**
     * （cannotwritereturn）；nonethiscollectcombine，latterwillbyrepeatactive。
     */
    this._createdInsightIds = new Set()
    this._createdTaskIds = new Set()
    /** waitrecycleOfpassphaseempty team anchor：onlyinwritediskMergeaftersurerecognize"otheroneProcessalsono written"onlyremove（See _pruneStaleTeamAnchors）。 */
    this._staleAnchorIds = new Set()
    /** upOnce save isnotrueOffalltodiskup（Lockcompete/PermissionFailtimefor false）。 */
    this.lastSaveOk = true
    /** `shards/` Of `.tmp` clearscansectionflow：NTFS up readdir(numberthousanddivideslice) not convenientsuitable，cannoteachtimes save allscan。 */
    this._lastShardTmpSweep = 0
    /** store directory / shards directoryalreadysurerecognizeexists：firsttimeswriteafternot againeachtimes save all mkdir（9p upeachtimes ~4ms）。 */
    this._storeDirReady = false
    this._shardsDirReady = false
    this._lockWarned = false
    this._conflictWarned = new Set()
    /** Lockcompeteskippasswrite diskafterOflimitedtimesdelayRetry；unref，avoiddragholdProcessexit。 */
    this._saveRetryTimer = null
    this._saveRetryAttempts = 0
    this._dirtyInsights = false
    this._dirtyTasks = false
    this._dirtyBinding = false
    this._dirtyWatch = false
    this._formatWritten = false
    /**
     * oldLibraryMigratebykeepprotectpropertyskippass（entries.json haveDatabut index.json missing/lossbad）。
     * setposafter save() not allowwrite format.json：thatitemsmarkrecordwillletdownOnce load putoldFileswhenMigrateremnantkeepdeletedrop。
     */
    this._legacyBlocked = false
    this._idfCache = null
    /** entries Ofchangemorecalculatenumber：IDF CacheAndsymbolIndex（Readphasechainconnect）allevidencethisinvalid。 */
    this._entriesVersion = 0
    /** waitcompressrealOfolddivideslice（≤0.5.10 write disktimewith linkedSymbols/searchText）；save() eachroundBoundedpatchwrite。 */
    this._compactQueue = new Set()
    /** resident keepbyteestimatecalculateOfmemorytransformresultAndVersionpoke（See `_estimateResidentBytes`）。 */
    this._residentBytes = 0
    this._residentStamp = ''
    /**
     * entries OftextthisCharsnumbertiredcalculate（readdisk + writeItemsitem + materialize `searchText`），byFiles**Replacestyle**record。
     * **only**provide `residentBoundBytes` judgeneednot needprecisesurecalculateamount；precisesureestimatecalculatenumberOfispairimagechart。
     */
    this._textChars = 0
    /** eachFilescurrentOftextthisCharsnumber，WritetimebyFilesReplace，avoidrepeatwritesameFilesbycalculatetwotimes。 */
    this._fileTextChars = new Map()
    /**
     * `searchText` Ofmaterializecalculatenumber：materializeonlychange entry pairimage、not change entries buildbecome，not  bump
     * `_entriesVersion`，placewithresident keepestimatecalculateOfinvalidKeyneedSingleuniquewithupit。
     */
    this._materializeVersion = 0
    /**
     * assistcollectcombine（experience / insights / tasks / binding / watch）OfinnercontainVersion：itpluralnot in entries
     * OfrecordaccountsurfaceIn，relyitletprecisesureestimatecalculateinvalid、`auxCharsOf` repeatcalculate。eachchangetoitpluralOfwriteportall must bump。
     */
    this._auxVersion = 0
    this._auxChars = 0
    this._auxStamp = ''
  }

  load() {
    // largesmallwritereturnone（onlyUsed forhitCache）：Windows/macOS upsameoneobjectreasondirectorycancanhavemultiplekindwritemethod，
    // not returnonethenwillandstoreTworealexample；CacheKeythisbodykeepholdrealParsepath（See `cacheKeyFor`）。
    const { resolved, key } = cacheKeyFor(this.dir)
    const hot = storeCache.get(key)
    // CachehitimmediatelyReturn：`hot === this` timeagainreadonetimesdiskwillsilentdiscardthisrealexamplestillnot save Ofchangemore。
    if (hot) {
      // LRU：hitmovetoqueuetail，avoid"hotOffirstbyperout、coldOfconstantresident"。
      storeCache.delete(key)
      storeCache.set(key, hot)
      return hot
    }
    this._migrateLegacyIfNeeded()
    this._loadSharded()
    this._loadInsights()
    this._pruneBindings()
    this._resetTaskInsightBases()
    this._removeLegacyTypeCache()
    // havesomepathonlyreadnot write（Audit jsonl direct writein store directoryIn），thisInpatchOnceselfmeignorefallback。
    this.ensureSelfIgnore()
    storeCache.set(key, this)
    storeCacheAlias.set(storeKey(resolved), key)
    evictStoreCache(key)
    return this
  }

  /** Migratekeepprotect：setposafter save() not write format.json，downOnce load willRetryMigrateandnotdeleteoldFiles。 */
  _markLegacyBlocked(message) {
    this._legacyBlocked = true
    if (migrationWarned.has(this.dir)) return
    migrationWarned.add(this.dir)
    console.error(`[dsh-project-memory] ${message}`)
  }

  _warnReadOnly() {
    if (this._readOnlyWarned) return
    this._readOnlyWarned = true
    console.error(
      `[dsh-project-memory] store ${this.dir} has unreadable files; writes are disabled until permissions are fixed and dsh restarts. ` +
      'Nothing was overwritten.',
    )
  }

  _migrateLegacyIfNeeded() {
    const formatPath = path.join(this.dir, FORMAT_FILE)
    const formatDoc = loadJson(formatPath, null)
    if (formatDoc?.version === 2) {
      // dangerComposite：format.json alreadyviawritedone，but entries.json stillhaveData/readnot outcome。normalMigrateOfmarkrecordwith
      // `migratedFrom`；noneitthenis"certaintimes save() inMigratebyskippassafterpatchwritedone format"（old versiononlyput
      // !formatWritten whendirty）。thistimeabsolutecannotput entries.json whenMigrateremnantkeepdeletedrop——thatpositiveiswholeLibrarysilentinfoloseOfpath。
      const legacyEntriesPathV2 = path.join(this.dir, ENTRIES_FILE)
      let legacyV2 = null
      if (existsSafe(legacyEntriesPathV2)) legacyV2 = loadJson(legacyEntriesPathV2, null)
      const legacyHasPayload = isRecord(legacyV2) && Object.keys(legacyV2).length > 0
      const legacyUnreadable = existsSafe(legacyEntriesPathV2) && !isRecord(legacyV2)
      if (formatDoc.migratedFrom !== 'legacy' && (legacyHasPayload || legacyUnreadable)) {
        this._markLegacyBlocked(
          `legacy ${ENTRIES_FILE} still exists next to a non-migration ${FORMAT_FILE}; keeping it (delete the stale ${FORMAT_FILE} after migrating manually)`,
        )
        return
      }
      // Migratein“writecompletemarkrecord、deleteoldFilesbefore”crashcollapsewillkeepdowndeadFiles；thisInsmoothmanualcleardrop
      for (const stale of [path.join(this.dir, ENTRIES_FILE), path.join(this.dir, INDEX_FILE)]) {
        if (existsSafe(stale)) {
          try {
            unlinkSync(stale)
            console.error(`[dsh-project-memory] removed leftover legacy file ${path.basename(stale)} after migration`)
          } catch {
            // locked or gone; will be retried next load
          }
        }
      }
      return
    }
    const legacyEntriesPath = path.join(this.dir, ENTRIES_FILE)
    if (!existsSafe(legacyEntriesPath)) return
    const legacyIndexPath = path.join(this.dir, INDEX_FILE)
    // firstreadtwocopyoldFiles：lossbadOfthatcopywillinthisInby loadJson Backupfor .corrupt（keepkeeppresentfield）。
    const index = loadJson(legacyIndexPath, null)
    const entries = loadJson(legacyEntriesPath, null)
    if (!isRecord(index) || !isRecord(entries)) {
      const hasEntries = isRecord(entries) && Object.keys(entries).length > 0
      // entries.json readnot outcomebutFilesstillin（loadJson OfBackupalsoFaildone）：sameby"haveData"keepprotect。
      const unreadableEntries = !isRecord(entries) && existsSafe(legacyEntriesPath)
      if (!hasEntries && !unreadableEntries) {
        // entries lossbad（alreadyBackup）OrthisthenisemptyOf：nonecankeepprotectOfData，byemptyoldLibraryreceivetail。
        writeJsonAtomic(formatPath, { version: 2, layout: 'sharded' })
        for (const stale of [legacyEntriesPath, legacyIndexPath]) {
          try {
            unlinkSync(stale)
          } catch {
            // already renamed away by corrupt backup, or gone; nothing to do
          }
        }
        return
      }
      // index.json is entries.json → rel OfuniqueMap；itmissingtimecontinueMigratewillwriteout 0 items shard againdeletedrop
      // completegoodOf entries.json，waitatsilentclearempty。keepkeeppresentfield，not write format markrecord，waitfixgoodafteragainmigrate。
      this._markLegacyBlocked(
        unreadableEntries
          ? `legacy ${ENTRIES_FILE} is unreadable and could not be backed up; migration skipped to protect it`
          : `legacy store at ${this.dir} has ${ENTRIES_FILE} but no readable ${INDEX_FILE}; migration skipped to protect it`,
      )
      return
    }
    if (!isRecord(index.files)) {
      // And"index.json missing"samewaitpairwait：entries nonemptyand files notpairimagetimecontinueMigratewillwriteout 0 items shard
      // againputTwooldFilesdeletedrop（onlykeeptwoRowlog）。
      if (Object.keys(entries).length > 0) {
        this._markLegacyBlocked(
          `legacy store at ${this.dir} has ${ENTRIES_FILE} but ${INDEX_FILE} has no readable files map; migration skipped to protect it`,
        )
        return
      }
    }
    const files = isRecord(index.files) ? index.files : {}
    const orphans = Object.keys(entries).filter((rel) => !(rel in files))
    if (orphans.length) {
      console.error(
        `[dsh-project-memory] migration dropped ${orphans.length} entry group(s) with no index record: ${orphans.slice(0, 3).join(', ')}${orphans.length > 3 ? ' …' : ''}`,
      )
    }
    for (const rel of Object.keys(files)) {
      // parentdirectoryby writeJsonAtomic guarantee。Legacy OfeachGroupallmaybemanualchange/lossbadOfshape；notnumberGroupthen
      // skippassthatGroup（And `_loadSharded` pairdeformed shard OfHandleConsistent），cannotletonebadGroupdragcollapsewholetimesMigrate。
      const group = entries[rel]
      const list = Array.isArray(group) ? group : []
      if (group !== undefined && !Array.isArray(group)) {
        console.error(`[dsh-project-memory] migration skipped malformed entry group for ${rel} (expected an array)`)
      }
      writeJsonAtomic(shardRelPath(this.dir, rel), { relPath: rel, record: files[rel], entries: list.map(withoutPersistedDerived) })
    }
    writeJsonAtomic(formatPath, { version: 2, layout: 'sharded', migratedFrom: 'legacy' })
    for (const stale of [legacyEntriesPath, path.join(this.dir, INDEX_FILE)]) {
      try {
        unlinkSync(stale)
      } catch {
        // already renamed away by corrupt backup, or gone; nothing to do
      }
    }
    console.error(`[dsh-project-memory] migrated legacy store at ${this.dir} to sharded layout (${Object.keys(files).length} files)`)
  }

  /**
   * readoneassistcollectcombineFiles（experience / tasks / insights / binding / watch）。itpluralOftextthisamount
   * **not into** `_textChars`（thatcopyaccountonlyfollow entries），hand overgive `auxCharsOf` bypairimagechartdirectlycalculate。
   */
  _loadJson(filePath, fallback) {
    const before = this._readErrors.size
    const value = loadJson(filePath, fallback, undefined, this._readErrors)
    if (this._readErrors.size > before) this._readOnly = true
    return value
  }

  /** byFilesrecordtextthisamount：Replaceandnottiredadd，repeatwritesameoneFilesnot willcalculatetwotimes。 */
  _setFileTextChars(relPath, chars) {
    const prev = this._fileTextChars.get(relPath) || 0
    if (chars > 0) this._fileTextChars.set(relPath, chars)
    else this._fileTextChars.delete(relPath)
    this._textChars += chars - prev
  }

  /**
   * cleardroppointtowardalreadyDelete/alreadyarchiveTaskOfSessionbind，Otherwise binding.json willpermanentkeepwearingItemsitem（downOnce todo
   * WritealsowillbuildnewTask）。onlymarkdirty、not immediatelywrite disk——readpathnot shouldforCleanupquotaexternalwriteOncedisk。
   */
  _pruneBindings() {
    // old store/manualworklossbadOf JSON cancannotphasehopeshape；readpathcannotthereforethrow error。
    const tasks = Array.isArray(this.tasks) ? this.tasks : []
    const binding = this.binding
    if (!binding || typeof binding !== 'object' || Array.isArray(binding)) return
    const byId = new Map(tasks.filter((t) => t && t.id).map((t) => [t.id, t]))
    let changed = false
    for (const sid of Object.keys(binding)) {
      const task = byId.get(binding[sid])
      if (task && !task.archived) continue
      delete binding[sid]
      this._deletedBindings.add(sid)
      changed = true
    }
    if (changed) {
      this._dirtyBinding = true
      this._auxVersion++
    }
  }

  _loadSharded() {
    const formatDoc = loadJson(path.join(this.dir, FORMAT_FILE), null, undefined, this._readErrors)
    this._formatDoc = formatDoc
    if (formatDoc && typeof formatDoc.version === 'number' && formatDoc.version >= 3) {
      this._layout = 'v3'
      this._bucketCount = Number.isFinite(formatDoc.bucketCount)
        ? Math.max(1, Math.min(BUCKET_COUNT_MAX, Math.floor(formatDoc.bucketCount)))
        : 0
      this._bucketSize = Number.isFinite(formatDoc.bucketSize) ? formatDoc.bucketSize : BUCKET_TARGET_BYTES
    } else {
      this._layout = formatDoc ? 'v2' : 'v3'
      this._bucketCount = 0
      this._needsShardRewrite = formatDoc !== null
    }
    let shardNames = []
    try {
      shardNames = readdirSync(path.join(this.dir, SHARDS_DIR)).filter((n) => n.endsWith('.json'))
    } catch {
      shardNames = []
    }
    let sawLegacy = false
    const sourceRank = new Map()
    for (const name of shardNames) {
      // v3 onlyrecognizecurrent bucketCount innerOfbucket：moreboundarybucketisshrinkbucketafter cleanup Fail/crashcollapseOfremnantkeep，
      // readitwillletalreadyDeleteItemsitemrepeatactive（cleanup FixbeforeespeciallyitsconstantSee）。
      const bucketMatch = /^bucket-(\d{5})\.json$/.exec(name)
      if (bucketMatch && this._layout === 'v3' && this._bucketCount > 0
        && Number(bucketMatch[1]) >= this._bucketCount) continue
      const counter = { chars: 0 }
      const doc = loadJson(path.join(this.dir, SHARDS_DIR, name), null, counter, this._readErrors)
      if (!doc) continue
      // v3 is { items: [...] }；v2 isoneFilesone shard Of { relPath, record, entries }。
      const isBucket = Array.isArray(doc.items)
      const items = isBucket ? doc.items : [doc]
      for (const item of items) {
        if (!item || typeof item.relPath !== 'string' || !isRecord(item.record)) continue
        // MigratecrashcollapsewindowportInsame rel cancansametimeoutpresentinolddividesliceAndnewbucket：take indexedAt UpgradeOfonecopy；
        // timemutualsamepriority v3 bucket（newlayout）。
        const prev = this.files[item.relPath]
        const prevAt = prev ? isoMs(prev.indexedAt) : -1
        const nextAt = isoMs(item.record.indexedAt)
        if (prev && prevAt > nextAt) continue
        if (prev && prevAt === nextAt && !isBucket && sourceRank.get(item.relPath) === 1) continue
        sourceRank.set(item.relPath, isBucket ? 1 : 0)
        this.files[item.relPath] = item.record
        this._baseFileSha.set(item.relPath, item.record.sha256 ?? null)
        // deformed shard（entries notnumberGroup）cannotlet `for…of` throw error，OtherwiseonebadFileswilldragcollapseeachtimesRead。
        const list = Array.isArray(item.entries) ? item.entries.filter(isRecord) : []
        this._setFileTextChars(item.relPath, Array.isArray(doc.items) ? JSON.stringify(item).length : counter.chars)
        if (list.some((e) => PERSISTED_DERIVED.some((k) => k in e))) this._compactQueue.add(item.relPath)
        this.entries[item.relPath] = list.map(withoutPersistedDerived)
      }
      if (!isBucket) sawLegacy = true
    }
    // v2/mixcombinelayout/bucketnumbermissing：downOnce save doOncefullamountrepeatqueue。
    if (sawLegacy || this._layout !== 'v3' || this._bucketCount === 0) {
      if (Object.keys(this.files).length > 0) this._needsShardRewrite = true
    }
    this._entriesVersion++
    this.experience = this._loadJson(path.join(this.dir, EXPERIENCE_FILE), [])
    // assistcollectcombinealsocancanbymanualchange/oldVersionwritebecomeotherOfshape。readpathcannotthereforethrow error：tasks InOf null willlet
    // `t.archived` / `.id` crash，watchlist notnumberGrouprule `[...watchlist]` directly TypeError。
    const tasksDoc = this._loadJson(path.join(this.dir, TASKS_FILE), [])
    this.tasks = Array.isArray(tasksDoc) ? tasksDoc.filter(isRecord) : []
    if (tasksDoc !== null && !Array.isArray(tasksDoc)) {
      console.error(`[dsh-project-memory] ${TASKS_FILE} is not an array; starting with no tasks`)
    }
    // Tasklevel insights samecancanmixinto null：`taskContaining()` / `removeMemory()` directlyread `i.id`，
    // one null then canlet forget/dedupwholesegmentthrow error。Keep onlypairimage，nonnumberGroupshapebyemptyHandle。
    // `files` / `fileMeta` samereason：taskbridge Of `touchTaskFile()` eachread/writeoneFilesallwillreaditplural，
    // missingonecollectcombinethenwaitatthisTaskOfhotpointtracetracefromnthOnceToolcallstartpermanentinvalid。
    for (const task of this.tasks) {
      if (Array.isArray(task.insights)) task.insights = task.insights.filter(isRecord)
      else if (task.insights !== undefined) task.insights = []
      if (Array.isArray(task.files)) task.files = task.files.filter((f) => typeof f === 'string' && f)
      else task.files = []
      // `steps` isnththreeItems：pairimage/Charsstringshapewilllet `(task.steps || []).map` And `for...of` throw error，
      // and pre-step Of catch willputwholeStepsInjectedDowngrade（connect project/global insight onestartnot Injected）。
      if (!Array.isArray(task.steps)) task.steps = []
      if (!isRecord(task.fileMeta)) task.fileMeta = {}
      else {
        // Singleitems rel OfValuenotpairimagetime `touchTaskFile()` willtowardsCharsstringupwriteattrpropertyandthrow error：byemptypairimagereturnone。
        for (const rel of Object.keys(task.fileMeta)) {
          if (!isRecord(task.fileMeta[rel])) task.fileMeta[rel] = {}
        }
      }
    }
    const bindingDoc = this._loadJson(path.join(this.dir, BINDING_FILE), {})
    this.binding = isRecord(bindingDoc) ? bindingDoc : {}
    this._baseBinding = new Map(Object.entries(this.binding))
    const watchDoc = this._loadJson(path.join(this.dir, WATCH_FILE), [])
    const rawWatch = Array.isArray(watchDoc) ? watchDoc.filter((r) => typeof r === 'string' && r) : []
    // oldVersioncancanputsameoneobjectreasondirectorybyDifferentlargesmallwritewritedonetwoItems（Windows/macOS largesmallwritenot sensitive）：
    // Loadtimereturnone，LoadafterdownOnce save smoothmanualput watch.json alsogoverngood。
    this.watchlist = dedupeWatchRoots(rawWatch)
    if (this.watchlist.length !== rawWatch.length) this._dirtyWatch = true
    if (watchDoc !== null && !Array.isArray(watchDoc)) {
      console.error(`[dsh-project-memory] ${WATCH_FILE} is not an array; starting with no watch roots`)
    }
    // thisfouritemscollectcombineOfinnercontainjustjustbyreplacedrop，let auxCharsOf/precisesureestimatecalculaterepeatcalculate（andnotalonguseuponecopyrealexampleOfaccount）。
    this._auxVersion++
    this._formatWritten = existsSafe(path.join(this.dir, FORMAT_FILE))
    this._readOnly = this._readErrors.size > 0
    if (this._readOnly) this._warnReadOnly()
  }

  /**
   * cleardrop ≤0.5.10 keepdownOf `type-cache/`：threeenhanceentryallonlyinFilesreIndexafterTrigger，innercontainhash
   * mustthenisnewValue，Cacheforeverhitnot done。MeasuredthisrepoLibraryremnantkeep 9827 itemsFiles、`du` 41MB。
   */
  _removeLegacyTypeCache() {
    const dir = path.join(this.dir, LEGACY_TYPE_CACHE_DIR)
    if (!existsSafe(dir)) return
    try {
      rmSync(dir, { recursive: true, force: true })
    } catch {
      // Permission/occupyusecausedeletenot dropneitheraffect store thisbody
    }
  }

  // ---- v0.5 insights：project level insight document（Tasklevelin task.insights[]） ----
  // insight is**unique**Ofmemoryentity，`kind:'experience'` thenis v0.4 Ofexperiencestrokerecord。old store Of
  // experience.json onlyImportOnce，withafterchangenamebecome `experience.json.migrated` onlyreadarchive（not delete）。
  // archiveAndImportmustdivideopenjudge：oldUserOf `migratedAt` earlyalreadywriteup，onlylookitwillletoldFilesforeverreceivenot go。
  _loadInsights() {
    const doc = this._loadJson(path.join(this.dir, INSIGHTS_FILE), null)
    this.insights = isRecord(doc) && Array.isArray(doc.items)
      // items Inmixinto null/nonpairimage（manualchangeOrold versionWrite）willletMigrateAndcallreturnperitems `.title` throw error——Filterdrop。
      ? { ...doc, items: doc.items.filter(isRecord) }
      : { version: 1, migratedAt: null, items: [] }
    this._migrateExperienceToInsights()
    // lazyreturnfillderive trigger（puredeterministic、idempotent；not callModel，not changewritealreadyhavefield）
    if (backfillDerivedTriggers(this.insights)) this._dirtyInsights = true
    // MigrateAndreturnfillallwillchange items；replacedropwholeitemsdocumentafterlet auxCharsOf/precisesureestimatecalculaterepeatcalculate。
    this._baseInsightIds = new Set(this.insights.items.map((it) => it?.id).filter(Boolean))
    this._auxVersion++
  }

  _migrateExperienceToInsights() {
    const legacyFile = path.join(this.dir, EXPERIENCE_FILE)
    const legacyOnDisk = existsSafe(legacyFile)
    const legacy = Array.isArray(this.experience) ? this.experience : []
    if (legacyOnDisk && !Array.isArray(this.experience)) {
      console.error(`[dsh-project-memory] ${EXPERIENCE_FILE} is not an array; importing nothing (file kept as-is)`)
      return
    }
    // alreadyviaMigratepass、OrnonecanImportOfioenter：onlyResponsibleputremnantkeepOfoldFilesarchive，thenafterclearemptyMemorydeputythis。
    if (this.insights.migratedAt || (!legacyOnDisk && legacy.length === 0)) {
      if (legacyOnDisk) {
        try {
          renameSync(legacyFile, `${legacyFile}.migrated`)
        } catch (err) {
          if (err?.code !== 'ENOENT') {
            console.error(`[dsh-project-memory] could not archive ${EXPERIENCE_FILE}: ${err.message}`)
          }
        }
      }
      this.experience = []
      return
    }
    // needneedImport：wholesegment"read insights → Merge → writereturn → archiveoldFiles"mustplace incrossProcessdirectoryLockIn。
    // OtherwiseTwo dsh sametimeupgradelevelsameoneold store time，afterwriteOfMigratewillputotheroneProcessjustWriteOf insight coverdrop。
    const release = acquireDirLock(this.dir, { timeoutMs: 2000, ensureDir: false })
    if (!release) {
      // keephold experience originalsample，downOnce load() againtry；thistimesQuerytemptimelooknot reacholdstrokerecord，butnot discardData。
      console.error(`[dsh-project-memory] ${EXPERIENCE_FILE} migration skipped: store is busy; will retry on next load`)
      return
    }
    let imported = 0
    try {
      // waitLockphaseintervalotheroneProcesscancanalreadyviaMigratecomplete：withDiskforstandard，absolutecannotusewaitLockbeforeOfoldsnapshotcoverit。
      const insightsPath = path.join(this.dir, INSIGHTS_FILE)
      const diskDoc = this._loadJson(insightsPath, null)
      if (isRecord(diskDoc) && Array.isArray(diskDoc.items) && diskDoc.migratedAt) {
        this.insights = { ...diskDoc, items: diskDoc.items.filter(isRecord) }
      } else {
        const now = new Date().toISOString()
        // LockinnerrepeatreadtoOf diskDoc cancanalreadyhaveotheroneProcessjustWriteOfItemsitem（onlyisstillno write migratedAt）。
        // cannottakewaitLockbeforeOf this.insights wholecopycover：that timeputpairsideOfItemsitemsilentdiscarddrop。
        const baseDoc = isRecord(diskDoc) && Array.isArray(diskDoc.items)
          ? { ...diskDoc, items: diskDoc.items.filter(isRecord) }
          : this.insights
        const mergedItems = [...baseDoc.items]
        const known = new Set(mergedItems.map((it) => it.id))
        for (const item of legacy) {
          if (!item || !item.problem || known.has(item.id)) continue
          known.add(item.id)
          mergedItems.push({
            id: item.id,
            kind: 'experience',
            scope: 'project',
            title: String(item.problem).slice(0, 120),
            problem: item.problem,
            solution: item.solution,
            files: item.sourceFile ? [item.sourceFile] : [],
            symbols: [],
            sourceTaskIds: [],
            source: 'migrate',
            confidence: 1,
            hitCount: 0,
            createdAt: item.createdAt || now,
            updatedAt: item.updatedAt || now,
          })
          imported++
        }
        this.insights = { ...baseDoc, items: mergedItems, migratedAt: now }
        mkdirSync(this.dir, { recursive: true })
        writeJsonAtomic(insightsPath, this.insights, { ensureDir: false })
      }
      if (legacyOnDisk) {
        try {
          renameSync(legacyFile, `${legacyFile}.migrated`)
        } catch (err) {
          // otheroneProcesscancanalreadyviaarchivegodone；ENOENT not calculateFail。
          if (err?.code !== 'ENOENT') {
            console.error(`[dsh-project-memory] could not archive ${EXPERIENCE_FILE} (imported ${imported} note(s)): ${err.message}`)
          }
        }
      }
      this.experience = []
    } catch (err) {
      // no writeinto insights.json then**cannot**putoldFilesreceivego：that timetrueOfdiscardData。
      console.error(`[dsh-project-memory] insights migration write failed, keeping ${EXPERIENCE_FILE}: ${err.message}`)
    } finally {
      release()
    }
  }

  insightsDoc() {
    return this.insights
  }

  insightItems() {
    return this.insights.items
  }

  replaceInsightItems(items) {
    const next = new Set((items || []).map((it) => it?.id).filter(Boolean))
    // Anduptimeswrite diskOfbaselinecompare，andnotAndcurrentnumberGroupcompare：callsideviaconstantfirstoriginalground splice againcallthisIn。
    trackIdChanges(this._baseInsightIds, next, {
      deleted: this._deletedInsightIds,
      created: this._createdInsightIds,
    })
    this.insights.items = items
    this._baseInsightIds = next
    this._dirtyInsights = true
    this._auxVersion++
  }

  /**
   * callside**directlychanged** task innercontain（contains task innerItemsitem）afterOfmarkdirtyentry：Tasktreenot go `addTask` /
   * `updateTask`，thisInnot  bump innercontainVersionOfwordsprecisesureestimatecalculatewillstopinbeforeonewaterpos。
   */
  markTasksDirty() {
    this._dirtyTasks = true
    this._auxVersion++
  }

  cleanStaleTmp({ force = false } = {}) {
    // store rootdirectoryonlyfewitemsFiles，eachtimesscanveryconvenientsuitable；`shards/` is O(N)（12k divideslicetimein NTFS upwillcard），
    // 60s scanOncesufficientenough，`force` giveTest/diagnoseuse。
    const now = Date.now()
    const scanDirs = [this.dir]
    if (force || now - this._lastShardTmpSweep >= 60_000) {
      this._lastShardTmpSweep = now
      scanDirs.push(path.join(this.dir, SHARDS_DIR))
    }
    for (const dir of scanDirs) {
      let entries
      try {
        entries = readdirSync(dir)
      } catch {
        continue
      }
      for (const name of entries) {
        if (!name.endsWith('.tmp')) continue
        try {
          if (now - statSync(path.join(dir, name)).mtimeMs > 60000) unlinkSync(path.join(dir, name))
        } catch {
          // already gone or locked; skip
        }
      }
    }
  }

  /**
   * store directory**selfmeignore**：putoneinnercontainfor `*` Of `.gitIgnore`。not changeUserOf `.gitIgnore`
   * （thatisUserOfFiles，and"forgetdoneadd"OfcostiserrorCommit）；git willReadarbitraryitemdirectorydownOf `.gitIgnore`，
   * `*` connectitselfonestarthit，whole treenot willinto `git status`。needwithrepoLibraryCommituse `git add -f`。
   *
   * **not Cache"FilesAlready exists"**：onlysaveOnce stat，butwillputexternalpartDelete（`git clean -fdx`）changebecome
   * thisProcessremainingremaindergeneratelifeweekphaseallnot againselfmeignore，store cancanbydownOnce `git add` withintoCommit。
   */
  ensureSelfIgnore() {
    ensureSelfIgnoreDir(this.dir)
  }

  /** rerecorddowneachTaskcurrentcanSeeOf insight id：onlyinLoadSuccess / wholecopy tasks write diskSuccessaftercall。 */
  _resetTaskInsightBases() {
    this._baseTaskInsightIds = new Map()
    this._baseTaskArchived = new Map()
    for (const task of Array.isArray(this.tasks) ? this.tasks : []) {
      if (!task?.id) continue
      const ids = Array.isArray(task.insights) ? task.insights.map((it) => it?.id).filter(Boolean) : []
      this._baseTaskInsightIds.set(task.id, new Set(ids))
      this._baseTaskArchived.set(task.id, task.archived === true)
    }
  }

  /** isnohavewaitwrite diskOfchangemore；peroutCachebeforeuseitavoidfordrynet store Trigger save Ofsidepathdeputyworkuse。 */
  hasDirty() {
    return this._compactQueue.size > 0
      || this._needsShardRewrite
      || this._dirtyShards.size > 0
      || this._removedShards.size > 0
      || this._dirtyInsights
      || this._dirtyTasks
      || this._dirtyBinding
      || this._dirtyWatch
  }

  /**
   * @param {{ timeoutMs?: number }} [options] waitLockuplimit，Default 15s：writepathOfpositivesurepropertyrely**Syncwaitwait**，
   *   UserEndpairwordsthenwillclose dsh，not waitbackgroundRetry；RetryonlyislongresidentProcessOffallback。
   * @returns {boolean} isnotrueOfwrite disk（NonedirtyDataalsocalculateSuccess）
   */
  save(options = {}) {
    // nonedirtyDatathennot write disk：watch eachroundpaireachrootallNoneCondition commit → save，OtherwiseendtailOf IDF Cacheinvalid
    // willhitincrossrealexamplecommonshareOf store up，waitateachroundclearemptyOncerepeatuse。waitcompressrealQueuenot calculatedirty，butalsoneedBoundedpushinto。
    const compacting = this._compactQueue.size > 0
    // `!formatWritten` onlyin**truehaveinnercontain**timeonlycalculatedirty：OtherwiseOnceemptyCommit（Or global-only Writeafter
    // pair project store Of commit）thenwillgivenonememoryOfitemitemcreate `.dsh-project-memory/format.json`，
    // stillwillby nestedStoreRoots whenbecome“selfwith store Ofembedsetitemitem”skippasswholetreeitemtree。
    const hasContent = this.hasContent
    const dirty =
      compacting ||
      this._needsShardRewrite ||
      this._dirtyShards.size > 0 ||
      this._removedShards.size > 0 ||
      this._dirtyInsights ||
      this._dirtyTasks ||
      this._dirtyBinding ||
      this._dirtyWatch ||
      (!this._formatWritten && !this._legacyBlocked && hasContent)
    if (this._readOnly) {
      // Permission/instanttimeoccupyusefixgoodafterallowsameProcessRetry；onlyfullpartreadErrorinfoloseonlysolveexceptonlyread。
      let recovered = true
      for (const file of this._readErrors) {
        try {
          readFileSync(file)
        } catch (err) {
          if (err?.code !== 'ENOENT') {
            recovered = false
            break
          }
        }
      }
      if (recovered) {
        this._readErrors.clear()
        this._readOnly = false
      } else {
        this.lastSaveOk = false
        trackDirty(this)
        this._warnReadOnly()
        return false
      }
    }
    if (dirty) {
      // directorycancanin load afterbyexternalpartdeletedrop：`_storeDirReady` onlywhen"uptimeswritten"Offastpath，hittimepatchOnce
      // stat；loseconfigthenrebuilddirectory，andletdivideslice/formatstyle/ignorethreeplaceOfalreadythenthreadStateonestartinvalid。
      let dirReady = this._storeDirReady
      if (dirReady) {
        try {
          statSync(this.dir)
        } catch (err) {
          // only ENOENT onlyrebuild；EACCES / ENOTDIR hand overgiveLockgooriginalcomeOfsilentFailpath，not upgradelevelbecomethrow error。
          if (err?.code === 'ENOENT') dirReady = false
        }
      }
      if (!dirReady) {
        try {
          mkdirSync(this.dir, { recursive: true })
        } catch {
          this.lastSaveOk = false
          trackDirty(this)
          this._scheduleSaveRetry()
          return false
        }
        this._storeDirReady = true
        this._shardsDirReady = false
        this._formatWritten = false
      }
    }
    // crashcollapselegacykeepOf *.tmp NonediscusshavenonedirtyDataallsmoothmanualcleardrop（twotimes readdir，selfwith try/catch）
    this.cleanStaleTmp()
    // NonedirtyDataalsoneedpatchselfmeignore：oldVersionbuildoutcomeOf store willindownOnce save timepatchup。
    this.ensureSelfIgnore()
    if (!dirty) {
      this.lastSaveOk = true
      untrackDirty(this)
      return true
    }
    // crossProcess：wholesegmentreadchangewriteputintodirectoryLock，DefaultSyncwait 15s。takenot reachLockthenkeepholddirtyStateandlogrecordexit flush，
    // Defaultsilent，not towardUser/Modelthrowhint。
    const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 15000
    // `maxHoldMs`：sameOncestartinner pid byotherOfProcessrepeatuseafter，remnantkeepLockwillonestraightbywhenbecome"activeLock"（Windows up
    // none /proc，looknot out pid repeatuse）。OncewritediskonlyinmssecondlevelholdLock，exceed 10 divideclockthennot maybe"positiveinwrite"。
    const release = acquireDirLock(this.dir, { timeoutMs, ensureDir: false, maxHoldMs: 10 * 60_000 })
    if (!release) {
      this.lastSaveOk = false
      trackDirty(this)
      if (!this._lockWarned) {
        this._lockWarned = true
        debugPersistence(`[dsh-project-memory] store ${this.dir} is busy (another dsh process is writing); this write is pending.`)
      }
      this._scheduleSaveRetry()
      return false
    }
    let removalFailed = false
    try {
      // firstMergeotheroneProcessalreadywrite diskOfsmalldocument，againwrite；dividesliceby“Loadtime hash”doConflictchecktest。
      // MergemidreadtobadFiles（EACCES/EISDIR）timeabsolutecannotcontinuewrite：that timeusethisProcessoldsnapshotcoverreadnot outcomeOf
      // Files，justgooddiscarddropotheroneProcessjustwriteOfItemsitem。
      if (!this._mergeAuxFromDisk()) {
        this.lastSaveOk = false
        trackDirty(this)
        this._warnReadOnly()
        this._scheduleSaveRetry()
        return false
      }
      const shardWork = this._dirtyShards.size > 0
        || this._removedShards.size > 0
        || this._needsShardRewrite
        || this._compactQueue.size > 0
        || !this._formatWritten
        || this._formatDirty
      if (shardWork && !this._saveShards()) removalFailed = true
      if (this._dirtyInsights) {
        // v2 → v3 ispuresemanticupgradelevel，shapeunchanged；oldVersionreadto v3 stillby v2 fieldParse。
        if (this.insights && this.insights.version !== 3) this.insights.version = 3
        writeJsonAtomic(path.join(this.dir, INSIGHTS_FILE), this.insights, { ensureDir: false })
        this._dirtyInsights = false
        // Mergebaselinein**thiscopywriteSuccessafter**thenpushinto：aftersurfaceOf binding/watch writeFailtime，
        // cannotlet insights Ofbaselinestopinoldwaterpos，OtherwisedownOnceDeletenewbuildItemsitemcancancalculatenot outtombstone。
        this._baseInsightIds = new Set(this.insights.items.map((it) => it?.id).filter(Boolean))
        this._createdInsightIds.clear()
      }
      if (this._dirtyTasks) {
        writeJsonAtomic(path.join(this.dir, TASKS_FILE), this.tasks, { ensureDir: false })
        this._dirtyTasks = false
        this._createdTaskIds.clear()
        this._resetTaskInsightBases()
      }
      if (this._dirtyBinding) {
        writeJsonAtomic(path.join(this.dir, BINDING_FILE), this.binding, { ensureDir: false })
        this._dirtyBinding = false
        // thiscopyinnercontainalreadyviawrite disk：baselinepushinto、tombstone clearempty，OtherwiseoldtombstonewillerrorkillpairsideafterOfnewbind。
        this._baseBinding = new Map(Object.entries(this.binding))
        this._deletedBindings.clear()
      }
      if (this._dirtyWatch) {
        writeJsonAtomic(path.join(this.dir, WATCH_FILE), this.watchlist, { ensureDir: false })
        this._dirtyWatch = false
      }
    } catch (err) {
      // nonLockoriginalcauseOfwriteFail（ENOSPC / EISDIR / onlyreadMount）alsoneedset lastSaveOk=false andlogrecord flush。
      this.lastSaveOk = false
      trackDirty(this)
      throw err
    } finally {
      release()
    }
    if (removalFailed) {
      // itsitFilesalreadyviawriteSuccess，onlyisDeleteno docomplete：keepholddirty、keepgivebackground/exit flush Retry，andsuch asrealReturn false。
      this.lastSaveOk = false
      trackDirty(this)
      this._scheduleSaveRetry()
    } else {
      this._saveRetryAttempts = 0
      this.lastSaveOk = true
      untrackDirty(this)
    }
    return !removalFailed
  }

  /** firsttimeswritedivideslicebeforebuildOnce shards/；aftereachtimes save allsavedropOnce mkdir。 */
  _ensureShardsDir() {
    if (this._shardsDirReady) return
    mkdirSync(path.join(this.dir, SHARDS_DIR), { recursive: true })
    this._shardsDirReady = true
  }

  /** LockinnerRefreshDisklayout：otheroneProcesscancanalreadyMigrate/expandbucket，bypersistOf count repeatqueue，avoidwritereturnoldbucketnumber。 */
  _refreshLayoutFromDisk() {
    const before = this._readErrors.size
    const doc = loadJson(path.join(this.dir, FORMAT_FILE), null, undefined, this._readErrors)
    if (this._readErrors.size > before) {
      this._readOnly = true
      return false
    }
    if (!doc) return true
    const count = Number.isFinite(doc.bucketCount) ? Math.max(1, Math.min(BUCKET_COUNT_MAX, Math.floor(doc.bucketCount))) : 0
    if (doc.version >= 3 && count > 0) {
      if (this._layout !== 'v3' || count !== this._bucketCount) {
        this._bucketCount = count
        this._bucketSize = Number.isFinite(doc.bucketSize) ? doc.bucketSize : BUCKET_TARGET_BYTES
        this._layout = 'v3'
        this._needsShardRewrite = true
      }
      // crashcollapse/ConcurrencyMigratelegacykeepOfolddividesliceOrmoreboundarybucket：mustfullamountrepeatqueue，Otherwise cleanup willdeletedropstillnotenterbucketOfItemsitem。
      let names = []
      try {
        names = readdirSync(path.join(this.dir, SHARDS_DIR))
      } catch {
        names = []
      }
      for (const name of names) {
        if (!name.endsWith('.json')) continue
        const match = /^bucket-(\d{5})\.json$/.exec(name)
        if (!match) {
          this._needsShardRewrite = true
          break
        }
        if (Number(match[1]) >= count) {
          this._needsShardRewrite = true
          break
        }
      }
    } else if (this._layout === 'v3') {
      // Migratekeepprotectstatedown format stillis v2（_writeFormat rejectwrite）。thistimenot needflipreturn v2 Triggerfullamountrepeatqueue：
      // that timeleteachOnce save allrepeatwritewholeLibrary，straighttoUsermanualworkfixgoodoldFiles。
      if (this._legacyBlocked) return true
      this._layout = 'v2'
      this._needsShardRewrite = true
    }
    return true
  }

  /** cleardropoldlayout/moreboundary/crashcollapselegacykeepOf shard Files（current bucketCount outsideOf bucket-* And v2 Of 64 pos hash Files）。 */
  _cleanupShardFiles(writtenNames = null) {
    let names = []
    try {
      names = readdirSync(path.join(this.dir, SHARDS_DIR))
    } catch {
      return
    }
    // fullamountrepeatqueuemustuse“realboundarywrittenOfbucketname”do keep：shrinkbucketafternewdownmarkreceiveto 0 ItemsitemOfsamenameoldbucketnot willbyrepeatwrite，
    // byrangekeepkeepwillletitactivedowncomeandindowntimes load putalreadydeleteItemsitemreadreturncome。
    const keep = writtenNames || new Set(Array.from({ length: this._bucketCount }, (_, i) => `bucket-${String(i).padStart(5, '0')}.json`))
    for (const name of names) {
      if (!name.endsWith('.json') || keep.has(name)) continue
      try {
        unlinkWithRetry(path.join(this.dir, SHARDS_DIR, name))
      } catch (err) {
        if (err?.code !== 'ENOENT') console.error(`[dsh-project-memory] stale shard ${name} could not be removed: ${err?.message || err}`)
      }
    }
  }

  _readBucket(index) {
    const map = new Map()
    const file = bucketRelPath(this.dir, index)
    if (!existsSafe(file)) return map
    const before = this._readErrors.size
    const doc = loadJson(file, null, undefined, this._readErrors)
    if (this._readErrors.size > before) {
      this._readOnly = true
      return null
    }
    if (!doc || !Array.isArray(doc.items)) return map
    for (const item of doc.items) {
      if (!item || typeof item.relPath !== 'string' || !isRecord(item.record)) continue
      map.set(item.relPath, { record: item.record, entries: Array.isArray(item.entries) ? item.entries : [] })
    }
    return map
  }

  _writeBucket(index, map, { keepEmpty = false } = {}) {
    if (!map.size && !keepEmpty) {
      try {
        unlinkWithRetry(bucketRelPath(this.dir, index))
      } catch (err) {
        if (err?.code !== 'ENOENT') throw err
      }
      return
    }
    this._ensureShardsDir()
    const items = [...map.entries()]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([relPath, item]) => ({ relPath, record: item.record, entries: (item.entries || []).map(withoutPersistedDerived) }))
    writeJsonAtomic(bucketRelPath(this.dir, index), {
      version: 3,
      bucket: index,
      bucketSize: this._bucketSize,
      items,
    }, { ensureDir: false })
  }

  _writeFormat() {
    if (this._legacyBlocked) return
    const doc = {
      version: 3,
      layout: 'bucket',
      bucketSize: this._bucketSize,
      bucketCount: this._bucketCount,
    }
    if (this._formatDoc?.migratedFrom) doc.migratedFrom = this._formatDoc.migratedFrom
    writeJsonAtomic(path.join(this.dir, FORMAT_FILE), doc, { ensureDir: false })
    this._formatDoc = doc
    this._formatWritten = true
    this._formatDirty = false
  }

  _adoptBucketItem(rel, item) {
    this.files[rel] = item.record
    this.entries[rel] = (item.entries || []).filter(isRecord).map(withoutPersistedDerived)
    this._setFileTextChars(rel, JSON.stringify({ record: item.record, entries: this.entries[rel] }).length)
    this._entriesVersion++
    this._baseFileSha.set(rel, item.record?.sha256 ?? null)
  }

  /** fullamountrepeatwritebeforeMergeDisk：by (indexedAt, bucket) choosemostnewdeputythis；DiskalreadyinfoloseOfoldFilescannotbyMemoryrepeatactive。 */
  _mergeShardDiskForRewrite() {
    if (this._readOnly) return false
    let names = []
    try {
      names = readdirSync(path.join(this.dir, SHARDS_DIR)).filter((n) => n.endsWith('.json'))
    } catch {
      return true
    }
    const disk = new Map()
    let complete = true
    for (const name of names) {
      const before = this._readErrors.size
      const doc = loadJson(path.join(this.dir, SHARDS_DIR, name), null, undefined, this._readErrors)
      if (this._readErrors.size > before) {
        this._readOnly = true
        return false
      }
      if (!doc) {
        complete = false
        continue
      }
      const isBucket = Array.isArray(doc.items)
      for (const item of isBucket ? doc.items : [doc]) {
        if (!item || typeof item.relPath !== 'string' || !isRecord(item.record)) continue
        const at = isoMs(item.record.indexedAt)
        const prev = disk.get(item.relPath)
        // same rel multipledeputythis（crashcollapse/Downgrade）：timenewpersonwin；sametimepriority v3 bucket。
        if (!prev || at > prev.at || (at === prev.at && isBucket && !prev.bucket)) {
          disk.set(item.relPath, { item, at, sha: item.record.sha256 ?? null, bucket: isBucket })
        }
      }
    }
    if (!complete) return false
    for (const [rel, entry] of disk) {
      const base = this._baseFileSha.get(rel) ?? null
      if (this._removedShards.has(rel)) {
        if (entry.sha !== base) {
          this._adoptBucketItem(rel, entry.item)
          this._removedShards.delete(rel)
        }
        continue
      }
      if (this._dirtyShards.has(rel)) {
        const local = this.files[rel]
        if (!local) continue
        const localSha = local.sha256 ?? null
        if (entry.sha === base || entry.sha === localSha) continue
        const localAt = isoMs(local.indexedAt)
        if (localAt > entry.at) continue
        this._adoptBucketItem(rel, entry.item)
        this._dirtyShards.delete(rel)
        this._warnConflict(rel)
        continue
      }
      if (!(rel in this.files)) {
        this._adoptBucketItem(rel, entry.item)
        continue
      }
      if (entry.sha === base) continue
      const localAt = isoMs(this.files[rel].indexedAt)
      if (entry.at >= localAt) this._adoptBucketItem(rel, entry.item)
    }
    // otheroneProcessalreadyDelete、thisgroundnotDeleteandnotthisProcessnewbuildOfFiles：fromMemoryremove，avoid rewrite repeatactive。
    for (const rel of Object.keys(this.files)) {
      if (this._dirtyShards.has(rel) || this._removedShards.has(rel) || !this._baseFileSha.has(rel)) continue
      if (disk.has(rel)) continue
      delete this.files[rel]
      delete this.entries[rel]
      this._setFileTextChars(rel, 0)
      this._baseFileSha.delete(rel)
      this._entriesVersion++
    }
    return true
  }

  _rewriteAllBuckets() {
    const groups = new Map()
    for (const rel of Object.keys(this.files)) {
      const index = bucketIndexOf(rel, this._bucketCount)
      let map = groups.get(index)
      if (!map) {
        map = new Map()
        groups.set(index, map)
      }
      map.set(rel, { record: this.files[rel], entries: this.entries[rel] || [] })
    }
    // shrinkbuckettime“newlayoutdownshouldforempty”OfbucketalsomustfallbecomeemptyFiles：onlywritenonemptybucketagaindeleteoldbucket，onedawn unlink
    // Fail/Processinwindowportinnerexit，samenameoldbucketwillactivedowncome；itOfdownmarkstillinnew bucketCount inner，
    // rangeChecksendpresentnot done，downOnce load thenputalreadydeleteItemsitemreadreturncome。firstputallpresentstore in-range bucketclearempty，
    // againwrite format（ordercannotreverse）。
    try {
      for (const name of readdirSync(path.join(this.dir, SHARDS_DIR))) {
        const match = /^bucket-(\d{5})\.json$/.exec(name)
        if (!match) continue
        const index = Number(match[1])
        if (index < this._bucketCount && !groups.has(index)) groups.set(index, new Map())
      }
    } catch {
      // shards/ stillNot exist：groups InOfbucketwillindownsurfacebuilddirectory
    }
    const written = new Set()
    for (const [index, map] of groups) {
      this._writeBucket(index, map, { keepEmpty: true })
      written.add(`bucket-${String(index).padStart(5, '0')}.json`)
    }
    // fullamountrepeatqueueafterrebuildConflictbaseline：Otherwiseaftercontinue removeFile willtakenot reach base、errorjudgebecome"pairsideUpgrade"。
    this._baseFileSha = new Map(Object.keys(this.files).map((rel) => [rel, this.files[rel].sha256 ?? null]))
    return written
  }

  /** writedivideslice。Return false TableshowDelete/WritehaveFail（keepholddirtyState，keepgiveRetry）。 */
  _saveShards() {
    if (this._readOnly) return false
    if (!this._refreshLayoutFromDisk()) return false
    // storeamountcompressreal：≤0.5.10 Ofdivideslicewithderivefield，eachroundBoundedgroundputitpluralmarkdirtyrepeatwrite。
    let compactBudget = COMPACT_BATCH
    for (const rel of this._compactQueue) {
      if (compactBudget-- <= 0) break
      this._compactQueue.delete(rel)
      if (this.files[rel]) this._dirtyShards.add(rel)
    }
    const hasFiles = Object.keys(this.files).length > 0
    let rewrite = this._needsShardRewrite || this._layout !== 'v3' || this._bucketCount === 0 || (!this._formatWritten && hasFiles)
    const ops = this._dirtyShards.size + this._removedShards.size
    this._shardOpsSinceResize += ops
    if (!rewrite && this._layout === 'v3') {
      // batchchangemoreeach 2048 itemsFilescheckstandardOnce；perFilesincreaseamounteach 64 timescheckstandardOnce，avoideachtimes save dofullLibraryestimatecalculate。
      const threshold = ops > 32 ? 2048 : 64
      if (this._shardOpsSinceResize >= threshold) {
        this._shardOpsSinceResize = 0
        const bytes = estimateShardBytes(this.files, this.entries)
        const target = this._bucketCount * this._bucketSize
        if (bytes > target * 1.5) {
          const next = Math.max(chooseBucketCount(bytes), Math.ceil(this._bucketCount * 1.5))
          if (next > this._bucketCount) {
            this._bucketCount = next
            rewrite = true
          }
        } else if (bytes < target * 0.5) {
          const next = chooseBucketCount(bytes)
          if (next < this._bucketCount) {
            this._bucketCount = next
            rewrite = true
          }
        }
      }
    }
    const needsFormat = (!this._formatWritten || this._formatDirty) && !this._legacyBlocked
    if (!rewrite && !hasFiles && this._dirtyShards.size === 0 && this._removedShards.size === 0) {
      if (needsFormat) {
        if (this._bucketCount === 0) this._bucketCount = 1
        this._writeFormat()
      }
      return true
    }
    if (rewrite) {
      if (!this._mergeShardDiskForRewrite()) return false
      if (this._layout !== 'v3' || this._bucketCount === 0) {
        this._bucketCount = chooseBucketCount(estimateShardBytes(this.files, this.entries))
      }
      const written = this._rewriteAllBuckets()
      this._writeFormat()
      this._layout = 'v3'
      this._needsShardRewrite = false
      this._compactQueue.clear()
      this._dirtyShards.clear()
      this._removedShards.clear()
      this._shardOpsSinceResize = 0
      this._cleanupShardFiles(written)
      return true
    }

    const touched = new Map()
    const add = (rel, kind) => {
      const index = bucketIndexOf(rel, this._bucketCount)
      let group = touched.get(index)
      if (!group) {
        group = { dirty: new Set(), removed: new Set() }
        touched.set(index, group)
      }
      group[kind].add(rel)
    }
    for (const rel of this._removedShards) add(rel, 'removed')
    for (const rel of this._dirtyShards) if (!this._removedShards.has(rel)) add(rel, 'dirty')

    let ok = true
    for (const [index, group] of touched) {
      const disk = this._readBucket(index)
      if (!disk) {
        ok = false
        continue
      }
      // firstcollectuseDiskupotherProcesspair“nottouchtouchFiles”OfUpgrade，avoidwholebucketrepeatwriteputitpluralcoverdrop。
      for (const [rel, item] of disk) {
        if (group.dirty.has(rel) || group.removed.has(rel)) continue
        const base = this._baseFileSha.get(rel) ?? null
        const diskSha = item.record?.sha256 ?? null
        if (diskSha !== base || !(rel in this.files)) this._adoptBucketItem(rel, item)
      }
      for (const rel of group.dirty) {
        const local = this.files[rel]
        if (!local) continue
        const diskItem = disk.get(rel)
        const base = this._baseFileSha.get(rel) ?? null
        const nextSha = local.sha256 ?? null
        const diskSha = diskItem?.record?.sha256 ?? null
        if (diskItem && diskSha !== base && diskSha !== nextSha) {
          const localAt = isoMs(local.indexedAt)
          const diskAt = isoMs(diskItem.record?.indexedAt)
          if (localAt <= diskAt) {
            this._adoptBucketItem(rel, diskItem)
            this._warnConflict(rel)
            disk.set(rel, diskItem)
            continue
          }
        }
        disk.set(rel, { record: local, entries: this.entries[rel] || [] })
        this._baseFileSha.set(rel, nextSha)
      }
      for (const rel of group.removed) {
        const diskItem = disk.get(rel)
        const base = this._baseFileSha.get(rel) ?? null
        if (diskItem && (diskItem.record?.sha256 ?? null) !== base) {
          this._adoptBucketItem(rel, diskItem)
          this._warnConflict(rel)
          continue
        }
        disk.delete(rel)
        this._baseFileSha.delete(rel)
      }
      try {
        this._writeBucket(index, disk)
      } catch (err) {
        ok = false
        console.error(`[dsh-project-memory] bucket ${index} write failed: ${err?.message || err}`)
        continue
      }
      for (const rel of group.dirty) this._dirtyShards.delete(rel)
      for (const rel of group.removed) this._removedShards.delete(rel)
    }
    if ((!this._formatWritten || this._formatDirty) && !this._legacyBlocked) {
      if (this._bucketCount === 0) this._bucketCount = 1
      this._writeFormat()
    }
    if (ok) this._cleanupShardFiles()
    return ok
  }

  /** exit/UninstallpathOfSyncfallback（See util/flush.js）。 */
  flushPending(timeoutMs = 1500) {
    return this.save({ timeoutMs })
  }

  /** LockcompeteafterOflimitedtimesdelayRetry；FailstillkeepholddirtyState，downOncewritecontinuetry。 */
  _scheduleSaveRetry() {
    // intervalseparateTableAnd staleMs OfcouplecombineSee `LOCK_RETRY_DELAYS`（samemachinecrashcollapseLockby pid judgeactivestandimmediatelyrecycle，thisInonlyallowcrossmachine stale Lock）。
    const delays = LOCK_RETRY_DELAYS
    if (this._saveRetryTimer || this._saveRetryAttempts >= delays.length) return
    const delay = delays[this._saveRetryAttempts++]
    this._saveRetryTimer = setTimeout(() => {
      this._saveRetryTimer = null
      try {
        this.save({ timeoutMs: 2000 })
      } catch (err) {
        console.error(`[dsh-project-memory] deferred save failed: ${err?.message || err}`)
      }
    }, delay)
    this._saveRetryTimer.unref?.()
  }

  /** ConflictonlyhintOnce：This is“pairsideUpgrademorelate”OfnormalConcurrencyresult，noteachroundspamOfthereforeobstacle。 */
  _warnConflict(rel) {
    if (this._conflictWarned.has(rel)) return
    this._conflictWarned.add(rel)
    console.error(`[dsh-project-memory] ${rel} changed by another dsh process; this local copy was not written (it will be re-derived on the next scan).`)
  }

  /**
   * writediskbeforeputotheroneProcessalreadywrite diskOfsmalldocumentMergeintocome：same id take `updatedAt` newOfoneside，thisProcessdeletedropOf id
   * usetombstoneblock，avoid"deletedonealsobypairsideOfolddeputythisrepeatactive"。divideslicenot gothisIn（by hash Conflictchecktest）。
   */
  _mergeAuxFromDisk() {
    const before = this._readErrors.size
    if (this._dirtyInsights) {
      // firstby“uptimeswrite diskbaseline”recordtombstone：prune/applyDecay waitoriginalground splice not viapass replaceInsightItems。
      // created alsoonestartpatchrecord：normalpathup replaceInsightItems alreadyviaputnew id recordpass，thisInisidempotentOf；
      // fewthisBranchtime，willcomeifhave“directly splice newincrease”Ofwritemethod，newItemsitemwillinwrite disktimebywhenbecomepairendDeleteanddiscarddrop。
      const current = new Set(this.insights.items.map((it) => it?.id).filter(Boolean))
      trackIdChanges(this._baseInsightIds, current, {
        deleted: this._deletedInsightIds,
        created: this._createdInsightIds,
      })
      const disk = this._loadJson(path.join(this.dir, INSIGHTS_FILE), null)
      const merged = mergeById({
        diskItems: isRecord(disk) && Array.isArray(disk.items) ? disk.items : null,
        localItems: this.insights.items,
        deletedIds: this._deletedInsightIds,
        createdIds: this._createdInsightIds,
      })
      if (merged) {
        this.insights = { ...this.insights, items: merged }
        this._baseInsightIds = new Set(this.insights.items.map((it) => it?.id).filter(Boolean))
        this._auxVersion++
      }
    }
    if (this._dirtyTasks) {
      const disk = this._loadJson(path.join(this.dir, TASKS_FILE), [])
      if (Array.isArray(disk)) {
        const byId = new Map()
        for (const t of disk) if (isRecord(t) && t.id) byId.set(t.id, t)
        for (const t of this.tasks) {
          if (!isRecord(t) || !t.id || this._deletedTaskIds.has(t.id)) {
            if (isRecord(t) && t.id) byId.delete(t.id)
            continue
          }
          const prev = byId.get(t.id)
          if (this._staleAnchorIds.has(t.id)) {
            this._staleAnchorIds.delete(t.id)
            // by**Mergeafter**OfItemsitemdecide：otheroneProcesscancanjustgivethisItemsanchorwritedonememory，cannotfollowwearingempty shellonestartdelete。
            const mergedInsights = prev
              ? mergeTaskInsights(t, prev, this._baseTaskInsightIds.get(t.id) || new Set())
              : (Array.isArray(t.insights) ? t.insights : [])
            if (mergedInsights.length === 0) {
              byId.delete(t.id)
              this._deletedTaskIds.add(t.id)
              this._createdTaskIds.delete(t.id)
              continue
            }
          }
          if (!prev) {
            // same insights：Diskmissing = pairsidedeletedone，onlythisProcessnewbuildOfTaskonlypatchwrite。
            if (this._createdTaskIds.has(t.id)) byId.set(t.id, t)
            continue
          }
          // TasklevelItemsitemSingleuniqueMerge：twoedgeallcancannewincrease/Delete，bywholeItemsTaskOftimepokechooseonesidewillsilentdiscardoneedge。
          const base = this._baseTaskInsightIds.get(t.id) || new Set()
          const mergedInsights = mergeTaskInsights(t, prev, base)
          // Stepsstep/titlewith `updatedAt` forstandard（todo/write AndExpliciteditallwillRefreshit）；FileshotpointonlyRefresh
          // `lastActiveAt`，cannotletitputotheroneProcessjustwriteOfStepsstepcoverreturnoldValue。
          const semanticLocal = newerIso(t.updatedAt, prev.updatedAt) >= 0
          const semantic = semanticLocal ? t : prev
          // archiveissemanticState，cannotrely updatedAt guess：normalStepsstep/hotpointwritealsowillRefresh updatedAt。
          // onlythisgroundmutualpairbaseline**Explicitchanged** archived timeonlytakethisground，OtherwiseoneruletakeDisk。
          const baseArchived = this._baseTaskArchived.get(t.id)
          const archived = (t.archived === true) === baseArchived ? prev.archived === true : t.archived === true
          const merged = {
            ...semantic,
            archived,
            insights: mergedInsights,
            ...mergeTaskFileState(t, prev),
            updatedAt: newerIso(t.updatedAt, prev.updatedAt) >= 0 ? t.updatedAt : prev.updatedAt,
            lastActiveAt: newerIso(t.lastActiveAt, prev.lastActiveAt) >= 0 ? t.lastActiveAt : prev.lastActiveAt,
          }
          byId.set(t.id, merged)
        }
        // `removeTask` alreadyputitfromMemorynumberGroupremove，upsurfacelooplooknot reach；not inthisInremovewillinsameOnce save Inbywritereturn。
        for (const id of this._deletedTaskIds) byId.delete(id)
        // not inthisgroundColumnTableInOfcandidate（alreadybyDelete/Migrate）not againfollowtrace；downoneround prune willrelogrecord。
        this._staleAnchorIds.clear()
        this.tasks = [...byId.values()]
        this._auxVersion++
      }
    }
    if (this._dirtyBinding) {
      const disk = this._loadJson(path.join(this.dir, BINDING_FILE), {})
      if (isRecord(disk)) {
        // onlyreturnwrite“mutualpairLoadbaselinehavechangetransform”Ofthisgrounditem。wholecopythisgroundsnapshotcoverwillputotheroneProcessjustchangeOf
        // bindreturnreturnbecomeoldTask，alsowillletthisgroundoldMemoryputpairsidejustdeleteOfSessionrepeatactive。
        const merged = { ...disk }
        const sids = new Set([...Object.keys(this.binding), ...this._baseBinding.keys(), ...Object.keys(disk)])
        for (const sid of sids) {
          const localVal = this.binding[sid]
          const baseVal = this._baseBinding.get(sid)
          if (localVal !== baseVal) {
            if (localVal === undefined) delete merged[sid]
            else merged[sid] = localVal
          } else if (disk[sid] === undefined) {
            delete merged[sid]
          } else {
            merged[sid] = disk[sid]
          }
        }
        this.binding = merged
        this._auxVersion++
      }
    }
    if (this._dirtyWatch) {
      const disk = this._loadJson(path.join(this.dir, WATCH_FILE), [])
      if (Array.isArray(disk)) {
        // crossProcessMergealsobyreturnoneKeydedup：otheroneProcesscancanwritedonesamedirectoryOfotheronekindlargesmallwrite。
        const merged = dedupeWatchRoots([...disk, ...this.watchlist])
          .filter((r) => !this._removedWatch.has(storeKey(r)))
        this.watchlist = merged
        this._auxVersion++
      }
    }
    return this._readErrors.size === before
  }

  getIdfCache() {
    // IDF onlyDependency entries，by entries changemorecalculatenumberinvalid：onlywriteexperience/insight Oronlydocompressrealnot willrebuild IDF。
    if (this._idfCache && this._idfCache.version === this._entriesVersion) {
      return this._idfCache.idf
    }
    const idf = this._rebuildIdf()
    this._idfCache = { version: this._entriesVersion, idf }
    return idf
  }

  _rebuildIdf() {
    const entries = this.allEntries()
    const N = entries.length
    if (N === 0) return {}
    const df = {}
    for (const entry of entries) {
      // corpusmustAnd**retrieve**same origin（search.js Of weightedFieldText contains title×5、keywords、summary、
      // terms、sourcePath）；manualcopydeputythisoncemiss terms/sourcePath，letonlyoutpresentin terms InOfwordgetvirtualhigh IDF。
      const terms = tokenizeRaw(makeSearchText(entry))
      const seen = new Set(terms)
      for (const t of seen) {
        df[t] = (df[t] || 0) + 1
      }
    }
    const idf = {}
    for (const [t, df_t] of Object.entries(df)) {
      idf[t] = Math.log(1 + (N - df_t + 0.5) / (df_t + 0.5))
    }
    return idf
  }

  addWatch(root) {
    // largesmallwriteDifferentOfsamedirectoryviewforsameItems：Otherwise `watch_repo` pass inDifferentlargesmallwritethenlogrecordtwotimes，
    // eachroundscantwotimes；`removeWatch` stillwillmissotheroneItems，Restartafteritalsorepeatactive。
    const key = storeKey(root)
    if (!this.watchlist.some((r) => storeKey(r) === key)) {
      this.watchlist.push(root)
      this._dirtyWatch = true
      this._removedWatch.delete(key)
      this._auxVersion++
      return true
    }
    return false
  }

  removeWatch(root) {
    const key = storeKey(root)
    const before = this.watchlist.length
    this.watchlist = this.watchlist.filter((r) => storeKey(r) !== key)
    if (this.watchlist.length !== before) {
      // tombstonebyreturnoneKeyrecord：DiskupthatItemsmaybeotheronekindlargesmallwriteOfwritemethod。
      this._removedWatch.add(key)
      this._dirtyWatch = true
      this._auxVersion++
    }
    return before !== this.watchlist.length
  }

  fileRecord(relPath) {
    return this.files[relPath]
  }

  markFile(relPath, record) {
    this.files[relPath] = record
    this._dirtyShards.add(relPath)
    this._removedShards.delete(relPath)
  }

  setEntries(relPath, entries) {
    if (entries.length) {
      // searchText inMemoryInmaterialize（Write/retrieveallrelyit），but save() not willputitwritedisk。
      const enriched = entries.map((e) => {
        const out = withoutPersistedDerived({ ...e })
        out.searchText = makeSearchText(out)
        return out
      })
      this.entries[relPath] = enriched
      this._setFileTextChars(relPath, entryTextChars(enriched))
    } else {
      delete this.entries[relPath]
      this._setFileTextChars(relPath, 0)
    }
    this._entriesVersion++
    this._dirtyShards.add(relPath)
    this._removedShards.delete(relPath)
  }

  removeFile(relPath) {
    if (relPath in this.files) {
      delete this.files[relPath]
      delete this.entries[relPath]
      this._setFileTextChars(relPath, 0)
      this._entriesVersion++
      this._dirtyShards.add(relPath)
      this._removedShards.add(relPath)
    }
  }

  /** entries Ofchangemorecalculatenumber：deriveCache（symbolIndex）evidencethisinvalid。 */
  get entriesVersion() {
    return this._entriesVersion
  }

  /**
   * this store Inhavenoneany"fact"。Used forjudge"Valuenot ValuegetforoneItemsrecordaccountputitwrite disk"：fromno byIndexpass、
   * alsono writtenanyeastwestOfroot，not thatcauseOnce**Global** insight hitthenbybuildoutdirectory（Auditsidesamereason）。
   * deliberatenot tune `stats()`——thatitemswill `allEntries()` materialize `searchText`。
   */
  get hasContent() {
    return (
      Object.keys(this.files).length > 0 ||
      this.experience.length > 0 ||
      this.tasks.length > 0 ||
      this.insights.items.length > 0 ||
      Object.keys(this.binding).length > 0 ||
      this.watchlist.length > 0
    )
  }

  /** stillhavemultiplefewitemsolddivideslicewaitwearingby save() compressreal（0 = storeamountalreadyreceivecollect）。 */
  get pendingCompaction() {
    return this._compactQueue.size
  }

  allEntries() {
    const out = []
    let materialized = 0
    for (const [relPath, list] of Object.entries(this.entries)) {
      let addedChars = 0
      for (const entry of list) {
        // searchText not write disk，firsttimesusetotimeon demandmaterializeandhanginpairimageup（same entry onlycalculateOnce）。
        if (entry.searchText === undefined) {
          entry.searchText = makeSearchText(entry)
          addedChars += entry.searchText.length
          materialized++
        }
        out.push(entry)
      }
      // materializeisrealhitrealOfMemoryincreaseamount（70119 ItemsitemMeasured +34MB），mustintoupper bound——byFilesReplace，Andwritepathsamesemantic。
      if (addedChars) this._setFileTextChars(relPath, (this._fileTextChars.get(relPath) || 0) + addedChars)
    }
    // materializeonlychange entry pairimage、not change entries buildbecome，`_entriesVersion` not move，placewithneedSingleuniqueOfinvalidKey。
    if (materialized) this._materializeVersion++
    return out
  }

  // v0.4 Of experience readWriteportalreadywithstatisticsonestorageDelete：experiencestrokerecordpresentinis `kind:'experience'` Of insight，
  // `experience.json` onlyremaining `_migrateExperienceToInsights` OfImportsourcethisoneRole。

  stats() {
    return {
      files: Object.keys(this.files).length,
      entries: countEntries(this),
      // experiencestrokerecord = insight In kind:'experience' Ofthatsome（containsfrom v0.4 ImportOf）。project levelforstandard。
      experience: this.insights.items.filter((it) => it && it.kind === 'experience').length,
      tasks: this.tasks.length,
      tasksActive: this.tasks.filter((t) => !t.archived).length,
      tasksArchived: this.tasks.filter((t) => t.archived).length,
    }
  }

  // ---- TaskBridge: task entities + per-session binding ----

  getTasks() {
    return this.tasks
  }

  getTask(id) {
    return this.tasks.find((t) => t.id === id)
  }

  addTask(task) {
    this.tasks.push(task)
    if (task?.id) {
      this._deletedTaskIds.delete(task.id)
      this._createdTaskIds.add(task.id)
    }
    this._dirtyTasks = true
    this._auxVersion++
  }

  updateTask(id, updates) {
    const task = this.tasks.find((t) => t.id === id)
    if (!task) return false
    Object.assign(task, updates, { updatedAt: new Date().toISOString() })
    this._dirtyTasks = true
    this._auxVersion++
    return true
  }

  removeTask(id) {
    const idx = this.tasks.findIndex((t) => t.id === id)
    if (idx === -1) return false
    this.tasks.splice(idx, 1)
    this._deletedTaskIds.add(id)
    this.removeBindingsForTask(id)
    this._dirtyTasks = true
    this._auxVersion++
    return true
  }

  /**
   * cleardropallpointtowardthatTaskOfSessionbind。Taskalreadystopusetimebindagainkeepwearing，onlywillindownOnce todo Writetimeby
   * whenbecome"noneTask"againbuildoneItems，oldItemsitembutforeveroccupywearing binding.json。
   * @param {string} taskId
   * @returns {boolean} isnotrueOfdeletedropdonebind
   */
  removeBindingsForTask(taskId) {
    let changed = false
    for (const sid of Object.keys(this.binding)) {
      if (this.binding[sid] !== taskId) continue
      delete this.binding[sid]
      this._deletedBindings.add(sid)
      changed = true
    }
    if (changed) {
      this._dirtyBinding = true
      this._auxVersion++
    }
    return changed
  }

  setBinding(sessionId, taskId) {
    if (!sessionId) return
    this.binding[sessionId] = taskId
    this._deletedBindings.delete(sessionId)
    this._dirtyBinding = true
    this._auxVersion++
  }

  getBoundTaskId(sessionId) {
    return sessionId ? this.binding[sessionId] : undefined
  }

  removeBinding(sessionId) {
    if (sessionId && sessionId in this.binding) {
      delete this.binding[sessionId]
      this._deletedBindings.add(sessionId)
      this._dirtyBinding = true
      this._auxVersion++
    }
  }

  /**
   * eachitemitemTasknumberuplimitwithitemitembodyaccumulateselfadaptshould；exceedlimitby lastActiveAt archivemostold（onlystatisticscalculatenon-archived）。
   * **stillbySessionbindOfTasknot refAndtrim**：bindimplywearing"Taskstillno End，certainitemsSessionwithtimewillreturncomeconnectwearingdry"。
   * oneknifecutwillputlongphasehangwearingOfbindTasksilentarchive，Sessionreturncomewrite todo timewillotherbuildoneItemsnewTask，historybysplitbecome
   * twoItems、originalItemsitembecomearchiveorphan。costisactiveColumnTablecancanmultipleoutbindTasknumberItems——This isdeliberatetakegive up；thinktruepositive
   * stopdroponeTask，firstsolvebindOrExplicitarchive。
   * @returns {number} thisroundarchiveOfItemsnumber
   */
  pruneTasks() {
    const fileCount = Object.keys(this.files).length
    const maxTasks = Math.min(100, Math.max(5, Math.floor(fileCount / 20)))
    const bound = new Set(Object.values(this.binding || {}))
    // teamanchorisHostTaskOfmirrorlike，generatelifeweekphasebyHost（team/task snapshot）manage：thisgroundcontainamount GC not thatputitarchive，
    // Otherwise"by id straightread、fromnot bind"OfanchorwillinTaskonemultipletimesilentinvalid，putbindrequirefromafterdoorputreturncome。
    // empty shellanchorotherpassphaserecycle（_pruneStaleTeamAnchors），not relycontainamountfallback。
    const nonArchived = this.tasks.filter((t) => !t.archived && !bound.has(t.id) && !t.teamTaskId)
    // Andpanel/`/tasks`/`list_tasks` Ofsort、wastediscardanchorrecyclesameportpath（See `recencyMs`）：
    // dirtytimepokenot againvia `new Date()` changebecome NaN put sort ordermessbecomenotdefine。
    const toArchive = nonArchived.length > maxTasks
      ? [...nonArchived].sort((a, b) => recencyMs(a) - recencyMs(b)).slice(0, nonArchived.length - maxTasks)
      : []
    for (const task of toArchive) {
      task.archived = true
      this._dirtyTasks = true
    }
    if (toArchive.length) this._auxVersion++
    this._pruneStaleTeamAnchors(bound)
    return toArchive.length
  }

  /**
   * logrecordpassphaseempty team anchor，waitwritediskMergetimeagainrecycle。teamanchor mirrorHostTask，butnoneanyTasklevel memoryOf
   * anchoronlyisWritebydedup/left after promoteOftraces；HostOfDeleteEventnot onedefinitely reacheachProcess（lead offline、
   * teamPluginUninstall、teamEnd），nonethisgroundrecyclethenwillpermanentkeepin tasks.json andpanelIn。
   *
   * thisIn**onlylogrecordnot delete**：thisgroundMemoryInOfemptynot waitatDiskupalsono personwritten——otheroneProcesscancanjustgivethisItemsanchor
   * storedonememory。truepositiveremovein `_mergeAuxFromDisk` InbyMergeafterOfItemsitemdecide，avoidputotherpersonOfWriteonestartdeletedrop。
   * havememory、justactivemovepass、Still hasSessionbindOfanchorallnot logrecord。
   * @param {Set<string>} bound - Still hasSessionbindOfTask id。
   * @returns {number} thisroundnewlogrecordOfItemsnumber
   */
  _pruneStaleTeamAnchors(bound) {
    const now = Date.now()
    const stale = (t) => now - recencyMs(t) > STALE_TEAM_ANCHOR_MS
    let added = 0
    for (const t of this.tasks) {
      if (!t.teamTaskId || bound.has(t.id) || !stale(t)) continue
      // shapedifferentconstant（insights notnumberGroup）by"haveinnercontain"Handle：rathercanfewrecycle，alsocannotputlooknot understandOfDatadeletedrop。
      if (!Array.isArray(t.insights) || t.insights.length) continue
      if (this._staleAnchorIds.has(t.id)) continue
      this._staleAnchorIds.add(t.id)
      added++
    }
    // noneotherOfdirtyDatatime save() willearlyreturn，Mergelogicthenrunnot reach：markrecordOncedirty，letthistimes commit truepositivewrite diskandrecycle。
    if (added) this._dirtyTasks = true
    return added
  }

  /**
   * @param {(store: ProjectMemoryStore) => any} fn changemorefuncnumber
   * @param {{save?: boolean}} [options] save=false timeonlymarkdirty，bycallsideinreturncombineEndstatisticsone flush
   *   （FilesTooleachreadOnceallwillUpgradeTaskhotpoint，pertimeswrite diskwillput tasks.json writebecomeeachToolcallOnce）。
   */
  commit(fn, options = {}) {
    const result = fn(this)
    this.pruneTasks()
    if (options.save !== false) this.save()
    // save:false onlypushlatewrite disk，cannotdiscarddrop"stillhavedirtyData"——OtherwisereturncombineEndbefore cd toNonerootdirectoryOrProcessconstantresident，
    // thistimeshotpointUpgradethenforeveronlyinMemoryIn。
    else if (this.hasDirty()) trackDirty(this)
    return result
  }

  /**
   * WriteoneItemsFilesUpgrade，with expectedHash do CAS。
   * @returns {boolean} true = alreadyWrite；false = FilesselfScanafteralsobychangemove，thistimesreject
   *   （callsideletthatItemsitemkeepholdnotfallsnapshot，downoneroundRetry）。
   * removeItemsitemnot viapassthisIn：callsidein commit Indirectly removeFile（See index-pipeline.js）。
   */
  applyFileUpdate(relPath, { expectedHash, hash, entries, type, size, mtimeMs }) {
    if ((this.fileRecord(relPath)?.sha256 ?? null) !== (expectedHash ?? null)) return false
    const previous = this.fileRecord(relPath)
    const record = {
      sha256: hash,
      size,
      type,
      indexedAt: new Date().toISOString(),
    }
    // `explicit` is"thisFilesnot inScanclearSingleIn（gitIgnore / roots.exclude），butworkpersonExplicitIndexpass"Of
    // uniquerely onprove：watch/lazy reIndexittimemustkeepkeep，OtherwisedownOnce index_repo Of unseen Cleanupwillputitdeletedrop。
    if (previous?.explicit) record.explicit = true
    // mtime is**addspeeduseOfCache**，notfact：missingdoneonlyisreturntransformbecomeeachtimeswholeread + hash（old store OfItemsitemthennone）。
    if (typeof mtimeMs === 'number' && Number.isFinite(mtimeMs)) record.mtimeMs = mtimeMs
    // firstwrite entries againwrite files：`setEntries` In makeSearchText/Memorydivideconfigcancanthrow（extremeendbutexists）。
    // orderreversepasscomeOfwords，files alreadypointtowardnew hash、entries stillisoldOf，downOnceScanwillby mtime/size fastpath
    // whenbecome"notchangemore"directlyskippass，oldItemsitemthenpermanentkeepinLibraryIn。
    this.setEntries(relPath, entries)
    this.markFile(relPath, record)
    return true
  }

  /**
   * innercontainno change、onlyis mtime changedone（touch / checkout / stilloriginal）timeputnew mtime recordreturngo。
   * not recordreturngoOfwords `planFileIndex` Offastpathforeverlifenot mid，eachtimesScanall mustrewholereadonetimesthisFiles。
   * onlymarkdirty、not immediatelywrite disk：callsidethiscometheninOnceScan/onebatchIn，waitthatOnce save onestartwrite。
   * @returns {boolean} isnotrueOfchangedone（Used forTestAnddiagnose）
   */
  refreshMtime(relPath, mtimeMs) {
    const rec = this.files[relPath]
    if (!rec || typeof mtimeMs !== 'number' || !Number.isFinite(mtimeMs)) return false
    if (rec.mtimeMs === mtimeMs) return false
    this.files[relPath] = { ...rec, mtimeMs }
    this._dirtyShards.add(relPath)
    this._removedShards.delete(relPath)
    return true
  }
}

function existsSafe(p) {
  try {
    statSync(p)
    return true
  } catch {
    return false
  }
}

export function storeOverview(store) {
  let latest = null
  for (const rec of Object.values(store.files)) {
    if (rec.indexedAt && (!latest || rec.indexedAt > latest)) latest = rec.indexedAt
  }
  return {
    files: Object.keys(store.files).length,
    entries: countEntries(store),
    // not tune store.stats()：overview alsowillbyfeedbarestub（Test/itemIndexsummarize），fewoneRequiredsidemethodthenfewoneplacecrashpoint。
    experience: Array.isArray(store.insights?.items) ? store.insights.items.filter((it) => it && it.kind === 'experience').length : 0,
    latest,
  }
}
