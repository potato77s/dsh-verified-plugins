// Actionplane：put"thisStepsdoing what"fromToolcallParsebecomelimitedOf op + writeitemmark + hostEnvironment。
// cannotusetextthisMatch：corpus（path、Command、byreadFilesbody）InOfCharsstringcanwithimpersonateAction。
// op And target islowmaintain、canenumerate、canAuditOf：not withtextthislongdegreechangetransform，neitherwillbybodypollution。
// onlyread"iswhatAction"，not decideInjectedwhat（thatis readiness/auto-inject）；deliberatenot  import it，avoidloop。
// path token Rulereceivein util/path-token.js —— itNoneDependency，TwoModuleshared。

import { extractPathTokens } from './util/path-token.js'
import { patchFilePaths } from './util/patch.js'

/** op closecollect。newincreaseone op mustsametimethinkclear：itisAction，notwordsproblem。 */
export const OP_IDS = [
  'file-write',
  'file-delete',
  'shell-run',
  'git-commit',
  'git-push',
  'release',
  'npm-publish',
  'deploy',
  'migrate',
  'go-public',
  'render-doc',
  'index-doc',
  'read-image',
  'fetch-web',
  'run-bench',
  'query-memory',
]

/**
 * fallback op：Infoamountlow、False positiveshigh。allowwriteinto `when.ops`，butselfcheckwill warn——onlythathitfallbacklevel memory。
 */
export const FALLBACK_OPS = new Set(['shell-run', 'file-write', 'query-memory'])

/**
 * weak op：dayconstantAction，thisbodynot buildbecomeedgeboundary。Itemsitem**alreadyhavemoreprecisesureOf writes** timeMigratewilldiscarddropweak op，
 * keepwearingonlywillput"changethisFilestime"expandlargebecome"anyOnceCommittime"。Measured `git-commit` letoneItems"otherdeleteinnerpartdocument"
 * OflessoninsendversionfieldsceneInbyInjected。
 */
export const WEAK_OPS = new Set([...FALLBACK_OPS, 'git-commit', 'git-push'])

/** old action id → op；nonepairshouldActionOfMapfor null。 */
export const LEGACY_ACTION_ALIAS = {
  'git-add': 'git-commit',
  'npm-pack': 'npm-publish',
  'release': 'release',
  'generate-pptx': 'render-doc',
  'render': 'render-doc',
  'read-image': 'read-image',
  'web-fetch': 'fetch-web',
  'benchmark': 'run-bench',
  'cleanup': 'file-delete',
  'delete': 'file-delete',
  'recover': null, // no corresponding action：recovery is intent，not tool action
  'research': null,
  'survey': null,
  'interview-prep': null,
  'write-resume': null,
  'report-metrics': null,
  'write-docs': null,
}

const WRITE_TOOLS = new Set(['write', 'edit', 'multi_edit', 'str_replace', 'create_file', 'notebook_edit'])
const READ_IMAGE_TOOLS = new Set(['read_image'])
const INDEX_TOOLS = new Set(['index_doc', 'index_repo', 'watch_repo'])
const FETCH_TOOLS = new Set(['web_fetch', 'web_search'])
const SHELL_TOOLS = new Set(['bash', 'shell', 'pwsh', 'powershell', 'run', 'exec', 'job_run'])
const QUERY_TOOLS = new Set(['query_memory', 'recall'])

/**
 * willwritediskOfFilesclassCommandhead。**onlyworkUsed forCommandhead**，not pairwholeItemsCommanddoNoneanchorregex：
 * Parameter、path、refnumberInOfwordallonlyis**mentionand**（`find … bench …` Ofdirectoryname、`grep -rn "migrate" docs`）。
 * Commandheadonlyis"this shell ultimatelydoing what"Ofuniquecanrelyposition。
 */
/** git itemCommandInwillchangeworkzone/IndexOfwritefamily：op MapAnd targets extractmustsameportpath。 */
const GIT_WRITE_SUBCOMMANDS = new Set([
  'rm', 'checkout', 'restore', 'reset', 'apply', 'merge', 'rebase', 'cherry-pick', 'stash', 'mv', 'clean',
])

