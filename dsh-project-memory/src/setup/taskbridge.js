// TaskBridge Runtime：ListenSessionEvent，putHost todo/ToolcallSyncintoTaskentity。
// factual basis：dsh session/event Sign (session, event)；todo/write data.todos；
// tool/call data.arguments for JSON Charsstring；fs Toolname read/write/edit/read_image，Parameter file_path。
import path from 'node:path'
import { existsSync, statSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { memoryRootFor, resolveProjectMemoryRoot } from '../util/fs.js'
import { sessionWorkingDir } from '../util/session-dir.js'
import { ProjectMemoryStore } from '../store.js'
import { BoundedMap } from '../util/session-cache.js'
import { stepContent, stepStatus } from '../util/task-view.js'
import { patchFilePaths } from '../util/patch.js'
import { flushDirtyStores } from '../util/flush.js'
import { hash8 } from '../util/hash.js'

// apply_patch OfParameteriswhole patch textthis，pathinbodyIn（See util/patch.js），SingleuniqueBranchHandle。
const FS_FILE_TOOLS = new Set(['read', 'write', 'edit', 'read_image', 'str_replace_editor', 'apply_patch'])
const WRITE_TOOLS = new Set(['write', 'edit']) // edit/write = hotspot
const READ_TOOLS = new Set(['read', 'read_image'])
const MAX_FILES_PER_TASK = 100
const TITLE_MAX = 24

export function slugifyTitle(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, TITLE_MAX)
}

export function genTaskId(projectRoot, title) {
  const slug = slugifyTitle(title) || 'task'
  // mssecondnotuniquepropertyguarantee：TwoSessioninsamemssecondbuildsamenameTaskwilltaketo sameitems id，
  // addTask changebecome"same id twotimes"，TwoSessionOfbindmutualmutualstringplatform。patch 6 poswithmachineaftersuffix。
  return `tsk_${hash8(projectRoot)}_${slug}_${Date.now().toString(36)}_${randomUUID().slice(0, 6)}`
}

/** Sessionrootnot canusetimestatisticsoneOfUserhint（/tasks、/task、/insight shared）。 */
export const NO_PROJECT_ROOT_NOTE =
  'current working directorynotproject root（ishomedirectory/systemdirectoryandnoneitemitemmarkrecord），project memoryAndTaskclearSinglealreadystopuse；pleaseinitemitemdirectoryinnerstart dsh。'

/**
 * project rootpushguide：AndfullPluginsamesetStrategy（util/fs.js Of `resolveProjectMemoryRoot`）——
 * recentOf VCS/clearSinglemarkrecordpriority；markrecordmissingbut cwd thisbodyisSecuritydirectorytimefall back cwd（TaskclearSingleby
 * "Sessionworkdirectory"returnattr，nonemarkrecordOfnormaldirectoryalso must be ableuse）；cwd ishomedirectory/system/Packagemanagereasondeviceprefix
 * andupsidenonemarkrecordtimeReturn null。
 */
export function projectRootFor(cwd, config) {
  return resolveProjectMemoryRoot(cwd || process.cwd(), config)
}

/** nonecanuseproject roottimeReturn `{ root: null, store: null }`，callsideevidencethiswholesegmentskippass。 */
export function taskStoreFor(cwd, config) {
  const root = projectRootFor(cwd, config)
  if (!root) return { root: null, store: null }
  // Session cwd cancanalreadybyDelete/changename：thistimecannot load（save Of mkdirSync willputproject rootrecreatecome）。
  // And index_repo / watch_repo OfsameItemsguardrail。
  try {
    if (!existsSync(root) || !statSync(root).isDirectory()) return { root: null, store: null }
  } catch {
    return { root: null, store: null }
  }
  return { root, store: new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load() }
}

