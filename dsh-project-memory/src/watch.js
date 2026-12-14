import { existsSync, statSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { excludedEntryForPath, listProjectFiles, memoryDirName, memoryRootFor, relativePath, rootRejection, scanLimits, storeKey } from './util/fs.js'
import { OVERSIZE, UNCHANGED, commitFileUpdates, fileKind, planFileIndex, toFileUpdate } from './index-pipeline.js'
import { ProjectMemoryStore } from './store.js'
import { onFileChanged, isTypeScriptFile } from './enhancer.js'
import { cfgValue } from './util/config.js'
import { clearIndexFailure, recordIndexFailure } from './index-failures.js'

/**
 * put `watch` / `watchInterval` Of**currentValue**falls on poller。
 *
 * only `watchInterval` is volatile field：settings pagesaveafterHostwill send `loader/volatile-update`，Pluginnot Restart，
 * bythisInbynewValuereorder fixtimedevice。`watch` deliberatenot mark volatile（See `src/index.js` Of schema comment：
 * closedrop monitor equals neglectIndexpassphase，not calculateUserpreference），itonlyinstarttimefrom profile Read。
 * stop() pairno startpassOfrealexampleisemptyoperatework；start() willbynewintervalseparaterepeatcalculate
 * base/backoff/active threesectionbeat。extractbecomefuncnumberisforlet"closedropafternonefixtimedevice、Openafterbynewintervalseparatestart"
 * thisItemsContractcanwithbySingletestdirectlypin（Otherwiseitonlyexistsat apply OfclosePackageIn）。
 * @param {WatchManager} watchManager polldevice
 * @param {object} config Plugin Config（volatile fieldis ref）
 * @returns {boolean} currentisnoinpoll
 */
export function applyWatchSettings(watchManager, config) {
  watchManager.stop()
  if (cfgValue(config, 'watch') === false) return false
  watchManager.start(normalizeWatchIntervalMs(Number(cfgValue(config, 'watchInterval')) * 1000))
  return true
}

/**
 * putConfigInOfmssecondValuereturnonebecome**realboundarywilluseOf**pollintervalseparate：illegalValuereturnfall 30s，combinemethodValuedownlimit 1s。
 * ToolreportAnd `start()` mustreadsame，Otherwise `watchInterval: 0` willreport "0s"、realboundary 1s。
 */
export function normalizeWatchIntervalMs(intervalMs) {
  const raw = Number(intervalMs)
  return Number.isFinite(raw) ? Math.max(raw, 1000) : 30000
}

/**
 * BoundedConcurrency map。Sync `statSync` loopin Windows（especiallyits WSL hang `/mnt/c`）willputEvent Loopcardhold：
 * 400 FilesMeasured ~0.9s、12k Filesbysamecompareexampleisfewtensecond，phaseintervalpanelAndToolcallfullpartstopswing。
 * changeuse `fs/promises.stat` + 16 Concurrency：totalamountunchanged，mainThreadwait I/O timecanwithletoutgo。
 */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    for (;;) {
      const index = next++
      if (index >= items.length) return
      out[index] = await fn(items[index], index)
    }
  })
  await Promise.all(workers)
  return out
}