const WRITE_HEADS = new Set(['rm', 'rmdir', 'unlink', 'shred', 'mv', 'cp', 'touch', 'tee', 'truncate', 'mkdir'])
/**
 * Windows / PowerShell OfwritediskCommand。And POSIX samenameCommandandColumnandnototheropenBranch：`isWriteSegment()` And
 * `opsOfHead()` allbyCommandheadqueryTable，multipleoneGroupnamecharthenenoughdone。missingdoneitplural，Windows upOf `del a.ts` /
 * `copy a b` / `Set-Content a.ts` willfullpartreturntransformbecomefallback op `shell-run`，`writes` alsoextractnot outcome。
 */
const WINDOWS_WRITE_HEADS = new Set([
  'del', 'erase', 'rd', 'move', 'ren', 'rename', 'copy', 'xcopy', 'robocopy', 'md',
  'remove-item', 'clear-content', 'new-item', 'set-content', 'add-content', 'out-file',
  'copy-item', 'move-item', 'rename-item',
])
/** PackageintrueCommandbeforesurfaceOfword：skippassitpluralagaintakeCommandhead。 */
const WRAPPERS = new Set(['sudo', 'env', 'command', 'builtin', 'exec', 'time', 'nohup', 'nice', 'stdbuf'])
/** recursivereturnParse `bash -c "…"` / `pwsh -Command "…"` / `cmd /c …` Ofshell；deepdegreeuplimitpreventsetbaby。 */
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh', 'pwsh', 'powershell', 'cmd'])
/** dividesegment：bynotaddrefnumberOf `\n ; && || | &` cut。refnumberInOfdivideseparatesymbolisbody，notCommandedgeboundary。 */
function unquotedSegments(text) {
  const out = []
  let cur = ''
  let quote = null
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      cur += c
      if (c === '\\' && quote === '"' && i + 1 < text.length) { cur += text[++i]; continue }
      if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; cur += c; continue }
    // `#` onlyinwordfirstonlyiscomment：URL Of fragment、`#!` ofclasscannotwhencommentcutdrop。
    if (c === '#' && (i === 0 || /\s/.test(text[i - 1]))) {
      while (i < text.length && text[i] !== '\n') i++
      out.push(cur)
      cur = ''
      continue
    }
    if (c === '\n' || c === ';') { out.push(cur); cur = ''; continue }
    if ((c === '&' || c === '|') && text[i + 1] === c) { out.push(cur); cur = ''; i++; continue }
    if (c === '|' || c === '&') { out.push(cur); cur = ''; continue }
    cur += c
  }
  out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}

/** stripdrop heredoc body，onlykeep opener thatoneRow：bodyisScriptinnercontain，not shell Command。 */
function stripHeredocBodies(text) {
  return text.replace(/<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1[^\n]*\n[\s\S]*?\n\2(?=\s*(?:$|\n))/g, (m) => `${m.split('\n')[0]}\n`)
}