/** putToolParameterInOfFilespathnormalizeforitemitemmutualpairpath；outside projectReturn null。 */
export function normalizeRelFile(root, file) {
  if (typeof file !== 'string' || !file) return null
  const abs = path.isAbsolute(file) ? file : path.resolve(root, file)
  const rel = path.relative(root, abs)
  if (!rel || rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) return null
  return rel.split(path.sep).join('/')
}

/** Content maybeCharsstringOr ContentBlock[]，statisticsonetakefirstsegmenttextthis。 */
export function firstTextOf(content) {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    for (const b of content) {
      if (b && typeof b.text === 'string' && b.text.trim()) return b.text
    }
  }
  return ''
}

/**
 * reversetowardconnectmanage：TaskbecomeforcertainSessionbindafter，putTaskStepssteppushbecomeHost todo/write snapshot，
 * let dsh renderOfTaskclearSingle（UI/project）changebecomemepluralthissetTaskOfStepsstep。
 * Rule：TasknoneStepssteptimenot push（avoiderrorclearModelmanualheadpositiveinuseOfHostclearSingle）。
 * @returns {boolean} isnorealboundaryPush
 */
export function adoptStepsToSession(session, task, { force = false } = {}) {
  if (!session || typeof session.append !== 'function') return false
  const steps = Array.isArray(task?.steps) ? task.steps : null
  // hidestylepath（examplesuch asToolsmoothmanualUpgradeFileshotpoint）not pushempty，avoidcleardropModelmanualheadOfclearSingle；Explicitcutreplace/clearemptymustpush，
  // Otherwisepanelbindto B、ioenterframeInstillis A OfStepsstep。
  if ((!steps || steps.length === 0) && !force) return false
  const todos = (steps || []).map((s) => ({ content: String(stepContent(s)), status: stepStatus(s) }))
  session.append('todo/write', { todos })
  return true
}

/** isnoopenstart“TaskconnectmanagetimeSyncHostclearSingle”（config.tasklist.syncHostOnAdopt Default true）。 */
export function shouldAdoptToHost(config) {
  return config?.tasklist?.syncHostOnAdopt !== false
}

/**
 * itemProxySessionjudge：Host SessionHeader pair in-process itemProxyconstfixWrite
 * `origin: 'subagent'` And `delegationDepth`（parent depth + 1）。
 * deliberatenot look parentSession —— thatis fork/seed lineage，User fork outcomeOftop levelSessionsamewithit。
 */
export function isSubagentSession(session) {
  const header = session?.header
  if (!header) return false
  if (header.origin === 'subagent') return true
  return typeof header.delegationDepth === 'number' && header.delegationDepth > 0
}

/**
 * titlePriority：clearSinglefirstItems > firstItemshuman infoinfo > 'Untitled Task'（0.5.3 reverseturnbeforetwoperson）。
 * human infoinfoonlyinclearSinglenonecanusetextthistimefallback：Restartafter meta.firstHuman isRestartafterOfnthoneItemsinfoinfo
 * （constantconstantonlyishalfpathchat，such as"justjustyoucarddeaddone，noteintentpoint"），takeitnamingwillputTaskwithbias。
 */
function pickTitle(meta, todos) {
  const firstTodo = todos?.[0]?.content
  if (typeof firstTodo === 'string' && firstTodo.trim()) return firstTodo.trim().slice(0, 48)
  const firstHuman = meta?.firstHuman?.trim()
  if (firstHuman) {
    // Userinfoinfoconstantwithinstructionprefix（"use todo_write plan：…"），prioritytakemostafterone"："afterOfTasksegment
    const idx = Math.max(firstHuman.lastIndexOf('：'), firstHuman.lastIndexOf(':'))
    const seg = idx >= 0 ? firstHuman.slice(idx + 1).trim() : ''
    if (seg.length >= 2 && seg.length <= 48) return seg
    return firstHuman.slice(0, 48)
  }
  return 'Untitled Task'
}

