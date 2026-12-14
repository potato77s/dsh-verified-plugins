import {
  accessSync, closeSync, constants, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, statSync,
  realpathSync, unlinkSync, writeFileSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { sessionWorkingDir } from './session-dir.js'

/** Windows antivirus on/Index/Backupinstantly occupiesOfErrorcode：only theseValueget as-isRetry（See retryTransient）。 */
const TRANSIENT_FS_CODES = new Set(['EPERM', 'EBUSY', 'EACCES'])

/**
 * Windows up rename/unlink willbyantivirus/Index/Backupinstanttimeoccupyuse（EPERM/EBUSY），sameParameterRetryOncethroughconstantthenpass。
 * onlyin**instanttimeErrorcode**upRetry；realFail（EISDIR/ENOSPC/EACCES holdcontinue）standimmediatelyThrow，keephold"Failneedclear .tmp andThrow"。
 */
function retryTransient(op, attempts = 3) {
  let last
  for (let i = 0; i < attempts; i++) {
    try {
      return op()
    } catch (err) {
      last = err
      if (!TRANSIENT_FS_CODES.has(err?.code)) throw err
      if (i + 1 < attempts) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10 * (i + 1))
    }
  }
  throw last
}

/**
 * originalitemwrite JSON：firstwritesamedirectoryOf `<file>.<pid>.tmp`，again rename coveritemmark；firstbuildparentdirectory，FailtimeonlydeleteselfOf `.tmp`。
 * Retry rename nonemeaning；crashcollapse（kill -9 / breakelectric）gonot reach catch，remnantkeepby `cleanStaleTmp()` fallback
 * （itscannot reach `~/.config/dsh-project-memory/`）。
 * @param {string} file - itemmarkFilesAbsolutepath。
 * @param {unknown} data - needSerializeOf JSON Value。
 * @throws SerializeFailOrwritedisk/rename FailtimeoriginalsampleThrow（callsidedecidereturnreturnStrategy）。
 */
export function writeJsonAtomic(file, data, { ensureDir = true } = {}) {
  const dir = path.dirname(file)
  if (ensureDir) mkdirSync(dir, { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  const payload = JSON.stringify(data)
  const write = () => {
    retryTransient(() => writeFileSync(tmp, payload))
    retryTransient(() => renameSync(tmp, file))
  }
  try {
    write()
  } catch (err) {
    let failure = err
    // directorycancanintwotimeswriteofintervalbyexternalpartdeletedrop；`ensureDir: false` Offastpathcannotfakesetdirectoryonefixin——
    // patchbuildafterrepeatdoOnce，stillFailonlybyoriginalContractthrow。
    if (err?.code === 'ENOENT') {
      try {
        mkdirSync(dir, { recursive: true })
        write()
        return
      } catch (retryErr) {
        failure = retryErr
      }
    }
    try {
      unlinkSync(tmp)
    } catch {
      // tmp alreadynot in（rename actuallySuccessdone）Ornot candelete；twokindallNoneneedHandle
    }
    throw failure
  }
}

/**
 * readone JSON Files，lossbadFilesin placeseparateaway：**readFail**（EACCES/EISDIR/EIO…）onlyCallback `onReadError`，
 * not BackupneitherDowngradebecome"UserclearemptydonewholeLibrary"；**ParseFail**onlyputbadFileschangenamebecome `<file>.<ts>.corrupt` againReturn fallback，
 * keepholdpresentfieldandnot originalgroundcover。ENOENT is"trueOfnone"，twopersonallnot Trigger。
 *
 * thisset criteria originallyin `store.js`（`loadJson`：withreaddiskCharscalculatenumberAndreadErrorcollectcombine）And `insight-store.js`
 * （`readJson`：with onReadError Callback）Ineach copyonecopy，BackupFailtimeoneplacehitlog、oneplacesilent —— samekindlossbad
 * separateawaymustsame origin，OtherwisesamebadFilesinTwo store InwillbyDifferentgroundplaceset。BackupFailonerulehitlog：thatis"presentfieldno keephold"
 * Oftrustnumber，silentwillletdowntimesWritecoveruniqueOftakeprovematerial。
 *
 * @param {string} filePath - JSON Filespath（Absolutepath）。
 * @param {unknown} fallback - Filesmissing / readFail / ParseFailtimeOfReturnValue。
 * @param {{ onReadError?: (err: NodeJS.ErrnoException) => void, onChars?: (chars: number) => void }} [hooks]
 *   `onReadError`：non ENOENT OfreaddiskError（callsidedecidesetonlyread / recordcollectcombine）；`onChars`：SuccessreadtoOfCharsnumber（bodyaccumulatecalculateamount）。
 * @returns {unknown} Parseresult，Or fallback。
 */
export function readJsonFile(filePath, fallback, { onReadError, onChars } = {}) {
  let raw
  try {
    raw = readFileSync(filePath, 'utf8')
  } catch (err) {
    if (err?.code !== 'ENOENT') onReadError?.(err)
    return fallback
  }
  onChars?.(raw.length)
  try {
    return JSON.parse(raw)
  } catch {
    const backup = `${filePath}.${Date.now()}.corrupt`
    try {
      renameSync(filePath, backup)
      console.error(`[dsh-project-memory] corrupted ${path.basename(filePath)} moved to ${path.basename(backup)}; starting fresh`)
    } catch (err) {
      console.error(`[dsh-project-memory] corrupted ${path.basename(filePath)} could not be backed up: ${err?.message || err}`)
    }
    return fallback
  }
}

/**
 * DeleteFilesandpair Windows Ofinstanttimeoccupyuse（EPERM/EBUSY/EACCES）Retry。
 *
 * why need：`unlinkSync` and `renameSync` onesamplewillbyantivirus/Indexdeviceshorttempoccupyuse。DeleteFailifbywhenbecome
 * "alreadyviano done"，Deleteintent（`forget` / IndexCleanup）willbysilentdiscarddrop，downOnce load timeold shard alsowillrepeatactive。
 * @param {string} file - itemmarkFiles。
 * @throws realFail（ENOENT outsideandRetrystillFail）timeoriginalsampleThrow。
 */
export function unlinkWithRetry(file) {
  return retryTransient(() => unlinkSync(file))
}

/** thismachinemarkrecognize：LockOfstoreactivejudgeonlyinsamemachinecantrust（crossmachineonlycanfall back mtime）。 */
const LOCK_HOST = os.hostname()
const LOCK_FILE = '.write.lock'
let lockSeq = 0

/**
 * readLockFiles（Not exist/readFailReturn null）。oldformatstyleisbare pid，newformatstyleis JSON（pid + host + token），twokindall mustcanread。
 * @param {string} file
 * @returns {null | { text: string, meta: { pid?: number, host?: string, token?: string }, ageMs: number }}
 */
function readLockState(file) {
  try {
    const text = readFileSync(file, 'utf8')
    const ageMs = Date.now() - statSync(file).mtimeMs
    let meta = null
    try {
      const parsed = JSON.parse(text)
      if (parsed && typeof parsed === 'object') meta = parsed
    } catch {
      // oldformatstyle：bare pid
    }
    if (!meta) meta = { pid: Number.parseInt(text.trim(), 10) }
    return { text, meta, ageMs }
  } catch {
    return null
  }
}

/**
 * Processstarttimecarve（Linux：`/proc/<pid>` Of ctime）。itsitplatformreadnot reachthenReturn null。
 * onlyUsed forrecognizeother **pid repeatuse**：newProcessOfstarttimecarvelateatoldLockOf `at`，thenis"Locksurerealdeaddone"Ofhardevidence。
 * @param {number} pid
 * @returns {number|null}
 */
function processStartMs(pid) {
  try {
    return statSync(`/proc/${pid}`).ctimeMs
  } catch {
    return null
  }
}

/** Processisnostillactivewearing。EPERM = existsbutbelong tootherperson，byactivewearingcalculate。 */
function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return err?.code === 'EPERM'
  }
}

/** timeclockshakemove / NTP checkpositiveOfcontaindiff：`at` earlyatopenmachinetimecarvethiswhatmultipleonlycalculate"uptimesopenmachineOfremnantkeep"。 */
const BOOT_SLACK_MS = 60_000
/** LockselfwithOf `boot` markrecordAndthistimesopenmachinemutualdiffmultiplefewonlycalculatereplacedonestart（`os.uptime()` OftakeValueprecisedegreefarsmallatit）。 */
const BOOT_MATCH_TOLERANCE_MS = 10 * 60_000

/**
 * thistimesopenmachinetimecarve（epoch ms）。`os.uptime()` in Windows / macOS upalsocanuse，and `/proc` only Linux——
 * judge"LockisuptimesopenmachinekeepdownOf"cannotDependency `/proc`（Windows up `processStartMs()` constfor null）。
 * @returns {number}
 */
function bootTimeMs() {
  const uptime = Number(os.uptime())
  return Date.now() - (Number.isFinite(uptime) && uptime > 0 ? uptime * 1000 : 0)
}

/**
 * Lockisnocanrecycle（stale）。judgeorder：crossopenmachineremnantkeep → crossmachine/None pid（onlyby mtime）→ pid alreadydead → pid repeatuse →
 * Explicitharduplimit。**samemachine + pid activewearing**Defaultabsolutenot recycle（rathercanwait，alsocannotdualwrite），onlythreeItemshardevidencecanpushflipit：
 * Lockwriteatuptimesopenmachineofbefore、LockselfwithOf boot markrecordAndthistimesnot symbol、holdhavetimeexceed `maxHoldMs`。
 *
 * beforetwoItemsisfor Windows patchOf：thatInnone `/proc`，`processStartMs()` constfor null，Restartafter pid extremeeasyby
 * repeatuse（systemServicegetoldnumber），old implementationthusputremnantkeepLockwhenbecome"activeLock"permanentrejectWrite，andwrite diskFailDefaultsilent。
 * @param {{meta: object, ageMs: number}} state
 * @param {{staleMs: number, hardLimit: number, maxHoldMs?: number}} opts
 *   `hardLimit` iscrossmachine/None pid OfAbsolutefallback；`maxHoldMs` is"samemachineactiveLock"Ofholdhaveuplimit（0 = not setuplimit）。
 * @returns {boolean}
 */