/** simpleSinglewordmethodcutdivide（gorefnumber、keepturnmeaning）。onlyUsed fortakeCommandheadAndParameter，not tracerequestcompletewhole shell semantic。 */
function tokenizeWords(segment) {
  const out = []
  let cur = ''
  let quote = null
  for (let i = 0; i < segment.length; i++) {
    const c = segment[i]
    if (quote) {
      if (c === quote) { quote = null; continue }
      // dualrefnumberInOf `\"` isturnmeaning；but Windows path `"C:\Program Files\nodejs\npm.cmd"` InOf `\`
      // isdivideseparatesymbol，swallowitCommandheadthenchangebecome `c:program files…`，wholeitemsActionsurfaceloseconfig。
      if (c === '\\' && quote === '"' && i + 1 < segment.length && /["\\]/.test(segment[i + 1])) {
        cur += segment[++i]
        continue
      }
      cur += c
      continue
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue }
    if (/\s/.test(c)) { if (cur) { out.push(cur); cur = '' } continue }
    if (c === '\\' && i + 1 < segment.length) {
      // POSIX Of `\ ` isturnmeaningspace，Windows Of `\` ispathdivideseparatesymbol，twokindall mustcaneat：only"byturnmeaningOf
      // surerealisdivideseparatesemanticChars"timeonlyswallowreverseslash，Otherwisebyliteralkeepkeep（`src\util\fs.js` cannotbycompressbecome
      // `srcutilfs.js`，OtherwisewriteitemmarkAndCommandheadallextractnot outcome）。
      const next = segment[i + 1]
      if (/[\s"'`\\|&;<>()$#]/.test(next)) { cur += next; i++; continue }
      cur += c
      continue
    }
    cur += c
  }
  if (cur) out.push(cur)
  return out
}

/** shell repeatcombineCommandOfcloseKeychar：itpluralnotcanExecuteCommand，skippassafteragaintaketruepositiveOfCommandhead。 */
const SHELL_KEYWORDS = new Set([
  'if', 'then', 'else', 'elif', 'fi', 'while', 'until', 'for', 'do', 'done',
  'case', 'esac', 'function', 'in', 'select', 'time',
])
/**
 * PackageinstalldevicewithValueOfchooseitem：`nice -n 10 npm publish` / `sudo -u user rm` / `env -u NAME rm`。
 * onlyskippasschooseitemthisbodynot enough——ValuewillbywhenbecomeCommandhead，ActionAndwriteitemmarkonestartdiscard。
 */
const WRAPPER_VALUE_FLAGS = new Set([
  '-n', '--adjustment', '-u', '--user', '-g', '--group', '-C', '--chdir', '-p', '--prompt',
  '-r', '--role', '-t', '--type', '-U', '--other-user', '-f', '--format', '-o', '--output',
  '-S', '--split-string', '-c', '--command', '-D', '--chdir',
])

/** skippassEnvironmentVariableassignValue、Packageinstalldevice（anditschooseitem/Value）And shell closeKeychar，ReturntruepositiveOfCommandheadAndParameter。 */
function commandHead(tokens) {
  let i = 0
  /** recentonePackageinstalldevice：`time -p` And `sudo -p <prompt>` Of -p semanticDifferent，needneedknowiswho。 */
  let wrapper = null
  while (i < tokens.length) {
    const t = tokens[i]
    if (WRAPPERS.has(t)) { wrapper = t; i++; continue }
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t) || SHELL_KEYWORDS.has(t)) { i++; continue }
    if (t === '(' || t === '{' || t === '}' || t === ')') { i++; continue }
    if (t.startsWith('-') && t !== '-') {
      // Packageinstalldevice/CommandOfchooseitem：withValueOfconnectValueonestartskip，avoidputValuewhenbecomecanExecuteCommand。
      // `time -p` is POSIX Of“not hitprintcalculatetime”，not withValue；remainingsamename -p（sudo -p prompt）withValue。
      const takesValue = WRAPPER_VALUE_FLAGS.has(t) && !(wrapper === 'time' && t === '-p')
      if (takesValue && i + 1 < tokens.length) i += 2
      else i++
      continue
    }
    break
  }
  let raw = tokens[i] || ''
  // `(rm` / `{rm` thisclasstightendurewearingOfdividesegment：stripdropopenheadbracketnumberagaintakeCommandhead。
  raw = raw.replace(/^[({]+/, '')
  // directory（twokinddivideseparatesymbol）+ Windows canExecuteaftersuffixall muststrip：`C:\Program Files\nodejs\npm.cmd` → `npm`。
  // only `split('/')` willlet Windows upOfAbsolutepathCommandheadwholeitemsloseconfig，`.cmd`/`.exe` samereason。
  const head = raw.split(/[\\/]/).pop().toLowerCase().replace(/\.(exe|cmd|bat|com|ps1)$/, '')
  let rest = tokens.slice(i + 1)
  if (rest.length && /[)}]+$/.test(rest[rest.length - 1])) {
    rest[rest.length - 1] = rest[rest.length - 1].replace(/[)}]+$/, '')
  }
  if (rest.length && rest[rest.length - 1] === ')') rest = rest.slice(0, -1)
  return { head, rest }
}

// pathtwosideOfdivideseparatesymbolallcalculate：Windows up `node scripts\bench.mjs` And `pnpm exec marp\cli` isconstantstate。
const BENCH_ARG = /(^|[\\/])bench(mark)?([\\/]|\.(mjs|js|ts|cjs|mts|json)$)/i
const RENDER_ARG = /(^|[\\/])(pptxgenjs|soffice|libreoffice|pandoc|marp|slidev)(\b|[\\/])/i
/** npm script name（`bench` / `bench:peak` / `benchmark`）：`npm run bench` isdocumentInOfrunmethod。 */
const BENCH_SCRIPT = /^(bench|benchmark)(:[\w.-]+)?$/i
/** PackagemanagereasondeviceInwithValueOfGlobal flag（`npm --prefix x …`）。 */
const PM_VALUE_FLAGS = new Set(['-C', '--prefix', '--cwd', '-w', '--workspace', '--filter', '-F', '--dir'])

