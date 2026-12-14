import path from 'node:path'
import { statSync } from 'node:fs'
import {
  ROOT_SOURCES,
  excludedEntryForPath,
  findProjectRoot,
  findProjectRootWithSource,
  isGitIgnored,
  isGitIgnoredBatch,
  isDefaultIgnoredRel,
  isHiddenPath,
  memoryRootFor,
  relativePath,
  rootRejection,
  storeKey,
} from './util/fs.js'
import { DROP, OVERSIZE, UNCHANGED, commitFileUpdates, fileKind, planFileIndex, toFileUpdate } from './index-pipeline.js'
import { ProjectMemoryStore } from './store.js'
import { onFileObserved } from './enhancer.js'
import { sessionWorkingDir } from './util/session-dir.js'
import { clearIndexFailure, recordIndexFailure } from './index-failures.js'

// root derivationStrategyconverged to util/fs.js（unique implementation）。thisInreExport，keep existing import pathcanuse。
export { findProjectRoot }

/**
 * lazyIndexOfbecomethisstructure（9p ProxyMeasured，native NTFS same orderonlyisconstantnumbersmall）：
 *   `findProjectRoot`（perlayer readdir）18–45ms、`git check-Ignore`（startProcess）30ms、
 *   wholeread + sha256 4ms、save 35ms。beforetwoitem**eachFileseach payOnce**，AndFilesinnercontainchangeno changeNoneclose。
 *
 * placewiththisIndothreepiecething，andallnot changechangesemantic：
 *   ① rootbydirectoryCache（5s uplimit）：Once flush InOfFilesthroughconstantsamedirectory，othereachFilesgoonetimesancestorfirst；
 *   ② mtime + size notchange → not readdisk、not ask git（`record.mtimeMs` byWritesiderecorddown）；
 *   ③ Once flush only commit Once、onlystartOnce `git check-Ignore`。
 * rootCacheonlystore**bymarkrecordpushout**Ofroot：`session` fallbackis"thiswithstillnonemarkrecord"Ofpushbreak，pin 5s willlet
 * `git init` / `npm init` buildoutcomeOfitemitemfirstfallintoSessionrootOf store（truerootoutpresentafterthenisonecopyrepeatrepeatItemsitem）。
 * costonlyisNonemarkrecorddirectorystillbytimesgoonetimesancestorfirst（AndaddCacheofbeforeConsistent），havemarkrecordOfitemitemhotpathunaffected byaffect。
 * alreadyhavemarkrecordOfrootstillCache 5s：initOfitemdirectoryIn 5s embeddedsetnewbuilditemitem，FilescancanfirstfallintoparentrootOf store，
 * downOnceParsethenreplaceroot、parent store InOfdeputythiskeepgiveScanCleanup——This isCachereplacehotpathOfmustneedtakegive up。
 */
const ROOT_CACHE_TTL_MS = 5000
const ROOT_CACHE_MAX = 4096
const rootCaches = new WeakMap()

function rootCacheFor(config) {
  let cache = rootCaches.get(config)
  if (!cache) {
    cache = new Map()
    rootCaches.set(config, cache)
  }
  return cache
}

function cachedProjectRoot(config, filePath, watchManager, sessionRoot) {
  const cache = rootCacheFor(config)
  const dir = path.dirname(filePath)
  const extraRoots = watchManager ? [...watchManager.roots.keys()] : []
  // Sessionworkdirectory / watch rootcollectcombinechangedone，answercasethencancanchange：allinto key，not dopassphasewithexternalOfinvalid。
  const key = `${sessionRoot || ''}\u0000${extraRoots.join('\u0001')}\u0000${dir}`
  const hit = cache.get(key)
  const now = Date.now()
  if (hit && now - hit.at < ROOT_CACHE_TTL_MS) return hit.root
  const { root, source } = findProjectRootWithSource(filePath, { extraRoots, sessionRoot, config })
  if (!root) return null
  // Sessionrootfallbacknot intoCache：itis"no findtomarkrecord"Ofpushbreak，and"aftercomeonlybuildoutmarkrecord"positiveisuniquecanletitinvalidOfEvent。
  if (source === ROOT_SOURCES.SESSION) return root
  if (cache.size >= ROOT_CACHE_MAX) cache.clear()
  cache.set(key, { root, at: now })
  return root
}

/**
 * onebatch"observetoOfFiles" → each store Once commit。
 *
 * @param {object} config PluginConfig
 * @param {{filePath: string, sessionRoot: string|null, watchManager?: object|null}[]} items
 * @returns {Promise<Map<string, boolean>>} filePath → isnotrueOfWritedoneItemsitem（notchangemore / byexclude / Failallis false）
 */