function lockIsStale(state, { staleMs, hardLimit, maxHoldMs = 0 }) {
  if (!state) return true
  const { meta, ageMs } = state
  const at = Date.parse(meta.at || '')
  const sameHost = !meta.host || meta.host === LOCK_HOST
  // crossmachine / oldformatstylenone pid：onlycanby mtime，hardLimit ismostafterfallback。
  // thistwoItems**must**firstReturn：openmachinetimecarveOfjudgeonlypair"thismachinewriteOfLock"becomestand——NetworkdiskupotheroneplatformmachinedeviceholdLocktime，
  // itOf `at` earlyatthismachinethistimesopenmachineisconstantstate，takeitwhenevidencewillgrabdroponeplatformtruepositiveinwriteOfmachinedevice（originalworkpersoninthisplace
  // deliberatechoosedone"rathercanwaitalsocannotdualwrite"，thisItemscannotbysmoothmanualexpandtocrossmachine）。
  if (!sameHost || !Number.isInteger(meta.pid)) {
    return ageMs > staleMs || ageMs > hardLimit
  }
  const boot = bootTimeMs()
  // newLockwith uptime：Restartaftercurrent uptime willsmallatLockInrecordOf uptime。thiscriteriaunaffected bywallclockStepsintoaffect。
  if (Number.isFinite(meta.up)) {
    if (meta.up > os.uptime() + 5) return true
  } else {
    // oldLocknone up：keepkeeporiginalcomeOfwallclockjudge（timeclockbychangetimewillerrorjudge，butoldformatstylethiscomethennonemorestrongOfevidence）。
    // writeatthismachineupOnceopenmachineofbefore：holdhavepersonearlyalreadywithRestartinfolose，Nonediscuss pid isnostoreactiveallisremnantkeep。
    if (Number.isFinite(at) && at < boot - BOOT_SLACK_MS) return true
    if (Number.isFinite(meta.boot) && Math.abs(boot - meta.boot) > BOOT_MATCH_TOLERANCE_MS) return true
  }
  if (!pidAlive(meta.pid)) return true
  // activewearing：normalabsolutenot recycle；exampleexternalis pid byrepeatuse（newProcessstartlateatoldLock）。
  // none `at` OfoldLockNonemethodjudge → trusttaskstoreactive，rathercanwaitalsocannotdualwrite。
  const started = processStartMs(meta.pid)
  if (started !== null && Number.isFinite(at) && started > at + 5000) return true
  // sameOncestartIn pid alsocancanbyotherOfProcessrepeatuse（Windows upNonefromfrom pid thisbodylookout）：holdhavetimefarexceed
  // OnceSyncwritediskthennot againwhenwork"havepersonpositiveinwrite"。**onlyincallsideExplicitgivedoneuplimittimegenerateeffect**（DefaultClose，
  // keephold"activeLockabsolutenot recycle"OfalreadyhaveContract）。
  if (maxHoldMs > 0 && ageMs > maxHoldMs) return true
  return false
}

/**
 * write diskLockcompeteafterOflimitedtimesRetryintervalseparate（Two store sharedonecopy）：tiredcalculate 20.6s，mustcoverpass `acquireDirLock()`
 * Of `staleMs` DefaultValue 10s——crossmachineremnantkeepLockneedwaititpassphaseonlycancanbyrecycle，TablecompareitshortthenwillinLockstillintimeuseexhausttimesnumber。
 * SingletimesRetryOfwaitLockuplimitothercalculate 2s，placewithrealcoverwindowportis 20.6s + 5×2s。
 */
export const LOCK_RETRY_DELAYS = Object.freeze([100, 500, 2000, 6000, 12000])

/**
 * directorylevelwriteLock（crossProcess）：`.write.lock` innercontain `{pid, host, token, at}`，**releaseputneedValidate token**，
 * absolutenot  unlink otherpersonOfLock；takenot reachLockReturn null（callsidemustputthistimeswritewhenbecomeFail，andnot"waitwillchildwillwrite"）。
 * `ensureDir: false` onlyskippassprepreventproperty mkdir（9p/NTFS ~4ms），ENOENT timestillpatchbuildRetryOnce，OtherwiseexternalpartDeletewillchangebecomepermanentwriteFail。
 * @param {string} dir itemmarkdirectory（Not existruleCreate）
 * @param {{timeoutMs?: number, staleMs?: number, hardStaleMs?: number, maxHoldMs?: number, ensureDir?: boolean}} [opts]
 *   `maxHoldMs` is"samemachine + pid storeactive"Ofholdhaveuplimit（mssecond，0 = not set）：givewritepathuse，avoidsameOncestartinner
 *   pid byotherOfProcessrepeatuseafterremnantkeepLockforeverblockWrite（Windows upNonemethodfrom pid thisbodyrecognizebreakrepeatuse）。
 * @returns {null | (() => void)} releaseputfuncnumber；takenot reachLockReturn null
 */
export function acquireDirLock(dir, { timeoutMs = 2000, staleMs = 10000, hardStaleMs = 0, maxHoldMs = 0, ensureDir = true } = {}) {
  if (ensureDir) {
    try {
      mkdirSync(dir, { recursive: true })
    } catch {
      return null
    }
  }
  const file = path.join(dir, LOCK_FILE)
  const hardLimit = hardStaleMs > 0 ? hardStaleMs : staleMs * 10
  const token = `${process.pid}-${Date.now().toString(36)}-${++lockSeq}-${randomUUID().slice(0, 8)}`
  const payload = JSON.stringify({
    pid: process.pid,
    host: LOCK_HOST,
    token,
    at: new Date().toISOString(),
    // thistimesopenmachinetimecarve：crossRestartOfremnantkeepLockrelyitrecognizebreak（Windows none /proc，pid storeactivenot sufficientwithproveclearholdhavepersonstillin）。
    boot: bootTimeMs(),
    // openmachinetotodayOfsecondnumber：wallclockbychangealsounchanged，compare `boot` morecanrely；newLockuseitjudgeRestart。
    up: os.uptime(),
  })
  const deadline = Date.now() + timeoutMs
  const sleeper = new Int32Array(new SharedArrayBuffer(4))
  let recoveredDir = false
  for (;;) {
    try {
      const fd = openSync(file, 'wx')
      try {
        writeFileSync(fd, payload)
      } finally {
        closeSync(fd)
      }
      return () => releaseDirLock(file, token)
    } catch (err) {
      if (err?.code === 'ENOENT' && !recoveredDir) {
        // directoryin load afterbyexternalpartdeletedrop：onlyRestoreOnce，avoiddirectorynot canwritetimedeadloop。
        recoveredDir = true
        try {
          mkdirSync(dir, { recursive: true })
        } catch {
          return null
        }
        continue
      }
      if (err?.code !== 'EEXIST') return null
      const state = readLockState(file)
      if (!state) {
        // LockFilesin、butreadnot outcome（EACCES / samenamedirectory）：by deadline putdiscard，not busywait。
        if (Date.now() >= deadline) return null
        Atomics.wait(sleeper, 0, 0, 10)
        continue
      }
      if (lockIsStale(state, { staleMs, hardLimit, maxHoldMs })) {
        // onlydelete"justjustreadtoOfthatitemsinnercontain"：twotimesreadofintervalLockcancanalreadybyotherpersongrabtoandrepeatwrite。
        // recycleFail（onlyreaddirectory、Windows antivirus/Indexdevicelongphaseoccupyuse）cannotNoneCondition continue：that timechangebecome
        // None deadline、NonewaitwaitOfSyncselfspin，timeoutMs byfullyignore，save()/commit()/exit flush carddead。
        if (Date.now() >= deadline) return null
        try {
          if (readFileSync(file, 'utf8') === state.text) unlinkWithRetry(file)
        } catch {
          // alreadybyotherplacerecycle，Orantivirusinstanttimeoccupyuse；downoneroundcontinuejudge
        }
        Atomics.wait(sleeper, 0, 0, 10)
        continue
      }
      if (Date.now() >= deadline) return null
      Atomics.wait(sleeper, 0, 0, 10)
    }
  }
}

/**
 * releaseputLock：innercontainstillisselfOf token onlydelete，oldformatstyle（bare pid）onlyinself pid Matchtimedelete——nthtwowaygate。
 * @param {string} file
 * @param {string} token
 */
function releaseDirLock(file, token) {
  try {
    const text = readFileSync(file, 'utf8')
    let meta = null
    try {
      const parsed = JSON.parse(text)
      if (parsed && typeof parsed === 'object') meta = parsed
    } catch {
      // oldformatstyle
    }
    if (meta && typeof meta.token === 'string') {
      if (meta.token !== token) return
    } else if (text.trim() !== String(process.pid)) {
      return
    }
    // releaseputFailcannotsilent：LockFilesstillin、pid alsoisself，downOnce acquire willputselfwhenbecomeactiveLock
    // （samemachine pid storeactiveDefaultnot recycle，save Of maxHoldMs is 10 divideclock），aftercontinueWritewillbyblockhold。
    // firstpair Windows Of EPERM/EBUSY doinstanttimeRetry；stilldeletenot dropthenputinnercontainchangebecome pid 0（deadProcess），
    // downOnce acquire canstandimmediatelyjudge stale，andnotwait 10 divideclock。
    try {
      unlinkWithRetry(file)
    } catch {
      try {
        writeFileSync(file, JSON.stringify({
          pid: 0,
          host: LOCK_HOST,
          token: 'released',
          at: new Date().toISOString(),
        }))
      } catch {
        // connectcoveralsoFail：onlycanwait staleMs fallback，cannotthereforethrowgivecallside
      }
    }
  } catch {
    // alreadybyrecycleOrdirectorynot canwrite：not affectcallside
  }
}

/**
 * readLockState（diagnose/Testuse）：whoholdhave、multiplelongdone、isnowillbywhenbecome stale。
 * @param {string} dir
 * @param {{staleMs?: number, hardStaleMs?: number, maxHoldMs?: number}} [opts]
 * @returns {null | { pid: number|undefined, host: string|undefined, token: string|undefined, ageMs: number, stale: boolean }}
 */
export function inspectDirLock(dir, { staleMs = 10000, hardStaleMs = 0, maxHoldMs = 0 } = {}) {
  const state = readLockState(path.join(dir, LOCK_FILE))
  if (!state) return null
  return {
    pid: state.meta.pid,
    host: state.meta.host,
    token: state.meta.token,
    ageMs: state.ageMs,
    stale: lockIsStale(state, {
      staleMs,
      hardLimit: hardStaleMs > 0 ? hardStaleMs : staleMs * 10,
      maxHoldMs,
    }),
  }
}