/**
 * PackagemanagereasondeviceitemCommand：firstscanalreadyknowmoveword（`publish` / `version` / `run` / `exec` …），againfall backnthonenonchooseitem。
 * cannotdirectlytakenthonenon `-` Parameter：`npm --registry <url> publish` / `npm --otp 123456 publish`
 * willfirstput flag OfValuewhenitemCommand，ReleaseActionthereforerecognizeothernot reach（and `npm publish --registry …` normal）。
 */
const PM_VERBS = new Set([
  'publish', 'pack', 'version', 'run', 'run-script', 'exec', 'dlx', 'x', 'test', 't', 'tst',
  'install', 'i', 'add', 'remove', 'rm', 'uninstall', 'un', 'update', 'up', 'link', 'why',
  'audit', 'config', 'init', 'create', 'start', 'stop', 'restart', 'rebuild', 'ci', 'dedupe',
  'prune', 'outdated', 'view', 'info', 'search', 'login', 'logout', 'whoami', 'owner', 'team',
  'token', 'deprecate', 'dist-tag', 'unpublish', 'workspace', 'workspaces',
])

/** skippassGlobal flag，ReturnnthoneitemCommandanditsafterOfParameter。 */
function packageSubcommand(args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (typeof a !== 'string') continue
    if (a.startsWith('-')) {
      if (PM_VALUE_FLAGS.has(a)) i++
      continue
    }
    if (PM_VERBS.has(a.toLowerCase())) return { sub: a.toLowerCase(), rest: args.slice(i + 1) }
  }
  // nonealreadyknowmoveword：fall backoldRowfor，keepkeep `yarn bench` / `pnpm dlx …` thisclassbyScriptnamedirectlyrunOfform。
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('-')) {
      if (PM_VALUE_FLAGS.has(args[i])) i++
      continue
    }
    return { sub: args[i].toLowerCase(), rest: args.slice(i + 1) }
  }
  return { sub: '', rest: [] }
}

/** Packagemanagereasondevice / npx afterOfParameterInrecognizeotherAction。onlyCommandheadis runner timeonlygothisIn。 */
function runnerOps(args) {
  const ops = []
  if (args.some((a) => RENDER_ARG.test(a))) ops.push('render-doc')
  if (args.some((a) => BENCH_ARG.test(a) || BENCH_SCRIPT.test(a))) ops.push('run-bench')
  if (args[0] === 'migrate' || args.some((a) => /^db:migrate$/.test(a))) ops.push('migrate')
  return ops
}

/** Commandhead → op。emptynumberGroupTableshow"recognizegetthishead，butitnotthissomeAction"。 */
function opsOfHead(head, rest) {
  const sub = String(rest[0] || '').toLowerCase()
  switch (head) {
    case 'npm': case 'pnpm': case 'yarn': case 'bun': {
      const { sub: name, rest: after } = packageSubcommand(rest)
      if (name === 'publish' || name === 'pack') return ['npm-publish']
      if (name === 'version') return ['release']
      if (name === 'run' || name === 'exec' || name === 'dlx' || name === 'x') return runnerOps(after)
      // `yarn bench` / `bun bench` thisclass"directlybyScriptnamerun"Ofform
      if (name && BENCH_SCRIPT.test(name)) return ['run-bench']
      return []
    }
    case 'npx': case 'pnpx': case 'bunx':
      return runnerOps(rest)
    case 'node': case 'tsx': case 'deno':
      return rest.some((a) => BENCH_ARG.test(a)) ? ['run-bench'] : []
    case 'git': {
      const gsub = firstSubcommand(rest)
      if (gsub === 'commit' || gsub === 'add') return ['git-commit']
      if (gsub === 'push') return ['git-push']
      if (gsub === 'tag') return ['release']
      if (gsub === 'rm' || gsub === 'clean') return ['file-delete']
      if (GIT_WRITE_SUBCOMMANDS.has(gsub)) return ['file-write']
      return []
    }
    case 'rm': case 'rmdir': case 'unlink': case 'shred':
      return ['file-delete']
    case 'kubectl': case 'systemctl': case 'pm2': case 'vercel': case 'netlify':
      return ['deploy']
    case 'docker':
      return sub === 'push' || sub === 'compose' || sub === 'stack' ? ['deploy'] : []
    case 'migrate': case 'alembic':
      return ['migrate']
    case 'prisma':
      return sub === 'migrate' || sub === 'db' ? ['migrate'] : []
    case 'soffice': case 'libreoffice': case 'pandoc': case 'marp': case 'slidev':
      return ['render-doc']
    case 'bench': case 'benchmark':
      return ['run-bench']
    case 'curl': case 'wget':
      return ['fetch-web']
    // Windows / PowerShell OfwritediskCommand：AndupsurfaceOf POSIX namecharsamewaitpairwait。
    case 'del': case 'erase': case 'rd':
    case 'remove-item': case 'clear-content':
      return ['file-delete']
    case 'copy': case 'move': case 'ren': case 'rename': case 'xcopy': case 'robocopy':
    case 'new-item': case 'set-content': case 'add-content': case 'out-file':
    case 'copy-item': case 'move-item': case 'rename-item':
      return ['file-write']
    default:
      return []
  }
}

