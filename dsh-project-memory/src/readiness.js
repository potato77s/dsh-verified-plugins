/**
 * readiness engine（push side）：recall answer"memoryInwhat relevant"，readiness answer"hands-onbeforemust know what"。
 * deliverContract：authored trigger = deterministicfulltextInjected（Priority 1，canAudit `why`）；stat signal = truncatehint
 * （Priority 2，layerinnermutualpairthresholdValue）。Twowindowportrely agent/pre-step（DSH noneToolExecutebeforehookitem）：personclassintentwordfirstsend，
 * alreadyobservetoOf tool/call gosameMatchdevice。pure function、zeroDependency、not callModel。
 * @module dsh-project-memory/readiness
 */

import { FALLBACK_OPS, WEAK_OPS, activityFromText, opForLegacyAction } from './ops.js'
import { extractPathTokens } from './util/path-token.js'
import { CJK_RANGE, tokenize } from './util/search.js'
import { CYRILLIC_RANGE, CYRILLIC_WORD_RE, RU_STOPWORDS, normalizeRuWord, stemRu } from './util/ru.js'

/**
 * Actiondictionary：Action id → Matchmodelstyle。CommandformAndpersonclassintentwordallreturnonebecomesameset id，
 * thus"yousmoothconvenientCommitonedown"And `git commit -m x` pair trigger issamepiecething。
 */
export const ACTION_LEXICON = [
  ['git-add', [/git\s+add\b/i]],
  ['git-commit', [/git\s+commit\b/i, /commit/]],
  ['git-push', [/git\s+push\b/i, /push/]],
  ['npm-publish', [/npm\s+publish\b/i, /publish package/, /release\s*to\s*npm/i]],
  // englishtext `release` onlyinwithVersionnumbertimeonlycalculateAction：`release notes` isdocumentTask，notsendversion。
  ['release', [/git\s+tag\b/i, /release version/, /release version/, /\brelease\s+v?\d/i]],
  ['go-public', [/public/, /open source/, /external/, /go live/]],
  ['delete', [/rm\s+-rf\b/, /git\s+rm\b/, /deleteexcept/, /cleanup/]],
  ['migrate', [/migrate\b/i, /migratemove/]],
  ['deploy', [/\bdeploy\b/i, /deploy/]],
]

/**
 * allow**human infoinfoInOfActionword**TriggerfulltextInjectedOf op whitenameSingle。
 * criteriais"thisItemsmemorymustinAction**ofbefore**toreach，latedonethenno use，andActionnot canreverse"：Commit / send npm Package / sendversion /
 * pushfarend / Deploy / publicopenrepoLibrary。
 * reversepasscome，`Delete / Cleanup / render / basestandard / takenetpage / Querymemory` inhuman infoinfoInviaconstantonlyis**mentionand**，useitpluraldo
 * fulltextInjectedMeasuredcostis 1200 CharsoneItemsOfNoneclose procedure；thissomeActionstillcanby**alreadyobservetoOfToolcall**Trigger。
 */
export const PRE_ACTION_OPS = new Set(['npm-publish', 'release', 'git-commit', 'git-push', 'deploy', 'go-public'])

/**
 * textthis → Action id ColumnTable（deterministic、dedup、dictionaryseqstable）。
 * @param {string} text - human infoinfoOrToolcallParameter。
 * @returns {string[]} Action id。
 */
export function detectActions(text) {
  const s = String(text || '')
  if (!s) return []
  const out = []
  for (const [id, patterns] of ACTION_LEXICON) {
    if (patterns.some((re) => re.test(s))) out.push(id)
  }
  return out
}

/**
 * textthis → path token（Used for trigger Of `writes` / `guard.paths` Match）。
 * Rulereceivein `util/path-token.js`，And ops extractwriteitemmarkis**sameimplement**。
 * @param {string} text - ToolcallParameterOrhuman infoinfo。
 * @returns {string[]} dedupafterOfpath token。
 */
export function extractPaths(text) {
  return extractPathTokens(text)
}

