/**
 * HostteamTask（`task-<n>`）→ local memoryTaskKeyOfuniqueMap。
 *
 * why need this layer：Tasklevel memory（`save_lesson` Of `scope: 'task'`）hangin `tasks.json` certainItemsTask
 * recordOf `insights[]` up，only**Sessionbindto thatTask、OrthistimescallExplicitpass `task_id`** timeonlylookgetSeeit；
 * andbindoriginalthisonlyrecognizethisground `tsk_…` Task。teammodelstyledown lead AndqueuefriendisTwoSession，itpluraluniqueOfpubliccommonTaskidentity
 * isHostOfteamTaskboard（`TeamTaskId` shapesuch as `task-<n>`）。not doMap，lead writeinTaskupOfexperiencequeuefriendthen
 * looknot reach，onlycan promote to project —— oneTaskOfexperiencebyliftbecomefullitemitemknowrecognize，workusedomaindiscardlose。
 *
 * softDependency：`ctx.get('agentTeams')` missing（not installedteamPlugin / oldHost）、callpersonnotteamSession、pairendTask
 * Not existOrbelong tootherOfteamtime，thisInonlyReturn `unavailable` / `not-found`，`select_task` maintainholdoriginalRowfor。
 * recordis**memoryMountpoint**：mirrorlikeHostOf status / owner / writeScopes（onlydodisplayAndhint），
 * butnot absorbreceivecertainitemsbecomememberOfStepsstep/selfmaintaintimecarve（thatisSingleitems agent OfclearSingle，See taskbridge Of todo/write Branch）；
 * ConflictalertbyHostOfViewpresentcalculate，not write disk（snapshotInnoneit，storedowncomeonlywillpassphase）。
 * itneitherinto taskbridge Ofselfmovebuildarchivepath（itemProxystillnot buildarchive；bindonlycanbyExplicit `select_task` buildstand，
 * andanchorother"Tasklevel `save_lesson` lazybuild"thisoneentry）。
 */
import { hash8 } from '../util/hash.js'

/** Host `TeamTaskId` Ofshape：`task-<n>`。 */
const TEAM_TASK_ID_RE = /^task-\d+$/

/** this id isnotHostOfteamTask id。 */
export function isTeamTaskId(value) {
  return typeof value === 'string' && TEAM_TASK_ID_RE.test(value)
}

/** teamTask → local memoryTaskrecordOf id。
 *
 * **mustwithteamtree**：Host `TeamTaskId` isteaminnercompilenumber（`task-1`、`task-2`…），sameoneitemitemIn
 * Twotop levelSessioneachopenteamtimecompilenumberwillrepeatrepeat；onlyuseTask id willletTwoteamOfmemory/Statemutualmutualcover。
 * @param {string} teamId - teamtreerootSession id（Hostput `TeamId` definefor root session id）。
 * @param {string} teamTaskId - `task-<n>`。
 * @returns {string} `team:<teamId>:task-<n>`。
 */
export function teamMemoryTaskId(teamId, teamTaskId) {
  return `team:${teamId}:${teamTaskId}`
}

/**
 * callpersonbelong toteamtreeOf id（root session id）。`getTask` useitputteaminnerTaskcompilenumberchangebecomeGlobaluniqueKey。
 * soft probe `subagents` Service（teamPluginthisbodyDependencyit），takenot reachthenReturn null，bycallsidewhenwork"NonemethodParse"。
 * @param {object} exec - ToolExecuteupcontext。
 * @returns {string|null}
 */
export function teamIdOf(exec) {
  const caller = exec?.agent
  const ctx = hostCtxOf(exec)
  if (!caller || !ctx || typeof ctx.get !== 'function') return null
  try {
    const subagents = ctx.get('subagents')
    const root = subagents && typeof subagents.rootOf === 'function' ? subagents.rootOf(caller) : null
    const id = root?.session?.id
    return typeof id === 'string' && id ? id : null
  } catch {
    return null
  }
}

function hostCtxOf(exec) {
  return exec?.agent?.ctx || exec?.ctx || null
}

/**
 * soft probe `ctx.get('agentTeams')`。cordis Inreaditnot needneed inject；none `ctx.get`（oldHost）
 * OrServicenotassemblytimeReturn null，wholeItemsteampaththereforeNot exist。
 */