/** notaddrefnumberOf `>` / `>>` itemmark。refnumberInOf `>` isbody（`echo "a > b"`），`<<` notwrite。 */
function redirectTargets(segment) {
  const out = []
  let quote = null
  for (let i = 0; i < segment.length; i++) {
    const c = segment[i]
    if (quote) {
      if (c === '\\' && quote === '"') { i++; continue }
      if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue }
    if (c === '\\') { i++; continue }
    if (c !== '>') continue
    if (segment[i + 1] === '>') i++
    let j = i + 1
    while (j < segment.length && /\s/.test(segment[j])) j++
    let tok = ''
    while (j < segment.length && !/[\s;|&)]/.test(segment[j])) { tok += segment[j]; j++ }
    i = Math.max(i, j - 1)
    if (!tok) continue
    // `nul` is Windows Of /dev/null：`2>nul` notwriteFiles。
    if (tok.startsWith('&') || /^nul:?$/i.test(tok) || tok === '/dev/null' || tok.startsWith('/dev/stdout') || tok.startsWith('/dev/stderr')) continue
    if (/^\d+$/.test(tok)) continue
    out.push(tok)
  }
  return out
}

/** thissegmentfallinwritediskquestion？writediskCommandhead、`sed -i`、repeatfixtowardallcalculate。 */
function isWriteSegment(head, rest, redirects) {
  if (redirects.length) return true
  if (WRITE_HEADS.has(head) || WINDOWS_WRITE_HEADS.has(head)) return true
  if (head === 'sed' && rest.includes('-i')) return true
  // `git -C repo checkout -- src/a.ts` / `git -c core.x=y rm …`：itemCommandinGlobal flag after，
  // cannotonlylook rest[0]（Otherwise ops judgepairdone，targets stillforempty，when.writes guardsilentinvalid）。
  if (head === 'git' && GIT_WRITE_SUBCOMMANDS.has(firstSubcommand(rest))) return true
  return false
}

/**
 * git OfitemCommandneedskippassGlobal flag（`git -C repo commit` cannotbyreadbecome `-C`）。
 * @param {string[]} args
 * @returns {string} smallwriteitemCommand；nonethen empty string
 */
function firstSubcommand(args) {
  const takesValue = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path'])
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('-')) {
      if (takesValue.has(arg)) i++
      continue
    }
    return arg.toLowerCase()
  }
  return ''
}

/** Mergededup（keepholdorder）。 */
function pushUnique(list, value) {
  if (!list.includes(value)) list.push(value)
}

/** WSL pathOr Windows shellOfSign：onlyUsed for hosts，not refAndActionjudge。 */
const WSL_HINT_RE = /\/mnt\/[a-z]\//i

function safeJson(text) {
  if (typeof text !== 'string' || !text.trim()) return null
  try {
    const v = JSON.parse(text)
    return v && typeof v === 'object' ? v : null
  } catch {
    return null
  }
}

function argsFields(argsText) {
  const obj = safeJson(argsText)
  if (!obj) return {}
  const pick = (...keys) => keys
    .map((k) => obj[k])
    .filter((v) => typeof v === 'string' && v)
    .join(' ')
  return {
    command: pick('command', 'cmd', 'script', 'code'),
    path: pick('file_path', 'path', 'file', 'target', 'notebook_path'),
  }
}

