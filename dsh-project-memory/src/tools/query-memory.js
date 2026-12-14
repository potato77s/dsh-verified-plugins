import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, rootParam } from './output.js'
import path from 'node:path'
import { assertIndexRoot, memoryDirName, memoryRootFor, nestedStoreRoots, resolveSafeIndexRoot } from '../util/fs.js'
import { ProjectMemoryStore, storeOverview } from '../store.js'
import { expandQuery } from '../llm.js'
import { resolveRoute } from '../llm-route.js'
import { GlobalStore, cfgInsight, defaultGlobalFile, recordHit } from '../insight-store.js'
import { recallItems } from '../recall.js'
import { cfgEngine } from '../auto-inject.js'
import { createVectorRerank, vectorItemsFrom } from '../vector-index.js'
import { resolveLinkedSymbols } from '../link.js'
import { truncate } from '../util/text.js'
import { stepContent, stepStatus, sessionIdOf } from '../util/task-view.js'
import { isTeamTaskId, recheckTeamAnchor, resolveTeamTask, taskVisibleTo, teamIdOf, teamMemoryTaskId } from '../setup/team-task.js'
import { cfgValue } from '../util/config.js'
function toAbs(root, rel) {
  return path.isAbsolute(rel) ? rel : path.join(root, rel)
}

/**
 * this root misses memory layer，put"thisInhow many independent subsIndex"tellModel。
 *
 * parentrootno longer repeatsavesub-itemitemOfinnercontain（`walkDir()` skip built-in store Ofembedsetroot），placewith"inparentrootdownasksub-itemitemOf
 * thing"must querynot reach；replace `root=` againaskOnceisuniquepositivesureOfdownoneSteps。onlyinnothittimecalculate，not inhotpathup。
 */
function nestedIndexNote(root, config) {
  const nested = nestedStoreRoots(root, memoryDirName(config))
  if (!nested.length) return ''
  return (
    `\n\nNote: this root keeps no copy of ${nested.length} nested project(s) — each has its own index. ` +
    'Re-run query_memory with `root: <path>` for the one you want:\n' +
    nested.map((p) => `- ${p}`).join('\n')
  )
}

/**
 * onesegmentresultInmostgoodItemsitemOfcrosslayersortdivide（`rel × layerfirstverify`，And `recallItems` ReturnOf `flat.hint`
 * sameportpath）。onlyUsed fordecidesegmentfallfirstafter，not refAndhitdivide，neitherchangechangeanyItemsitemselfOf score。
 */
function bestHint(hits) {
  let best = 0
  for (const h of hits || []) best = Math.max(best, (h.rel || 0) * (h.prior || 1))
  return best
}

/** bycoverfieldOfuponeversion：onlydisplayoneRow，sideconvenientModeljudgeisnowritereturn；emptyslotnot occupypos。 */
function previousLine(item) {
  if (!item || !item.prev || typeof item.prev !== 'object' || Array.isArray(item.prev)) return ''
  const parts = []
  for (const [key, value] of Object.entries(item.prev)) {
    if (value === undefined || value === null || value === '') continue
    const raw = typeof value === 'string' ? value : JSON.stringify(value)
    const text = raw ? raw.replace(/\s+/g, ' ').trim() : ''
    if (!text) continue
    parts.push(`${key}=${text}`)
  }
  return parts.length ? parts.join('; ').slice(0, 300) : ''
}

/**
 * Explicit `task_id`（thisground id OrHost `task-<n>`）→ thistimescallreturncanSeeOfTaskrecord id。
 *
 * onlyreadpath**not buildanchor**：teamTaskstillnoneanchor，descriptionstillnoneanyTasklevel memory，giveoneRowhintandnoterror，
 * remaininglayeraccording toconstantReturn。team id first passreturnattrValidate（unknown / otherOfteam / softdeleteby `Task not found` Handle），
 * avoidputNot existOfTaskwhenbecomeemptyworkusedomain、puttypoOf id silentswallow。
 * @returns {{taskId: string|null, note: string} | {error: string}}
 */