/**
 * Groupinstallthenthreadupcontext：personclassintent + alreadyobserveAction。threeplaceSourcealldoAction/pathreturnone，callsideonlyneedgivetextthis。
 * **evidenceSourcedecidestandardenter**：observed（structuretransformToolcall）canwithTriggerfulltextInjected；human infoinfoInOfActionwordonly
 * `PRE_ACTION_OPS` InOfnot canreverseexternalpartActioncanTriggerfulltextInjected，remainingonlyintohintchannel。
 * @param {object} input `humanText` thisroundhuman infoinfo；`actionText` oldcallsideOfToolcalltextthis（Test/oldHost，
 *   Productionpathnot againpass）；`ops`/`targets` structuretransformToolcallreturnoneoutOfActionAndwriteitemmark（cantrust）；
 *   `actions`/`paths` callsidealreadynormalizeOfAction id Andpath（Optional，willbyandcollect）。
 * @returns {{ humanText: string, actionText: string, actions: string[], paths: string[], humanPaths: string[], ops: string[], opsObserved: string[], intentOps: string[], targets: string[], hosts: string[], intent: string, tags: string[] }}
 */
export function buildReadinessContext(input = {}) {
  const humanText = String(input.humanText ?? input.query ?? '')
  const actionText = String(input.actionText || '')
  // `input.actions` iscallside**alreadynormalize**OfAction（Test/oldHost），whenworkalreadyobserveevidence；
  // onlyfrom humanText InpresentguessoutcomeOfwordonlyreceive PRE_ACTION_OPS constraint。
  const declaredActions = new Set(input.actions || [])
  const proseActions = detectActions(humanText)
  const actions = new Set([...declaredActions, ...proseActions])
  // human infoinfoInmentiontoOfpath = **movemanualbeforeOfwriteintent**（"helpmechange src/x.js"）；ActiontextthisInOfpathnot distinguishreadwrite，
  // readoneFilesnot thatcalculatewriteitemmark（Otherwise `read README.md` willhit writes:['README.md']）。
  // twopersonpairexternalstillMergebecome `paths`（compatiblecontainalreadyhavesemantic），writechannelSinglelook humanPaths。
  // callsideifalreadywith humanPaths（injectForStep Buildafteragainpassgive buildInjection），withitforstandard，
  // Otherwisefall back paths —— avoidputupOncecalculateoutcomeOfandcollect（containsreadpath）againwhenwriteintent。
  const humanPaths = new Set([
    ...(Array.isArray(input.humanPaths) ? input.humanPaths : (input.paths || [])),
    ...extractPaths(humanText),
  ])
  const paths = new Set([...humanPaths, ...extractPaths(actionText)])
  // Actionplane（S1）：structuretransformcallpriority；nonestructuretransformcalltimepair actionText runonetimes shell Rulefallback。
  const fromText = activityFromText(actionText)
  const opsObserved = new Set([...(input.ops || []), ...fromText.ops])
  for (const a of declaredActions) {
    const op = opForLegacyAction(a)
    if (op) opsObserved.add(op)
  }
  // human infoinfoInOfActionword：`Delete/Cleanup/render/basestandard/takenetpage` inscattertextIntoocontaineasyis**mentionand**
  // （Measured "DeleteafterOfhoveremptyState"、"Cleanuponedown README Ofwording" allhitpass file-delete，
  // latterInjecteddoneoneItems 1200 CharsOfRestore procedure）。onlyno methodwaitOfnot canreverseexternalpartActiononlyallowfirstsend。
  const intentOps = new Set()
  for (const a of proseActions) {
    const op = opForLegacyAction(a)
    if (op) intentOps.add(op)
  }
  const ops = new Set([...opsObserved, ...[...intentOps].filter((op) => PRE_ACTION_OPS.has(op))])
  const targets = new Set([...(input.targets || []), ...fromText.targets])
  const hosts = new Set([...(input.hosts || []), ...fromText.hosts])
  return {
    humanText,
    actionText,
    actions: [...actions],
    paths: [...paths],
    humanPaths: [...humanPaths],
    ops: [...ops],
    opsObserved: [...opsObserved],
    intentOps: [...intentOps],
    targets: [...targets],
    hosts: [...hosts],
    intent: intentText(humanText),
    tags: Array.isArray(input.tags) ? [...input.tags] : [],
  }
}

/**
 * derive trigger OfintentwordTable（Bounded、deterministic）。derivetrustnumber**onlyintohintchannel**：itcanpromotecallreturn，
 * butforevernot forceInjected——"selfmovestudyoutcomeOfeastwest"not thatpollutionupcontext。
 */