export function teamServiceOf(exec) {
  const ctx = hostCtxOf(exec)
  if (!ctx || typeof ctx.get !== 'function') return null
  try {
    return ctx.get('agentTeams') || null
  } catch {
    return null
  }
}

/**
 * readoneteamTaskandsurerecognizereturnattr。`getTask(caller, id)` by caller placeinOf subagent treetakeboard，
 * placewithNot existOf id、otherOfteamOfTaskallwillthrow `TEAM_TASK_NOT_FOUND` —— thisInreturnonebecome `not-found`，
 * letModelseeOfErrorAndthisgroundTaskConsistent；softdelete（`status: 'deleted'`）samebyfindnot reachHandle。
 * @returns {{ok: true, view: object} | {ok: false, reason: 'unavailable'|'no-caller'|'not-found'|'error', error?: string}}
 */
export function resolveTeamTask(exec, teamTaskId) {
  const service = teamServiceOf(exec)
  const caller = exec?.agent
  if (!service || typeof service.getTask !== 'function') return { ok: false, reason: 'unavailable' }
  // HostContractrequire caller is live Agent；PTC/embedsetcallcancannone agent，thistimenot"not installedteamPlugin"。
  if (!caller || typeof caller !== 'object') return { ok: false, reason: 'no-caller' }
  try {
    const view = service.getTask(caller, teamTaskId)
    if (!view || typeof view !== 'object' || view.status === 'deleted') return { ok: false, reason: 'not-found' }
    return { ok: true, view }
  } catch (err) {
    if (err?.code === 'TEAM_TASK_NOT_FOUND') return { ok: false, reason: 'not-found' }
    return { ok: false, reason: 'error', error: err?.message || String(err) }
  }
}

/** HostViewInwithTaskchangetransform、needneedwithgiveModellookOfthatfewitemsfield（advisory，not refAndstandardenterjudge）。 */
function teamFieldsOf(view) {
  const fields = {}
  if (typeof view.status === 'string') fields.teamTaskStatus = view.status
  if (typeof view.ownerName === 'string') fields.teamOwnerName = view.ownerName
  if (Array.isArray(view.writeScopes)) {
    fields.teamWriteScopes = view.writeScopes.filter((p) => typeof p === 'string')
  }
  return fields
}

/**
 * putToolParameterInOfTaskrefusereturnonebecomelocal memoryTask id：thisground id originalsampleReturn；Hostteam id（`task-<n>`）
 * such asresultalreadyviahaveanchor，Return `team:task-<n>`；noneanchorruleoriginalsampleReturn，bycallsideby"findnot reach"giveoutcanExecuteOfError。
 * onlydoMap，not Createanchor —— CreateneedneedHostView，entryis `select_task` OrTasklevel `save_lesson`。
 * @param {object} store - itemitem store。
 * @param {unknown} taskId - ToolParameterInOfTask id。
 * @param {string|null} teamId - callpersonbelong toteamtree（`teamIdOf`）；team id missingsavetimenot doMap。
 * @returns {unknown} returnoneafterOf id。
 */
export function memoryTaskIdFor(store, taskId, teamId) {
  if (typeof taskId !== 'string' || !taskId) return taskId
  if (store.getTask(taskId)) return taskId
  if (!isTeamTaskId(taskId) || !teamId) return taskId
  const anchor = teamMemoryTaskId(teamId, taskId)
  return store.getTask(anchor) ? anchor : taskId
}

/**
 * thisItemsthisgroundrecordisnot**otherOfteam**Ofanchor。
 *
 * teamanchorselfwith `teamId`（teamtreerootSession id）。Explicitpassoriginalbeginanchor id（`team:<root>:task-<n>`，
 * alsothenis `select_task` returngiveModelOfthatitems"memoryTask id"）time，mustandcallpersonplaceinteamConsistent——
 * OtherwisesameitemitemInTwoteamOfprivateTaskmemorywillbyoneguesstoOf id stringread。thisgroundTask（None `teamId`）constcanSee。
 * @param {object} record - thisgroundTaskrecord（cancannotteamanchor）。
 * @param {string|null} teamId - callpersonbelong toteamtree；takenot reachtimeteamanchorbynot canSeeHandle。
 * @returns {boolean} true = canwithvisitask。
 */