function resolveTaskScope(store, rawId, exec) {
  const id = String(rawId ?? '').trim()
  if (!id) return { taskId: null, note: '' }
  if (isTeamTaskId(id)) {
    const teamId = teamIdOf(exec)
    const anchor = teamId ? teamMemoryTaskId(teamId, id) : null
    const record = anchor ? store.getTask(anchor) : null
    // anchorcancancompareHostOfDeleteEventactivegetlong（team/task onlytraceaddto lead Session）：haveanchortimealsoreturnqueryOnce，
    // Hostsay not-found（softdelete / replacedoneteam）thenotheragainreadoldmemory。unavailable / no-caller isofflineDowngrade，allowread。
    const resolved = resolveTeamTask(exec, id)
    if (!resolved.ok) {
      // Host RPC Failnot"TaskNot exist"：divideopenreport，ModelonlyknowthatRetryandnotchangewrite id。
      if (resolved.reason === 'error') return { error: `ReadteamTaskFail: ${resolved.error}` }
      if (!record || resolved.reason === 'not-found') {
        const why = resolved.reason === 'unavailable'
          ? 'currentHostnoneteamService；teamTaskonlyinInstalldoneteamPluginOfSessionIncanquery'
          : resolved.reason === 'no-caller'
            ? 'thistimescallnone agent upcontext，NonemethodParseteamTask'
            : 'teamTaskNot existOrnot belong tothisteam'
        return { error: `Task not found: ${id}（${why}）` }
      }
    }
    if (!record) {
      // Servicein、Taskalsoin，buttakenot reachteamtreethenNonemethodMaptoanchor：cannotsay"stillnonememory"（thatisinguess）。
      if (!teamId) return { error: `Task not found: ${id}（Nonemethodsurefixbelong toteamtree：subagents Servicenot canuse，teamTaskNonemethodby id Read）` }
      return { taskId: null, note: `teamTask ${id} stillnoneTasklevel memory（save_lesson with task_id Writeafteronlywill have）` }
    }
    // anchorKeyselfwithteamtree，reasondiscussupmustattrthisteam；crossProcessMerge/manualchangeDatastillcancanlet teamId drift，bynot canSeeHandle。
    if (!taskVisibleTo(record, exec)) return { error: `Task not found: ${id}（teamTaskNot existOrnot belong tothisteam）` }
    return record.archived
      ? { taskId: null, note: `teamTask ${id} alreadyarchive：Tasklevel memorynot refAndcallreturn` }
      : { taskId: anchor, note: '' }
  }
  const record = store.getTask(id)
  if (!record) return { error: `TaskNot exist: ${id}（list_tasks querylookfullpart）` }
  // originalbeginanchor id（team:<root>:task-<n>）alsocanbyExplicitpassintocome：teamanchoronlypairthisteamcanSee。
  if (!taskVisibleTo(record, exec)) {
    return { error: `Task not found: ${id}（teamTaskNot existOrnot belong tothisteam）` }
  }
  // thisItemspathnot viapassHostView：patchOncerepeatcore，HostalreadydeleteOfteamTasknot againReturnoldmemory。
  const check = recheckTeamAnchor(exec, record)
  if (!check.ok && check.reason === 'not-found') {
    return { error: `Task not found: ${id}（teamTaskNot existOrnot belong tothisteam）` }
  }
  if (!check.ok) return { error: `ReadteamTaskFail: ${check.error}` }
  return record.archived
    ? { taskId: null, note: `Taskalreadyarchive: ${id}（first select_task solvearchiveagainread）` }
    : { taskId: id, note: '' }
}

/**
 * Default（Sessionbind）workusedomain。bindalsocancanpassphase：teamanchorbyHostrepeatcoreDowngradebecomeoneRowhint，
 * not blockbreakdocument/itemitemlayerresult；thisgroundTaskaccording toold。bindtoother teamanchor（historyData/manualchange binding）
 * bynot canSeeHandle，cannotborrow"Beforebindpass"continueread。
 * @returns {{taskId: string|null, note: string}}
 */
