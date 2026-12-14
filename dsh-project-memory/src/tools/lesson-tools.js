import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, persistenceNote, rootParam } from './output.js'
import { openProjectContext } from './context.js'
import { normalizeCitationFiles } from '../util/fs.js'
import { truncate } from '../util/text.js'
import { saveInsight, containsSecretFields, defaultGlobalFile, GlobalStore } from '../insight-store.js'
import { ensureGlobalInit } from '../global-seed.js'
import { INSIGHT_KINDS, INSIGHT_SCOPES } from '../insight-store.js'
import { sessionIdOf } from '../util/task-view.js'
import { ensureTeamTaskRecord, isTeamTaskId, memoryTaskIdFor, recheckTeamAnchor, resolveTeamTask, taskVisibility, teamIdOf } from '../setup/team-task.js'
import { createVectorRerank, vectorItemsFrom } from '../vector-index.js'
import { createWriteCosine } from '../auto-inject.js'

export function lessonTool(config) {
  const kindDesc = 'lesson | decision | procedure | experience; default lesson.'
  const scopeDesc = 'task | project | global; default: bound task, else project.'
  return defineTool({
    name: 'save_lesson',
    description:
      'Save one insight (lesson / decision / procedure / experience); pass an existing `id` to update '
      + 'in place. Details: project-memory skill.',
    parameters: {
      id: { type: 'string', description: 'existing entry id (in-place update)' },
      title: { type: 'string', description: 'one-line title' },
      kind: { type: 'string', enum: INSIGHT_KINDS, description: kindDesc },
      scope: { type: 'string', enum: INSIGHT_SCOPES, description: scopeDesc },
      pattern: { type: 'string', description: 'error pattern' },
      fix: { type: 'string', description: 'corrected practice' },
      choice: { type: 'string', description: 'what was chosen' },
      reason: { type: 'string', description: 'why' },
      steps: { type: 'array', items: { type: 'string' }, description: 'ordered steps' },
      trigger: {
        type: 'object',
        additionalProperties: false,
        properties: {
          when: {
            type: 'object',
            additionalProperties: false,
            properties: {
              ops: { type: 'array', items: { type: 'string' }, description: 'action names (see project-memory skill)' },
              writes: { type: 'array', items: { type: 'string' }, description: 'project-relative paths; `*` wildcards allowed' },
              intents: { type: 'array', items: { type: 'string' }, description: 'intent words (see project-memory skill)' },
            },
          },
          guard: {
            type: 'object',
            additionalProperties: false,
            properties: {
              paths: { type: 'array', items: { type: 'string' } },
              not_paths: { type: 'array', items: { type: 'string' } },
              hosts: { type: 'array', items: { type: 'string' } },
              tags: { type: 'array', items: { type: 'string' } },
            },
            description: 'narrowing conditions: all must hold.',
          },
          prevents: { type: 'string', description: 'what breaks without this entry' },
          // old field：historyItemsitemAndold calls may still bring them，keep shape but not description budget。
          keywords: { type: 'array', items: { type: 'string' } },
          symbols: { type: 'array', items: { type: 'string' } },
          actions: { type: 'array', items: { type: 'string' } },
          paths: { type: 'array', items: { type: 'string' } },
          scope: { type: 'array', items: { type: 'string' } },
        },
        description: 'injects before acting when matched; when is the only trigger surface.',
      },
      task_id: { type: 'string', description: 'target task id (local, or host team task-<n>)' },
      files: { type: 'array', items: { type: 'string' }, description: 'related files (project-relative)' },
      symbols: { type: 'array', items: { type: 'string' }, description: 'related symbols' },
      confidence: { type: 'number', description: '0..1' },
      root: rootParam(),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const { root, memoryDir, store, cfg } = openProjectContext(exec, args, config)
      // Writephaseconstraint：files only collect project internal relative paths（schema long agothispromise，PreviouslynoneValidate）。
      const citationFiles = normalizeCitationFiles(args.files, root)
      const raw = {
        id: args.id,
        title: args.title,
        kind: args.kind,
        pattern: args.pattern,
        fix: args.fix,
        choice: args.choice,
        reason: args.reason,
        steps: args.steps,
        trigger: args.trigger,
        files: citationFiles.files,
        symbols: args.symbols,
        confidence: args.confidence,
      }
      // innercontainAndciphertextValidateplace in"lazybuildteamanchor"ofbefore：byrejectOfWritenot thatinTasktreeInkeepdownno personwrittenOfemptyanchor。
      // use saveInsight sameone containsSecretFields criteriapre-check（itinnerpartstillwillagainqueryOnce，defense）。
      if (!args.id && !raw.title && !raw.pattern && !raw.choice) {
        return truncate(JSON.stringify({ success: false, error: 'needneed title / pattern / choice ofone（Orgive id doin placeUpgrade）' }), config.maxOutputChars || 8000)
      }
      const secretField = containsSecretFields(raw)
      if (secretField) {
        // keepholdAnd saveInsight rejecttimesameItemsiooutshape（`Failed: …`），otherletpre-checkchangechangeoldcallOfcanParseproperty。
        return truncate(`Failed: innercontaindoubtsimilarPackagecontainsKey/token/private keyformData（field: ${secretField}），alreadyrejectWrite`, config.maxOutputChars || 8000)
      }
      // onlynewbuildonlypatchDefault kind；with id Ofin placeUpgrademust“onlycoverpassdoneOffield”，
      // OtherwiseOncechange fix/reason willput Decision/procedure silentDowngradebecome lesson。
      if (!args.id && !INSIGHT_KINDS.includes(raw.kind)) raw.kind = 'lesson'

      const sid = sessionIdOf(exec)
      const now = new Date().toISOString()
      const boundTaskId = sid ? store.getBoundTaskId(sid) : undefined
      // emptywhite task_id waitsameno give：Otherwiseitwillbywhenbecomecombinemethod id onepathgoto"TaskNot exist"，Orperson（readpath）
      // putSessionbindtopdrop。Task id Ofshapeis tsk_… / task-<n> / team:…，allDoes not containemptywhite。
      const explicitTaskId = typeof args.task_id === 'string' ? args.task_id.trim() : args.task_id
      // teamtreeonlyParseOnce：downsurfaceOfstandardenterjudge、by id UpgradeAndcrossTaskdedupsharedsamecanSeeproperty。
      const taskVisible = taskVisibility(exec)
      let taskId = explicitTaskId || boundTaskId
      let anchorNote = ''
      // thistimescallisnoalreadyviaaskpassHostthisteamTaskstillinnot in：team id OfParse/lazybuildthisbodywillaskOnce，
      // originalbeginanchor id AndSessionbindthistwoItemspathno askpass，aftersurfacestatisticsonepatchOncerepeatcore。
      let hostChecked = false
      // teamTask id（task-<n>）notthisgroundTask id：alreadyhaveanchorthenrepeatuse，nonethenbyHostView**lazybuild**。
      // Explicit task_id thisbodyalreadyviaTablereachdone"needwritethisItemsTask"，not againrequirefirst select_task —— queuefriend claim after
      // directlybyHost id write，lead alsocanbysameone id read（readpathSee query_memory Of task_id）。
      // only"surerealneedwriteTasklevel"timeonlyParse/buildanchor：Explicit project/global Orwith id Ofin placeUpgradedont touchTasktree，
      // OtherwiseOnce project WritewillsmoothmanualbuildoutoneItemsno personwriteOfTaskrecord。
      const wantsTaskScope = !args.id && (!args.scope || args.scope === 'task')
      if (taskId && wantsTaskScope && isTeamTaskId(taskId)) {
        const teamId = teamIdOf(exec)
        const existing = memoryTaskIdFor(store, taskId, teamId)
        if (existing !== taskId) {
          // anchorcancancompareHostOfDeleteEventactivegetlong（team/task onlytraceaddto lead Session）：softdelete / replacedoneteamtime
          // cannotagaintowardsoldanchorwrite。unavailable / no-caller isofflineDowngrade，allowcontinueusealreadyhaveanchor。
          const resolved = resolveTeamTask(exec, taskId)
          hostChecked = true
          if (!resolved.ok && resolved.reason === 'not-found') {
            return truncate(JSON.stringify({ success: false, error: `Task not found: ${taskId}（teamTaskNot existOrnot belong tothisteam）` }), config.maxOutputChars || 8000)
          }
          taskId = existing
        } else {
          const resolved = resolveTeamTask(exec, taskId)
          hostChecked = true
          if (!resolved.ok) {
            // Host RPC Failnot"TaskNot exist"：divideopenreport，ModelonlyknowthatRetryandnotchangewrite id。
            if (resolved.reason === 'error') {
              return truncate(JSON.stringify({ success: false, error: `ReadteamTaskFail: ${resolved.error}` }), config.maxOutputChars || 8000)
            }
            const why = resolved.reason === 'unavailable'
              ? 'currentHostnoneteamService；teamTaskonlyinInstalldoneteamPluginOfSessionIncanwrite'
              : resolved.reason === 'no-caller'
                ? 'thistimescallnone agent upcontext，NonemethodParseteamTask'
                : 'teamTaskNot existOrnot belong tothisteam'
            return truncate(JSON.stringify({ success: false, error: `Task not found: ${taskId}（${why}）` }), config.maxOutputChars || 8000)
          }
          // teamTaskcompilenumberonlyinteaminnerunique：takenot reachteamtreethenreject，otherwriteoutcancanstringplatformOfanchor。
          if (!teamId) {
            return truncate(JSON.stringify({
              success: false,
              error: `Task not found: ${taskId}（Nonemethodsurefixbelong toteamtree：subagents Servicenot canuse，teamTaskNonemethodWrite）`,
            }), config.maxOutputChars || 8000)
          }
          const ensured = ensureTeamTaskRecord(store, resolved.view, { teamId, root, sid, now })
          taskId = ensured.task.id
          anchorNote = '；alreadynewbuildteamTaskmemoryanchor（notbindSession）'
          // dedupifputItemsitemandto project / otherOfTask，thisItemsanchorwillwithempty insights write disk。not delete：itisHostTaskOf
          // mirrorlike（select_task alsowillbuild），andby id deletediskcancanerrordeleteConcurrencyProcessjustwriteintosameanchorOfItemsitem；
          // iooutsideonlyin created andfallintothisTasktimeonlysay"alreadynewbuild"，not willdeceiveModel。
        }
      }

      // TasklevelWriteOfstandardenter：canSeepropertypairallSource（Explicit id / originalbeginanchor / Sessionbind）Consistent；
      // originalbeginanchorAndbindnot viapassHostView，stillneedpatchOnceHostrepeatcore——DeleteEventnot onedefinitely reacheachProcess。
      // archiveguard saveInsight Inalsowillquery，butthatIngetOfisParseafterOfanchorKey（team:…）；paircallsideneedreport
      // itpassintocomeOf id，ModelonlyknowthatsolvearchivewhichoneItems。
      if (!args.id && wantsTaskScope && taskId) {
        const target = store.getTask(taskId)
        if (target && !taskVisible(target)) {
          return truncate(JSON.stringify({
            success: false,
            error: `Task not found: ${explicitTaskId || taskId}（teamTaskNot existOrnot belong tothisteam）`,
          }), config.maxOutputChars || 8000)
        }
        if (target && !hostChecked) {
          const check = recheckTeamAnchor(exec, target)
          if (!check.ok && check.reason === 'not-found') {
            return truncate(JSON.stringify({
              success: false,
              error: `Task not found: ${explicitTaskId || taskId}（teamTaskNot existOrnot belong tothisteam）`,
            }), config.maxOutputChars || 8000)
          }
          if (!check.ok) {
            return truncate(JSON.stringify({ success: false, error: `ReadteamTaskFail: ${check.error}` }), config.maxOutputChars || 8000)
          }
        }
        if (target && target.archived) {
          // And saveInsight / ciphertextpre-checksameItemsFailshape：`Failed:`，otherletarchivehintchangebecomeotheronekindcanParseproperty。
          return truncate(`Failed: Taskalreadyarchive: ${explicitTaskId || taskId}（first select_task solvearchiveagainWrite）`, config.maxOutputChars || 8000)
        }
      }

      let scope = args.scope
      if (!scope) scope = taskId ? 'task' : 'project'
      if (!args.id && scope === 'task' && !taskId) {
        return truncate(JSON.stringify({ success: false, error: 'task levelWriteneedneed task_id（Orfirst select_task bindSession）' }), config.maxOutputChars || 8000)
      }

      ensureGlobalInit(config) // idempotent ensure global file structure ready
      const globalStore = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()

      // Optional vector layer：**not installed/unconfigured thenis null**，thistime saveInsight perfieldfall backoriginalcomeOfpurewordmethodRowfor。
      // in placeUpgrade（givedone id）not needneedcomparepair，skippassitcanwithsavedropOnceModelLoad（~118ms / ~120MB）。
      let cosine = null
      if (!args.id) {
        cosine = await createWriteCosine(config, { storeDir: memoryDir, items: vectorItemsFrom(store, globalStore) })
      }

      let result
      // in placeUpgradeby id findItemsitem、crossTaskdedupscanTaskpool，all mustpasssamewayteamcanSeeproperty：other teamOfprivateItemsitem
      // alreadycannotbythisItemsWritechangewrite，alsocannotin hint Inbyreturnshowoutcome。
      store.commit((s) => {
        result = saveInsight({ store: s, globalStore, raw, scope, taskId, cfg, source: 'agent', cosine, taskVisible })
        return result
      })
      // global changemore（global scope straightwriteOr project selfmovepromote）Singleuniquewrite disk
      globalStore.commit()
      if (!result) result = { ok: false, error: 'WritenotComplete' }
      const body = result.ok
        ? `Saved insight ${result.id} [scope=${result.scope || scope}] action=${result.action}${result.hint ? ` — ${result.hint}` : ''}`
        : `Failed: ${result.error}`
      // discardmustsayoutcome：silentfewfewRowrefuse，thingafteronlycanrelyAuditsendpresent"querynot reach"。
      const note = citationFiles.dropped.length
        ? `\n（${citationFiles.dropped.length} items files alreadynotitemiteminnermutualpairpathalsonotitemiteminnerAbsolutepath，alreadydiscard：${citationFiles.dropped.slice(0, 3).join(', ')}${citationFiles.dropped.length > 3 ? ' …' : ''}）`
        : ''
      // onlyinWritesurerealfallintothisItemsTasktimeonlyreportbuildanchor：Key/ValidateFail、OrdedupputItemsitemandto project /
      // otherOfTasktime，say"alreadynewbuildanchor"willletModelwithforTasklevel memoryalreadyviawritegood（realboundarynone）。
      const anchorSuffix = result.ok && result.action === 'created' && result.taskId === taskId ? anchorNote : ''
      return truncate(body + anchorSuffix + note + persistenceNote(store, globalStore), config.maxOutputChars || 8000)
    },
  })
}