export class WatchManager {
  constructor(_ctx, config) {
    this.config = config
    this.roots = new Map()
    /**
     * `storeKey(root)` → `roots` InrealboundarymakeuseOfwritemethod。Windows/macOS uplargesmallwriteDifferentOfpathissame
     * objectreasondirectory：nonethislayerIndex，sameoneitemitemwillbylogrecordtwotimes（eachroundscantwotimes），and `watch_repo({watch:false})`
     * onlydeletegetdropitsmidoneItems。
     */
    this._rootsByKey = new Map()
    this.timer = null
    this._polling = false
    this._truncationWarned = new Set()
    /** alreadythen「readnot reachOfdirectory」alertpassOfroot，onlyhintOnce。 */
    this._unreadableWarned = new Set()
    /** alreadythen「skippassdoneembedsetproject root」alertpassOfroot，onlyhintOnce。 */
    this._nestedStoreWarned = new Set()
    /**
     * alreadythen「rootinRunphaseinfolose」alertpassOfroot，onlyhintOnce。rootreturncometimefromthisIndeletedrop，
     * thissampleit**downOnce**againinfolosestillwillagainalertOnce（longphasehangwearingOfrootnot thateachroundspam）。
     */
    this._missingWarned = new Set()
    /** positiveinrunreturncombineOfSession id collectcombine：**multipleSession**downtaskoneinrunthencalculateactive（See setSessionActive）。 */
    this._activeSessions = new Set()
    this._active = false
    this._activeInterval = undefined
  }