export function teamAnchorVisible(record, teamId) {
  if (!record || !record.teamId) return true
  return teamId != null && record.teamId === teamId
}

/**
 * Taskrecordpaircallpersonisnocanuse：thisgroundTaskconstcanSee；teamanchoronlypairbelong toteamtreecanSee。
 * takenot reachteamtreetimeteamanchorbynot canSeeHandle（fail-closed）——visitaskjudgerathercanreport"findnot reach"，
 * alsocannotletoneguesstoOf id / titlestringtootherOfteamOfprivatememory。
 * @param {object} record - thisgroundTaskrecord。
 * @param {object} exec - ToolExecuteupcontextOrCommandcall（needneed `agent`）。
 * @returns {boolean}
 */
export function taskVisibleTo(record, exec) {
  return teamAnchorVisible(record, teamIdOf(exec))
}

/**
 * generatebecome"thisItemsTaskpairthatSessionisnocanSee"Ofjudgefuncnumber：teamtreeonlyParseOnce，adaptcombineinTaskpool / TaskColumnTable
 * OfloopInreverserepeatjudge（eachtimes `taskVisibleTo` allwillreprobe subagents Service）。
 * @param {object} exec - ToolExecuteupcontextOrCommandcall（needneed `agent`）。
 * @returns {(record: object) => boolean}
 */
export function taskVisibility(exec) {
  const teamId = teamIdOf(exec)
  return (record) => teamAnchorVisible(record, teamId)
}

/**
 * alreadywrite diskteamanchorOfHostrepeatcore：onlyHost**clearsure**say"nonethisTask"onlycalculateinvalid；takenot reachHost
 * （`unavailable` / `no-caller` / RPC Fail）isofflineDowngrade，cannotevidencethisputalreadyhavememoryjudgedead。
 * Used forExplicitoriginalbeginanchor、SessionbindthistwoItemsnot viapassHostViewParseOfpath。
 * @param {object} exec - ToolExecuteupcontext。
 * @param {object} record - thisgroundTaskrecord（canwith `teamTaskId`）。
 * @returns {{ok: true, degraded?: string} | {ok: false, reason: 'not-found'|'error', error?: string}}
 */
export function recheckTeamAnchor(exec, record) {
  if (!record || !record.teamTaskId) return { ok: true }
  const resolved = resolveTeamTask(exec, record.teamTaskId)
  if (resolved.ok) return { ok: true }
  if (resolved.reason === 'not-found') return { ok: false, reason: 'not-found' }
  if (resolved.reason === 'error') return { ok: false, reason: 'error', error: resolved.error }
  return { ok: true, degraded: resolved.reason }
}

/**
 * teamTaskpairshouldOflocal memoryTaskrecord：alreadyhavethenrepeatuse，nonethenbyHostViewlazybuildoneItems。
 *
 * titleonlyinnewbuildtimetakeHostOf `subject`；afternot followwearingchange —— Usercancanalreadyviause `select_task` Of `title`
 * changedname，eachtimes select allcoverwillputpersonworknamingrushdrop。missing subject timeuse `teamTask <id>` occupypos。
 * status / owner / writeScopes eachtimesallfromViewRefresh（itpluralisHostOfRuntimefact，thisgroundnot holdhavejudge）。
 * repeatuseBranchonlychangeMemory、not markdirty：callside（select_task）withafterstatisticsone `markTasksDirty()` + save。
 * @returns {{task: object, created: boolean}}
 */
export function ensureTeamTaskRecord(store, view, { teamId, root, sid, now }) {
  const id = teamMemoryTaskId(teamId, view.id)
  const existing = store.getTask(id)
  if (existing) {
    Object.assign(existing, teamFieldsOf(view))
    return { task: existing, created: false }
  }
  const subject = typeof view.subject === 'string' ? view.subject.trim() : ''
  const task = {
    id,
    teamId,
    teamTaskId: view.id,
    projectHash: hash8(root),
    projectRoot: root,
    title: subject || `teamTask ${view.id}`,
    steps: null,
    files: [],
    fileMeta: {},
    archived: false,
    insights: [],
    lastSessionId: sid || null,
    createdAt: now,
    updatedAt: now,
    lastActiveAt: now,
    ...teamFieldsOf(view),
  }
  store.addTask(task)
  return { task, created: true }
}