export function assertReadableFile(filePath, maxFileSizeMb) {
  if (typeof filePath !== 'string' || !filePath) {
    throw new Error('file_path must be a non-empty string')
  }
  let stats
  try {
    accessSync(filePath, constants.R_OK)
    stats = statSync(filePath)
  } catch {
    throw new Error(`File not readable: ${filePath}`)
  }
  if (!stats.isFile()) {
    throw new Error(`Not a regular file: ${filePath}`)
  }
  if (maxFileSizeMb && stats.size > maxFileSizeMb * 1024 * 1024) {
    throw new Error(`File too large (${(stats.size / 1024 / 1024).toFixed(1)} MB), limit is ${maxFileSizeMb} MB`)
  }
  return filePath
}

/** Windows-style absolute path (`D:\dir`, `C:/dir`) — not absolute on POSIX. */
const WINDOWS_ABSOLUTE_PATH = /^[A-Za-z]:[\\/]/

/**
 * ValidateIndexrootdirectory：mustexistsandisdirectory，writediskbeforereject。Linux/macOS Uploadenter `D:\project\foo` willby
 * Parsebecome `<cwd>/D:\project\foo`，andby mkdirSync trueOfbuildoutcome。
 * `requested` onlyUsed forinerrorInpointclear"thislookstartcomeis Windows path"。
 */
export function assertIndexRoot(root, requested = root) {
  let stats
  try {
    stats = statSync(root)
  } catch {
    const hint = process.platform !== 'win32' && WINDOWS_ABSOLUTE_PATH.test(String(requested))
      ? ` The argument looks like a Windows path, which is not absolute on ${process.platform}.`
      : ''
    throw new Error(`Index root does not exist: ${root}.${hint}`)
  }
  if (!stats.isDirectory()) {
    throw new Error(`Index root is not a directory: ${root}`)
  }
  return root
}

export function sha256OfBuffer(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

export async function sha256OfFile(filePath) {
  const buf = await readFile(filePath)
  return { hash: sha256OfBuffer(buf), size: buf.length }
}

/**
 * SingletimesSyncread：same buffer sametimeprovideinnercontainhashAndbodyDecodemakeuse，replacegenerationtwotimesreaddisk。perFiles `async readFile`
 * OfThreadpooltowardsreturnisbatchIndexOfmainneedopeneliminate（Measured 2000 Files 260ms → SingletimesSyncread ~6ms）；
 * notchangemoreFilesNoneneedDecode。
 */
export function readFileForIndex(filePath) {
  const buffer = readFileSync(filePath)
  return { hash: sha256OfBuffer(buffer), size: buffer.length, buffer }
}

export async function readTextFile(filePath, maxBytes = 2 * 1024 * 1024) {
  // first stat againread：uplimitOfmeaningis"otherputwholeitemsFilesreadintoMemory"。firstreadafterjudgewillput 127 MB pullinto RSS againthrow error，
  // and watch/lazy eachroundRetrywillletitreverserepeatsendgenerate。
  if (Number.isFinite(maxBytes)) {
    let size = 0
    try {
      size = statSync(filePath).size
    } catch {
      size = 0 // pass to below readFile report real error（not exist / no permission）
    }
    if (size > maxBytes) {
      throw new Error(`File too large to index as text (${(size / 1024 / 1024).toFixed(1)} MB)`)
    }
  }
  const buf = await readFile(filePath)
  if (buf.length > maxBytes) {
    // stat And read ofintervalFilesbychangelarge：fallbackagainjudgeOnce
    throw new Error(`File too large to index as text (${(buf.length / 1024 / 1024).toFixed(1)} MB)`)
  }
  return buf.toString('utf8')
}

// perdirectorynameexclude。exceptBuildartifactexternal，receivedone macOS/Homebrew Ofhugetypenoisedirectory（homedirectory `Library`/`Applications`、
// `/opt/homebrew` downOf `Cellar`/`Caskroom`/`Frameworks`），itpluraliseatfullMemoryOfthatbatch（issue #5）。
const DEFAULT_IGNORE = new Set([
  '.git', 'node_modules', 'dist', 'build', '.next', 'venv', '.venv',
  '__pycache__', '.idea', '.vscode', '.dsh-project-memory', '.cache',
  'coverage', '.turbo', 'target', 'vendor', 'third_party', 'thirdparty', 'obj',
  'Library', 'Applications', 'Cellar', 'Caskroom', 'Frameworks', 'DerivedData',
  'Pods', 'bower_components', 'jspm_packages', 'logs',
])

/** itemitemmutualpairpathisnofallinDefaultignoredirectorydown；onlyquerydirectorysegment（rootdownOf `build` Filesstillreceive）。 */
export function isDefaultIgnoredRel(rel) {
  const segs = String(rel || '').split(/[\\/]/)
  return segs.slice(0, -1).some((seg) => DEFAULT_IGNORE.has(seg))
}

/** git clearSinglecandoubtforempty / git not canuse：eachrootonlyalertOnce。 */
const warnedGitListing = new Set()

function warnGitListing(root, message) {
  if (warnedGitListing.has(root)) return
  warnedGitListing.add(root)
  console.error(`[dsh-project-memory] ${message}`)
}

/** SingletimesScanOfDefaultuplimit。0 / negative / nonnumberchar = not limitsystem。 */
export const DEFAULT_SCAN_FILES = 20000
export const DEFAULT_SCAN_DEPTH = 12

/** from config ParseScanuplimit：0 / negative / nonnumberValueonerulereturnfalltooutfactoryValue，uplimitonlycanputwidecannotCancel。 */
export function scanLimits(config) {
  const files = Number(config?.maxScanFiles)
  const depth = Number(config?.maxScanDepth)
  return {
    maxFiles: Number.isFinite(files) && files > 0 ? files : DEFAULT_SCAN_FILES,
    maxDepth: Number.isFinite(depth) && depth > 0 ? depth : DEFAULT_SCAN_DEPTH,
  }
}

/**
 * timeshistorydirectory，Return `{ files, truncated, capped, skipped, unreadable }`。
 * `truncated` mustdivideopenreportTwoSource：`capped`（collisionto maxFiles/maxDepth）And `unreadable`
 * （certaindirectory readdirSync Fail）。readnot reach ≠ Not exist：not set truncated，callsidewillputnotSeetoOfFileswhen
 * "alreadyDelete"cleardrop（deriveIndexsilentdiscardlose）；latteralsoabsolutecannottakethisroundnotSeetoOfFilesgodeleteoldItemsitem。
 */

/**
 * onedirectoryisno**selfwith store**。criteriause `format.json`：gopassOnce `save()` Of store musthaveit，
 * errorbuild/justbuildOfempty `.dsh-project-memory` none——thatkindcannotasskippassOfbasis，Otherwiseinnercontaintwoheadallno done。
 */
export function hasOwnStore(dir, memoryDirName) {
  return existsSync(path.join(dir, memoryDirName, 'format.json'))
}

/**
 * Columnout `root` down**selfwith store** Ofitemdirectory（haveindependentIndex）。Used forQuerynothittimegiveModelpointpath：
 * BFS、limitdeep 3 layer、mostmultipleColumn 8 items、mostmultiplelook 300 itemsdirectory，andnot towardsalreadyknowOfitemrootIndownprobe。
 */
export function nestedStoreRoots(root, memoryDirName, { maxDepth = 3, maxEntries = 8, maxVisited = 300 } = {}) {
  const found = []
  const queue = [[root, 0]]
  let visited = 0
  while (queue.length && found.length < maxEntries && visited < maxVisited) {
    const [dir, depth] = queue.shift()
    visited++
    let entries
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (found.length >= maxEntries) break
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      if (DEFAULT_IGNORE.has(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (hasOwnStore(full, memoryDirName)) {
        found.push(full)
        continue // known subroots no longer probe deeper
      }
      if (depth + 1 <= maxDepth) queue.push([full, depth + 1])
    }
  }
  return found.sort()
}

export function walkDir(root, opts = {}) {
  const ignoreNames = opts.ignoreNames || DEFAULT_IGNORE
  const maxFiles = Number.isFinite(opts.maxFiles) && opts.maxFiles > 0 ? opts.maxFiles : Infinity
  const maxDepth = Number.isFinite(opts.maxDepth) && opts.maxDepth > 0 ? opts.maxDepth : Infinity
  // pass memoryDir nameimmediatelyopenstart「embedsetrootnot repeatrepeatIndex」，And findProjectRoot pairitemtreeReturnitemrootOfRuleConsistent；
  // Otherwiseparent store willputsub-itemiteminnercontainagainstoreonecopy（Measured 9075/9081 itemsFilesisrepeatrepeatdeputythis）。
  const nestedStoreName = opts.nestedStoreName || null
  // `roots.exclude` isitemtreelevelprefixMatch：hitOfdirectorywholetreecutdrop，hitOfFilesdirectlynot receive。
  const policy = resolveRootPolicy(opts.policy || opts.config)
  const out = []
  const skipped = []
  const unreadable = []
  const stack = [[root, 0]]
  let capped = false
  let truncated = false
  let hitFileCap = false
  while (stack.length) {
    const [dir, depth] = stack.pop()
    let entries
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      // readnot reach ≠ Not exist：set unreadable/truncated letcallsideskippassCleanup，Otherwisethissliceitemtreebywhen"alreadyDelete"。
      unreadable.push(dir)
      truncated = true
      continue
    }
    for (const entry of entries) {
      // hidepathonerulenot intocorpus（And listProjectFiles Of git Branchsameportpath）：Config/State/Key
      // （`.env`、`.ssh`）DefaultfallinpointFilesIn；workpersontrueneedIndexthenExplicit `index_doc`。
      if (entry.name.startsWith('.')) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (ignoreNames.has(entry.name)) continue
        if (excludedEntryForAbs(full, policy)) continue
        if (nestedStoreName && hasOwnStore(full, nestedStoreName)) {
          skipped.push(full)
          continue
        }
        if (depth + 1 > maxDepth) {
          truncated = true
          capped = true
          continue
        }
        stack.push([full, depth + 1])
      } else {
        if (excludedEntryForAbs(full, policy)) continue
        if (out.length >= maxFiles) {
          truncated = true
          capped = true
          hitFileCap = true
          break
        }
        out.push(full)
      }
    }
    if (hitFileCap) break
  }
  out.sort()
  skipped.sort()
  unreadable.sort()
  return { files: out, truncated, capped, skipped, unreadable }
}