function resolveBoundTaskScope(store, exec, boundTaskId) {
  if (!boundTaskId) return { taskId: null, note: '' }
  const record = store.getTask(boundTaskId)
  if (!record) return { taskId: null, note: '' }
  if (!taskVisibleTo(record, exec)) {
    return { taskId: null, note: `bindOfTask ${boundTaskId} not belong tothisteam：Tasklevel memorynot refAndcallreturn` }
  }
  if (record.archived) return { taskId: null, note: `Taskalreadyarchive: ${boundTaskId}（first select_task solvearchiveagainread）` }
  const check = recheckTeamAnchor(exec, record)
  if (!check.ok && check.reason === 'not-found') {
    return { taskId: null, note: `teamTask ${boundTaskId} alreadyNot exist：Tasklevel memorynot refAndcallreturn（first select_task surerecognize）` }
  }
  if (!check.ok) {
    return { taskId: null, note: `ReadteamTaskFail: ${check.error}（Tasklevel memorythistimesnot refAndcallreturn）` }
  }
  return { taskId: boundTaskId, note: '' }
}

export function queryMemoryTool(ctx, config) {
  return defineTool({
    name: 'query_memory',
    description:
      'Search project memory (docs, symbols, experience, insights); returns cited sources or insight ids. '
      + 'Use before grepping; update stale entries in place.',
    parameters: {
      query: {
        type: 'string',
        required: true,
        description: 'what to look for',
      },
      root: rootParam(),
      type: {
        type: 'string',
        enum: ['all', 'doc', 'symbol', 'experience', 'insight', 'task'],
        description: 'layer; default all',
      },
      task_id: {
        type: 'string',
        description: 'task id (local or host task-<n>); default: session-bound task',
      },
      limit: {
        type: 'number',
        description: 'max per layer (default 8, max 20)',
      },
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const root = resolveSafeIndexRoot(exec, args.root, config)
      // read path also verify root exists。thisItemsnotcleanliness：OptionalOfvector layer（leanvec）inEmpty store upwillbuild
      // `<root>/.dsh-project-memory/vectors.json`，thuspassed wrongone root（concatwriteError/oldpath）then can
      // inarbitrarycanwritepositioncreatedirectoryandEmpty store，andreportis"No memory matches"——looks like"thisitemitem
      // nonememory"，Usernot willintentrecognizetoselfqueryerrordonegroundside。And index_repo/watch_repo sameguardrail。
      assertIndexRoot(root, args.root || root)
      // emptyQuerynot"fullpart"：recallItems willFilteremptystring，rankEntriesStreaming withimmediatelyReturn
      // entries.slice(0, limit)（arbitraryItemsitem、dividenumber 0），task BranchOf includes('') moreishitallTask。
      if (!String(args.query ?? '').trim()) {
        return 'query must not be empty. Use pm_stats to see what the store contains.'
      }
      const store = new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load()
      const type = args.type || 'all'
      const limit = Math.max(1, Math.min(Number(args.limit) || 8, 20))

      // task level insight OfcanSeeproperty：Explicit task_id priority，OtherwiseuseSessionbind；global levelbeginendcanSee。
      // firstValidate task_id againdecideneednot needtune LLM expandwriteQuery —— typoOf id not thatfirstflowerOnceModelcall。
      // emptywhitestringwaitsameno give：Otherwise"Explicitcoverbind"willputTasklevelcanSeepropertysilentclearempty。
      const sessionId = sessionIdOf(exec)
      const boundTaskId = sessionId && typeof store.getBoundTaskId === 'function' ? store.getBoundTaskId(sessionId) : null
      const explicitTaskId = typeof args.task_id === 'string' ? args.task_id.trim() : ''
      // type='task' ColumnOfisTaskrecord，task_id chooseOfisTasklevel memory（insight/experience layer）；
      // twopersonsametimeoutpresenttimecannotsilentignore task_id —— that timechangebecome"canFail、cannotgenerateeffect"OfdeadParameter。
      if (explicitTaskId && type === 'task') {
        return 'task_id selects task-level memory (insight / experience layers); type:"task" lists task records. Use one or the other (list_tasks shows task records).'
      }
      const taskScope = explicitTaskId ? resolveTaskScope(store, explicitTaskId, exec) : resolveBoundTaskScope(store, exec, boundTaskId)
      if (taskScope.error) return taskScope.error
      // workusedomainhintonlypairquery task insight Oflayerhavemeaning：doc/symbol Querynot thatby"Taskstillnonememory"occupyfirstRow。
      const taskNoteApplies = type === 'all' || type === 'insight' || type === 'experience'
      const scopeNote = taskNoteApplies && taskScope.note ? `${taskScope.note}\n\n` : ''

      const queries = cfgValue(config, 'llmQueryExpansion')
        ? await expandQuery(ctx.llm, args.query, config.expansionCount, { route: resolveRoute(exec, config) })
        : [args.query]
      const globalStore = new GlobalStore(cfgInsight(config).globalFile || defaultGlobalFile()).load()
      const wantMemory = type === 'all' || type === 'doc' || type === 'symbol'
      /** thisrootmemorylayer（doc/symbol）Ofhitnumber：0 andexistsitemIndextime，endtailneedpointpath。 */
      let memHitCount = 0
      const wantInsight = type === 'all' || type === 'insight'
      // Optional vector layer：**not installed/unconfigured thenis null**，thistime recallItems get rerank:null AndpurewordmethodpathperfieldConsistent。
      // onlyaffect experience/insight twolayerOfsort（doc/symbol AndReturnItemsnumberallunchanged）。
      const cfg = cfgEngine(config)
      const rerank = await createVectorRerank({
        storeDir: memoryRootFor(root, config.memoryDir),
        items: vectorItemsFrom(store, globalStore),
        vectorDir: cfg.vectorDir,
        alpha: cfg.vectorAlpha,
      })
      // Once recall coverfullpartlayer：doc/symbol/experience/insight sharedsameoneretrievecoreheart（src/recall.js）。
      const recalled = recallItems({
        store,
        globalStore,
        queries,
        boundTaskId: taskScope.taskId,
        limit,
        rerank,
        layers: [
          ...(wantMemory ? (type === 'symbol' ? ['symbol'] : type === 'doc' ? ['doc'] : ['doc', 'symbol']) : []),
          ...(wantInsight ? ['insight'] : []),
          ...(type === 'all' || type === 'experience' ? ['experience'] : []),
        ],
      })

      const lines = []
      // resultsegmentfirstbymutualclosepropertysort，mostafteragainconcatinto lines（Seedownside sections.sort）。
      const sections = []
      // makeuserecordaccount：retrievehitalsois"byuseto"（activedegree/decayusegetupit，See recordHit）。Queryishotpath
      // （p50 2.6ms），thisInonlychangeMemory + markdirty，**not **forcewrite disk——Injectedpathwillstandimmediatelywrite disk，thisItemspath
      // relydownOnceselfthen save withup。recordaccountFailAbsolutely no effectQueryresult。
      // experiencelayersame origin（kind:'experience' Of insight），placewithtwobucketall mustrecord：`insightId` is insight
      // AdapterwithOfKey，experiencebucketgiveOfisoriginalbeginItemsitem，use `id` fallback。
      for (const layer of ['insight', 'experience']) {
        if (layer === 'insight' && !wantInsight) continue
        if (layer === 'experience' && !(type === 'all' || type === 'experience')) continue
        try {
          const bucket = recalled.layers.find((l) => l.layer === layer)
          recordHit({ store, globalStore, ids: (bucket?.hits || []).map((h) => h.item?.insightId || h.item?.id) })
        } catch {
          /* ignore：accounting is side channel */
        }
      }
      if (wantMemory) {
        // doc/symbol Oforiginalbegin BM25 dividenot candirectlycompare：symbolbodyshort，samewaitmutualclosetimedividewillmorehigh/morelow，
        // useoriginalbegindividesortwillletonelayerputotheronelayerwholebodysqueezedrop。firstby**layerinnermutualpairdivide rel** sort，andin
        // limit≥2 timeeachkeepkeeponeItems，remainingremaindernamequotaagainby rel fill。
        const docHits = recalled.layers.find((l) => l.layer === 'doc')?.hits || []
        const symbolHits = recalled.layers.find((l) => l.layer === 'symbol')?.hits || []
        const byRel = (a, b) => (b.rel || 0) - (a.rel || 0) || (b.weightedScore || 0) - (a.weightedScore || 0)
        const merged = [...docHits, ...symbolHits].sort(byRel)
        const picked = []
        const seenHits = new Set()
        const take = (h) => {
          if (!h || picked.length >= limit) return
          const key = h.item?.id || `${h.item?.type}:${h.item?.title}`
          if (seenHits.has(key)) return
          seenHits.add(key)
          picked.push(h)
        }
        if (limit >= 2) {
          for (const h of [docHits[0], symbolHits[0]].filter(Boolean).sort(byRel)) take(h)
        }
        for (const h of merged) take(h)
        const memHits = picked
        memHitCount = memHits.length
        if (memHits.length) {
          const block = [`## Memory (${type === 'all' ? 'docs + symbols' : type})`]
          for (const { item: e, rel } of memHits) {
            const absSource = e.sourceLine ? `${toAbs(root, e.sourcePath)}:${e.sourceLine}` : toAbs(root, e.sourcePath)
            const score = Math.round((rel || 0) * 100)
            // symbolnone summary：itOfbodythenisoneRowdeclare。missingbodytimereturntotitle，absolutenot ioout `- undefined`。
            const body = e.type === 'symbol' ? (e.text || e.title) : e.summary
            const summaryLine = body ? `\n- ${body}` : ''
            // ItemsitemStateoccupypos（canprovefakeStatemachinefallgroundbeforeconstfor exact）。
            // firststandfield，aftercontinueStatemachinetopostimeonlychangeValue、not changeiooutContract。
            block.push(`### ${e.title} (score: ${score})\n- source: ${absSource}\n- status: ${e.status || 'exact'}${summaryLine}`)
            if (e.type === 'doc') {
              // Readphase solve：chainconnectnot write disk，bycurrentsymbolTablesorttakebefore 5（See src/link.js）
              const refs = resolveLinkedSymbols(store, e, 5).map(
                (s) => `${s.title} @ ${toAbs(root, s.sourcePath)}:${s.sourceLine}`,
              )
              if (refs.length) block.push(`- references: ${refs.join('; ')}`)
            }
          }
          sections.push({ block, best: bestHint(memHits) })
        }
      }
      if (wantInsight) {
        const bucket = recalled.layers.find((l) => l.layer === 'insight')
        if (bucket && bucket.hits.length) {
          const block = ['## Insights (lessons / decisions / procedures)']
          for (const { item: e, rel } of bucket.hits) {
            const scope = e.scope ? `, scope: ${e.scope}` : ''
            const files = e.files && e.files.length ? `\n- files: ${e.files.map((f) => toAbs(root, f)).join(', ')}` : ''
            const conf = typeof e.confidence === 'number' ? `\n- confidence: ${e.confidence}` : ''
            const previous = previousLine(e)
            block.push(
              `### ${e.title} (score: ${Math.round(rel * 100)}, kind: ${e.kind}${scope}, id: ${e.insightId})\n- ${e.summary}${files}${conf}${previous ? `\n- previous: ${previous}` : ''}`,
            )
          }
          sections.push({ block, best: bestHint(bucket.hits) })
        }
      }
      if (type === 'all' || type === 'experience') {
        const expBucket = recalled.layers.find((l) => l.layer === 'experience')
        if (expBucket && expBucket.hits.length) {
          const block = ['## Experience (past problems -> solutions)']
          for (const { item: e, rel } of expBucket.hits) {
            // statisticsonestorageafterexperienceItemsitemthenis insight：Importtime source_file fallin files[0]，newwriteOfalsogosameplace。
            const src = e.sourceFile || (Array.isArray(e.files) ? e.files[0] : '')
            const source = src ? ` (source: ${toAbs(root, src)})` : ''
            // `problem`/`solution` onlyis v0.4 Offieldshape：`save_lesson` write kind:'experience'
            // timenonethisTwoParameter（bodyin fix/choice/body In），directlyusewillrenderout `undefined`。
            const problem = e.problem || e.title || '(untitled)'
            const solution = e.solution || e.fix || e.choice || e.body || '(no text)'
            block.push(
              `### Problem: ${problem} (score: ${Math.round(rel * 100)}, id: ${e.id})\n- solution: ${solution}${source}\n- updated: ${e.updatedAt}`,
            )
          }
          sections.push({ block, best: bestHint(expBucket.hits) })
        }
      }

      // segmentfallorderbymutualcloseproperty，andnotwritedeadOf docs priority：retrievealreadyviagiveoutcrosslayer hint（rel × layerfirstverify），
      // queueversionaccording toitcome。OtherwisequeryoneItemsclearsureOfmemorytime，NonecloseOflongdocumentwillqueueinmostbefore、positivesureanswercaseburyinfewthousandChars
      // after——Modelverycancanrootthisno readto。sort stable，samedividekeephold memory → insight → experience。
      sections.sort((a, b) => b.best - a.best)
      for (const s of sections) for (const line of s.block) lines.push(line)

      // TaskBridge: type:'task' specialdoorqueryTaskrecord；type:'all' tailattachoneRowTaskcalculatenumberhint
      const tasks = store.tasks || []
      if (type === 'task') {
        const q = (queries[0] || '').toLowerCase()
        const matched = tasks
          .filter((t) => {
            const title = String(t.title || '').toLowerCase()
            const steps = Array.isArray(t.steps) ? t.steps : []
            const files = Array.isArray(t.files) ? t.files : []
            return !t.archived && (
              title.includes(q)
              || steps.some((s) => stepContent(s).toLowerCase().includes(q))
              || files.some((f) => String(f).toLowerCase().includes(q))
            )
          })
          .slice(0, limit)
        if (!matched.length) {
          return `Taskrecord: 0 setMatch "${args.query}"（list_tasks querylookfullpart，select_task continuedo）`
        }
        for (const t of matched) {
          const steps = Array.isArray(t.steps) ? t.steps : []
          const files = Array.isArray(t.files) ? t.files : []
          const done = steps.filter((s) => stepStatus(s) === 'completed').length
          const total = steps.length
          const stepsText = steps.length
            ? steps.map((s) => `- [${stepStatus(s) === 'completed' ? 'x' : stepStatus(s) === 'in_progress' ? '*' : ' '}] ${stepContent(s)}`).join('\n')
            : '（NoneStepsstep）'
          const filesText = files.slice(0, 8).join(', ')
          lines.push(`### ${t.title} (${done}/${total} Complete)\n${stepsText}\n- Files: ${filesText || 'None'}`)
        }
        return truncate(lines.join('\n\n'), config.maxOutputChars)
      }
      if (type === 'all' && tasks.length) {
        lines.push(`Taskrecord: ${tasks.length} set（list_tasks querylook，select_task continuedo）`)
      }

      if (!lines.length) {
        const overview = storeOverview(store)
        const hint =
          type === 'experience'
            ? 'Note a fix with remember so it can be recalled next time.'
            : type === 'insight'
              ? 'Save a lesson / decision / procedure with save_lesson so it can be recalled next time.'
              : type === 'all'
                ? 'Index it first with index_repo / index_doc, or note a fix with remember or save_lesson.'
                : 'Index it first with index_repo / index_doc.'
        const tail =
          overview.files === 0
            ? '. The store has never been indexed.'
            : overview.latest
              ? `, last indexed at ${overview.latest}. Use pm_stats to see what the store contains.`
              : '. Use pm_stats to see what the store contains.'
        const nestedNote = wantMemory && memHitCount === 0 ? nestedIndexNote(root, config) : ''
        return (
          scopeNote +
          `No memory matches for "${args.query}" in ${root}. ${hint}\n` +
          `Store overview: ${overview.files} files indexed, ${overview.entries} entries, ${overview.experience} experience notes${tail}${nestedNote}`
        )
      }
      // hintplace in**mostbefore**：`truncate()` screenshotOfistail，and insight/procedure classItemsitemSingleItemsthen canto 600+
      // Chars，putendtailwillbywholesegmentscreenshotdrop（Measured 8000 Charsbudgetdownmustbyscreenshot）。
      // keepkeepoldOf no-doc-hit prefix（containsempty nestedNote timeOfTworeplaceRow），avoidoldcalliooutbyNonepredicatechangewrite。
      const nestedNote = wantMemory && memHitCount === 0 ? nestedIndexNote(root, config).trimStart() + '\n\n' : ''
      return truncate(scopeNote + nestedNote + lines.join('\n\n'), config.maxOutputChars)
    },
  })
}