export const ACTION_WORDS = [
  'Commit', 'publicopen', 'leakleak', 'Release', 'sendPackage', 'sendversion', 'upline', 'Deploy', 'Migrate', 'Delete', 'Cleanup', 'Rollback',
  'Push', 'hitPackage', 'Build', 'Dependency', 'Key', 'Permission', 'Concurrency', 'Timeout', 'Memory', 'Performance', 'Security', 'surfacetry',
]

/** NoneextendnamebutclearsureisFilesnameOfbareword（README / CHANGELOG / …），whencloseKeyworduse。 */
const BARE_FILE_NAMES = /\b(?:README|CHANGELOG|LICENSE|AGENTS|CONTRIBUTING|Dockerfile|Makefile)\b/g

const DERIVED_MAX_KEYWORDS = 6
const DERIVED_MAX_ACTIONS = 4
const DERIVED_MAX_PATHS = 6

/**
 * fromoneItems insight OfbodydeterministicderiveTriggertrustnumber（zeroModel、canreplay）。
 * resultonlywriteinto `triggerDerived`，providehintchannelmakeuse；isnoforceInjectedonlyby authored `trigger` decide。
 * @param {object} ins - normalizeafterOf insight Itemsitem。
 * @returns {{ keywords: string[], actions: string[], paths: string[] }}
 */
export function deriveTrigger(ins) {
  const text = [
    ins?.title,
    ins?.pattern,
    ins?.fix,
    ins?.choice,
    ins?.reason,
    ins?.problem,
    ins?.solution,
    ins?.topic,
    ins?.body,
    ...(Array.isArray(ins?.steps) ? ins.steps : []),
  ].filter(Boolean).join('\n')
  const bare = text.match(BARE_FILE_NAMES) || []
  const keywords = [...new Set([...ACTION_WORDS.filter((w) => text.includes(w)), ...bare])].slice(0, DERIVED_MAX_KEYWORDS)
  const actions = detectActions(text).slice(0, DERIVED_MAX_ACTIONS)
  const paths = extractPaths(text).slice(0, DERIVED_MAX_PATHS)
  return { keywords, actions, paths }
}

/**
 * insights documentOflazyreturnfill：givemissingfew `triggerDerived` OfItemsitempatchupderivetrustnumber（increaseamount、idempotent）。
 * onlychangeMemory；isnowrite diskbycallsideOf commit decide。
 * @param {{ items?: object[] }} doc - insights document。
 * @returns {boolean} isnosendgeneratedonechangemore（Used forset dirty）。
 */
export function backfillDerivedTriggers(doc) {
  if (!doc || !Array.isArray(doc.items)) return false
  let changed = false
  for (const it of doc.items) {
    if (!it || it.triggerDerived) continue
    const derived = deriveTrigger(it)
    if (!derived.keywords.length && !derived.actions.length && !derived.paths.length) continue
    it.triggerDerived = derived
    changed = true
  }
  return changed
}

/**
 * Hint channelQuerytextthis：remove 1–3 itemsCharsOflatin token。
 * `PR` / `CI` / `OS` / `WSL` / `npm` thisclassshrinkwritetooshort、divergencemeaningtoolarge，oneclevercombinehitthen canwhenupthatlayermosthighdivide
 * （Measured：human infoinfoInOf "PR" putoneItemsmoreweight lesson toptohintpos，"wsl" put pnpm lesson topintochangetimepokeOfTask）。
 * innercontainwordunaffected byaffect；authored trigger channelfullynot gothisIn。
 * @param {string} text - human infoinfoOrToolParameter。
 * @returns {string} FilterafterOfQuerytextthis。
 */
export function hintQueryText(text) {
  return String(text || '')
    .split(/\s+/)
    // pathformOf token originalsamplekeepkeep（src/util/fs.js InOf fs / js ishaveeffectevidence），onlypairindependentworddoshrinkwriteremove。
    .map((w) => (/[/.]/.test(w) ? w : w.replace(/\b[A-Za-z0-9_]{1,3}\b/g, ' ')))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * glob（onlysupport `*`）→ regex。`?` notthroughconfigsymbol，mustbyliteralturnmeaning，Otherwise `^?` isillegalregex。
 * `suffix: true` timeanchorin**pathdividesegmentedgeboundary**up（`(?:^|/)…$`）：writeitemmarkisitemitemmutualpairpath，andcandidateconstantconstantis
 * Absolutepath（`D:\proj\src\a.ts`），twopersononlydiffoneprefix。Oncecompile、twotimes `test()`，not dobysegmentcutdivideOfloop。
 */
function globToRegExp(pattern, { suffix = false } = {}) {
  const escaped = String(pattern).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\?/g, '\\?').replace(/\*/g, '.*')
  return new RegExp(`${suffix ? '(?:^|/)' : '^'}${escaped}$`, 'i')
}