/**
 * git workzoneFiles（alreadyfollowtrace + notfollowtraceandnotbyignore）；git not canuse/notrepoLibrarytimeReturn null。
 * `--exclude-standard` letembedset `.gitIgnore` alsogenerateeffect。
 * @param {string} root project root
 * @returns {string[]|null} repoLibrarymutualpairpath（`/` divideseparate）
 */
function gitListedFiles(root) {
  try {
    const out = execFileSync('git', ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
      // GUI Host（Electron hitPackageOf dsh）from Windows startitemProcesstime，not hidethenwillflashonecontrolplatformwindowport。
      windowsHide: true,
    })
    return out.split('\0').filter(Boolean)
  } catch {
    return null
  }
}

/** git clearSingleInall“selfwith store Ofancestorfirstdirectory”（mutualpairpath）；not againreceive nestedStoreRoots Ofdeepdegree/300 directorybudgetlimitsystem。 */
function nestedStoreDirsFor(root, rels, memoryDirName) {
  const found = new Set()
  const checked = new Map()
  const isStore = (dir) => {
    if (!checked.has(dir)) checked.set(dir, hasOwnStore(path.join(root, dir), memoryDirName))
    return checked.get(dir)
  }
  for (const rel of rels) {
    let dir = path.posix.dirname(String(rel).split(path.sep).join('/'))
    while (dir && dir !== '.' && dir !== '/') {
      if (isStore(dir)) {
        found.add(dir)
        break
      }
      dir = path.posix.dirname(dir)
    }
  }
  return found
}

/**
 * itemitemFilesclearSingle：git repoLibrarygo `git ls-files`（respectrepeat `.gitIgnore`），non git directoryreturnreturn {@link walkDir}；
 * ReturnshapeAnd walkDir Consistent，callsideNoneneedBranch。
 * @param {string} root project root
 * @param {object} [opts] same walkDir，otheradd `gitAware: false` forcego walkDir
 * @returns {{files: string[], truncated: boolean, capped: boolean, skipped: string[], unreadable: string[]}}
 */
export function listProjectFiles(root, opts = {}) {
  const policy = resolveRootPolicy(opts.policy || opts.config)
  const listed = opts.gitAware === false ? null : gitListedFiles(root)
  const workTree = findGitWorkTree(root)
  if (listed === null) {
    // `gitAware: false` iscallside**require**go walk（Test / non git semantic），not git Fail：twopersonafterresultmutualsame
    // （thisroundnot shoulduse .gitIgnore，by truncated suppresssystemCleanup），butonlytrueFailonlythatbrushalert。
    if (workTree && opts.gitAware !== false) {
      warnGitListing(root, `${root}: git could not list the work tree (${workTree}); .gitignore is not applied this pass and deletions are suppressed`)
    }
    return workTree ? { ...walkDir(root, opts), truncated: true } : walkDir(root, opts)
  }
  // ancestorfirstrepoOf .gitIgnore cancanputwholetreeitemtreefullignore：emptyclearSinglenot waitat“Filesallbydeletedone”，cannotTrigger unseen Cleanup。
  if (listed.length === 0 && workTree && path.resolve(workTree) !== path.resolve(root) && opts.maxFiles !== 0) {
    warnGitListing(root, `${root}: git listed no files but a parent work tree exists (${workTree}); .gitignore may hide everything — deletions suppressed`)
    return { files: [], truncated: true, capped: false, skipped: [], unreadable: [] }
  }
  const maxFiles = Number.isFinite(opts.maxFiles) && opts.maxFiles > 0 ? opts.maxFiles : Infinity
  const maxDepth = Number.isFinite(opts.maxDepth) && opts.maxDepth > 0 ? opts.maxDepth : Infinity
  const nestedName = opts.nestedStoreName || null
  const nested = nestedName ? nestedStoreDirsFor(root, listed, nestedName) : new Set()
  const files = []
  const skipped = new Set()
  let capped = false
  for (const raw of listed) {
    const rel = String(raw).split(path.sep).join('/')
    if (!rel) continue
    const segs = rel.split('/')
    // And walkDir sameportpath：hidepath（taskonesegmentwith `.` openhead）AndinnersetignorenameSingleallnot intocorpus。
    // twoclear copySinglemustConsistent，Otherwisesametreetreein `git init` beforeafterIndexinnercontainwillchange；hidepathDefaultis
    // Config/State/Key（`.env`、`.ssh`），non git directorynone"byfollowtrace=workpersonsameintent"thislayertrustnumber。
    // trueneedIndexcertainitemshideFiles，goExplicit `index_doc`（itunaffected byScanclearSinglelimitsystem）。
    if (segs.some((s) => s.startsWith('.'))) continue
    // And walkDir sameportpath：`DEFAULT_IGNORE` onlyworkUsed for**directorysegment**，rootdirectorydownonecall `build`
    // OfnormalFilesstillthenneedreceive（PreviouslypairFilesnamealsojudge，`git init` beforeaftercorpuswillchange）。
    if (isDefaultIgnoredRel(rel)) continue
    const abs = path.join(root, rel)
    // And walkDir samecriteria：exclude isitemtreelevelprefix。mustin maxDepth ofbefore——byexcludeFilesnot thatput
    // Scanmarkbecome truncated（Otherwisethisroundnot Cleanup"notSeetoOfoldItemsitem"）。
    if (excludedEntryForAbs(abs, policy)) continue
    // FilesOf“directorydeepdegree”is segs.length - 1；walkDir Of maxDepth alsobydirectorylayernumbercalculate，
    // Previouslyuse segs.length willlet git Branchfewreceiveshallowonelayer，andinsametreetreeupreportDifferentOf capped。
    if (segs.length - 1 > maxDepth) {
      capped = true
      continue
    }
    let under
    for (const n of nested) {
      if (rel === n || rel.startsWith(`${n}/`)) {
        under = n
        break
      }
    }
    if (under) {
      skipped.add(path.join(root, under))
      continue
    }
    if (files.length >= maxFiles) {
      capped = true
      break
    }
    try {
      if (!statSync(abs).isFile()) continue
    } catch {
      continue
    }
    files.push(abs)
  }
  files.sort()
  return { files, truncated: capped, capped, skipped: [...skipped].sort(), unreadable: [] }
}

/** towardupfindrecentOf .git（directoryOr worktree Files）；pure fs，non git rootnot  spawn。 */
function findGitWorkTree(dir) {
  if (typeof dir !== 'string' || !dir) return null
  let cur
  try {
    cur = path.resolve(dir)
  } catch {
    return null
  }
  for (;;) {
    if (existsSync(path.join(cur, '.git'))) return cur
    const parent = path.dirname(cur)
    if (parent === cur) return null
    cur = parent
  }
}

/** SingleitemsFilesisnoby git ignore（only git repoLibrary；non git directoryReturn false）。 */
export function isGitIgnored(root, filePath) {
  if (!root || !filePath || !findGitWorkTree(root)) return false
  try {
    execFileSync('git', ['-C', root, 'check-ignore', '-q', '--', relativePath(root, filePath)], {
      stdio: 'ignore',
      windowsHide: true,
    })
    return true
  } catch {
    return false
  }
}

/**
 * batchversion `isGitIgnored`：Once `git check-Ignore --stdin` judgeonebatchmutualpairpath。
 * peritemsjudgeOfbecomethisfewalmostfullin**startProcess**up（9p Measured 30ms/times、ext4 2.7ms/times，Windows upmorehigh），
 * OncelazyIndex flush IntowardstowardstenfewitemsFiles，mustandbecomeOnce。
 *
 * @param {string} root project root
 * @param {string[]} rels itemitemmutualpairpath（`relativePath()` Ofshape，`/` divideseparate）
 * @returns {Set<string>} byignoreOfthatsome rel（originalsampleReturn，facilitateAndcallsideOf rel pairaligned）
 */
export function isGitIgnoredBatch(root, rels) {
  const ignored = new Set()
  if (!root || !rels || rels.length === 0) return ignored
  // onlyjudge `.git` innot in：project rootmayberepoLibraryOfitemdirectory（`.gitIgnore` inparentrepo），thistime
  // `git -C root` willtowardupfindrepoLibrary；firstdopure fs OftowardupFind，avoidnon git directoryper batchstartoneProcess。
  if (!findGitWorkTree(root)) return ignored
  if (rels.length === 1) {
    if (isGitIgnored(root, path.join(root, rels[0]))) ignored.add(rels[0])
    return ignored
  }
  try {
    // `-z` letioenteriooutallwith NUL divideseparate：FilesnameInwithreplaceRow/spaceneitherwillerrorpos。
    const out = execFileSync('git', ['-C', root, 'check-ignore', '--stdin', '-z'], {
      input: rels.join('\0') + '\0',
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'ignore'],
      maxBuffer: 16 * 1024 * 1024,
    })
    for (const p of String(out).split('\0')) if (p) ignored.add(p)
    return ignored
  } catch (err) {
    // status 1 = normal：oneItemsallno byignore（check-Ignore useexitcodeTablereach"have/none"）。
    if (err?.status === 1) return ignored
    // itsitFail（old git not support --stdin、ioenterpasslong、nonrepodirectory）：fall backperItemsjudge，semanticunchanged，onlyisslow。
    for (const rel of rels) if (isGitIgnored(root, path.join(root, rel))) ignored.add(rel)
    return ignored
  }
}

export function isSupportedDoc(ext) {
  return ['.pdf', '.md', '.markdown', '.txt'].includes(ext)
}

const DUMP_REFLECTION = /(?:==\s*TYPE\s|\bVersion=\d+\.\d+\.\d+\.\d+|loaded:\s*\S+,\s*Version=)/

export function looksLikeDump(text, maxBytes = 4096) {
  if (!text) return false
  const head = String(text).slice(0, maxBytes)
  if (!/^(\uFEFF)?\s*={3,}/.test(head)) return false
  return DUMP_REFLECTION.test(head)
}

export function isSupportedCode(ext) {
  return [
    '.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.jsx', '.tsx', '.py', '.java', '.go',
    '.rs', '.c', '.cpp', '.cc', '.h', '.hpp', '.cs', '.php', '.rb',
    '.swift', '.kt', '.kts', '.sh', '.zsh',
  ].includes(ext)
}

