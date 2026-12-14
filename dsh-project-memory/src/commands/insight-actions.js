// PR 3 Serviceside：/insight Command（memoryView：task draft / project / global）
// Action：list / confirm / promote / demote / archive / restore / delete
// pure function actInsight / listInsights operation passedOf store/gs Memorypairimage，persistbycallside
// （Command handler：store.commit + gs.commit）statisticsoneResponsible，facilitateSingletest。
import path from 'node:path'
import { ProjectMemoryStore } from '../store.js'
import { memoryRootFor, normalizeCitationFiles } from '../util/fs.js'
import { cfgInsight, GlobalStore, normalizeInsight, defaultGlobalFile, saveInsight, recordDeleted, carryUsageFields, mergeOrPushInto, demoteToProject, demoteToTask, pruneItems, refreshDerivedTrigger, putInsightField, INSIGHT_KINDS } from '../insight-store.js'
import { NO_PROJECT_ROOT_NOTE, projectRootFor } from '../setup/taskbridge.js'
import { fencedJson, invocationContext } from './invocation.js'
import { taskVisibility } from '../setup/team-task.js'
import { isoMs } from '../util/value.js'
import { bodyFieldOf, pruneKindFields } from '../util/insight-fields.js'
import { forgetVectorRows } from '../vector-index.js'

