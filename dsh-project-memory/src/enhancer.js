import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { oneLineDeclaration } from './util/text.js'
import { entryIdPrefix } from './util/entry-id.js'

const require = createRequire(import.meta.url)

let ts = null
let tsPath = null
let tsVersion = null

function acceptTsVersion(mod) {
  if (mod && mod.version && mod.version.startsWith('7.')) {
    console.warn(`[dsh-project-memory] TypeScript ${mod.version} Not supported，Fallback to L1 regex。Please use TS 5.x/6.x For enhanced types。`)
    return null
  }
  return mod
}

export function initTypeScript(config) {
  if (config?.enableTypeScript === false) {
    // Explicit close must release already resolved module：Otherwise enqueueEnhance's `if (!ts)` Would still pass through，
    // Config says off but enhancer still runs。
    ts = null
    tsPath = null
    tsVersion = null
    return null
  }
  if (ts) return ts

  // 1. Config-specified path
  if (config?.tsPath) {
    try {
      const req = createRequire(config.tsPath)
      const mod = acceptTsVersion(req(config.tsPath))
      if (mod) {
        ts = mod
        tsPath = config.tsPath
        tsVersion = mod.version
        return ts
      }
    } catch (e) {
      console.warn(`[dsh-project-memory] tsPath invalid: ${config.tsPath}`)
    }
  }

  // 2. Search upward from user project cwd node_modules/typescript
  try {
    const req = createRequire(process.cwd() + '/')
    const mod = acceptTsVersion(req('typescript'))
    if (mod) {
      ts = mod
      tsPath = req.resolve('typescript')
      tsVersion = mod.version
      return ts
    }
  } catch {}

  // 3. Global（Resolve from plugin's own location）
  try {
    const mod = acceptTsVersion(require('typescript'))
    if (mod) {
      ts = mod
      tsPath = require.resolve('typescript')
      tsVersion = mod.version
      return ts
    }
  } catch {}

  ts = null
  return null
}

export function getTsVersion() {
  return tsVersion
}

const PRIORITY = {
  ACTIVE: 0,
  RECENT: 1,
  BATCH: 2,
  BACKLOG: 3
}

/**
 * TS enhanceQueueOfupper bound：`index_repo` will for all TS/JS Onceproperty enqueue，QueueIneachItemsonlyremainingData
 * （≈ few hundred bytes）。takebecomeAnd `maxScanFiles`（20000）same order of magnitude：normalrepoLibraryenoughnot reach，itonlyis
 * defense"byraiseOf maxScanFiles / differentconstantcallside"Offallback valve。
 */
const ENHANCE_QUEUE_MAX = 20000

const enhanceQueue = []
let enhanceQueueMax = ENHANCE_QUEUE_MAX
let processing = false
/** `dropped` calculatenumbertwoclassdiscard：bysqueezedropOfoldTaskAndbyrejectOfnewTask；`parsed` is"outqueueafteronlyParse"Ofevidence。 */
const enhanceStats = { dropped: 0, parsed: 0 }
let droppedWarned = false

function getCacheKey(content) {
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 16)
  return hash
}

export function isTypeScriptFile(filePath) {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase()
  return ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.jsx' ||
         ext === '.mjs' || ext === '.cjs' || ext === '.mts' || ext === '.cts'
}

/**
 * pathnormalize：TS innerpartonerulego `normalizePath`（`\`→`/`、infosolve `.`/`..`、Absolutetransform），
 * and `path.join` giveOfisplatformnativeform（Windows reverseslash），CharsstringDifferentwilllet `getSourceFile`
 * Return undefined、`deepParseWithTS` silentReturn `[]`（2026-09-26 Windows CI thenisthissamplehangOf）。
 * use TS selfOf `normalizePath` onlyisweightprestigeportpath；itonlyinRuntimeExport、d.ts Nonedeclare，must `typeof` fallback。
 */