export function relativePath(root, filePath) {
  return path.relative(root, filePath).split(path.sep).join('/')
}

/**
 * pathInisnohavewith `.` openheadOfsegment（AndScanportpathConsistent）：hidepathDefaultisConfig/State/Key，
 * not intoenterselfmoveIndexsurface（Explicit `index_doc` stillcanIndex）。by `/` cutdivideafterpersegmentjudge，
 * therefore `.env`、`.github/x.md`、`src/.cache/y.js` allcalculatehide。
 * @param {string} relOrAbs itemitemmutualpairOrAbsolutepath
 * @returns {boolean}
 */
export function isHiddenPath(relOrAbs) {
  return String(relOrAbs || '').split(/[\\/]/).some((seg) => seg.startsWith('.'))
}

/**
 * `insight.files` OfWritephasereturnone：schema promise「itemitemmutualpairpath」，not Validatethenwillletoutside projectAbsolutepathoriginalsamplewrite disk。
 * Rule：reverseslash → `/`、godrop `./`、dedup；itemiteminnerAbsolutepathturnmutualpair；remaining（outside projectAbsolute、
 * `..` escape root、NoneroottimeNonemethodjudge）**discard**andreport，callsideResponsibleputdiscardnumberamountsayoutcome。
 * @param {unknown} files - originalbegin files（ToolParameter / editTableSingle）。
 * @param {string} root - itemmarkproject root（`save_lesson` Of root Parameterimmediatelyweightprestige）。
 * @returns {{files: string[], dropped: string[]}} returnoneafterOfmutualpairpath，AndbydiscardOforiginalValue。
 */