export async function indexObservedBatch(config, items, watchManager = null) {
  const results = new Map()
  /** needneedintooneStepsjudge（cancantruechangedone）Ofcandidate；notchangemoreOfFilesinthisStepsthenbyexcludedone。 */
  const candidates = []

  for (const item of items) {
    const { filePath: rawPath, sessionRoot } = item
    const key = rawPath
    try {
      if (typeof rawPath !== 'string' || !rawPath) {
        results.set(key, false)
        continue
      }
      // FsTarget.displayPath maybeworkzonemutualpairpath；bySession cwd Parse，cannotfalltoHostProcess cwd。
      if (/^[a-z][a-z0-9+.-]*:\/\//i.test(rawPath) || (/^[a-z][a-z0-9+.-]*:/i.test(rawPath) && !/^[a-z]:[\\/]/i.test(rawPath))) {
        results.set(key, false)
        continue
      }
      const filePath = path.isAbsolute(rawPath) ? rawPath : path.resolve(sessionRoot || process.cwd(), rawPath)
      const kind = fileKind(path.extname(filePath).toLowerCase())
      if (!kind) {
        results.set(key, false)
        continue
      }
      // roots.exclude isitemtreelevelnofix：byexcludeOfFilesconnectrootallnot pushguide，directlynot fallanymemory。
      if (excludedEntryForPath(filePath, config)) {
        results.set(key, false)
        continue
      }
      const root = cachedProjectRoot(config, filePath, watchManager, sessionRoot)
      if (!root || rootRejection(root, config)) {
        results.set(key, false)
        continue
      }
      const relRaw = relativePath(root, filePath)
      // And index_repo/watch sameportpath；judgein store readdiskAnd stat ofbefore，savedropNonepredicate IO。
      if (isHiddenPath(relRaw) || isDefaultIgnoredRel(relRaw)) {
        results.set(key, false)
        continue
      }
      const store = new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load()
      const rel = storeKey(relRaw)
      const record = store.fileRecord(rel)
      const st = statSync(filePath)
      // fastpath：mtime + size allno move → connect git allnot useask。This is"repeatrepeatreadsameoneFiles"Ofmainpath。
      // doc not gothisItemsshortcutpath：old store Of terms returnfillConditionneedlook entries，hand overgive planFileIndex judge。
      if (kind === 'code' && record && typeof record.mtimeMs === 'number' && record.mtimeMs === st.mtimeMs && record.size === st.size) {
        results.set(key, false)
        continue
      }
      candidates.push({ store, root, rel, filePath, key, kind, record, size: st.size, mtimeMs: st.mtimeMs, gitRel: relRaw })
      results.set(key, false)
    } catch {
      results.set(key, false)
    }
  }

  if (candidates.length === 0) return results

  // byrootdivideGroup：sameone flush InsamerootOfFilessharedOnce check-Ignore itemProcess。
  const byRoot = new Map()
  for (const cand of candidates) {
    let list = byRoot.get(cand.root)
    if (!list) {
      list = []
      byRoot.set(cand.root, list)
    }
    list.push(cand)
  }

  for (const [root, list] of byRoot) {
    // gitIgnore onlymanage"**newItemsitem**intonot intocorpus"：alreadyviahaverecordOfItemsitem（thistimesisinnercontainchangedoneneedRefresh）
    // not againpertimesask git —— thatisOnceProcessstart（9p 30ms / native Windows 15–40ms），
    // and"Filesbyaddinto .gitIgnore"by index_repo / watch OfCleanuppathResponsible，not thatinreadpathupjudge。
    const fresh = list.filter((c) => !c.record)
    let ignored = new Set()
    if (fresh.length > 0) {
      try {
        ignored = isGitIgnoredBatch(root, fresh.map((c) => c.gitRel))
      } catch {
        ignored = new Set()
      }
    }
    const kept = ignored.size === 0 ? list : list.filter((c) => !ignored.has(c.gitRel))
    if (kept.length === 0) continue

    const store = kept[0].store
    const updates = []
    /** basefoundationItemsitemwrite diskSuccessafteronlyenterenhanceQueue（orderAnd index_repo / watch Consistent）。 */
    const codeToEnhance = []
    let refreshed = false
    for (const cand of kept) {
      try {
        const plan = await planFileIndex({
          rel: cand.rel,
          filePath: cand.filePath,
          kind: cand.kind,
          config,
          record: cand.record,
          existingEntries: store.entries[cand.rel],
          size: cand.size,
          mtimeMs: cand.mtimeMs,
        })
        if (plan.key === UNCHANGED) {
          // innercontainno change、only mtime changedone：putnew mtime recordreturngo，Otherwisedowntimesstillneedwholereadonetimes。
          if (typeof plan.mtimeMs === 'number' && store.refreshMtime(cand.rel, plan.mtimeMs)) refreshed = true
          clearIndexFailure(cand.root, cand.rel)
          continue
        }
        clearIndexFailure(cand.root, cand.rel)
        if (plan.key === OVERSIZE) {
          // And index_repo samesemantic：FilesrisepassthresholdValueafter，oldItemsitemmustremove，andnotonlyskippassthisround。
          updates.push({ rel: cand.rel, drop: true })
          results.set(cand.key, false)
          continue
        }
        updates.push(toFileUpdate(cand.rel, plan, cand.record))
        if (plan.key !== DROP && plan.type === 'code') codeToEnhance.push([cand.rel, cand.filePath])
        results.set(cand.key, plan.key !== DROP)
      } catch (err) {
        // SingleFilesreaddisk / ParseFailnot affectsamebatchitsitFiles；butneedlogrecord，Otherwise"readdonebutno Indexbecome"
        // inboundarysurfaceupfullynot canSee（pastthisInconnectlogallnone）。
        recordIndexFailure(cand.root, cand.rel, err.message)
        results.set(cand.key, false)
      }
    }

    let addedWatch = false
    if (watchManager && watchManager.addRoot(root)) {
      // onlytruepositivenewlogrecordOfrootonlypersist：addRoot rejectOfroot（not Security/Not exist）not againbyNoneCondition
      // addWatch recordinto watch.json —— thatsamplewillcreateoneeachtimesstartallrepeatactiveOf"zombieroot"。
      addedWatch = store.addWatch(root)
    }

    try {
      if (updates.length > 0) {
        const { stale } = commitFileUpdates(store, { updates })
        // enhanceis「MergeintoalreadyhaveItemsitem」：mustinbasefoundationItemsitemwrite disk**after**enterqueue。firstenterqueuetime enhancer Of
        // commit willSyncruncomplete、withafterbythistimes applyFileUpdate Of setEntries wholesegmentcover（Measured lazy
        // SingleFilesReadwillthereforediscard L2 symbol，even 0 Itemsitem）。
        const staleSet = new Set(stale || [])
        for (const [rel, filePath] of codeToEnhance) {
          if (!staleSet.has(rel)) onFileObserved(store, rel, filePath, config, root)
        }
      }
      // addedWatch alsoneedwrite disk：thisroundcancannoneanyItemsitemUpgrade（Filesalreadyismostnew），butnewlogrecordOf watch root
      // isindependentOffact；not  save OfwordsRestartafteritnot in watch.json In，monitorviewwillsilentfall backstarttimeOfrootcollectcombine。
      else if (refreshed || addedWatch) store.commit(() => {})
    } catch (err) {
      console.error(`[dsh-project-memory] lazy index commit failed for ${root}: ${err.message}`)
    }
  }

  return results
}