function canonicalTsPath(fileName) {
  const s = String(fileName)
  return typeof ts?.normalizePath === 'function' ? ts.normalizePath(s) : s.replace(/\\/g, '/')
}

/** followwith ts.sys Ofrealboundarylargesmallwritesemantic；takenot reachtimebyplatformreturnfall。 */
function tsPathCaseSensitive() {
  if (ts && ts.sys && typeof ts.sys.useCaseSensitiveFileNames === 'boolean') {
    return ts.sys.useCaseSensitiveFileNames
  }
  return process.platform !== 'win32' && process.platform !== 'darwin'
}

export function deepParseWithTS(filePath, content) {
  if (!ts) return null

  const caseSensitive = tsPathCaseSensitive()
  const target = caseSensitive ? canonicalTsPath(filePath) : canonicalTsPath(filePath).toLowerCase()
  const isTarget = (fileName) => {
    const a = canonicalTsPath(fileName)
    return (caseSensitive ? a : a.toLowerCase()) === target
  }
  // prebuilduniqueOf SourceFile：itthenis"thisFiles"Oftruebody，host onlyResponsiblehand overoutgo；aftersurfacebypairimageidentitysurerecognize TS receivedowndoneit。
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true)

  const host = {
    getSourceFile: (fileName, languageVersion, onError) => (isTarget(fileName) ? sourceFile : undefined),
    getDefaultLibFileName: (options) => ts.getDefaultLibFileName(options),
    getCanonicalFileName: (fileName) => (caseSensitive ? canonicalTsPath(fileName) : canonicalTsPath(fileName).toLowerCase()),
    getCurrentDirectory: () => process.cwd(),
    getNewLine: () => '\n',
    useCaseSensitiveFileNames: () => caseSensitive,
    fileExists: (fileName) => isTarget(fileName),
    readFile: (fileName) => (isTarget(fileName) ? content : undefined),
    directoryExists: () => true,
    getDirectories: () => [],
  }

  // deliberatenot LoadDefault lib（`noLib: true`）：host manualInonlythisoneFiles，Load lib needneedreaddiskandrepeatParse
  // lib.d.ts andrefuseOf 6 itemsFiles（~2.1MB）；Measuredeach program repeatParse p50=102ms/Files。
  // costisGlobaltype（Promise/Array/DOM）in typeSig Incollapsebecome any/unknown（See CHANGELOG alreadyknowlimitsystem）。
  const program = ts.createProgram([filePath], { allowJs: true, noLib: true }, host)
  // bypairimageidentitysurerecognize TS receivedowndonethis SourceFile：`program.getSourceFile(filePath)` innerpartuse
  // `toPath(name, cwd, ...)` concat key，positiveisupsurfacethatItemsfragilepath；`sourceFile.parent` constfor undefined。
  if (program.getSourceFileByPath(sourceFile.path) !== sourceFile) {
    // host no recognizeout root path。deliberatenot writeendend：watch each 15s oneroundwillput"eachFilesoneItems"brushbecomespam，
    // andReturn [] not willproduceoutErrorresult，callsidethiscomethenbyemptyHandle。
    // not Variableby test/enhancer.test.mjs（「pathform」+ endtailsilentContract）lookprotect。
    return []
  }
  const checker = program.getTypeChecker()

  const symbols = []

  function getSignature(node) {
    try {
      return checker.getSignatureFromDeclaration(node)
    } catch {
      return undefined
    }
  }

  function getReturnType(signature) {
    if (!signature) return null
    try {
      return checker.getReturnTypeOfSignature(signature)
    } catch {
      return null
    }
  }

  function getTypeStr(type) {
    if (!type) return 'void'
    try {
      return checker.typeToString(type)
    } catch {
      return 'any'
    }
  }

  function getLine(node) {
    const pos = node.getStart()
    if (pos < 0) return 1
    return sourceFile.getLineAndCharacterOfPosition(pos).line + 1
  }

  /**
   * ParameterColumnTableOfrender：usesourcecodetextthis，not checker Oftypestring。old implementationconcat `name: type` putNonenotesolve
   * Parameteronerulewritebecome `: any`，stilldiscarddrop `= DefaultValue` / `?` / `...rest` / solvebuildmodelstyle；sourcecodetextthisallkeepgethold，
   * stillsavedropeachParameterOnce checker call。SingleParameterlimitlong 80，wholeRowstillby oneLineDeclaration receiveto 200。
   */
  function renderParams(node) {
    return node.parameters.map((p) => oneLineDeclaration(p.getText(), 80)).join(', ')
  }

  /**
   * ReturntypeonlyinhaveInfoamounttimefallintotextthis：`any`（Nonenotesolve JS Ofconstantstate）、`unknown`（notload lib timeOf
   * async pushguide）、`{}` onlywillputoneRowdeclaresupportlong；`void` keepkeep——ittofewdescription"noneReturnValue"。
   */
  function renderReturn(type) {
    const s = getTypeStr(type)
    return s === 'any' || s === 'unknown' || s === '{}' ? '' : `: ${s}`
  }

  /**
   * funcnumberTablereachstyle/arrowheadfuncnumberOfnamechar。whitenameSinglemustcover `module.exports.foo = function () {}`：
   * itOfparentnodeis BinaryExpression，leakdoneit `.cjs`（isTypeScriptFile clearsuresupport）thenproducenot outsymbol。
   */
  function callableName(node) {
    const parent = node.parent
    if (!parent) return null
    if (ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent)) {
      return parent.name?.getText() || '(anonymous)'
    }
    if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      const left = parent.left
      if (ts.isPropertyAccessExpression(left)) {
        // `module.exports = function () {}`（CJS DefaultExport）：onlytake "exports" alreadylooknot outisDefaultExport，alsoeasyAnd exports.foo confusion，keepkeepfullname。
        if (ts.isIdentifier(left.expression) && left.expression.text === 'module' && left.name.text === 'exports') {
          return 'module.exports'
        }
        return left.name.getText()
      }
      if (ts.isIdentifier(left)) return left.getText()
      if (ts.isElementAccessExpression(left) && ts.isStringLiteralLike(left.argumentExpression)) {
        return left.argumentExpression.text
      }
    }
    return null
  }

  /** three callable Branchshared：namecharAndkindclassbycallsidegive，typestringOfrenderonlythisoneplace。 */
  function pushCallable(node, name, kind) {
    const typeParams = node.typeParameters?.map((tp) => tp.getText()) || []
    const generics = typeParams.length ? `<${typeParams.join(', ')}>` : ''
    symbols.push({
      name,
      kind,
      typeSig: `${generics}(${renderParams(node)})${renderReturn(getReturnType(getSignature(node)))}`,
      line: getLine(node)
    })
  }

  function visit(node) {
    if (ts.isFunctionDeclaration(node) && node.name) {
      pushCallable(node, node.name.getText(), 'function')
    } else if (ts.isMethodDeclaration(node) && node.name) {
      pushCallable(node, node.name.getText(), 'method')
    } else if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      const name = callableName(node)
      if (name) pushCallable(node, name, ts.isArrowFunction(node) ? 'arrow' : 'function')
    } else if (ts.isClassDeclaration(node) && node.name) {
      const typeParams = node.typeParameters?.map(tp => tp.getText()) || []
      const generics = typeParams.length ? `<${typeParams.join(', ')}>` : ''
      symbols.push({
        name: node.name.getText(),
        kind: 'class',
        typeSig: generics,
        line: getLine(node)
      })
      ts.forEachChild(node, visit)
    } else if (ts.isInterfaceDeclaration(node)) {
      const members = node.members.map(m => {
        // Skip index signatures (m.name is undefined for index signatures like [key: string]: T)
        if (!m.name) return null
        const type = m.type ? getTypeStr(checker.getTypeAtLocation(m.type)) : 'any'
        return `${m.name.getText()}: ${type}`
      }).filter(Boolean)
      // becomememberColumnTablemustBounded：onelarge interface fullconcatcantofew KB；onlykeepbefore 6 items，remainingrecordnumberamount。
      const shown = members.slice(0, 6)
      symbols.push({
        name: node.name.getText(),
        kind: 'interface',
        typeSig: `{ ${shown.join('; ')}${members.length > shown.length ? `; … +${members.length - shown.length} more` : ''} }`,
        line: getLine(node)
      })
    } else if (ts.isTypeAliasDeclaration(node)) {
      // checker.getTypeAtLocation pairothernameReturnothernameself（`type X = {...}` → `X = X`），directlyusetypenodeOfsourcecodetextthis。
      const typeStr = node.type ? node.type.getText().replace(/\s+/g, ' ').slice(0, 200) : 'any'
      symbols.push({
        name: node.name.getText(),
        kind: 'type',
        typeSig: `= ${typeStr}`,
        line: getLine(node)
      })
    } else {
      ts.forEachChild(node, visit)
    }
  }

  // useprebuildOfthatitems（alreadybypairimageidentitysurerecognizeintodone program），not againbynamecharreturnquery——returnqueryDependency TS innerpartnaming。
  visit(sourceFile)
  return symbols
}