  /** PackagecontainsthatpathOfalreadyRegisterroot（mostlongprefix）：lazyIndexevidencethisputFilesreturntoExplicit watch passOfNonemarkrecorditemitemIn。 */
  rootContaining(absPath) {
    let best = null
    for (const root of this.roots.keys()) {
      const rel = path.relative(root, absPath)
      if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) continue
      if (!best || root.length > best.length) best = root
    }
    return best
  }

  /** dangerrootisnobyExplicitputRow（compatiblecontainoldcallpoint；judgestatisticsonego rootRejection，deny/exclude stillpriority）。 */
  unsafeAllowed() {
    return this.config?.allowUnsafeRoots === true
  }

  restorePersisted() {
    const cwd = process.cwd()
    // cwd ishomedirectory/systemdirectorytimedirectlyskippass：must「firstjudgeagain load」，OtherwiselegacykeepOfhuge store lightreaddiskthen can OOM。
    if (rootRejection(cwd, this.config)) return
    // use load() OfReturnValue：storeCache hittimeReturnOfisCacherealexample，ignoreitwillgetEmpty store。
    const store = new ProjectMemoryStore(memoryRootFor(cwd, this.config.memoryDir)).load()
    if (existsSync(store.dir)) {
      let dropped = 0
      for (const root of [...store.watchlist]) {
        if (typeof root !== 'string' || !root) continue
        // selfhealremovetwoclassItemsitem：alreadyNot existOfroot（eachroundwhiterun，stillwillputdirectoryre mkdir outcome），
        // AndbycurrentConfigcannotwholebodyListenOfroot。downOncestartselfmoveremove，not needneedUsermanualdelete watch.json。
        if (!existsSync(root) || rootRejection(root, this.config)) {
          store.removeWatch(root)
          dropped++
          continue
        }
        // Filespath（historylegacykeep / manualchange watch.json）alsoremove：addRoot presentinonlyacceptdirectory。
        // hasRoot bylargesmallwritereturnonejudge：DiskupmaybeotheronekindwritemethodOfsameItems。
        if (!this.addRoot(root) && !this.hasRoot(root)) {
          store.removeWatch(root)
          dropped++
        }
      }
      if (dropped) store.save()
    }
  }

  addRoot(root) {
    // rootdirectoryNot existthenreject：Otherwiseeachround poll Of commit → save → mkdirSync willputitre「Create」outcome。
    if (!existsSync(root)) return false
    // FilesnotcanpollOfroot：readdir/listProjectFiles willeachroundFail，persistafterstillwillinstarttimereverserepeatselfheal。
    try {
      if (!statSync(root).isDirectory()) return false
    } catch {
      return false
    }
    // Filessystemroot / homedirectory / systemprefix / roots.deny / roots.exclude not wholebodyListen（itemdirectoryallow），
    // exceptnonConfigExplicitputRow（onlyinnersetnameSinglecanputRow）。
    if (rootRejection(root, this.config)) return false
    // sameobjectreasondirectory（largesmallwritenot sensitiveplatform）not repeatrepeatlogrecord。
    const key = storeKey(root)
    if (this._rootsByKey.has(key)) return false
    if (!this.roots.has(root)) {
      // **not inthisIn load()**：`restorePersisted()` willpairwholeItems watchlist peritems addRoot，urgentcutreaddiskwaitat
      // 「watch passmultiplefewitemsroot，startthenSyncreadmultiplefewitems store Offullpart shard」。store to pollRoot needneedtimeonlytake。
      this.roots.set(root, {
        snapshot: {},
        // rel → uptimesalreadyupreportOfError。badFileseachroundallwillRetry，perroundhitprintwillspam。
        failures: new Map(),
      })
      this._rootsByKey.set(key, root)
      return true
    }
    return false
  }

  /** thisdirectoryisnoalreadyinmonitorview（largesmallwritenot sensitiveplatformbyreturnoneafterOfpathjudge）。 */
  hasRoot(root) {
    return this._rootsByKey.has(storeKey(root))
  }

  /**
   * eachroot**on demand**take store（hit `storeCache` immediately O(1)）。thisclassnot longphaseholdhaverealexample：Otherwiseperoutpair watch
   * rootnot saveMemory，truebyperoutafter `load()` stillwillagainbuildonecopy，same root outpresenttwocopymutualnot canSeeOfState。Memoryupper bound
   * thereforereturnto `STORE_CACHE_MAX_BYTES`，not by「watch donemultiplefewitemsroot」decide。
   */
  storeFor(root) {
    return new ProjectMemoryStore(memoryRootFor(root, this.config.memoryDir)).load()
  }

  removeRoot(root) {
    const key = storeKey(root)
    const actual = this._rootsByKey.get(key)
    if (actual !== undefined) {
      this._rootsByKey.delete(key)
      return this.roots.delete(actual)
    }
    // fallback：roots cancanbyexternalpartdirect writepass（diagnose/Test），byoriginalwritemethodagaintryOnce。
    return this.roots.delete(root)
  }

  start(intervalMs = 30000) {
    // illegalValue（NaN/undefined）willletfixtimedevicereturntransformbecome 1ms pollhitfullEvent Loop，thereforereturnreturnDefault 30s。
    this._baseInterval = normalizeWatchIntervalMs(intervalMs)
    // emptyidlereturnavoid：connectcontinuenonechangetransformOfroundtimesputintervalseparatefliptimes，mostlong 2 divideclockoneround；anychangetransformimmediatelyreturnto base。
    // pollis O(tree) Of walkDir + perFiles stat（thisrepoLibraryoneroundMeasured 58–87ms），constantresident 15s oneroundallingrind I/O。
    this._maxInterval = Math.max(this._baseInterval, Math.min(this._baseInterval * 8, 120000))
    // activefallback：**havepersonpositiveinrunreturncombine**timeputsectionbeatpress tomostlow（Default 5 divideclock、andnot smallat base Of 10 times）。
    // not"forevernot Scan"——externalparteditdevicechangeFiles、Orreturncombineonestraightnot End（crashcollapse/longTask）timeIndexstillwillselfheal。
    this._activeInterval = Math.max(this._baseInterval * 10, 300000)
    this._interval = this._baseInterval
    // repeatposmustin guard ofbefore：settings pagesavego stop() → start()，and stop() willput _stopped set true。
    // such asresultpollpositiveinintoRow（_polling=true），thisInOfmentionbeforeReturnwillkeepdown _stopped=true，thatoneround _tick() receivetailtime
    // see"alreadyStop"thennot againqueuedownoneround——watch permanentstopswing，and applyWatchSettings() stillReturn true。
    // inflyOfoneroundEndtime _tick() willbynewOf _baseInterval/_activeInterval continueup。
    this._stopped = false
    // pollIn Progress `timer` willshorttempfor null；thistimeagain start willqueuenthtwoitemsfixtimedevice。waitthisroundEndby `_tick()` selfcontinue。
    if (this.timer || this._polling) return
    this._schedule()
  }

  /**
   * Sessionactivetrustnumber：haveSessioninrunthenputpollpress tomostlow，**returncombineEndimmediatelyMergescanOnce**。
   * pollisunique"Userno inwait、butstillinflowermachinedevice"Ofgroundside，Scantimemachinejustgoodmostnot thatgrab CPU；activephaseintervalOf
   * realchangemovebydownoneroundfallback（≤ activeInterval cover），returncombineEndOncepropertyandenter。
   * @param key - Sessionmarkrecognize（`session.id`）；multipleSessiondowntaskoneactiveimmediatelyactive。
   * @param active - thatSessionisnopositiveinrunreturncombine。
   */
  setSessionActive(key, active) {
    const id = String(key)
    if (active) this._activeSessions.add(id)
    else this._activeSessions.delete(id)
    const next = this._activeSessions.size > 0
    if (next === this._active) return
    this._active = next
    // no  start()（watch: false）Oralready stop()：onlyrecordState，dont touchfixtimedevice。
    if (this._stopped || this._activeInterval === undefined) return
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    if (next) {
      this._interval = this._activeInterval
      this._schedule(this._activeInterval)
    } else if (!this._polling) {
      // returncombineEnd：immediatelypatchscan，thenafterreturntoconstantrulesectionbeat。
      // such asresultalreadyviahaveoneround poll inrun，not needinthisInagainstartoneround：`poll()` Of reentry guard willputitwhenbecome
      // "thisroundNonechangetransform"（Return false），`_tick()` thusbyNonechangetransformputintervalseparatefliptimes；inflythatroundtruepositiveEndtime
      // alsocauseforfixtimedeviceAlready existsandlowernot return base——returncombineEndOfpatchscanbypushlatetoreturnavoidintervalseparateafter。
      void this._tick()
    }
  }

  _schedule(interval = this._interval) {
    if (this._stopped || this.timer) return
    this.timer = setTimeout(() => this._tick(), interval)
    if (this.timer.unref) this.timer.unref()
  }

  async _tick() {
    this.timer = null
    // stop() afterifstillhavefixtimedevicealreadyviaTrigger，cannotagainscanoneround。
    if (this._stopped) return
    let changed = false
    try {
      changed = await this.poll()
    } catch {
      // poll() innerpartalreadyperrootfallback；thisInguaranteeNonediscusssendgeneratewhatallonefixqueuedownoneround，not willsilentstopdrop watch。
    }
    if (this._stopped) return // during polling was stop() done，do not schedule next round
    this._interval = this._active
      ? this._activeInterval
      : changed ? this._baseInterval : Math.min(this._interval * 2, this._maxInterval)
    // poll phaseintervalcancanalreadyqueuepassdownoneround；havethennot againcover，Otherwiseoldsentencehandleleakleak、pollfreqratefliptimes。
    if (!this.timer) this._schedule()
  }

  stop() {
    this._stopped = true
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }

  async poll() {
    // slowpollphaseintervalagaintimesintoenterdirectlyskippass（recursivereturn setTimeout downnormalnot willstackadd，keepkeepworkdefense）。
    if (this._polling) return false
    this._polling = true
    let changed = false
    try {
      for (const [root, state] of this.roots) {
        try {
          if (await this.pollRoot(root, state)) changed = true
        } catch (err) {
          console.error(`[dsh-project-memory] watch poll failed for ${root}: ${err.message}`)
        }
      }
    } finally {
      this._polling = false
    }
    return changed
  }

  async pollRoot(root, state) {
    // rootcancanbyDelete/rename：cannotgoto storeFor()→save()，OtherwisewillputdeletedropOfrootrebuildoutcome。
    // keepkeepIndexwaitwaitRestore；firsttimesinfolosealertOnce。
    if (!existsSync(root)) {
      // onlyalert、not Cleanup：snapshot / store entries / watch.json fullpartkeepkeep（rootreturncomeimmediatelyRestore）。
      // samerootonlyhintOnce，avoidlongphasehangwearingOfrooteachroundspam；itreturncometime（Seedownside）willfromcollectcombineInremove。
      if (!this._missingWarned.has(root)) {
        this._missingWarned.add(root)
        console.warn(
          `[dsh-project-memory] watch root ${root} does not exist; keeping its existing index and waiting for it to come back. ` +
            'The directory and its store are not recreated; polling continues.',
        )
      }
      return false
    }
    // rootreturncomedone：cleardrop「alreadyalert」markrecord，downOnceagaininfolosewillrehintOnce。
    this._missingWarned.delete(root)
    const seen = new Set()
    const updates = []
    // rel → thisroundcollectcollectOf mtime:size。CommitSuccessafteronlyfallintosnapshot；CAS FailOfItemsitemdownroundRetry。
    const signatures = new Map()
    // thisrounduseOf store：hitCacheimmediately O(1)，byperoutrulerereaddisk。wholeitems pollRoot phaseintervalsharedthisonerealexample。
    const store = this.storeFor(root)

    const { files, truncated, capped, skipped: nestedRoots, unreadable } = listProjectFiles(root, {
      ...scanLimits(this.config),
      nestedStoreName: memoryDirName(this.config),
      config: this.config,
    })
    if (nestedRoots.length && !this._nestedStoreWarned.has(root)) {
      // onlyhintOnce：descriptionitpluralOfolddeputythiswillbythisroundcleardrop。
      this._nestedStoreWarned.add(root)
      const rels = nestedRoots.map((p) => storeKey(relativePath(root, p)))
      console.error(
        `[dsh-project-memory] watch of ${root} skips nested project root(s) with their own store: ${rels.join(', ')}; ` +
          'their content is refreshed by their own root, and any duplicate copy previously indexed here is being removed.',
      )
    }
    if (unreadable.length && !this._unreadableWarned.has(root)) {
      // readnot reach ≠ alreadyDelete：thisroundskippasssnapshotCleanup（Seedownside unseen），alreadyhaveItemsitemoriginalsamplekeepkeep。onlyhintOnce。
      this._unreadableWarned.add(root)
      const rels = unreadable.map((p) => storeKey(relativePath(root, p)))
      console.error(
        `[dsh-project-memory] watch of ${root} could not read ${unreadable.length} director${unreadable.length === 1 ? 'y' : 'ies'} ` +
          `(${rels.join(', ')}); they are skipped and nothing under them is treated as deleted.`,
      )
    }
    if (capped && !this._truncationWarned.has(root)) {
      // onlyhintOnce：This isoneItems**permanent**OfDowngradedescription，noteachroundall mustspamOfthereforeobstacle。
      this._truncationWarned.add(root)
      const { maxFiles, maxDepth } = scanLimits(this.config)
      console.error(
        `[dsh-project-memory] watch scan of ${root} hit the limit (maxFiles=${maxFiles}, maxDepth=${maxDepth}); ` +
          'only part of the tree is refreshed. Raise maxScanFiles/maxScanDepth if this project is legitimately that large.',
      )
    }

    // firstputelementDataConcurrencytakereturncome；Parsestillbyorder，ParseamountonlyAnd"changedoneOfFiles"haveclose。
    const statsByIndex = await mapLimit(files, 16, async (filePath) => {
      try {
        return await stat(filePath)
      } catch {
        return null
      }
    })
    for (let fileIndex = 0; fileIndex < files.length; fileIndex++) {
      const filePath = files[fileIndex]
      const rel = storeKey(relativePath(root, filePath))
      seen.add(rel)
      const kind = fileKind(path.extname(filePath).toLowerCase())
      if (!kind) continue

      const stats = statsByIndex[fileIndex]
      if (!stats) continue
      const sig = `${stats.mtimeMs}:${stats.size}`
      if (state.snapshot[rel] === sig) continue

      const record = store.fileRecord(rel)
      let plan
      try {
        plan = await planFileIndex({
          rel,
          filePath,
          kind,
          config: this.config,
          record,
          existingEntries: store.entries[rel],
          size: stats.size,
          mtimeMs: stats.mtimeMs,
        })
      } catch (err) {
        // badFileseachroundallwillRetry：sameoneFilesOfsameoneErroronlyupreportOnce，Otherwiseperroundspam。
        if (state.failures.get(rel) !== err.message) {
          state.failures.set(rel, err.message)
          console.error(`[dsh-project-memory] re-index failed for ${rel}: ${err.message}`)
        }
        // logonlyhitOnceispreventspam；accountthiseachroundallRefreshtime，index_repo / pm_stats onlylookgetSee
        // "thisFilespresentinstillthenno intocorpus"，andnotoneItemsagedrecord。
        recordIndexFailure(root, rel, err.message)
        continue
      }
      state.failures.delete(rel)
      clearIndexFailure(root, rel)
      // innercontainnotchangealsoneedfallsnapshot：Otherwise mtime:size fastpathforeverhitnot done，eachtimes poll all mustrepeatreadfullrepo。
      if (plan.key === UNCHANGED) {
        // innercontainno change、only mtime changedone：putnew mtime writereturnItemsitem，letdownoneround（anditsitentry）Offastpathcanhit。
        if (typeof plan.mtimeMs === 'number') store.refreshMtime(rel, plan.mtimeMs)
        state.snapshot[rel] = sig
        continue
      }
      if (plan.key === OVERSIZE) {
        // bodyaccumulateexceedlimitmustputoldItemsitemremove（And index_repo samesemantic）：onlyskippasssnapshotwilllet
        // QuerycontinuehitonebyConfigalreadyvianot thatIndexOfFiles。
        signatures.set(rel, sig)
        updates.push({ rel, drop: true })
        continue
      }

      signatures.set(rel, sig)
      updates.push(toFileUpdate(rel, plan, record))
    }

    // SingleTransactionwritedisk；CAS FailOfItemsitemthisroundnot fallsnapshot，downoneroundRetry。
    // truncatetime**not pass unseen**：no scantoOfFilesnot waitatbydeletedone，OtherwisebyuplimitscreenshotdropOftreeeachroundallwilldeletedropself
    // onehalfmemory（firstdeleteagainreIndex，purepureOfshakemove）。`truncated` samecover"havedirectoryreadnot reach"（EACCES）。
    const { stale, removed } = commitFileUpdates(store, {
      updates,
      unseen: truncated ? null : seen,
      root,
      isExcludedRel: (rel) => Boolean(excludedEntryForPath(path.join(root, rel), this.config)),
    })
    // scanfulldoneonlycutsnapshot：deletedropOfFilescannotkeepwearing，OtherwiseitwithsameOf mtime:size returncomewillbywhenbecomenotchange。
    if (!truncated) {
      for (const rel of Object.keys(state.snapshot)) if (!seen.has(rel)) delete state.snapshot[rel]
      for (const rel of [...state.failures.keys()]) {
        if (seen.has(rel)) continue
        state.failures.delete(rel)
        clearIndexFailure(root, rel)
      }
    }
    const failed = new Set(stale)
    let applied = 0
    for (const update of updates) {
      if (failed.has(update.rel)) continue
      applied++
      state.snapshot[update.rel] = signatures.get(update.rel)
      if (update.type !== 'code') continue
      const filePath = path.join(root, update.rel)
      if (isTypeScriptFile(filePath)) {
        onFileChanged(store, update.rel, filePath, this.config, root)
      }
    }
    // havechangetransform → downoneroundreturnto base intervalseparate；pureemptyturn → returnavoid。
    return applied > 0 || removed > 0
  }
}