/**
 * stripaway**refuseinnercontain**：generationcodeblock、Rowinnergenerationcode、refnumberinnerOfpath/Filesname、barepath。
 * human infoinfoInOfFilesnameis**Data**，notintent：Measured"showexampletuneresearch.pptx"thisFilesnameletoneItemstuneresearchexperienceinchangeFiles
 * timepokeOfTaskInbyInjected。
 * @param {string} text - human infoinfooriginaltext
 * @returns {string} Keep onlyintenttextcharOfVersion
 */
export function intentText(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/"[^"\n]*"/g, ' ')
    .replace(/“[^”\n]*”/g, ' ')
    .replace(/[A-Za-z]:\\[^\s"']*/g, ' ')
    // mutualpairpathtwosideOfdivideseparatesymbolallcalculatecorpus：`src/util/a.ts` And `src\util\a.ts` all muststripdrop，
    // Otherwise Windows writemethodwillinintenttextthisInkeepdown `src\util` thisclassfragmentslice，put `a` whenintentword。
    .replace(/(?:[A-Za-z0-9_.@-]+[\\/])+[A-Za-z0-9_.@-]+/g, ' ')
    // withextendnameOf**non ASCII Filesname**（`showexampletuneresearch.pptx`）alsoneedstrip：ASCII barename（notes.md）keepholdoriginalsemanticnot move。
    // by token peritemsfind `.ext`，onlycut"token openhead → extendnameendtail"；`\S*` twosegmentMatchinlongChinesestringuppointnumberreturntrace back（4000 char 12s）。
    .replace(/\S+/g, (tok) => {
      const re = /\.[A-Za-z][A-Za-z0-9]{0,7}\b/g
      for (let m = re.exec(tok); m; m = re.exec(tok)) {
        if (/[^\x00-\x7F]/.test(tok.slice(0, m.index))) return tok.slice(m.index + m[0].length)
      }
      return tok
    })
    // repoLibraryInOfbareFilesname（README / CHANGELOG …）alsoiscorpus，notintent
    .replace(/\b(?:README|CHANGELOG|LICENSE|AGENTS|CONTRIBUTING|Dockerfile|Makefile)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * intentwordisnoValuegetasTriggertrustnumber（standardenterFilter）：`rm` hit `dcterms`、`ppt` hit `pptx` thisclassshortlatinword
 * isFalse positivessystemmakemachine；contains `_`/`.`/`/` OfismarkrecognizesymbolOrpath，belong tocorpusplane，notintent。
 */
export function isIntentWord(word) {
  const s = String(word || '').trim()
  if (!s) return false
  if (CJK_RANGE.test(s)) return s.length >= 2
  // Russian：workpersonwrite**originalshape**，Matchtimeby Snowball worddrycomparepair（See matchIntent）；onlyneed ≥3 Chars、notvirtualword、
  // Does not containpath/markrecognizesymbolCharsimmediatelycan。threecharmotherRussianwordfewalmostallisrealword，nonelatinthatkindshrinkwritedivergencemeaning。
  if (CYRILLIC_RANGE.test(s)) {
    const w = normalizeRuWord(s)
    return w.length >= 3 && !RU_STOPWORDS.has(w) && !/[_./\\*]/.test(w) && !/\s/.test(w)
  }
  if (s.length < 5) return false
  if (/[_./\\*]/.test(s)) return false
  if (/\s/.test(s)) return s.length >= 8
  return true
}

const GLOB_RE = /\*/
/** extendname glob（`*.pptx`）Andwildcardname glob（`README*`）：onlycanlie，cannotnarrow。 */
export function isDroppableGlob(pattern) {
  const p = String(pattern || '')
  if (!GLOB_RE.test(p)) return false
  if (/^\*\.\w+$/.test(p)) return true
  if (/^[A-Za-z][A-Za-z0-9_-]*\*$/.test(p)) return true
  return false
}

/**
 * intentwordhit：CJK usePackagecontains，latinusewordedgeboundary（avoid `ppt` hit `pptx`），Russianfirstdo ё/е returnone + wordedgeboundary
 * precisesureMatch，nothitagainby Snowball worddrycomparepairwordshape。whyRussianneedworddry：workpersonwriteoriginalshape（`миграция`），
 * human infoinfoInfewalmosttotalischangeformat（`миграции`），onlydocharsurfaceMatchwillletRussianTriggersurfacebasethisinvalid；worddryAndretrievesidesame
 * putsizeitem，`город` not willhit `городской`。
 * @param {string} word
 * @param {string} text - alreadyviais {@link intentText} HandlepassOfintenttextthis
 */
export function matchIntent(word, text) {
  const raw = String(word || '').trim()
  const hay = String(text || '')
  if (!raw || !hay) return false
  if (CJK_RANGE.test(raw)) return raw.length >= 2 && hay.includes(raw)
  if (CYRILLIC_RANGE.test(raw)) {
    // twosideallreturnone：workpersonwrite `ёлка`、infoinfoInhit `елка`（Orreversepasscome）musthit。
    const w = normalizeRuWord(raw)
    if (w.length < 3) return false
    const normalizedHay = normalizeRuWord(hay)
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // Unicode wordedgeboundary：`[^A-Za-z0-9_]` willputrussiantextwordinnerpartOfhitwhenbecomeedgeboundary（`город`/`городской`）；returnoneafteralreadyfullsmallwrite。
    if (new RegExp(`(^|[^\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])`, 'u').test(normalizedHay)) return true
    const stem = stemRu(w)
    if (stem.length < 2) return false
    for (const candidate of normalizedHay.match(CYRILLIC_WORD_RE) || []) {
      if (candidate.length < 3) continue
      if (stemRu(candidate) === stem) return true
    }
    return false
  }
  const esc = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (raw.length < 4) return false
  return new RegExp(`(^|[^A-Za-z0-9_])${esc}([^A-Za-z0-9_]|$)`, 'i').test(hay)
}

/**
 * pathslotposOfreturnone：reverseslash → `/`、godrop `./` prefix。
 * Windows upModelgiveOfcandidatefewalmostallis `D:\proj\src\a.ts` Or `src\a.ts`，and `when.writes` InstoreOfis
 * itemitemmutualpair、`/` divideseparateOfpath（Writephaseby `normalizeCitationFiles()` returngood）。not returnonethistwoside，
 * withdirectoryOf writes criteriain Windows upforevernot willhit——onlyhitbareFilesname（basename fallback）。
 * @param {unknown} value
 * @returns {string}
 */
function normalizeMatchPath(value) {
  return String(value || '').replace(/\\/g, '/').replace(/^\.\//, '')
}

/**
 * writeitemmarkMatch：`pattern` isitemitemmutualpairpath（cancontains `*`），candidatefromToolParameterOrhuman infoinfo，maybeAbsolutepath。
 * twoarchivecriteria——wholestringmutualwait，Or"fromcertainitemspathdividesegmentedgeboundarystartOfaftersuffix"mutualwait（`D:/proj/src/a.ts` Ofaftersuffix
 * `src/a.ts`）。thus"itemitemmutualpaircriteria vs Absolutecandidate"in Windows And POSIX upportpathConsistent，and `notlib/a.ts`
 * not willby `lib/a.ts` hit（edgeboundaryisdividesegment，notitemstring）。regexselfwith `i`，positivegoodpairup Windows/macOS
 * largesmallwritenot sensitiveOfFilessystemsemantic。
 */
function matchAnyPath(pattern, targets) {
  const p = normalizeMatchPath(pattern)
  if (!p) return false
  const full = globToRegExp(p)
  const tail = globToRegExp(p, { suffix: true })
  return (targets || []).some((cand) => {
    const c = normalizeMatchPath(cand)
    if (!c) return false
    return full.test(c) || tail.test(c)
  })
}

/** guard is**narrow**Condition：fullpartfullsufficientonlyputRow；itselfcannotTriggeranyeastwest。 */
function guardPass(guard, ctx, writeTargets) {
  if (!guard || typeof guard !== 'object') return true
  // pathsurfaceAnd `when.writes` usesamefact：alreadyobservetoOfwritecall ∪ human infoinfoInOfwriteintent。
  const targets = writeTargets || ctx?.targets || []
  if (Array.isArray(guard.paths) && guard.paths.length && !guard.paths.some((p) => matchAnyPath(p, targets))) return false
  if (Array.isArray(guard.not_paths) && guard.not_paths.some((p) => matchAnyPath(p, targets))) return false
  if (Array.isArray(guard.hosts) && guard.hosts.length && !guard.hosts.some((h) => (ctx?.hosts || []).includes(String(h)))) return false
  if (Array.isArray(guard.tags) && guard.tags.length) {
    const tags = ctx?.tags || []
    // profileunknown（tags forempty）timenot Filter：This isalreadyhavesemantic，keepholdcompatiblecontain。
    if (tags.length && !guard.tags.some((t) => tags.includes(String(t)))) return false
  }
  return true
}

/**
 * trigger hitjudge（deterministic，Nonehitdivide）——**standardentertransformafterOfsemantic**。
 * `when` isuniqueTriggersurface，threebecomememberby OR：`ops` / `writes` / `intents`（human infoinfostripawayrefuseafterOfintentword）；
 * `guard` onlycannarrow。**none `when` OfItemsitemnot againTriggeranyeastwest**（Downgradeforcansendpresent + on demandPull）。
 * @param {object|null} trigger
 * @param {object} ctx - {@link buildReadinessContext} Ofresult
 * @returns {string|null} hitoriginalcause（`op:…` / `write:…` / `intent:…`），nothitfor null
 */
export function matchTrigger(trigger, ctx) {
  if (!trigger || typeof trigger !== 'object') return null
  const when = trigger.when
  if (!when || typeof when !== 'object') return null
  // writeitemmark = alreadyobservetoOfstructuretransformwritecall ∪ human infoinfoInmentiontoOfpath（movemanualbeforeOfwriteintent）。ActiontextthisInOf**read**
  // pathnot calculate（`read README.md` not"immediatelywillwrite README.md"）；guard usesamecombinecollect，OtherwisewindowportInforevernot putRow。
  const writeTargets = [...(ctx?.targets || []), ...(ctx?.humanPaths || [])]
  if (!guardPass(trigger.guard, ctx, writeTargets)) return null
  for (const op of when.ops || []) {
    if (op && (ctx?.ops || []).includes(String(op))) return `op:${op}`
  }
  for (const w of when.writes || []) {
    // extendname/wildcardname glob inthisInbyhardpropertyignore：`*.pptx` thisclassConditiononlycanlie，cannotnarrow。
    if (!w || isDroppableGlob(w)) continue
    if (matchAnyPath(w, writeTargets)) return `write:${w}`
  }
  const intent = ctx?.intent ?? ctx?.humanText ?? ''
  for (const it of when.intents || []) {
    if (it && matchIntent(it, intent)) return `intent:${it}`
  }
  return null
}

/**
 * old trigger → new schema（pure function、idempotent、not changeoriginalpairimage）。
 *
 * Migrate：`actions` → `when.ops`（via {@link opForLegacyAction}，deadValuerecordinto `triggerNormalized.dropped`）；
 * toolbody `paths` → `when.writes`（extendname/wildcardname glob discard）；`keywords` → `when.intents`（onlykeepthroughpass
 * {@link isIntentWord} Of）；`scope` → Defaultignore（itOfValuenot initemitemprofile tag spaceIn）。
 * @param {object} it
 * @param {{LegacyScope?: 'Ignore'|'filter'}} [opts]
 */
export function normalizeTrigger(it, opts = {}) {
  const t = it && it.trigger
  if (!t || typeof t !== 'object') return it
  if (t.when && typeof t.when === 'object') return it // already new schema：idempotent
  const dropped = []
  const writes = []
  for (const p of t.paths || []) {
    if (!p) continue
    if (isDroppableGlob(p)) dropped.push(`path:${p}`)
    else writes.push(String(p))
  }
  const ops = new Set()
  for (const a of t.actions || []) {
    const op = opForLegacyAction(a)
    if (!op) {
      dropped.push(`action:${a}`)
      continue
    }
    // haveprecisesure writes timediscarddropweak op：keepwearingitonlywillput"changethisFilestime"expandlargebecome"anyOnceCommittime"。
    if (writes.length && WEAK_OPS.has(op)) {
      dropped.push(`weak-action:${a}`)
      continue
    }
    ops.add(op)
  }
  // toolbodypathonlywriteinto `when.writes`，**not need**againpatch `file-write` to ops：when becomemembertakeOr，patchintogowaitatlet
  // "writedoneanyFiles"thenhit，putpathConditionshortpathdrop（MeasuredthatsampleOncemultipleout 6 ItemsFalse positives）。
  const intents = []
  for (const k of t.keywords || []) if (isIntentWord(k)) intents.push(String(k))
  // old `symbols` alsogotextthisplane，And keywords sameputstandardentersizeitem（not returnonewaitatsilentdiscarddropworkpersonwritedownOfTriggersurface）。
  for (const s of t.symbols || []) if (isIntentWord(s)) intents.push(String(s))
  const when = {}
  if (ops.size) when.ops = [...ops].sort()
  if (writes.length) when.writes = [...new Set(writes)]
  if (intents.length) when.intents = [...new Set(intents)]
  const out = { ...t, when }
  const scopeIgnored = Array.isArray(t.scope) && t.scope.length > 0
  // Legacy `scope` → guard.tags **onlyinExplicitrequire filter time**onlydo：Author's handwritten valuesfewalmostfallnot intoselfmovederiveOf
  // profile tag space，whennarrowConditionusewaitatjudgedeadItemsitem。Default Ignore——And `src/index.js` Of schema DefaultConsistent。
  if (scopeIgnored && opts.legacyScope === 'filter') out.guard = { ...(t.guard || {}), tags: t.scope }
  return { ...it, trigger: out, triggerNormalized: { dropped, scopeIgnored } }
}

/**
 * trigger selfcheck（S5）：put"whichsomeItemsitemactuallypushnot move、whichsomedeclareisdeadOf"changebecomecannumberOffact。
 * @param {object[]} items
 */
export function auditTriggers(items, opts = {}) {
  const out = {
    total: 0,
    pushable: 0,
    pullOnly: [],
    deadActions: [],
    droppedGlobs: [],
    weakDropped: [],
    fallbackOps: [],
    scopeIgnored: [],
    missingPrevents: [],
  }
  for (const raw of items || []) {
    if (!raw || !raw.id) continue
    out.total++
    const it = normalizeTrigger(raw, opts)
    const meta = it.triggerNormalized || {}
    for (const d of meta.dropped || []) {
      if (d.startsWith('action:')) out.deadActions.push({ id: it.id, value: d.slice(7) })
      else if (d.startsWith('path:')) out.droppedGlobs.push({ id: it.id, value: d.slice(5) })
      else if (d.startsWith('weak-action:')) out.weakDropped.push({ id: it.id, value: d.slice(12) })
    }
    if (meta.scopeIgnored) out.scopeIgnored.push(it.id)
    const when = it.trigger?.when
    for (const w of when?.writes || []) {
      if (isDroppableGlob(w)) out.droppedGlobs.push({ id: it.id, value: w })
    }
    const hasWhen = Boolean(when && ((when.ops || []).length || (when.writes || []).length || (when.intents || []).length))
    if (hasWhen) {
      out.pushable++
      // fallback op outpresentin when.ops In：notError，butthisItemsTriggersurfacecompareitlookstartcomewidegetmultiple。
      const fb = (when.ops || []).filter((o) => FALLBACK_OPS.has(o))
      if (fb.length) out.fallbackOps.push({ id: it.id, ops: fb })
    } else {
      out.pullOnly.push(it.id)
    }
    if (!it.trigger?.prevents) out.missingPrevents.push(it.id)
  }
  return out
}

/**
 * IDF-weighted Coverage（**Absolute**threshold）：ItemsitemcoverdoneQueryInmultiplefew**Infoamount**，andnotmultiplefewitems token。
 * why need it：`relativeHits` onlylooklayerinnermosthighdivideOfcompareexample，andmosthighdividethisbodycancanthenisnoise（Measured
 * `relative:1.00` outpresentinandQuerymsNoneclosesystemOfItemsitemup）；returnonein [0,1]、havetruezeropointcansetdownlimit。
 * Returnfouritemsamountneedonestartlook：`Coverage` incorpuscanTableshowOfwordIncoverOfInfoamount（df=0 Ofwordnot intodividemother）；
 * `matched` hitwordnumber（Single common wordalsocantake Coverage=1.00）；`supported`/`terms` corpushavepairshouldwordOfcompareexample，
 * longsentenceonlyoneTwowordhittime Cov=1.00 isfakeimage，callsideevidencethislet**wholeItemschannelsilent**。
 * @returns {{Coverage: number, matched: number, supported: number, terms: number}}
 */
export function idfCoverage(query, itemText, corpusTexts) {
  return idfCoveragePrepared(query, itemText, corpusTermSets(corpusTexts))
}

/**
 * corpus → wordcollectcombinenumberGroup。**paironebatchcandidateloopevaluatedividetimemustonlybuildOnce**。
 * `idfCoverage` eachtimesallwillrebuildwholeitemscorpus；pair C itemscandidateeachtuneOncethenis C×C times tokenize——MeasuredReal store
 * SingleSteps 147 ms，mentionoutloopexternallowerto 1.3 ms（109×），Coverage resultperfieldConsistent。
 * @param {string[]} texts - corpusbody
 * @returns {Set<string>[]} Andioentersame orderOfwordcollectcombine
 */
export function corpusTermSets(texts) {
  return (texts || []).map((t) => new Set(tokenize(t)))
}

/**
 * And {@link idfCoverage} samesetcriteria，butcorpuswordcollectcombinebycallsideprefirstbuildgood（See {@link corpusTermSets}）。
 * @param {string} query - Querytextthis
 * @param {string} itemText - bytestItemsitemOfevaluatedividetextthis
 * @param {Set<string>[]} corpusSets - {@link corpusTermSets} Artifact
 * @returns {{Coverage: number, matched: number, supported: number, terms: number}}
 */
export function idfCoveragePrepared(query, itemText, corpusSets) {
  const q = [...new Set(tokenize(query))]
  if (!q.length) return { coverage: 0, matched: 0, supported: 0, terms: 0 }
  const item = new Set(tokenize(itemText))
  const corpus = corpusSets || []
  const n = Math.max(corpus.length, 1)
  let total = 0
  let hit = 0
  let matched = 0
  let supported = 0
  for (const term of q) {
    let df = 0
    for (const doc of corpus) if (doc.has(term)) df++
    // df=0 Ofwordnot calculateenterdividemother（pair"choosewhichoneItems"nonedividediscernment）；but supported recorddownmultiplefewwordiscorpusNonemethodTableshowOf，
    // thatis"thisItemsQuerywholebodyawaycorpustoofar"Ofevidence，hand overgivecallsidedecidesilent。
    if (df === 0) continue
    supported++
    const w = Math.log(1 + n / (1 + df))
    total += w
    if (item.has(term)) {
      hit += w
      matched++
    }
  }
  return { coverage: total > 0 ? hit / total : 0, matched, supported, terms: q.length }
}

/**
 * layerinnermutualpairthresholdValue：hitdividetofewreachto thatlayermosthighdivideOf `ratioMin`。Scale-invariant（BM25 dividenumberNoneupper bound），
 * takegeneration"wholeItemsinfoinfo vs wholeItems insight Ofcollectcombinerepeatstack ÷ comparelargecollectcombine"thiskindlongdegreesensitivecriteria。
 * @param {{ id?: string, score: number }[]} scored - alreadybydividenumberlowerseqOfcandidate。
 * @param {{ ratioMin?: number }} [opts] - mutualpairthresholdValue，Default 0.5。
 * @returns {object[]} throughpassthresholdValueOfcandidate（zerodivideconstbyremove）。
 */
export function relativeHits(scored, { ratioMin = 0.5 } = {}) {
  const list = (scored || []).filter((r) => r && Number.isFinite(r.score) && r.score > 0)
  if (!list.length) return []
  const top = list[0].score
  // ExplicitOf 0 Tableshow"closedropmutualpairthreshold"（onlyremaining score>0）；notgive/illegalValueonlyreturnreturn 0.5。

  const ratio = typeof ratioMin === 'number' && Number.isFinite(ratioMin) ? ratioMin : 0.5
  const floor = top * Math.max(0, Math.min(1, ratio))
  return list.filter((r) => r.score >= floor)
}