/**
 * enterqueueone TS enhanceTask。twoItemsunchangedstyle：
 * 1. Taskbodyinoutqueuetimeonlyrun：enterqueueonlyreadOnceFilescalculate cacheKey，bodyAndParseresultnot keepinQueueIn；
 *    Otherwise `index_repo` pairwholetree TS treeenterqueue = sametimeholdhaveallbodyAndsymbolnumberGroup（RSS Singletunecrawlupgrade）。
 * 2. Bounded：exceeddonefirstsqueezequeuetail（mostnot urgent），squeezenot movethendiscardnewcomeOf；bydiscardOf promise immediately resolve，
 *    discardcalculatenumberby `enhanceQueueStats()` expose、`index_repo` writeintoreport——not silent。
 * dedup：same relPath sameinnercontainrepeatuse，innercontainchangedonereplacedrop；alreadyStartrunOfTasknot inQueueIn，unaffected byaffect。
 */
export function enqueueEnhance(store, relPath, filePath, priority = PRIORITY.BATCH, config, root) {
  if (!ts) return Promise.resolve()

  let content
  try {
    content = readFileSync(filePath, 'utf8')
  } catch {
    // Filesin"checktesttochangetransform"and"enterqueue"ofintervalinfolose（originalitemsave = writetemporarytimeFiles + rename）。deliberatenot writeendend：
    // This isconstantstate，watch each 15s oneroundwillreverserepeatRetry，andthisroundnot enhancenot produceoutErrorresult（Return resolved）。
    return Promise.resolve()
  }
  const cacheKey = getCacheKey(content)

  // dedup：same store + same relPath + sameinnercontain → repeatuseQueueInthatItems promise。
  // **mustwith store identity**：web ProcesssametimeServicemultipleitemitemtime，Twoitemitemallhave `src/api.ts` verynormal；
  // onlycompare relPath willletafterenterqueueOftopdropbeforeone（promise by resolve、Taskbutfromnotenhance）。
  const existingIdx = enhanceQueue.findIndex(q => q.store === store && q.relPath === relPath)
  if (existingIdx >= 0) {
    const existing = enhanceQueue[existingIdx]
    if (existing.cacheKey === cacheKey) {
      if (priority < existing.priority) {
        existing.priority = priority
        enhanceQueue.sort((a, b) => a.priority - b.priority)
      }
      return existing.promise
    }
    // innercontainchangedone：thatItemsstillno Startrun → replacedropandletit promise immediately resolve，Otherwisecallsideforeverhoverwearing。
    existing.resolve()
    enhanceQueue.splice(existingIdx, 1)
  }

  const task = { store, relPath, filePath, priority, cacheKey, promise: null, resolve: null, hadRecord: Boolean(store?.files?.[relPath]) }
  task.promise = new Promise((resolve) => { task.resolve = resolve })

  if (enhanceQueue.length >= enhanceQueueMax) {
    // full：prioritysqueezedropqueuetail（priority numbercharmostlarge = mostnot urgent）；squeezenot move（pairsidemoreurgent）thendiscardnewcomeOf。
    // twoItemspathallcalculatenumber + Oncealert，absolutenot silent。
    const last = enhanceQueue[enhanceQueue.length - 1]
    if (last && last.priority > priority) {
      enhanceQueue.pop()
      last.resolve()
      warnDropped()
    } else {
      warnDropped()
      task.resolve()
      return task.promise
    }
  }

  enhanceQueue.push(task)
  enhanceQueue.sort((a, b) => a.priority - b.priority)
  scheduleProcess()
  return task.promise
}