export function normalizeCitationFiles(files, root) {
  const kept = []
  const dropped = []
  const base = typeof root === 'string' && root.trim() ? path.resolve(root) : null
  for (const raw of Array.isArray(files) ? files : []) {
    if (typeof raw !== 'string') continue
    const value = raw.trim().replace(/\\/g, '/')
    if (!value) continue
    const looksAbsolute = value.startsWith('/') || /^[A-Za-z]:\//.test(value)
    // Windows disksymbolpathin POSIX up `path.isAbsolute()` is false：cannotputitwhenitemiteminnermutualpairpath
    // fallbecome `C:/...`（that timegeneratebecomeoneforeverNot existOfrefuse）。truepositiveOf POSIX AbsolutepathstillgodownsurfaceOf
    // base/relative judge，outside projectOfaccording toconstantdiscard。
    if (looksAbsolute && !path.isAbsolute(value)) {
      dropped.push(raw)
      continue
    }
    if (base === null && looksAbsolute) {
      dropped.push(raw)
      continue
    }
    const abs = base === null ? null : path.resolve(base, looksAbsolute ? value : value.replace(/^\.\//, ''))
    let rel = value.replace(/^\.\//, '')
    if (abs !== null) {
      const inside = path.relative(base, abs)
      if (inside === '' || inside === '..' || inside.startsWith(`..${path.sep}`) || path.isAbsolute(inside)) {
        dropped.push(raw)
        continue
      }
      rel = inside.split(path.sep).join('/')
    }
    if (!rel || rel === '..' || rel.startsWith('../')) {
      dropped.push(raw)
      continue
    }
    if (!kept.includes(rel)) kept.push(rel)
  }
  return { files: kept, dropped }
}

export function storeKey(rel, platform = process.platform) {
  return platform === 'win32' || platform === 'darwin' ? rel.toLowerCase() : rel
}

/** store directoryname（Configitem `memoryDir`；callsidecancanfromToolParameter，missingsavetimefallbackbecomeDefaultValue）。 */
export const DEFAULT_MEMORY_DIR = '.dsh-project-memory'

/** alreadyviatellpasswarnOf `memoryDir` Value：sameonebadValueinProcessInonlynoisyOnce。 */
const warnedMemoryDir = new Set()

function defaultMemoryDirWarning(value) {
  if (warnedMemoryDir.has(value)) return
  warnedMemoryDir.add(value)
  console.warn(
    `[dsh-project-memory] memoryDir ${JSON.stringify(value)} must stay inside the project root; `
    + `using ${DEFAULT_MEMORY_DIR} instead.`,
  )
}

/**
 * `memoryDir` → truepositivemakeuseOfdirectoryname（readwritetwosideuniqueOfreturnoneentry）。
 *
 * combinemethodValue = **project rootinnerOfonesegmentmutualpairpath**。willlet store falltorootexternal、Orfalltorootup（`save()` Ofselfmeignore
 * withafterputwholeitemsrepoLibraryfrom git viewcornerhide）OfformonerulereturnfalltoDefaultdirectoryandalertOnce：empty/emptywhite、`.`、`..`、
 * contains `..` segment（`a/../b`）、Absolutepath（POSIX `/x`、Windows `C:\\x`）。embedsetdirectory（`a/b`）stillallow——
 * itstillinrootinner。emptystringOffallbackinthisInreceiveport，`memoryRootFor()` And `memoryDirName()` not againeachwriteonetimes。
 */
export function safeMemoryDirName(raw, warn = defaultMemoryDirWarning) {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value) return DEFAULT_MEMORY_DIR
  if (
    value === '.' || value === '..'
    || path.isAbsolute(value)
    || WINDOWS_ABSOLUTE_PATH.test(value)
    || value.split(/[\\/]+/).includes('..')
  ) {
    warn(value)
    return DEFAULT_MEMORY_DIR
  }
  return value
}

/**
 * store directoryOfselfmeignore。directoryNot existtimenot Create（isnobuilddirectorybycallsidedecide），existsruleguarantee `.gitIgnore` in。
 * Auditlogwillfirstbuilddirectoryagainwritedisk，ifnot inthisInpatchselfmeignore，fullnewitemitemIn `git add -A` willputcontainshuman infoinfooriginaltextOf
 * shadowitemlogonestartCommit。
 * @param {string} dir store directory
 * @returns {boolean} thistimesisnonewwritedone `.gitIgnore`
 */
export function ensureSelfIgnoreDir(dir) {
  if (!dir || !existsSync(dir)) return false
  const file = path.join(dir, '.gitignore')
  if (existsSync(file)) return false
  try {
    writeFileSync(file, '# dsh-project-memory: local by default. `git add -f` to commit it.\n*\n')
    return true
  } catch {
    // sidepath：writenot intogonot affectstoragethisbody
    return false
  }
}

/**
 * project root → store directory。
 *
 * emptystring/emptywhitemustreturnfalltoDefaultdirectory：`path.join(root, '')` waitatproject rootthisbody，and `save()` Ofselfmeignore
 * willinthatInwriteoneinnercontainfor `*` Of `.gitIgnore`（putwholeitemsrepoLibraryfrom git Ofviewcornerhide），`format.json` /
 * `shards/` alsowillpollutionsourcecodetree。`.`, `..` AndAbsolutepathsamereason。
 */
export function memoryRootFor(indexRoot, memoryDir) {
  return path.join(indexRoot, safeMemoryDirName(memoryDir))
}

export function memoryDirName(config) {
  return safeMemoryDirName(config?.memoryDir)
}

/** `os.homedir()` OfSecurityPackageinstall：takenot reach（containdevice / None HOME）timeReturn null，callsideskippasshomedirectorythatoneGroup。 */
function safeHomedir() {
  try {
    return os.homedir()
  } catch {
    return null
  }
}

/**
 * POSIX Of**commonshare/system**temporarytimedirectory。deliberateAnd `os.tmpdir()` divideopen：macOS upitis `/var/folders/…/T`
 * thiseachUserprivatedirectory，commonshareOf `/tmp`（→ `/private/tmp`）rootthisnot innameSingleIn。
 */
const POSIX_SHARED_TEMP = ['/tmp', '/var/tmp', '/private/tmp', '/private/var/tmp', '/var/folders', '/dev/shm']

/**
 * dangerrootcollectcombine（judgeuse，`isUnsafeRoot` Ofbottomseat）：wholebodyScan/ListenitpluralwilldirectlyeatfullMemory（homedirectory、
 * `/opt/homebrew`）。judgeis**precisesureMatch**：onlyrejectthissomedirectory**thisbody**，itemdirectoryaccording toconstantcanuse
 * （`~/Library` reject，`~/Library/…/MyProj` canuse）。fourclass：Filessystemroot（contains Windows disksymbolroot）；
 * homedirectoryandallancestorfirst + systemtypeitemdirectory；eachUserprivateAndcommonshare/systemtemporarytimedirectory（macOS Of os.tmpdir() And
 * commonshare /tmp isTwopath）；system/Packagemanagereasondeviceprefix（byplatformdivideGroup）。
 *
 * ParametertransformisfordonecaninarbitraryplatformVerifyeachplatformBranch（Testuse `path.win32` modeldraft Windows）；Productionpathonlycall
 * Nonerefshapestyle。systemprefixbyplatformdivideGroup：`C:\opt`、`C:\usr` in Windows upisnormalUserdirectory，crossplatformsetusewillerrorinjury。
 * @returns {{ unsafe: Set<string>, sharedTemp: Set<string> }} `sharedTemp` SingleuniqueReturn，onlyforletreject
 *   textcasecansayclear"iscommonsharetemporarytimedirectory"；twosetcollectcombinebysameOncecallproduceout，not willdrift。
 */
export function collectUnsafeRootSets({
  platform = process.platform,
  home = safeHomedir(),
  tmp = os.tmpdir(),
  env = process.env,
  pathApi = path,
} = {}) {
  const set = new Set()
  const sharedTemp = new Set()
  const push = (target) => (p) => {
    if (!p || typeof p !== 'string') return
    let abs
    try {
      abs = pathApi.resolve(p)
    } catch {
      return
    }
    target.add(storeKey(abs, platform))
  }
  const add = push(set)
  const addTemp = push(sharedTemp)

  // eachUserprivatetemporarytimedirectory + commonshare/systemtemporarytimedirectory，allcalculate"commonsharetemporarytimedirectory"（rejecttextcaseupsameclass）。
  addTemp(tmp)
  if (platform === 'win32') {
    addTemp(env.TEMP)
    addTemp(env.TMP)
    if (env.SystemRoot) addTemp(pathApi.join(env.SystemRoot, 'Temp'))
    if (env.windir) addTemp(pathApi.join(env.windir, 'Temp'))
  } else {
    for (const p of POSIX_SHARED_TEMP) addTemp(p)
  }
  for (const key of sharedTemp) set.add(key)

  let homeAbs = null
  try {
    homeAbs = home ? pathApi.resolve(home) : null
  } catch {
    homeAbs = null
  }
  if (homeAbs) {
    // homedirectory + itOfallancestorfirst：towardsupanyonelevelwhenrootallwillputwholeplatformmachinedevicescanintocome。
    let dir = homeAbs
    for (;;) {
      add(dir)
      const parent = pathApi.dirname(dir)
      if (parent === dir) break
      dir = parent
    }
    for (const sub of platform === 'win32' ? ['AppData', 'Application Data'] : ['Library', 'Applications', '.Trash']) {
      add(pathApi.join(homeAbs, sub))
    }
  }

  if (platform === 'win32') {
    for (const name of ['SystemRoot', 'windir', 'ProgramFiles', 'ProgramFiles(x86)', 'ProgramData']) {
      add(env[name])
    }
  } else {
    // POSIX systemprefix + Toolchainprefix。ARM Mac Of Homebrew is git clone to `/opt/homebrew` Of，
    // thatIn**have `.git`**，Singlerely"onlyrecognizeitemitemmarkrecord"stillwillputwholeitems Homebrew judgebecomeproject root。
    for (const p of [
      '/usr', '/usr/local', '/usr/local/Homebrew', '/usr/local/Cellar',
      '/opt', '/opt/homebrew', '/opt/local',
      '/etc', '/var', '/bin', '/sbin', '/dev', '/proc', '/sys', '/run',
      '/System', '/Library', '/Applications', '/private', '/cores',
      '/home/linuxbrew', '/home/linuxbrew/.linuxbrew', '/nix',
    ]) {
      add(p)
    }
  }
  return { unsafe: set, sharedTemp }
}

/** compatiblecontainentry：onlyneedjudgecollectcombine。 */
export function collectUnsafeRoots(opts) {
  return collectUnsafeRootSets(opts).unsafe
}

const UNSAFE = collectUnsafeRootSets()
const UNSAFE_DIRS = UNSAFE.unsafe
const SHARED_TEMP_DIRS = UNSAFE.sharedTemp

// ---------------------------------------------------------------------------
// UsercanConfigOfrootnameSingle（`roots.allow` / `roots.deny` / `roots.exclude`）。threefieldportpathDifferent：
//   - allow / deny：**precisesureMatch**，onlyneedlepairdirectorythisbody（`/srv/shared` not reject `/srv/shared/myproj`）；
//   - exclude：**pathedgeboundaryprefixMatch**，wholetreeitemtreenot intoIndex，alsocannotinitemtreeInpushoutnewroot。
// Priority：exclude > deny > allow > innersetnameSingle（allowUnsafeRoots onlyputopeninnersetnameSingle）；Filessystemrootforevernot forroot。
// ---------------------------------------------------------------------------

const ROOT_POLICY_FIELDS = ['allow', 'deny', 'exclude']

/** eachItemsalertonlyhitOnce：ConfiginProcessinnerisstaticOf，repeatrepeatspamnoneInfoamount。 */
const warnedRootPolicyEntries = new Set()

function warnRootPolicyOnce(key, message, warn) {
  if (warnedRootPolicyEntries.has(key)) return
  warnedRootPolicyEntries.add(key)
  const log = typeof warn === 'function' ? warn : console.error
  log(`[dsh-project-memory] ${message}`)
}

function expandHomeEntry(value, home, pathApi) {
  if (value === '~') return home
  if (value.startsWith('~/') || value.startsWith('~\\')) {
    return home ? pathApi.resolve(home, value.slice(2)) : null
  }
  return value
}

function normalizeRootPolicyEntries(list, field, { platform, pathApi, home, warn }) {
  const out = []
  if (list === undefined || list === null) return out
  if (!Array.isArray(list)) {
    warnRootPolicyOnce(
      `shape:${field}`,
      `config.roots.${field} must be an array of absolute paths; ignoring it.`,
      warn,
    )
    return out
  }
  for (const raw of list) {
    if (typeof raw !== 'string') {
      warnRootPolicyOnce(
        `type:${field}:${typeof raw}`,
        `config.roots.${field} contains a non-string entry; ignoring it (only absolute path strings are accepted).`,
        warn,
      )
      continue
    }
    const value = raw.trim()
    if (!value) continue
    const expanded = expandHomeEntry(value, home, pathApi)
    if (expanded === null) {
      warnRootPolicyOnce(
        `home:${field}:${value}`,
        `config.roots.${field} entry ${JSON.stringify(value)} cannot be expanded: the home directory is unavailable.`,
        warn,
      )
      continue
    }
    if (!pathApi.isAbsolute(expanded)) {
      warnRootPolicyOnce(
        `relative:${field}:${value}`,
        `config.roots.${field} entry ignored (not an absolute path): ${JSON.stringify(value)}. ` +
          'Relative paths would be resolved against the host cwd and are unpredictable; use an absolute path or ~/...',
        warn,
      )
      continue
    }
    let abs
    try {
      abs = pathApi.resolve(expanded)
    } catch {
      warnRootPolicyOnce(
        `resolve:${field}:${value}`,
        `config.roots.${field} entry ignored (cannot be resolved): ${JSON.stringify(value)}.`,
        warn,
      )
      continue
    }
    out.push({ abs, key: storeKey(abs, platform), raw: value })
  }
  return out
}

function isCompiledRootPolicy(value) {
  return Boolean(value && typeof value === 'object' && value.__rootPolicy === true)
}

/**
 * putPlugin config compilebecomeonecopycanrepeatuseOfrootjudgeStrategy。Parametertransform（platform / pathApi / home / env）
 * isfordoneinarbitraryplatformVerify Windows semantic，And `collectUnsafeRootSets()` Consistent；ProductionpathonlyuseNonerefshapestyle。
 * @param {object} [config] Plugin config（onlyread `config.roots` And `config.allowUnsafeRoots`）
 * @param {{platform?: string, pathApi?: object, home?: string|null, env?: object, warn?: Function,
 *   allowUnsafe?: boolean, unsafeDirs?: Set<string>, sharedTemp?: Set<string>}} [opts]
 * @returns {object} Strategypairimage（innerpartstructure，callshouldthroughpass rootRejection/isUnsafeRoot/excludedEntryForPath makeuse）
 */
export function compileRootPolicy(config, opts = {}) {
  const platform = opts.platform || process.platform
  const pathApi = opts.pathApi || path
  const home = Object.prototype.hasOwnProperty.call(opts, 'home') ? opts.home : safeHomedir()
  const warn = opts.warn
  const rawRoots = config && typeof config === 'object' ? config.roots : undefined
  const roots = rawRoots && typeof rawRoots === 'object' && !Array.isArray(rawRoots) ? rawRoots : {}
  if (rawRoots !== undefined && (typeof rawRoots !== 'object' || rawRoots === null || Array.isArray(rawRoots))) {
    warnRootPolicyOnce(
      'shape:roots',
      'config.roots must be an object with `allow` / `deny` / `exclude` arrays; ignoring it.',
      warn,
    )
  }

  const entries = {}
  for (const field of ROOT_POLICY_FIELDS) {
    entries[field] = normalizeRootPolicyEntries(roots[field], field, { platform, pathApi, home, warn })
  }

  let builtin = opts.unsafeDirs || null
  let sharedTemp = opts.sharedTemp || null
  if (!builtin || !sharedTemp) {
    // onlyfullyno passmodeldraftParametertimeonlyrepeatuseModulelevelcollectcombine；Explicitgivedone platform/pathApi/home/tmp/env taskone
    // thenbyParameterrepeatcalculate，OtherwisemodeldraftresultwillquietlyalongusecurrentmachinedevicethatcopynameSingle。
    const simulated = ['platform', 'pathApi', 'home', 'tmp', 'env'].some((key) =>
      Object.prototype.hasOwnProperty.call(opts, key),
    )
    if (!simulated && platform === process.platform) {
      builtin = builtin || UNSAFE_DIRS
      sharedTemp = sharedTemp || SHARED_TEMP_DIRS
    } else {
      const sets = collectUnsafeRootSets({
        platform,
        home,
        tmp: Object.prototype.hasOwnProperty.call(opts, 'tmp') ? opts.tmp : os.tmpdir(),
        env: opts.env || process.env,
        pathApi,
      })
      builtin = builtin || sets.unsafe
      sharedTemp = sharedTemp || sets.sharedTemp
    }
  }

  const allowEntries = new Map(entries.allow.map((e) => [e.key, e.raw]))
  const denyEntries = new Map(entries.deny.map((e) => [e.key, e.raw]))
  return {
    __rootPolicy: true,
    platform,
    pathApi,
    home,
    allowUnsafeRoots: config?.allowUnsafeRoots === true || opts.allowUnsafe === true,
    allow: new Set(allowEntries.keys()),
    deny: new Set(denyEntries.keys()),
    exclude: entries.exclude,
    allowEntries,
    denyEntries,
    builtin,
    sharedTemp,
  }
}

/**
 * put「Plugin config / alreadycompileStrategy」returnonebecomeonecopyrootStrategy —— fullFilesuniqueOfcompileentry。
 *
 * alreadycompileStrategydirectlyrepeatuse：`compileRootPolicy()` eachtimesall mustexpand `roots.*` nameSingle，timeshistoryphasehotpath
 * （`walkDir` / root derivationperleveltowardup）not thatreverserepeatcompile。
 *
 * `allowUnsafe` is `assertSafeRoot` OfoldcompatiblecontainParameter，pairalreadycompileStrategyalsomustgenerateeffect —— OtherwisesameStrategy
 * viabyDifferententryputRowOfdirectorynot Consistent：root derivationthatItemspathPreviouslythenignoredone `allowUnsafe`，onlycauseforno personsametimepass
 * `policy` + `allowUnsafe` onlyno byviewtestto。emptyConfigReturnemptynameSingleStrategy（`excludedEntryForAbs` pairitearlyreturn），
 * callsideneed notagainjudge null。
 *
 * @param {object|null} [configOrPolicy] Plugin config，Or `compileRootPolicy()` OfReturnValue
 * @param {{allowUnsafe?: boolean}} & object [opts] remainingfieldoriginalsamplepassgive `compileRootPolicy`
 * @returns {object} Strategypairimage
 */
function resolveRootPolicy(configOrPolicy, opts = {}) {
  if (!isCompiledRootPolicy(configOrPolicy)) return compileRootPolicy(configOrPolicy, opts)
  if (opts.allowUnsafe !== true || configOrPolicy.allowUnsafeRoots) return configOrPolicy
  return { ...configOrPolicy, allowUnsafeRoots: true }
}

/**
 * rootjudgeOfobjectreasonKey：symbolchainconnectothernamemustandby deny/exclude OfdirectorysameKey，Otherwise `ln -s denied safe` then canbypasspass。
 * onlyinrealplatform + real path Moduleupdo realpath；Parametertransformmodeldraft（Windows semanticTest）nonerealFilessystem。
 */
function physicalKey(abs, policy) {
  if (policy.platform !== process.platform || policy.pathApi !== path) return null
  try {
    return storeKey(realpathSync(abs), policy.platform)
  } catch {
    return null
  }
}

/** `parent` isnowaitat `child` OritOfancestorfirst（bypathdivideseparatesymbol，containsitemtree）。 */
function isInsideKey(parentKey, childKey, sep) {
  if (parentKey === childKey) return true
  const prefix = parentKey.endsWith(sep) ? parentKey : `${parentKey}${sep}`
  return childKey.startsWith(prefix)
}

function excludedEntryForAbs(abs, policy) {
  if (!policy.exclude.length) return null
  let absResolved
  try {
    absResolved = policy.pathApi.resolve(abs)
  } catch {
    return null
  }
  const key = storeKey(absResolved, policy.platform)
  for (const entry of policy.exclude) {
    if (isInsideKey(entry.key, key, policy.pathApi.sep)) return entry
  }
  return null
}

/**
 * certainitemsFiles/directoryisnofallin `roots.exclude` OfitemtreeIn。
 * @returns {{abs: string, key: string, raw: string}|null} hitOfItemsitem（Used forreport），Otherwise null
 */
export function excludedEntryForPath(filePath, configOrPolicy, opts) {
  if (typeof filePath !== 'string' || !filePath) return null
  const policy = resolveRootPolicy(configOrPolicy, opts)
  let abs
  try {
    abs = policy.pathApi.resolve(filePath)
  } catch {
    return null
  }
  return excludedEntryForAbs(abs, policy)
}

/** textcaseuseOf「whyisit」。 */
function unsafeReason(abs, policy = {}) {
  const platform = policy.platform || process.platform
  const pathApi = policy.pathApi || path
  const key = storeKey(abs, platform)
  const parsed = pathApi.parse(abs)
  if (key === storeKey(parsed.root, platform)) return 'the filesystem root'
  if (policy.home) {
    try {
      if (key === storeKey(pathApi.resolve(policy.home), platform)) return 'your home directory'
    } catch {
      // homedirectorynot canParse：continuebytemporarytime/systemdirectoryreturnclass
    }
  } else {
    try {
      if (key === storeKey(path.resolve(os.homedir()), platform)) return 'your home directory'
    } catch {
      // sameup
    }
  }
  const shared = policy.sharedTemp || SHARED_TEMP_DIRS
  if (shared.has(key)) return 'the shared temp directory'
  return 'a system directory that is never a project root'
}

/**
 * rootjudgeOf**unique implementation**：Return null（canuse）OroneItemshitrecord（`kind`/`field`/`entry`/`reason`），
 * callsideevidencethisgeneratebecome"iswhichItemshitOf、thatchangewhichitemsfield"Ofrejecttextcase。
 * Priority：exclude → deny → innerset（allow And allowUnsafeRoots onlyworkUsed forinnersetnameSingle）→ Filessystemrootforeverreject。
 * @param {string} root candidateroot
 * @param {object} [configOrPolicy] Plugin config，Or `compileRootPolicy()` OfReturnValue
 */
export function rootRejection(root, configOrPolicy, opts) {
  const policy = resolveRootPolicy(configOrPolicy, opts)
  if (typeof root !== 'string' || !root) {
    return { kind: 'invalid', field: null, entry: null, reason: 'not a usable directory path' }
  }
  let abs
  try {
    abs = policy.pathApi.resolve(root)
  } catch {
    return { kind: 'invalid', field: null, entry: null, reason: 'not a usable directory path' }
  }
  const platform = policy.platform
  const key = storeKey(abs, platform)
  const physical = physicalKey(abs, policy)
  const keys = physical && physical !== key ? new Set([key, physical]) : new Set([key])
  const parsed = policy.pathApi.parse(abs)
  if (!parsed.dir || key === storeKey(parsed.root, platform)) {
    return { kind: 'filesystem-root', abs, field: null, entry: null, reason: 'the filesystem root' }
  }
  const excluded = excludedEntryForAbs(abs, policy)
    || (physical ? excludedEntryForAbs(physical, policy) : null)
  if (excluded) {
    return {
      kind: 'exclude',
      abs,
      field: 'roots.exclude',
      entry: excluded.raw,
      reason: `inside the subtree excluded by ${JSON.stringify(excluded.raw)}`,
    }
  }
  const denied = [...keys].find((k) => policy.deny.has(k))
  if (denied) {
    return {
      kind: 'deny',
      abs,
      field: 'roots.deny',
      entry: policy.denyEntries.get(denied) || null,
      reason: 'listed in roots.deny',
    }
  }
  if ([...keys].some((k) => policy.builtin.has(k)) && !policy.allowUnsafeRoots && ![...keys].some((k) => policy.allow.has(k))) {
    return { kind: 'builtin', abs, field: 'roots.allow', entry: null, reason: unsafeReason(abs, policy) }
  }
  return null
}

/** thisdirectorycannowhenproject memoryroot？purejudge，Nonedeputyworkuse。 */
export function isUnsafeRoot(root, configOrPolicy, opts) {
  return rootRejection(root, configOrPolicy, opts) !== null
}

const CONFIG_LOCATION = 'under `- id: project-memory` → `config:`'

/** puthitrecordchangebecomeonesentencecanExecuteOfrejecttextcase。 */
function rootRejectionMessage(target, rejection) {
  const head = `Refusing to use ${target} as a project memory root: `
  switch (rejection.kind) {
    case 'filesystem-root':
      return (
        head +
        'it is the filesystem root. That can never be a project memory root; pass a project directory instead.'
      )
    case 'exclude':
      return (
        head +
        `it is inside the subtree excluded by \`roots.exclude\` entry ${JSON.stringify(rejection.entry)}. ` +
        `Remove that entry from \`config.roots.exclude\` ${CONFIG_LOCATION} if this directory should be a root.`
      )
    case 'deny':
      return (
        head +
        `it is listed in \`roots.deny\`${rejection.entry ? ` as ${JSON.stringify(rejection.entry)}` : ''}. ` +
        `Remove that entry from \`config.roots.deny\` ${CONFIG_LOCATION} to allow it.`
      )
    case 'builtin':
      return (
        head +
        `it is ${rejection.reason}, a built-in protected root. Indexing or watching it would walk the whole ` +
        'directory tree (hundreds of thousands of files) and exhaust memory. Pass a project directory instead, ' +
        `or add this exact directory to \`config.roots.allow\` ${CONFIG_LOCATION} if you really mean it ` +
        '(or set `allowUnsafeRoots: true` to allow every built-in protected directory).'
      )
    default:
      return head + `${rejection.reason}. Pass an absolute project directory instead.`
  }
}

export class UnsafeRootError extends Error {
  constructor(root, requested, options = {}) {
    const target = requested && String(requested).trim() ? String(requested) : String(root)
    const rejection = options.rejection || rootRejection(root, options.config)
    super(rootRejectionMessage(target, rejection))
    this.name = 'UnsafeRootError'
    this.root = root
    this.code = rejection.kind
    this.kind = rejection.kind
    this.reason = rejection.reason
    this.field = rejection.field
    this.entry = rejection.entry
  }
}

/**
 * Validate「thisrootcanwithwhenproject memoryroot」：allputdirectorywhenrootwritediskOfentryallmustfirst passthisclose（writediskbeforereject）。
 * `allowUnsafe` isoldOfinnerpartcompatiblecontainParameter，waitsame `allowUnsafeRoots: true`——onlyputopeninnersetnameSingle，
 * absolutenot willmorepass `roots.deny` / `roots.exclude`。
 */
export function assertSafeRoot(root, { requested = root, allowUnsafe = false, config } = {}) {
  const policy = resolveRootPolicy(config, { allowUnsafe })
  const rejection = rootRejection(root, policy)
  if (!rejection) return root
  throw new UnsafeRootError(root, requested, { rejection })
}

/**
 * Parse「current working directory」：Explicit root priority，but**relative path bySessionworkdirectoryParse**，andnotHostOf
 * `process.cwd()`——web profile InoneProcesswillServicemultipleSession，cd aftertwopersonOf cwd notonereturnthing。
 * noneExplicit root timeReturnSessionworkdirectorythisbody；SessionInfomissing（Test / oldHost）onlyfall backProcess cwd。
 * @param {object|null} exec HostToolExecuteupcontext（`exec.agent.session`）
 * @param {string|null} [explicitRoot] ToolParameterInOf root，canforAbsoluteOrmutualpairpath
 * @returns {string} Absolutepath
 */
export function resolveIndexRoot(exec, explicitRoot) {
  // Sessioncurrent working directory：0.2.1+ read workingDirectory project（cd afterwillchange），oldHostreturnreturn header.cwd。
  const sessionCwd = sessionWorkingDir(exec?.agent?.session, { agent: exec?.agent })
  const base = sessionCwd ? path.resolve(sessionCwd) : path.resolve(process.cwd())
  if (explicitRoot && String(explicitRoot).trim()) return path.resolve(base, String(explicitRoot))
  return base
}

// ---------------------------------------------------------------------------
// project rootpushguide —— fullPluginuniqueOfStrategyimplement。order（beforetwoperson"declare"，aftertwoperson"pushfix"）：
//   1. Explicitpass inOf root；2. ExplicitlogrecordpassOfroot（watch_repo / watchManager）；
//   3. recentOfcontains VCS OrBuild/clearSinglemarkrecordOfancestorfirst；4. Sessionworkdirectorythisbody —— onlyneeditisSecuritydirectory。
// allnone → null（thatFilesnot fallanymemory）。cwd ispersonchoosechooseOfworkposition；fallback dirname(file) willputhomedirectoryLockbecomeitemitem（#5）。
// ---------------------------------------------------------------------------

/** VCS edgeboundary：moststrongOfproject roottrustnumber（`.git` in worktree InisFiles，existsSync samehit）。 */
export const VCS_MARKERS = ['.git', '.hg', '.svn']

/**
 * Build/clearSinglemarkrecord。**deliberateDoes not contain `.dsh-project-memory`**：thatisPluginselfCreateOf，calculateworkmarkrecordwillselfmesolidtransform——
 * inSession cwd buildoutitafter，readthatdirectorydownarbitraryFilesallwillputrootParsereturnthatdirectory。
 */
export const PROJECT_MARKERS = [
  'package.json', 'tsconfig.json', 'deno.json', 'deno.jsonc',
  'go.mod', 'Cargo.toml', 'pyproject.toml', 'requirements.txt', 'setup.py',
  'pom.xml', 'build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts',
  'CMakeLists.txt', 'Makefile', 'composer.json', 'Gemfile', 'mix.exs', 'Package.swift',
]

/** probeneedleFilesname：findProjectRoot phasehopeFilespath，usedirectoryinnerOfprobeneedlepathask"thisdirectoryOfrootiswho"。 */
export const PROJECT_PROBE = '__dsh-project-memory__.probe'

/** thatdirectory**self**isnoWith project marker（not towardupfind）。Used forjudgerootis"declareOf"stillis"pushfixOf"。 */
export function hasProjectMarker(dir) {
  if (typeof dir !== 'string' || !dir) return false
  let abs
  try {
    abs = path.resolve(dir)
  } catch {
    return false
  }
  for (const marker of VCS_MARKERS) if (existsSync(path.join(abs, marker))) return true
  for (const marker of PROJECT_MARKERS) if (existsSync(path.join(abs, marker))) return true
  return false
}

function isInside(parent, child) {
  const rel = path.relative(parent, child)
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel))
}