/** containamountKnobOfdefensepropertytakeValue：cfg cancanonlywithExplicitTestfield。 */
function capOf(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

/**
 * panel/CommandDeleteafterOfvectorCacheCleanup：And `forget` Toolsamepromise（truedelete），butthisInnot LoadModel。
 * FailonlyaffectCacheremnantkeep，cannotblockDeletethisbody。
 */
function forgetVectorsForDeleted({ store, gs, home, ids }) {
  try {
    // all home OfvectorRowallin project store directory（query_memory/auto-inject allpass memoryDir）。
    const dir = store && typeof store.dir === 'string' ? store.dir : null
    if (dir && ids.length) forgetVectorRows({ dir, ids })
  } catch {
    /* cache delete failure does not affect delete promise */
  }
}

/**
 * memoryColumnTableSinglepageuplimit。paneleachpageonlyRequest 30 Items（client PAGE_SIZE），farsmallatit——
 * caponlyUsed forblockdeformed/abuseusecall，avoidSingleitemsResponsebygrabbecomehugepayload。
 */
export const INSIGHT_PAGE_MAX = 200

/**
 * summaryIn「nontitlebody」Ofstatisticsonecriteria：emptyValuenot expose；AndtitlemutualsameOfmirrorlikeValueneitherexpose——thatistitle，notbody
 * （newbuildItemsitemwillputtitlemirrorlikeinto pattern / problem / choice，not FilterthenwillputtitlewhenbodyreturnfillintoeditTableSingle）。
 */
const nonTitleBody = (value, title) => (value && value !== title ? value : undefined)

function insSummary(ins, extra = {}) {
  const s = ins || {}
  return {
    id: s.id,
    kind: s.kind || 'lesson',
    scope: s.scope || 'project',
    title: s.title || '',
    // summaryby kind expose“nontitlebody”，editTableSingleevidencethisprecisesureprefill（not againuseSingleone body guess）
    fix: nonTitleBody(s.fix, s.title),
    solution: nonTitleBody(s.solution, s.title),
    reason: nonTitleBody(s.reason, s.title),
    pattern: nonTitleBody(s.pattern, s.title),
    problem: nonTitleBody(s.problem, s.title),
    choice: nonTitleBody(s.choice, s.title),
    body: (() => {
      if (s.kind === 'procedure' && Array.isArray(s.steps) && s.steps.length) {
        return `Stepsstep ${s.steps.length} Items：${String(s.steps[0]).slice(0, 80)}`
      }
      const byKind = s[bodyFieldOf(s.kind)]
      const cands = [byKind, s.fix, s.solution, s.reason, s.body, s.choice, s.pattern, s.problem]
      for (const v of cands) if (v && v !== s.title) return v
      return ''
    })(),
    draft: s.draft === true,
    archived: s.archived === true,
    confidence: typeof s.confidence === 'number' ? s.confidence : null,
    hitCount: s.hitCount || 0,
    members: (s.sourceTaskIds || []).length,
    files: (s.files || []).length,
    symbols: (s.symbols || []).length,
    trigger: s.trigger ? { keywords: s.trigger.keywords || [], scope: s.trigger.scope || [] } : null,
    steps: Array.isArray(s.steps) ? s.steps.slice(0, 50) : null,
    // paneleditneedknoworiginalnumberGroupisnobytruncate：onlyreturnpassseeOf 50 ItemswilldeletedropaftersurfaceOfStepsstep。
    stepsTotal: Array.isArray(s.steps) ? s.steps.length : 0,
    updatedAt: s.updatedAt || '',
    ...extra,
  }
}

function findTaskInsight(store, id, taskVisible = null) {
  for (const t of store.getTasks() || []) {
    // panelActionalsocancanbyother teamSessionOfclientTrigger：TasklevelItemsitembyTaskcanSeepropertyFilter。
    if (taskVisible && !taskVisible(t)) continue
    const hit = (t.insights || []).find((i) => i.id === id)
    if (hit) return { task: t, insight: hit }
  }
  return null
}

/**
 * memoryColumnTableOf**fullseq**comparecomparedevice：new → old。
 *
 * dividepagerequirethiscomparecomparedevicegiveout**deterministicfullseq**，OtherwisemutualneighbortwopagewillrepeatstackOrleakItemsitem：
 *  1. `updatedAt` lowerseq（editwillputItemsitemtoptomostbefore，symbolcombine"juststudytoOffirstsee"）；
 *  2. `createdAt` lowerseq（samebatchWriteOfItemsitembyCreatetimedividefirstafter）；
 *  3. `id` upgradeseqfallback —— beforetwolevelallmutualsameOfItemsitem（samemssecondWrite）alsomusthaveitemsstabletimesseq。
 * @param {{raw: object}} a - leftsideItemsitem。
 * @param {{raw: object}} b - rightsideItemsitem。
 * @returns {number} sortresult。
 */
function compareInsightRecency(a, b) {
  const ua = isoMs(a.raw?.updatedAt) || isoMs(a.raw?.createdAt)
  const ub = isoMs(b.raw?.updatedAt) || isoMs(b.raw?.createdAt)
  if (ua !== ub) return ub - ua
  const ca = isoMs(a.raw?.createdAt)
  const cb = isoMs(b.raw?.createdAt)
  if (ca !== cb) return cb - ca
  return String(a.raw?.id ?? '').localeCompare(String(b.raw?.id ?? ''))
}

/**
 * Columnoutcertain scope Ofmemory（task gathercombineallTaskdraft；project/global eachpool）。
 *
 * orderfor**new → old**（See {@link compareInsightRecency}）。dividepageParameterOptional：
 * not give `limit` timeReturnfullpart（keep existingcallsideAndTestOfRowfor），givedonethenonlyReturn
 * `[offset, offset+limit)` thissegment，andreport `total` And `nextOffset`。
 * payloadispure functionartifact，persistbyCommand handler Responsible。
 * @param {object} store - itemitem store。
 * @param {object|null} gs - global store。
 * @param {'task'|'project'|'global'} [scope] - workusedomain，Default project。
 * @param {{offset?: number, limit?: number|null}} [opts] - paging window；`limit` for null/undefined Tableshownot dividepage。
 * @returns {{scope: string, count: number, total: number, offset: number, items: object[], nextOffset: number|null}} payload。
 */
export function listInsights(store, gs, scope, opts = {}) {
  const s = scope || 'project'
  const taskVisible = opts.taskVisible || null
  // firstreceivecollect「originalbeginItemsitem + attachaddfield」，**sortinsummaryofbefore**：summarywilldiscarddrop createdAt，
  // andthisfieldisstablefullseqOfnthtwolevelKey。
  const collected = []
  if (s === 'task') {
    for (const t of store.getTasks() || []) {
      // panelpayloadwillwriteintoSessionhistory：other teamOfteamTaskItemsitemcannotoutpresentinColumnTableIn。
      if (taskVisible && !taskVisible(t)) continue
      for (const i of t.insights || []) collected.push({ raw: i, extra: { taskId: t.id, taskTitle: t.title } })
    }
  } else if (s === 'global') {
    for (const i of (gs ? gs.items() : [])) collected.push({ raw: i, extra: {} })
  } else {
    for (const i of store.insightItems()) collected.push({ raw: i, extra: {} })
  }
  collected.sort(compareInsightRecency)

  const total = collected.length
  const limit = typeof opts.limit === 'number' && opts.limit > 0 ? opts.limit : null
  const offset = Number.isFinite(opts.offset) && opts.offset > 0 ? Math.floor(opts.offset) : 0
  const window = limit === null ? collected.slice(offset) : collected.slice(offset, offset + limit)
  const nextOffset = offset + window.length < total ? offset + window.length : null
  return { scope: s, count: total, total, offset, items: window.map((r) => insSummary(r.raw, r.extra)), nextOffset }
}

/**
 * memoryAction（Memorychangemore）。Return { ok, text }；Failnot moveanyData。
 * action: confirm(draft→positivestyle) | promote(towardupmoveonelevel) | demote(towarddownmoveonelevel) |
 *         archive | restore | delete；scope: task|project|global（ColumnTableInItemsitemOfcurrent scope）。
 * demote to task needneed taskId；promote/global ofupNonelayerleveltimeReturnError。
 */
export function actInsight({ store, gs, action, scope, id, taskId, cfg, taskVisible = null }) {
  const act = action || ''
  const s = scope || 'project'
  if (!id) return { ok: false, text: 'needneed id' }
  const invalid = () => ({ ok: false, text: `insight ${id} not in ${s} layer（cancanalreadymove/Delete）` })

  if (s === 'task') {
    const found = findTaskInsight(store, id, taskVisible)
    if (!found) return invalid()
    const { task, insight } = found
    if (act === 'confirm') {
      insight.draft = false
      insight.updatedAt = new Date().toISOString()
      store.markTasksDirty()
      return { ok: true, text: `alreadyaudit：${insight.title}` }
    }
    if (act === 'delete') {
      // panelDeleteAnd forget samesetleave trace：truedelete，butrecent 5 Itemscaninsamedirectory deleted.json Infindreturncome。
      recordDeleted({ store, globalStore: gs }, [{ ...insight, home: 'task', taskId: task.id }])
      task.insights = (task.insights || []).filter((i) => i.id !== id)
      store.markTasksDirty()
      forgetVectorsForDeleted({ store, gs, home: 'task', ids: [id] })
      return { ok: true, text: `alreadyDeleteTasklevelItemsitem ${id}` }
    }
    if (act === 'archive' || act === 'restore') {
      insight.archived = act === 'archive'
      insight.updatedAt = new Date().toISOString()
      store.markTasksDirty()
      return { ok: true, text: `already${act === 'archive' ? 'archive' : 'Restore'}` }
    }
    if (act === 'promote') {
      // task → project（manualmovepromote，NoneviewselfmovethresholdValue）。mustandselfmovepromoteonesamplekeepkeepmakeusetraces：
      // normalizeInsight onlyrepeatsystemwhitenameSinglefield，triggerDerived/prev/lastHitAt needExplicitwithreturn。
      const now = new Date().toISOString()
      const items = store.insightItems()
      const copy = carryUsageFields(
        normalizeInsight(insight, { scope: 'project', source: insight.source, nowIso: now }),
        insight,
      )
      copy.id = id
      copy.draft = false
      copy.confidence = Math.max(insight.confidence || 0, (cfg && cfg.promoteConfidence) || 0.7)
      copy.movedFrom = { scope: 'task', id, at: now }
      copy.createdAt = insight.createdAt || copy.createdAt
      copy.hitCount = insight.hitCount || 0
      const { merged, target } = mergeOrPushInto({ targetPool: items, copy, cfg, nowIso: now })
      pruneItems(items, capOf(cfg?.maxProject, 100), now, { protectedIds: new Set([target.id]) })
      store.replaceInsightItems(items)
      task.insights = (task.insights || []).filter((i) => i.id !== id)
      store.markTasksDirty()
      return {
        ok: true,
        text: merged ? `alreadypromoteandMergeto project alreadyhaveItemsitem：${target.title}` : `alreadypromoteto project：${copy.title}`,
      }
    }
    return { ok: false, text: `task levelnot supportAction: ${act}` }
  }

  if (s === 'project') {
    const items = store.insightItems()
    const idx = items.findIndex((i) => i.id === id)
    if (idx === -1) return invalid()
    const ins = items[idx]
    if (act === 'archive' || act === 'restore') {
      ins.archived = act === 'archive'
      ins.updatedAt = new Date().toISOString()
      store.replaceInsightItems(items)
      return { ok: true, text: `already${act === 'archive' ? 'archive' : 'Restore'}` }
    }
    if (act === 'delete') {
      recordDeleted({ store, globalStore: gs }, [{ ...ins, home: 'project' }])
      items.splice(idx, 1)
      store.replaceInsightItems(items)
      forgetVectorsForDeleted({ store, gs, home: 'project', ids: [id] })
      return { ok: true, text: `alreadyDelete project Itemsitem ${id}` }
    }
    if (act === 'promote') {
      // project → global
      if (!gs) return { ok: false, text: 'global storagenot canuse' }
      const now = new Date().toISOString()
      const copy = carryUsageFields(
        normalizeInsight(ins, { scope: 'global', source: ins.source, nowIso: now }),
        ins,
      )
      copy.id = id
      copy.draft = false
      copy.movedFrom = { scope: 'project', id, at: now }
      copy.createdAt = ins.createdAt || copy.createdAt
      copy.hitCount = ins.hitCount || 0
      const { merged, target } = mergeOrPushInto({ targetPool: gs.items(), copy, cfg, nowIso: now })
      pruneItems(gs.items(), capOf(cfg?.maxGlobalProcedures, 200), now, { protectedIds: new Set([target.id]) })
      gs.markDirty()
      items.splice(idx, 1)
      store.replaceInsightItems(items)
      return {
        ok: true,
        text: merged ? `alreadypromoteandMergeto global alreadyhaveItemsitem：${target.title}` : `alreadypromoteto global：${copy.title}`,
      }
    }
    if (act === 'demote') {
      // project → task（needitemmarkTask）；dedup/gokeepstatisticsonego insight-store Ofunique implementation。
      const task = store.getTask(taskId)
      if (!task || (taskVisible && !taskVisible(task))) return { ok: false, text: 'DowngradetoTaskneedneed taskId' }
      const moved = demoteToTask(store, taskId, id, new Date().toISOString(), cfg)
      if (!moved.ok) return { ok: false, text: moved.error }
      return {
        ok: true,
        text: moved.merged
          ? `alreadyDowngradeandMergetoTask ${task.title} OfalreadyhaveItemsitem：${moved.target.title}`
          : `alreadyDowngradetoTask ${task.title}`,
      }
    }
    return { ok: false, text: `project levelnot supportAction: ${act}` }
  }

  if (s === 'global') {
    if (!gs) return { ok: false, text: 'global storagenot canuse' }
    const items = gs.items()
    const idx = items.findIndex((i) => i.id === id)
    if (idx === -1) return invalid()
    const ins = items[idx]
    if (act === 'archive' || act === 'restore') {
      ins.archived = act === 'archive'
      ins.updatedAt = new Date().toISOString()
      gs.markDirty()
      return { ok: true, text: `already${act === 'archive' ? 'archive' : 'Restore'}` }
    }
    if (act === 'delete') {
      recordDeleted({ store, globalStore: gs }, [{ ...ins, home: 'global' }])
      items.splice(idx, 1)
      gs.markDirty()
      forgetVectorsForDeleted({ store, gs, home: 'global', ids: [id] })
      return { ok: true, text: `alreadyDelete global Itemsitem ${id}` }
    }
    if (act === 'demote') {
      // global → project；dedup/containamount/gokeepstatisticsonego insight-store Ofunique implementation。
      const moved = demoteToProject(store, gs, id, new Date().toISOString(), cfg)
      if (!moved.ok) return { ok: false, text: moved.error }
      return {
        ok: true,
        text: moved.merged
          ? `alreadyDowngradeandMergeto project alreadyhaveItemsitem：${moved.target.title}`
          : `alreadyDowngradeto project：${moved.target.title}`,
      }
    }
    return { ok: false, text: `global levelnot supportAction: ${act}` }
  }
  return { ok: false, text: `unknown scope: ${s}` }
}

/** newbuild/savememory（project/global）。innerpartgoAnd save_lesson same saveInsight semantic（dedupMerge）。 */
export function saveMemoryItem({ store, gs, cfg, scope, fields }) {
  const s = scope === 'global' ? 'global' : 'project'
  if (s === 'global' && !gs) return { ok: false, text: 'global storagenot canuse' }
  const res = saveInsight({ store, globalStore: gs, raw: fields, scope: s, cfg, source: 'user' })
  if (!res.ok) return res
  return { ok: true, text: `${s} memoryalreadysave（${res.action}）` }
}

const EDIT_FIELDS = new Set(['title', 'kind', 'body', 'pattern', 'fix', 'problem', 'solution', 'choice', 'reason', 'confidence', 'steps', 'trigger', 'tags', 'files', 'symbols'])

/** editalreadyhaveItemsitem（title/kind/body/trigger waitwhitenameSinglefield）。Tasklevelby id inTaskpoolfixpos。 */
export function editMemoryItem({ store, gs, scope, id, fields, root, taskVisible = null }) {
  if (!fields || typeof fields !== 'object') return { ok: false, text: 'edit needneedfieldpairimage' }
  const applyTo = (item) => {
    let changed = false
    let dropped = 0
    const oldKind = item.kind
    for (const key of Object.keys(fields)) {
      const v = fields[key]
      if (!EDIT_FIELDS.has(key)) continue
      if (key === 'kind') {
        if (!INSIGHT_KINDS.includes(v) || v === item.kind) continue
        // AndAuto-mergesameItemsfieldWrite：old kind into prev，editcanstilloriginal。
        if (putInsightField(item, key, v)) changed = true
        continue
      }
      if (key === 'trigger') {
        if (!v || typeof v !== 'object') continue
        // MergeRather thanrebuild：onlychangepassintocomeOfbecomemember，when/guard/prevents wait authored Triggersurfacemustoriginalsamplekeepkeep，
        // OtherwiseOnce /insight edit thenwillputselfmoveInjectedOf trigger Downgradebecome Legacy keywords。
        const next = { ...(item.trigger || {}) }
        if (Array.isArray(v.keywords)) next.keywords = v.keywords.map(String)
        if (Array.isArray(v.scope)) next.scope = v.scope.map(String)
        if (Array.isArray(v.actions)) next.actions = v.actions.map(String)
        if (Array.isArray(v.paths)) next.paths = v.paths.map(String)
        if (Array.isArray(v.symbols)) next.symbols = v.symbols.map(String)
        if (v.when && typeof v.when === 'object') next.when = v.when
        if (v.guard && typeof v.guard === 'object') next.guard = v.guard
        if (typeof v.prevents === 'string') next.prevents = v.prevents
        if (putInsightField(item, 'trigger', next)) changed = true
        continue
      }
      if (key === 'steps' || key === 'tags' || key === 'files' || key === 'symbols') {
        if (!Array.isArray(v)) continue
        // Writephaseconstraint（And save_lesson samecriteria）：files only collect project internal relative paths，outside project/escape rootOfdiscard。
        if (key === 'files') {
          const norm = normalizeCitationFiles(v, root)
          if (putInsightField(item, key, norm.files)) changed = true
          dropped += norm.dropped.length
        } else if (putInsightField(item, key, v.map(String))) {
          changed = true
        }
        continue
      }
      if (key === 'confidence') {
        const n = Number(v)
        if (!Number.isFinite(n)) continue
        if (putInsightField(item, key, Math.max(0, Math.min(1, n)))) changed = true
        continue
      }
      const s = v === null || v === undefined ? '' : String(v)
      if (key === 'title' && !s.trim()) continue
      if (putInsightField(item, key, s)) changed = true
    }
    pruneKindFields(item, oldKind)
    if (changed) {
      item.updatedAt = new Date().toISOString()
      refreshDerivedTrigger(item)
    }
    return { changed, dropped }
  }
  const droppedNote = (n) => (n ? `；${n} items files isoutside projectpath，alreadydiscard` : '')
  const s = scope || 'project'
  if (!['task', 'project', 'global'].includes(s)) return { ok: false, text: `unknown scope: ${s}（onlyrecognize task/project/global）` }
  if (s === 'task') {
    const found = findTaskInsight(store, id, taskVisible)
    if (!found) return { ok: false, text: `insight ${id} not inTasklayer` }
    const applied = applyTo(found.insight)
    if (!applied.changed) return { ok: false, text: 'nonecanUpgradeOffield' }
    store.markTasksDirty()
    return { ok: true, text: `alreadyUpgradeTasklevel memory${droppedNote(applied.dropped)}` }
  }
  const items = s === 'global' ? (gs ? gs.items() : null) : store.insightItems()
  if (!items) return { ok: false, text: 'storagenot canuse' }
  const item = items.find((i) => i.id === id)
  if (!item) return { ok: false, text: `insight ${id} not in ${s} layer` }
  const applied = applyTo(item)
  if (!applied.changed) return { ok: false, text: 'nonecanUpgradeOffield' }
  if (s === 'global') gs.markDirty()
  else store.replaceInsightItems(items)
  return { ok: true, text: `alreadyUpgradememoryItemsitem${droppedNote(applied.dropped)}` }
}

/**
 * memoryActionHandledevice：`list [task|project|global]` | `confirm/promote/demote/archive/restore/delete <scope> <id> [taskId]`
 * wait。
 *
 * ⚠️ thisInReturnOfdefine**not againasHostCommandRegister**：MergeafteruniqueOfUserCommandis `/tasks`（See workflow.js），
 * thisHandledeviceisitOf `insight` sub-verbBranch（`/tasks insight <Action> …`），byworkflowcardbyknob via
 * remote.commands.execute drive。`name` / `description` / `input` onlyremainingdescriptionmeaning，truepositivebymakeuseOfis
 * `handler`——itread `invocation.rawInput` selfRowtokenize，Mergebeforeafteronecharnotchange。
 * @param {object} config - PluginConfig
 * @param {object} ctx - Hostupcontext
 * @returns {{name: string, description: string, input: object, handler: Function}}
 */
export function insightCommandDefinition(config, ctx) {
  return {
    name: 'insight',
    description: 'memoryViewAction（panelbybuttoncall）：/tasks insight list project|global|task [offset] [limit]；/tasks insight <confirm|promote|demote|archive|restore|delete> <scope> <id> [taskId]',
    input: { hint: 'list [scope] [offset] [limit] | <Action> <scope> <id> [taskId]' },
    handler: (invocation) => {
      try {
        const { cwd, agent } = invocationContext(invocation)
        const taskVisible = agent ? taskVisibility({ agent }) : null
        const lineRaw = (invocation?.rawInput || '').trim()
        const raw = lineRaw.split(/\s+/).filter(Boolean)
        const root = projectRootFor(cwd, config)
        if (!root) return { kind: 'error', text: NO_PROJECT_ROOT_NOTE }
        if (!raw[0]) return { kind: 'error', text: '[insight] usemethodSeepanel' }
        const verb = raw[0]
        // eachmovewordallis「OpenTwo store → changemore → write disk → putwritediskFailflipbecomeError」thisItemsflowwaterline。
        // foureach write at placeonecopytime，CommitorderAndErrortextcasewilldrift（leakOnce `commit` thenissilentdiscardwrite），onlykeepthiscopy。
        const openStores = () => {
          const cfg = cfgInsight(config)
          const store = new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load()
          // AndTool/selfmoveInjectedsameone global Parseorder：Explicitly configuresetpriority，OtherwiseDefaultFiles。
          const gs = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()
          return { store, gs, cfg }
        }
        const commitBoth = (store, gs, res) => {
          store.commit(() => 0) // project side（tasks/insights）persist
          gs.commit() // global side if changed persist
          if (res.ok && (store.lastSaveOk === false || gs.lastCommitOk === false)) {
            return { kind: 'error', text: `${res.text}；butwritediskFail（Permission/Disk/Lock），Restartafterwilldiscardlose` }
          }
          return res.ok ? { kind: 'success', text: res.text } : { kind: 'error', text: res.text }
        }
        if (verb === 'list') {
          if (raw[1] !== undefined && !['task', 'global', 'project'].includes(raw[1])) {
            return { kind: 'error', text: `[insight] unknown scope: ${raw[1]}（onlyrecognize task/project/global）` }
          }
          const scope = raw[1] || 'project'
          // dividepageParameterOptional：omitimmediatelymaintainhold"Returnfullpart"OfoldRowfor（oldclient bundle stillbythiscall）。
          // Explicitgive limit timecap INSIGHT_PAGE_MAX，avoidOnceRequestputwholeitemspoolitempullbecomehugepayload。
          let offset = 0
          let limit = null
          if (raw[2] !== undefined) {
            const n = Number.parseInt(raw[2], 10)
            if (!Number.isFinite(n) || n < 0) return { kind: 'error', text: '[insight] offset must benot smallat 0 Ofwholenumber' }
            offset = n
          }
          if (raw[3] !== undefined) {
            const n = Number.parseInt(raw[3], 10)
            if (!Number.isFinite(n) || n <= 0) return { kind: 'error', text: '[insight] limit must bepositivewholenumber' }
            limit = Math.min(n, INSIGHT_PAGE_MAX)
          }
          const { store, gs } = openStores()
          const payload = listInsights(store, gs, scope, { offset, limit, taskVisible })
          const shown = offset + payload.items.length
          const range = limit === null ? '' : `（display ${shown}/${payload.total}）`
          return { kind: 'success', text: fencedJson(`memory ${scope}：${payload.count} Items${range}`, JSON.stringify(payload)) }
        }
        if (verb === 'save') {
          // /insight save <scope> <json>（newbuild/Merge；project|global）
          const scope = raw[1]
          if (scope !== 'project' && scope !== 'global') return { kind: 'error', text: '[insight] save onlysupport project|global workusedomain' }
          const scopeIdx = lineRaw.indexOf(scope, verb.length)
          const json = scopeIdx === -1 ? '' : lineRaw.slice(scopeIdx + scope.length).trim()
          let fields
          try {
            fields = JSON.parse(json)
          } catch {
            return { kind: 'error', text: '[insight] save needneed JSON Parameter（bypanelgeneratebecome）' }
          }
          if (!fields || typeof fields !== 'object' || (!fields.title && !fields.pattern && !fields.topic)) {
            return { kind: 'error', text: '[insight] save JSON needneed title/pattern/topic' }
          }
          // panelcomeOf files alsoneedgosamesetWritephasepathconstraint：outside project/Absolutepathdiscard，not writeintoItemsitem。
          let droppedFiles = 0
          if (Array.isArray(fields.files)) {
            const norm = normalizeCitationFiles(fields.files, root)
            droppedFiles = norm.dropped.length
            fields = { ...fields, files: norm.files }
          }
          const { store, gs, cfg } = openStores()
          const res = saveMemoryItem({ store, gs, cfg, scope, fields })
          if (res.ok && droppedFiles) res.text += `；${droppedFiles} items files isoutside projectpath，alreadydiscard`
          return commitBoth(store, gs, res)
        }
        if (verb === 'edit') {
          // /insight edit <scope> <id> <json>
          const scope = raw[1]
          const id = raw[2]
          if (!id) return { kind: 'error', text: '[insight] edit needneed id' }
          const at = lineRaw.indexOf(id, 0)
          const json = at === -1 ? '' : lineRaw.slice(at + id.length).trim()
          let fields
          try {
            fields = JSON.parse(json)
          } catch {
            return { kind: 'error', text: '[insight] edit needneed JSON Parameter（bypanelgeneratebecome）' }
          }
          const { store, gs } = openStores()
          return commitBoth(store, gs, editMemoryItem({ store, gs, scope, id, fields, root, taskVisible }))
        }
        const scope = raw[1]
        const id = raw[2]
        const taskId = raw[3]
        if (!['confirm', 'promote', 'demote', 'archive', 'restore', 'delete'].includes(verb) || !id) {
          return { kind: 'error', text: '[insight] usemethod: /tasks insight <Action|save|edit> …' }
        }
        const { store, gs, cfg } = openStores()
        return commitBoth(store, gs, actInsight({ store, gs, action: verb, scope, id, taskId, cfg, taskVisible }))
      } catch (err) {
        return { kind: 'error', text: `[insight] ${err?.message || err}` }
      }
    },
  }
}