/** onlyhitOnce：This isDowngradedescription（havesomeFilesthisroundnone L2 enhance），noteachroundspamOfthereforeobstacle。 */
function warnDropped() {
  enhanceStats.dropped++
  if (droppedWarned) return
  droppedWarned = true
  console.warn(
    `[dsh-project-memory] TS enhanceQueuealreadyfull（uplimit ${enhanceQueueMax}）：PrioritymostlowOfTaskbydiscard。` +
      'thissomeFilesStill has L1 regexsymbol，onlyisnone L2 typeenhance；downtimesIndex / changemovewillreenterqueue。',
  )
}

/**
 * Queuepresentstate。`index_repo` useitput"thisrounddiscarddonemultiplefew"writeintoreport（not silent），Testuseitassert
 * 「enterqueueSyncstagesegmentonlyParse 1 items」Andupper bound。
 */
export function enhanceQueueStats() {
  return { queued: enhanceQueue.length, max: enhanceQueueMax, dropped: enhanceStats.dropped, parsed: enhanceStats.parsed }
}

/** onlyprovideTest：temporarytimenarrowQueueuplimit（ReturnRestorefuncnumber），exemptgetTesttruegoqueuetwoten thousandItems。 */
export function _setEnhanceQueueMaxForTest(n) {
  const previous = enhanceQueueMax
  enhanceQueueMax = Number.isFinite(n) && n > 0 ? n : ENHANCE_QUEUE_MAX
  return () => { enhanceQueueMax = previous }
}