/** ExplicitlogrecordOfrootIn，PackagecontainsthatFilesOf**mostdeep**thatone（mostlongprefixMatch）。 */
function longestRootContaining(roots, absPath) {
  let best = null
  for (const root of roots) {
    if (typeof root !== 'string' || !root) continue
    let resolved
    try {
      resolved = path.resolve(root)
    } catch {
      continue
    }
    if (!isInside(resolved, absPath)) continue
    if (!best || resolved.length > best.length) best = resolved
  }
  return best
}

function resolveDir(dir) {
  try {
    return path.resolve(dir)
  } catch {
    return null
  }
}

/**
 * rootSource：ExplicitlogrecordOfroot / VCS markrecord / itemitemmarkrecord / Sessionworkdirectoryfallback。
 * callside（lazyIndexOfrootCache）evidencethisdistinguish"seeOfmarkrecord"And"stillnonemarkrecordtimeOfpushbreak"——onlybeforepersoncanCache。
 */
export const ROOT_SOURCES = Object.freeze({
  EXTRA: 'extra',
  VCS: 'vcs',
  PROJECT: 'project',
  SESSION: 'session',
})

/**
 * selfbottomtowardupfindrecentOfrootmarkrecord。**Oncetimeshistorysametimelook VCS And PROJECT**，semanticstillis VCS priority：
 * firsthitOf VCS directlyReturn（itonefixmostdeepOf）；none VCS thenReturnmostdeepOf PROJECT。eachlayeronly readdir
 * Once（twoGroupmarkrecordeachgoonetimesancestorfirstchain、each marker Once existsSync in WSL/NTFS upMeasured ~119ms/times）。
 * @returns {{dir: string, source: 'vcs'|'project'}|null}
 */