/**
 * hotpointsort：written(edit)OfFilesforeverqueuebefore；sameiswrittenby lastWriteAt reverse order；
 * purereadFilesby lastReadAt reverse orderqueueinwritezoneafter（anyReadallnot willmorepasswrittenFiles）。
 */
export function hotSortFiles(files, meta) {
  const m = meta || {}
  return (files || []).slice().sort((a, b) => {
    const A = m[a]
    const B = m[b]
    const aw = A && A.lastWriteAt ? 1 : 0
    const bw = B && B.lastWriteAt ? 1 : 0
    if (aw !== bw) return bw - aw
    if (aw) return String(B.lastWriteAt).localeCompare(String(A.lastWriteAt))
    return String(B.lastReadAt || '').localeCompare(String(A.lastReadAt || ''))
  })
}

/** touchtouchFilesafterUpgradeelementDataandrepeatqueue task.files（write vs readdivideotherrecordtime/timesnumber）。 */
export function touchTaskFile(task, rel, kind, now) {
  // manualchange / oldVersionOf tasks.json cancannonethisTwocollectcombine。readpathmustcontainerror：thisInthrowOncethenwilllet
  // thatTaskaftercontinueOfallFileshotpointUpgradeallsilentstopdrop（externallayer catch onlyhitoneRowlog）。
  if (!Array.isArray(task.files)) task.files = []
  task.fileMeta = task.fileMeta && typeof task.fileMeta === 'object' && !Array.isArray(task.fileMeta) ? task.fileMeta : {}
  if (!task.files.includes(rel)) task.files.push(rel)
  const m = task.fileMeta[rel] || {}
  m.n = (m.n || 0) + 1 // compatible with old fields：read+write total（retain，avoid old task semantic drift）
  // read/writedividecalculatenumber（firstonlycollectcollect，not infocost —— sortAndInjectedstillonlyuse lastWriteAt/lastReadAt）
  if (kind === 'write') {
    m.writes = (m.writes || 0) + 1
    m.lastWriteAt = now
  } else if (kind === 'read') {
    m.reads = (m.reads || 0) + 1
  }
  m.lastReadAt = now
  task.fileMeta[rel] = m
  task.files = hotSortFiles(task.files, task.fileMeta)
  // exceedlimitdiscardmostcoldOf：ColumnTablealreadybyhotdegreelowerseq，endtailimmediatelymostcold。oldgenerationcodein**repeatqueuebefore** shift()，
  // andthattime files thisbodythenishotseq，shift justgoodputmosthotOfthatitemsFiles（justwriteOf）discarddrop、keepdownmostcoldOf。
  while (task.files.length > MAX_FILES_PER_TASK) {
    const dropped = task.files.pop()
    delete task.fileMeta[dropped]
  }
}

/** criteriaAnd auto-inject Of lastUserText Consistent：missing source Or kind==='user' onlyispersonwords；
 * thisPluginInjected（containsold {plugin} shape）And agent-message waitoneruleexclude。 */
function isHumanUserMessage(data) {
  if (!data || typeof data !== 'object') return false
  if (data.role != null && data.role !== 'user') return false
  const source = data.source
  if (!source || typeof source !== 'object') return true
  if (source.plugin === 'dsh-project-memory') return false
  const kind = source.kind
  // empty kind Andmissing kind samemeaning：auto-inject Ofcriteriais `if (kind && kind !== 'user') continue`。
  return !kind || kind === 'user'
}

/**
 * SingleItemsSessionEventHandle（ExportfacilitateTest）：user/message recordfirstItemstruepersontextthisandRefresh lastHumanAt；
 * todo/write → alreadybindrulecover steps，notbindruleselfmovenewbuildTaskandbind（itemProxySessionexceptexternal，
 * by isSubagentSession judge）；tool/call（fs Tool）→ bindTask files andcollect。
 */