/** innerpartOfrecursivereturnimplement：`bash -c` willagainParseonelayer。 */
function classifyCommand(command, depth) {
  const raw = String(command || '')
  const ops = []
  const targets = []
  for (const segment of unquotedSegments(stripHeredocBodies(raw))) {
    const { head, rest } = commandHead(tokenizeWords(segment))
    // eachsegmentSingleuniquereceive op：writesegmentisnopatch file-write onlylookthissegmentisnoforDelete（`rm a && touch b` cannotswallow touch）。
    const segmentOps = []
    if (SHELLS.has(head) && depth < 2) {
      // POSIX Of `-c` / `-lc` / `-ec`；PowerShell Of `-Command`；cmd Of `/c`。
      const ci = rest.findIndex((a) => /^-[A-Za-z]{0,4}c$/.test(a) || /^-command$/i.test(a) || /^\/c$/i.test(a))
      if (ci >= 0 && rest[ci + 1]) {
        const inner = classifyCommand(rest.slice(ci + 1).join(' '), depth + 1)
        for (const op of inner.ops) if (op !== 'shell-run') pushUnique(segmentOps, op)
        for (const t of inner.targets) pushUnique(targets, t)
      }
    } else {
      for (const op of opsOfHead(head, rest)) pushUnique(segmentOps, op)
    }
    const redirects = redirectTargets(segment)
    if (isWriteSegment(head, rest, redirects)) {
      for (const t of extractPathTokens(segment)) pushUnique(targets, t)
      // writesegmentpatch file-write：ofbeforethissomeCommandonlyremaining shell-run，`when.ops:['file-write']` forevernot hit。
      // Deletesegmentkeephold file-delete，not upgradelevelbecomewrite。
      if (!segmentOps.includes('file-delete')) pushUnique(segmentOps, 'file-write')
    }
    for (const op of segmentOps) pushUnique(ops, op)
  }
  if (!ops.length) ops.push('shell-run')
  // hostsurface：`/mnt/c/…` is WSL OfpathSign；`pwsh.exe` / `powershell.exe` / `cmd.exe` is**native
  // Windows** OfshellSign——old implementationputitalsomarkbecome `wsl`，thus `guard.hosts: ['wsl']` OfItemsiteminnative
  // Windows upwillbyputRow（itthisthatonlyin WSL Ingenerateeffect）。shellnameaftersurfacemustfollowonechooseitem（`-Command` / `/c`），
  // Otherwise `grep cmd README.md` thiskind"bodyInmentionto cmd"alsowillbywhenbecomeshellSign——`hosts` onlyUsed fornarrow，errorjudgeOf
  // costisletthisthatbyblockOfItemsitemputRow。
  const nativeShell = /\b(powershell|pwsh|cmd)(\.exe)?\b\s*(?:-\S|\/c\b)/i
  const hosts = WSL_HINT_RE.test(raw) ? ['wsl'] : nativeShell.test(raw) ? ['windows'] : []
  return { ops, targets, hosts }
}

export function classifyShellCommand(command) {
  return classifyCommand(command, 0)
}

/**
 * OnceToolcall → { ops, targets, hosts }。
 * @param {string} name Toolname
 * @param {string} argsText ToolParameter（JSON CharsstringOrbaretextthis）
 */