function nearestRootByMarkers(absPath, vcsMarkers, projectMarkers, isUnsafe) {
  let project = null
  let dir = path.dirname(absPath)
  for (;;) {
    // collisiontodangerrootedgeboundarythenstop：not putedgeboundarywhenroot，neitheragaintowardup。alreadyrecordOf PROJECT hitStill haseffect（inedgeboundarydownside）。
    if (isUnsafe(dir)) return project ? { dir: project, source: ROOT_SOURCES.PROJECT } : null
    let names = null
    try {
      names = new Set(readdirSync(dir))
    } catch {
      names = null
    }
    if (names) {
      if (vcsMarkers.some((marker) => names.has(marker))) return { dir, source: ROOT_SOURCES.VCS }
      if (!project && projectMarkers.some((marker) => names.has(marker))) project = dir
    }
    const parent = path.dirname(dir)
    if (parent === dir) return project ? { dir: project, source: ROOT_SOURCES.PROJECT } : null
    dir = parent
  }
}

/**
 * project rootpushguide（**onlyrecognizemarkrecordAndExplicitdeclare，absolutenot fromFilespathfallback**）。`roots.exclude` ismoststrongOfnofix：
 * FilesfallinbyexcludeitemtreeIn → directly null，not againtowardupfindmarkrecord，neitherfall backSessionworkdirectory。
 *
 * compare `findProjectRoot` multipleReturn `source`：callsideneedneeddistinguish"seeOfmarkrecord"and"nonemarkrecordtimeOfSessiondirectoryfallback"，
 * twopersoncannotsamewaitCache（See `src/lazy.js` OfrootCache：fallbackis"thiswithstillnonemarkrecord"Ofpushbreak，itemitemcancanjustbuildoutcome）。
 *
 * @param {string} filePath itemmarkFiles（alsoacceptdirectoryinnerprobeneedleFilespath）
 * @param {{ extraRoots?: Iterable<string>, sessionRoot?: string|null, isUnsafe?: (dir: string) => boolean,
 *   config?: object, policy?: object, allowUnsafe?: boolean }} [opts] `extraRoots` ExplicitlogrecordOfroot；
 *   `sessionRoot` as**mostafter**onelevelpushfix；`policy`（`compileRootPolicy()` Artifact）priorityat `config`。
 * @returns {{root: string|null, source: 'extra'|'vcs'|'project'|'session'|null}}
 */
export function findProjectRootWithSource(filePath, opts = {}) {
  if (typeof filePath !== 'string' || !filePath) return { root: null, source: null }
  const policy = resolveRootPolicy(opts.policy || opts.config, { allowUnsafe: opts.allowUnsafe === true })
  const isUnsafe = typeof opts.isUnsafe === 'function'
    ? opts.isUnsafe
    : (dir) => rootRejection(dir, policy) !== null
  let abs
  try {
    abs = path.resolve(filePath)
  } catch {
    return { root: null, source: null }
  }
  if (excludedEntryForAbs(abs, policy)) return { root: null, source: null }
  const explicit = longestRootContaining(opts.extraRoots || [], abs)
  if (explicit) {
    return isUnsafe(explicit) ? { root: null, source: null } : { root: explicit, source: ROOT_SOURCES.EXTRA }
  }

  // markrecordpriorityatSessionrootfallback；VCS priorityat PROJECT（"a marker above the cwd still wins" isalreadyhaveContract）。
  const byMarker = nearestRootByMarkers(abs, VCS_MARKERS, PROJECT_MARKERS, isUnsafe)
  if (byMarker) return { root: byMarker.dir, source: byMarker.source }

  const session = resolveDir(opts.sessionRoot)
  if (session && !isUnsafe(session) && isInside(session, abs)) return { root: session, source: ROOT_SOURCES.SESSION }
  return { root: null, source: null }
}

/**
 * project rootpushguide：onlyneedroot，semanticAnd `findProjectRootWithSource` fullyConsistent。
 * @param {string} filePath itemmarkFiles（alsoacceptdirectoryinnerprobeneedleFilespath）
 * @param {{ extraRoots?: Iterable<string>, sessionRoot?: string|null, isUnsafe?: (dir: string) => boolean,
 *   config?: object, policy?: object, allowUnsafe?: boolean }} [opts]
 * @returns {string|null}
 */
export function findProjectRoot(filePath, opts = {}) {
  return findProjectRootWithSource(filePath, opts).root
}

/**
 * **Sessionmemoryroot**：declarepriority（markrecord）→ Sessionworkdirectory（Securitytime）→ null（homedirectory/systemdirectoryandNonemarkrecord）。
 * `config` InOf `roots.*` And `allowUnsafeRoots` AndToolsidesharedsamesetjudge。
 */
export function resolveProjectMemoryRoot(cwd, config) {
  const base = resolveDir(cwd) || resolveDir(process.cwd())
  if (!base) return null
  return findProjectRoot(path.join(base, PROJECT_PROBE), { sessionRoot: base, config })
}

/**
 * ToolsideOfrootParse：Explicit root priority（andValidateSecurity），OtherwisetakeSessionmemoryroot；alltakenot reachthrow `UnsafeRootError`。
 */
export function resolveSafeIndexRoot(exec, explicitRoot, config) {
  const allowUnsafe = config?.allowUnsafeRoots === true
  const explicit = explicitRoot && String(explicitRoot).trim() ? String(explicitRoot) : null
  // Explicit root alsogo resolveIndexRoot：mutualpairpathmustby**Session**workdirectoryParse（Seethatfuncnumbercomment）。
  const cwd = resolveIndexRoot(exec, explicit)
  if (explicit) {
    return assertSafeRoot(cwd, { requested: explicit, allowUnsafe, config })
  }
  const root = resolveProjectMemoryRoot(cwd, config)
  if (root) return root
  // allowUnsafeRoots onlyputopeninnersetnameSingle；cwd by deny / exclude / Filessystemroothittimestillthenreject。
  if (allowUnsafe && !rootRejection(cwd, config)) return cwd
  throw new UnsafeRootError(cwd, cwd, { config })
}

/** exhaustforceandforOfSessionmemoryroot：takenot reachthenReturn null（Used forAuditmirrorlikethisclasssidepath，not throw error）。 */
export function sessionMemoryRootOrNull(exec, config) {
  // noneSessionInfotimenot needfall backProcess cwd：that timeput「noneSession」OfToolcall（Test / Script）
  // whenbecomewith cwd forrootOfSession，inrepoLibraryInmirrorlike watchlist、evenchangewriteDevelopmentpersonOfReal store。
  if (!sessionWorkingDir(exec?.agent?.session, { agent: exec?.agent })) return null
  try {
    return resolveSafeIndexRoot(exec, null, config)
  } catch {
    return null
  }
}