export function onSessionEvent(config, session, event, meta, ctx) {
  const sessionId = session?.id
  const type = event?.type
  if (!sessionId || !type) return
  const now = new Date().toISOString()
  // TaskclearSingleby「Sessioncurrent working directory」returnattr：0.2.1+ thatdirectoryby workingDirectory projectdecide
  // （cd afterwillchange），oldHostreturnreturn header.cwd。`ctx` onlyinHostassemblypathupgivegetto；TestAnd
  // oldcallsidenot givealsocanrun（returnreturn header.cwd）。
  const cwd = sessionWorkingDir(session, { ctx })

  // human infoinfo：recordfirstItemstruepersontextthis + ifalreadybindTaskruleRefresh lastHumanAt（provide“Modelselfmaintainnot echoTaskcard”judge）
  if (type === 'user/message') {
    if (isHumanUserMessage(event.data)) {
      const text = firstTextOf(event.data?.content)
      const m = meta.get(sessionId) || {}
      if (!m.firstHuman && text) m.firstHuman = text
      m.lastHumanAt = now
      meta.set(sessionId, m)
      try {
        const { store } = taskStoreFor(cwd, config)
        if (!store) return
        store.commit((s) => {
          const tid = s.getBoundTaskId(sessionId)
          const task = tid ? s.getTask(tid) : null
          if (task && !task.archived) {
            task.lastHumanAt = now
            task.updatedAt = now
            // directlychangedone task innercontainthenmustgomarkdirtyentry：onlymanualset _dirtyTasks willmissresident keepestimatecalculateOfnewVersionmaintain。
            s.markTasksDirty()
          }
        }, { save: false })
      } catch {
        /* human message stamping failure does not affect main flow */
      }
    }
    return
  }

  const { root, store } = taskStoreFor(cwd, config)
  // noneproject root（homedirectory/systemdirectorySession）：not buildarchive、not recordFiles、not fallanydisk。
  if (!store) return

  if (type === 'todo/write') {
    const todos = event.data?.todos
    if (!Array.isArray(todos)) return
    store.commit((s) => {
      let task = s.getBoundTaskId(sessionId) ? s.getTask(s.getBoundTaskId(sessionId)) : null
      // teamanchoronlystorememory：StepsstepAnd lastTodoAt belong toSingleitems agent OfclearSingle。multiplebecomememberbindsameanchortime，
      // queuefriendOf todo willcover lead OfclearSingle，andput lastTodoAt toptootherpersonSessionIn（Taskcardechocriteriainvalid）。
      if (task?.teamTaskId) return
      if (!task || task.archived) {
        // emptywrite = clearemptyclearSingle：not selfmovebuildarchive（avoid"notbindSessionclearempty todo"errorbuildgarbageTask）
        if (todos.length === 0) return
        // itemProxySessionnot buildarchive：OtherwiseeachitemProxyallcastoneItemsitemitemTask（itemProxyTaskmergecombineotherRowsetcalculate）
        if (isSubagentSession(session)) return
        const title = pickTitle(meta.get(sessionId), todos)
        task = {
          id: genTaskId(root, title),
          projectHash: hash8(root),
          projectRoot: root,
          title,
          steps: null,
          files: [],
          fileMeta: {},
          archived: false,
          lastSessionId: sessionId,
          createdAt: now,
          updatedAt: now,
          lastActiveAt: now,
        }
        s.addTask(task)
        s.setBinding(sessionId, task.id)
      }
      task.steps = todos
      task.lastTodoAt = now // model/todo last self-maintenance time
      task.updatedAt = now
      task.lastActiveAt = now
      task.lastSessionId = sessionId
      s.markTasksDirty()
    })
    return
  }

  // teamTaskboardOfchangetransform（HostputeachtimeschangemoreOfcompletewholesnapshot append become team/task）：onlySynclocal memoryanchor。
  // Completenot changearchive（Taskdocompletememorystillthenhaveuse）；Delete（tombstone）onlyarchive + solvebind，And archive_task samesemantic。
  if (type === 'team/task') {
    const snapshot = event.data?.task
    const teamTaskId = snapshot?.id
    // Hostput TeamId defineforteamtreerootSession id：Taskcompilenumberonlyinteaminnerunique，Matchmustwithupit。
    const teamId = event.data?.teamId
    if (typeof teamTaskId !== 'string' || typeof teamId !== 'string') return
    // nonethisgroundanchorthennonecanSyncOfeastwest：pureteamitemitemnot thatforOnceTaskchangemoregotouch store。
    if (!store.getTasks().some((t) => t.teamId === teamId && t.teamTaskId === teamTaskId)) return
    store.commit((s) => {
      const record = s.getTasks().find((t) => t.teamId === teamId && t.teamTaskId === teamTaskId)
      if (!record) return
      let changed = false
      const status = typeof snapshot.status === 'string' ? snapshot.status : null
      if (status && record.teamTaskStatus !== status) {
        record.teamTaskStatus = status
        changed = true
      }
      const owner = typeof snapshot.ownerName === 'string' ? snapshot.ownerName : null
      if (owner && record.teamOwnerName !== owner) {
        record.teamOwnerName = owner
        changed = true
      }
      const scopes = Array.isArray(snapshot.writeScopes) ? snapshot.writeScopes.filter((p) => typeof p === 'string') : null
      if (scopes && JSON.stringify(record.teamWriteScopes || []) !== JSON.stringify(scopes)) {
        record.teamWriteScopes = scopes
        changed = true
      }
      if (snapshot.status === 'deleted') {
        // teamTaskno done，stillbindwearingOfSessionnot thatcontinuetowardsonealreadydeleteTaskOfmemoryInwrite。
        // bindCleanupcannotonlyin"firsttimesarchive"timedo：alreadyarchivebutStill hasbind（manualchange/crossProcessMerge）alsoneedsolvedrop。
        if (!record.archived) {
          record.archived = true
          changed = true
        }
        if (s.removeBindingsForTask(record.id)) changed = true
      }
      if (changed) {
        record.updatedAt = now
        s.markTasksDirty()
      }
    })
    return
  }

  if (type === 'tool/call') {
    const taskId = store.getBoundTaskId(sessionId)
    if (!taskId) return
    const data = event.data
    if (!data?.name || !FS_FILE_TOOLS.has(data.name)) return
    let args
    try {
      args = typeof data.arguments === 'string' ? JSON.parse(data.arguments) : data.arguments
    } catch {
      return
    }
    // FilesToolcallismosthighfreqOfwriteport：eachtimes commit allwrite diskwillput tasks.json writebecome“eachreadoneFilesOnce”。
    // thisInonlychangeMemory + markdirty，returncombineEnd（turn/end）OrSessionDestroytimestatisticsone flush。
    const record = (rels, kind) => store.commit((s) => {
      const task = s.getTask(taskId)
      if (!task || task.archived) return
      for (const rel of rels) touchTaskFile(task, rel, kind, now)
      task.lastActiveAt = now
      s.markTasksDirty()
    }, { save: false })

    // 0.2.2 Of apply_patch：pathonlyinpatchbodyOfFilesheadIn，none file_path / path。
    // mutualpairpathwithSessioncurrent working directoryforbasestandard（= HostdocumentagreefixOf“Session working directory”），
    // againreturnonetoproject root；outside projectOfpathby normalizeRelFile discarddrop。
    // Delete/Move alsorecordforwrite：Taskcardcloseheart“thistimesTasktouchpasswhichsomeFiles”，andnotitpluralisnostillexists。
    // bodyInonepathalltakenot reachtime**not Return**：samenameToolifgo path/file_path Parameter，hand overgivedownsurfaceOfthroughuseBranch。
    if (data.name === 'apply_patch') {
      const base = typeof cwd === 'string' && cwd ? cwd : root
      const rels = []
      for (const target of patchFilePaths(args?.input)) {
        const rel = normalizeRelFile(root, path.isAbsolute(target) ? target : path.resolve(base, target))
        if (rel) rels.push(rel)
      }
      if (rels.length > 0) {
        record(rels, 'write')
        return
      }
    }

    // read/write/edit/read_image use file_path；HostOf str_replace_editor use path。
    const raw = typeof args?.file_path === 'string'
      ? args.file_path
      : typeof args?.path === 'string' ? args.path : null
    if (!raw) return
    // mutualpairpathwithSessioncurrent working directoryforbasestandard，AndHost read/write Consistent；project rootonlyin cwd missingtimefallback。
    const base = typeof cwd === 'string' && cwd ? cwd : root
    const rel = normalizeRelFile(root, path.isAbsolute(raw) ? raw : path.resolve(base, raw))
    if (!rel) return
    let kind = null
    if (data.name === 'str_replace_editor') {
      const cmd = typeof args?.command === 'string' ? args.command.toLowerCase() : ''
      if (cmd === 'view') kind = 'read'
      else if (['create', 'str_replace', 'insert'].includes(cmd)) kind = 'write'
    } else if (data.name === 'apply_patch') {
      kind = 'write' // patchdingwhen file header not parsedof path/file_path variant：still write
    } else {
      kind = WRITE_TOOLS.has(data.name) ? 'write' : READ_TOOLS.has(data.name) ? 'read' : null
    }
    if (!kind) return
    record([rel], kind)
  }
}