/** outqueueafteronlytruepositivedryactive：thiscarveonlyreadbody、onlyParse（bodyAndParseresultonlyactivetothisStepsEnd）。 */
async function runEnhance(task) {
  let content
  try {
    content = readFileSync(task.filePath, 'utf8')
  } catch {
    return // same enqueue path：file gone is not failure，silently skip
  }
  enhanceStats.parsed++
  try {
    const enhanced = deepParseWithTS(task.filePath, content)
    if (enhanced?.length) {
      await task.store.commit(fn => applyEnhancedSymbols(fn, task.relPath, enhanced, { hadRecord: task.hadRecord }))
    }
  } catch (err) {
    console.warn(`[dsh-project-memory] enhance failed for ${task.relPath}: ${err.message}`)
  } finally {
    task.resolve()
  }
}

function scheduleProcess() {
  if (processing) return
  processing = true

  const processNext = async () => {
    while (enhanceQueue.length > 0) {
      const task = enhanceQueue.shift()
      try {
        await runEnhance(task)
      } catch (err) {
        // runEnhance innerpartalreadyfallback；thisInagainallowonelayer，guaranteetunedegreeloopnot willcauseSingleItemsTaskdeaddrop。
        console.warn(`[dsh-project-memory] enhance task failed: ${err.message}`)
        task.resolve()
      }
      await new Promise(r => setImmediate(r))
    }
    processing = false
  }

  processNext()
}