export function classifyToolCall(name, argsText) {
  const tool = String(name || '').toLowerCase()
  const { command, path } = argsFields(argsText)
  if (SHELL_TOOLS.has(tool)) return classifyShellCommand(command || String(argsText || ''))
  // HostOf `str_replace_editor` use path + command（view/create/str_replace/insert），
  // not file_path；view isread，remainingthreeonlyiswrite。missittimeFileseditalreadynot produce file-write，alsointonot done
  // TaskBridge OfhotpointFiles。
  if (tool === 'str_replace_editor') {
    const obj = safeJson(argsText) || {}
    const filePath = typeof obj.path === 'string' ? obj.path : ''
    const cmd = typeof obj.command === 'string' ? obj.command.toLowerCase() : ''
    if (!filePath || !['create', 'str_replace', 'insert'].includes(cmd)) {
      return { ops: [], targets: [], hosts: [] }
    }
    const targets = [filePath, ...extractPathTokens(filePath)]
    return { ops: ['file-write'], targets: [...new Set(targets)], hosts: [] }
  }
  // 0.2.2 Of `apply_patch` none path/file_path：itemmarkFilesonlywriteinpatchbodyOf
  // `*** Add/Update/Delete File:` And `*** Move to:` RowIn。missittimecrossFilespatch
  // onlykeepdownonenoneitemmarkOf file-write，AuditAndhotpointallpointnot reachtoolbodyFiles。
  // samenameToolifgo `path`/`file_path`（non dsh shape），fall backthroughusepath，otherputoldRowformessdiscard。
  if (tool === 'apply_patch') {
    const obj = safeJson(argsText) || {}
    const files = patchFilePaths(obj.input)
    const fromArgs = files.length > 0
      ? files
      : [obj.file_path, obj.path].filter((v) => typeof v === 'string' && v)
    const targets = fromArgs.flatMap((p) => [p, ...extractPathTokens(p)])
    const hosts = targets.some((t) => WSL_HINT_RE.test(t)) ? ['wsl'] : []
    return { ops: ['file-write'], targets: [...new Set(targets)], hosts }
  }
  if (READ_IMAGE_TOOLS.has(tool)) return { ops: ['read-image'], targets: [], hosts: [] }
  if (INDEX_TOOLS.has(tool)) return { ops: ['index-doc'], targets: [], hosts: [] }
  if (FETCH_TOOLS.has(tool)) return { ops: ['fetch-web'], targets: [], hosts: [] }
  if (QUERY_TOOLS.has(tool)) return { ops: ['query-memory'], targets: [], hosts: [] }
  if (WRITE_TOOLS.has(tool)) {
    const targets = path ? [path, ...extractPathTokens(path)] : []
    const hosts = targets.some((t) => WSL_HINT_RE.test(t)) ? ['wsl'] : []
    return { ops: ['file-write'], targets: [...new Set(targets)], hosts }
  }
  return { ops: [], targets: [], hosts: [] }
}

/**
 * putoneGroupalreadyobservetoOfToolcallcombinebecomethisoneThreadOfmovestatesurface。
 * @param {{name?: string, arguments?: string}[]} calls
 */
export function activityFromCalls(calls) {
  const ops = new Set()
  const targets = new Set()
  const hosts = new Set()
  for (const call of calls || []) {
    const r = classifyToolCall(call?.name, call?.arguments)
    for (const op of r.ops) ops.add(op)
    for (const t of r.targets) targets.add(t)
    for (const h of r.hosts) hosts.add(h)
  }
  return { ops: [...ops], targets: [...targets], hosts: [...hosts] }
}

/**
 * no getstructuretransformcalltimeOffallback：directlypaironesegmenttextthisrun shell Rule。
 * Used for `actionText` shapestyleOfthenthreadupcontext（TestAndoldHost），Andhuman infoinfoInOfActionword。
 */
export function activityFromText(text) {
  const s = String(text || '')
  if (!s) return { ops: [], targets: [], hosts: [] }
  const lines = s.split('\n').filter(Boolean)
  const ops = new Set()
  const targets = new Set()
  const hosts = new Set()
  for (const line of lines) {
    // firstby"Toolcall"Parse（`edit {"file_path":"..."}`）：structuretransformParametercompareregexguessCommandcanrelygetmultiple。
    const call = /^\s*([A-Za-z_][\w-]*)\s+(\{[\s\S]*\})\s*$/.exec(line)
    const r = call ? classifyToolCall(call[1], call[2]) : classifyShellCommand(line)
    // plain textRowInnone shell Actiontimenot needreturntransformbecome shell-run（noisesource）。but**onlydiscardthis op**：
    // RowInOfwriteitemmark/hostistoolbodyfact，onestartdiscardwilllet shell-run-only Ofwriteintenttonot done when.writes。
    const noiseOp = r.ops.length === 1 && r.ops[0] === 'shell-run' && !/\b\w+\s+-/.test(line)
    if (!noiseOp) for (const op of r.ops) ops.add(op)
    for (const t of r.targets) targets.add(t)
    for (const h of r.hosts) hosts.add(h)
  }
  return { ops: [...ops], targets: [...targets], hosts: [...hosts] }
}

/** old action id（containsdeadValue）→ op；NonemethodMapReturn null。 */
export function opForLegacyAction(action) {
  const a = String(action || '')
  if (!a) return null
  if (OP_IDS.includes(a)) return a
  if (a in LEGACY_ACTION_ALIAS) return LEGACY_ACTION_ALIAS[a]
  return null
}