/** putdelaywriteOfTaskchangemorewrite disk；nonedirtyDatatime save() selfearlyreturn。 */
export function flushTaskStore(cwd, config) {
  if (!cwd) return
  try {
    const { store } = taskStoreFor(cwd, config)
    // returncombineEndOf flush cannotbyDefault 15s waitLock：writepathalreadyviahaveSyncwaitwait，thisInonlydoOnceshortfallback。
    if (store) store.save({ timeoutMs: 1500 })
  } catch (err) {
    console.error('[dsh-project-memory] taskbridge flush:', err?.message || err)
  }
}

function flushSessionTaskStore(session, config, ctx) {
  try {
    flushTaskStore(sessionWorkingDir(session, { ctx }), config)
  } catch (err) {
    console.error('[dsh-project-memory] taskbridge flush:', err?.message || err)
  }
}

/** Pluginconnectline：Subscribe session/event；UninstalltimeclearSessionelementData。 */
export function setupTaskbridge(ctx, config) {
  if (config.tasklist?.enabled === false) return
  // SessionelementDatabySessioncap：old implementationuseNoneboundary Map，longphaseRunOf web ProcessIneachSessionallwillpermanentkeeponeItems。
  const meta = new BoundedMap(200)
  ctx.on('session/event', (session, event) => {
    try {
      onSessionEvent(config, session, event, meta, ctx)
    } catch (err) {
      console.error('[dsh-project-memory] taskbridge:', err?.message)
    }
    // Fileshotpoint/human infoinfopokerecordisdelaywrite：returncombineEndpatchOncewrite disk，crashcollapsetimemostmultiplediscardonereturncombineOfcalculatenumber。
    if (event?.type === 'turn/end') {
      flushSessionTaskStore(session, config, ctx)
      // thisreturncombinecancan cd pass：by“whentimeOf cwd”findrootwillmissbindroot。putallmarkdirtyOf store onestartwrite disk。
      flushDirtyStores({ timeoutMs: 1500 })
    }
  })
  ctx.on('session/disposed', (session) => {
    flushSessionTaskStore(session, config, ctx)
    // Sessioncancan cd pass：disposed timebycurrent cwd onlycanfindto endoneroot，ofbeforerootInOfhotpoint
    // （tool/call use save:false delaywrite）willonestraightkeeptoProcessexit。And turn/end onesamplefallback。
    flushDirtyStores({ timeoutMs: 1500 })
    if (session?.id) meta.delete(session.id)
  })
  ctx.effect(() => () => meta.clear())
}