export async function indexFile(ctx, config, filePath, watchManager = null, sessionRoot = null) {
  const results = await indexObservedBatch(config, [{ filePath, sessionRoot }], watchManager)
  return results.get(filePath) === true
}

export function codeFirst(paths) {
  return [...paths].sort((a, b) => {
    const aCode = fileKind(path.extname(a).toLowerCase()) === 'code' ? 0 : 1
    const bCode = fileKind(path.extname(b).toLowerCase()) === 'code' ? 0 : 1
    return aCode - bCode
  })
}

export function setupLazyIndexing(ctx, config, watchManager = null) {
  const pending = new Map()
  let timer = null

  const flush = async () => {
    timer = null
    const batch = codeFirst([...pending.keys()]).map((filePath) => ({
      filePath,
      sessionRoot: pending.get(filePath) || null,
    }))
    pending.clear()
    try {
      await indexObservedBatch(config, batch, watchManager)
    } catch (err) {
      console.error(`[dsh-project-memory] lazy index batch failed: ${err.message}`)
    }
  }

  const queue = (filePath, sessionRoot) => {
    pending.set(filePath, sessionRoot || null)
    if (!timer) {
      timer = setTimeout(flush, 300)
      if (timer.unref) timer.unref()
    }
  }

  // nththreeParameterisHostToolExecuteupcontext（tool-fs / str-replace-editor allwith `exec` sendemit），
  // takeitOfSessionworkdirectoryas**thistimesReadplaceinSession**Ofworkdirectory——compare process.cwd() precisesure
  // （web profile downsameProcesscancanhavemultipleSession/itemitem）。0.2.1+ thatdirectoryby workingDirectory
  // projectdecide（cd afterwillchange），See util/session-dir.js。
  ctx.on('fs/observed', (target, observation, actor) => {
    if (!target || !observation || observation.kind !== 'present') return
    if (typeof target.displayPath !== 'string' || !target.displayPath) return
    queue(target.displayPath, sessionWorkingDir(actor?.agent?.session, { agent: actor?.agent }))
  })

  ctx.effect(() => () => {
    if (timer) clearTimeout(timer)
  })
}