function applyEnhancedSymbols(fn, relPath, enhanced, { hadRecord = false } = {}) {
  // enterqueuetimethisFilesstillhaverecord、roundtoExecutetimebutno done：descriptionitalreadybyDelete/moveoutIndex。thistimeagain setEntries
  // willwritedown**none files record**Oforphansymbol，unseen Cleanuplooknot reachit（onlytimeshistory files），Querybutwillonestraightlifeit。
  // `hadRecord` for false Ofcall（Test / directlypairnotIndexFilesenhance）keepholdoldRowfor：fromzerobuildItemsitem。
  if (hadRecord && !fn.files[relPath]) return
  // Store entries in fn.entries[relPath], not fn.files[relPath].entries
  const existingEntries = fn.entries[relPath] || []
  const nameOf = e => (e.title || '').replace(/\s*\([^)]*\)\s*$/, '')
  const enhancedByLine = new Map(enhanced.map(s => [s.line, s]))
  const existingKeys = new Set(existingEntries.map(e => `${nameOf(e)}#${e.sourceLine}`))

  const mergedEntries = existingEntries.map(e => {
    const enh = enhancedByLine.get(e.sourceLine)
    if (!enh || nameOf(e) !== enh.name) return e
    return {
      ...e,
      // oneRowdeclare（limitlong）。typeSig onlyisBuildphasemidintervalamount，not fallinto entry（NoneReadside，and interface Of typeSig
      // theniswholeitemstypebody）。divideseparatesymbolAnd L1 Of buildSymbol Consistent（` — `）：L2 in placerepeatwrite L1 textthis，mixusewillmixqueueformatstyle。
      text: oneLineDeclaration(`${enh.name}${enh.typeSig} — ${relPath}:${enh.line}`),
      typeSig: undefined,
      enhanced: true
    }
  })

  // patchup L1 missOfsymbol；sameRowhavemultiplesymboltime id stillneedunique（such asSingleRow class + method）
  const usedIds = new Set(existingEntries.map(e => e.id))
  const newEntries = []
  for (const s of enhanced) {
    if (existingKeys.has(`${s.name}#${s.line}`)) continue
    const base = `${entryIdPrefix(relPath)}#${s.line}`
    let id = base
    if (usedIds.has(id)) id = `${base}-${s.kind}`
    for (let n = 2; usedIds.has(id); n++) id = `${base}-${s.kind}-${n}`
    usedIds.add(id)
    newEntries.push({
      id,
      sourcePath: relPath,
      sourceLine: s.line,
      type: 'symbol',
      title: `${s.name} (${s.kind})`,
      keywords: [s.name, s.kind],
      text: oneLineDeclaration(`${s.name}${s.typeSig} — ${relPath}:${s.line}`),
      enhanced: true
    })
  }

  fn.setEntries(relPath, [...mergedEntries, ...newEntries])

  // doc<->symbol chainconnectnot inthisInmaintain：itisReadphase solveOfderiveclosesystem（See src/link.js）

  if (fn.files[relPath]) {
    fn.files[relPath].enhanced = true
  }
}

// threeentryallnot  await Task，placewithmusteachhang catch：Taskbodyinnerpartalreadyfallback，but**notHandleOf rejection
// willputwholeitemsHosthitbecome `dsh: fatal load failure`**（2026-09-26 Ofthingthereforethenisthisshape）。thisItemspathnot thattowardupthrow。
const fireAndForget = (p) => {
  if (p && typeof p.catch === 'function') p.catch(() => {})
}

export function onFileObserved(store, relPath, filePath, config, root) {
  if (!isTypeScriptFile(filePath)) return
  fireAndForget(enqueueEnhance(store, relPath, filePath, PRIORITY.ACTIVE, config, root))
}

export function onFileChanged(store, relPath, filePath, config, root) {
  if (!isTypeScriptFile(filePath)) return
  fireAndForget(enqueueEnhance(store, relPath, filePath, PRIORITY.RECENT, config, root))
}

export function onFileIndexed(store, relPath, filePath, config, root) {
  if (!isTypeScriptFile(filePath)) return
  fireAndForget(enqueueEnhance(store, relPath, filePath, PRIORITY.BATCH, config, root))
}