import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, rootParam } from './output.js'
import { openProjectContext } from './context.js'
import { truncate } from '../util/text.js'
import { sessionIdOf, sortTasksByRecency, stepProgress, timeAgo } from '../util/task-view.js'
import { genTaskId, adoptStepsToSession, shouldAdoptToHost } from '../setup/taskbridge.js'
import { hash8 } from '../util/hash.js'
import { ensureTeamTaskRecord, isTeamTaskId, memoryTaskIdFor, recheckTeamAnchor, resolveTeamTask, taskVisibility, taskVisibleTo, teamIdOf } from '../setup/team-task.js'
import { fireReflect } from '../reflection-pipeline.js'
import { resolveRoute } from '../llm-route.js'

function summaryOf(task) {
  const { done, total } = stepProgress(task)
  const files = (task.files || []).length
  const mark = task.archived ? ' [archive]' : ''
  const team = task.teamTaskId
    ? `（teamTask ${task.teamTaskId}${task.teamTaskStatus ? ` · ${task.teamTaskStatus}` : ''}）`
    : ''
  const progress = total || !task.teamTaskId ? `${done}/${total} Complete` : 'SeeHostteamTaskboard'
  return `### ${task.title}${mark}${team}\n- progress: ${progress}`
    + `\n- Files: ${files} items`
    + `\n- last activity: ${timeAgo(task.lastActiveAt || task.updatedAt)}`
}

export function listTasksTool(config) {
  return defineTool({
    name: 'list_tasks',
    description:
      'List this project\'s task records (archived included). Look here first in a new or resumed session, then select_task to pick one.',
    parameters: {
      root: rootParam(),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const { store } = openProjectContext(exec, args, config)
      // teamanchoronlypairbelong toteamcanSee：ColumnTablealsoisModelreadTaskOfentry，cannotputother teamOfprivateTasktitlewithoutgo。
      const visible = taskVisibility(exec)
      const tasks = sortTasksByRecency(store.getTasks().filter(visible))
      if (!tasks.length) {
        return 'Taskrecord: 0 set（firstdooneStepsrebuild clearSingle，Oruse select_task newbuild）'
      }
      const lines = ['## Taskrecord']
      for (const task of tasks) lines.push(summaryOf(task))
      lines.push(`\nTaskrecord: ${tasks.length} set（list_tasks querylook，select_task continuedo/cutreplace）`)
      return truncate(lines.join('\n\n'), config.maxOutputChars)
    },
  })
}

export function selectTaskTool(config, host) {
  return defineTool({
    name: 'select_task',
    description:
      'Bind the session to a task (its todo list and files read afterwards sync into it). Exact taskId '
      + '(local id, or a host team task `task-<n>` that shares task-scoped memory with teammates), '
      + 'or an exact title match (creates one if absent); returns the task card used to rebuild the checklist.',
    parameters: {
      taskId: { type: 'string', description: 'exact task id' },
      title: { type: 'string', description: 'exact title; creates if absent' },
      root: rootParam(),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const { root, store } = openProjectContext(exec, args, config)
      const sid = sessionIdOf(exec)
      const now = new Date().toISOString()
      const error = (msg) => truncate(JSON.stringify({ success: false, error: msg }), config.maxOutputChars)
      const prevBound = sid ? store.getBoundTaskId(sid) : undefined

      if (!args.taskId && !args.title) {
        return error('needneed taskId Or title（first list_tasks；notbindSessionoutpresent todo timewillselfmovenewbuildTask）')
      }

      let task = null
      let hint = ''
      // ConflictalertonlyinbindtimebyHostViewcalculateoutcome，not write disk（See setup/team-task.js OfModulecomment）。
      let teamWarnings = null
      if (args.taskId) {
        if (isTeamTaskId(args.taskId)) {
          const resolved = resolveTeamTask(exec, args.taskId)
          if (!resolved.ok) {
            if (resolved.reason === 'error') return error(`ReadteamTaskFail: ${resolved.error}`)
            if (resolved.reason === 'unavailable') {
              return error(`Task not found: ${args.taskId}（currentHostnoneteamService；teamTaskonlyinInstalldoneteamPluginOfSessionIncanbind）`)
            }
            if (resolved.reason === 'no-caller') {
              return error(`Task not found: ${args.taskId}（thistimescallnone agent upcontext，NonemethodParseteamTask；pleaseinHost agent OfToolcallInExecute）`)
            }
            return error(`Task not found: ${args.taskId}（teamTaskNot existOrnot belong tothisteam）`)
          }
          // teamTask id isteaminnercompilenumber，anchorKeymustwithupteamtree；takenot reachrootSessionthenreject，
          // OtherwisesameoneitemitemInTwoteamOf task-2 willsharedoneItemsmemory。
          const teamId = teamIdOf(exec)
          if (!teamId) {
            return error(`Task not found: ${args.taskId}（Nonemethodsurefixbelong toteamtree：subagents Servicenot canuse，teamTaskNonemethodbind）`)
          }
          const ensured = ensureTeamTaskRecord(store, resolved.view, { teamId, root, sid, now })
          task = ensured.task
          teamWarnings = Array.isArray(resolved.view.writeScopeWarnings)
            ? resolved.view.writeScopeWarnings.filter((w) => typeof w === 'string')
            : []
          // teamTaskOfmemoryKeyiscommonshareOf：lead writeOfTasklevelexperience，queuefriend claim after select_task same id then canreadto。
          hint = ensured.created ? 'alreadycloselinkteamTask（newbuildcommonsharememoryanchor）' : 'alreadycloselinkteamTask（alongusealreadyhaveTaskmemory）'
        } else {
          task = store.getTask(args.taskId)
          // originalbeginanchor id（select_task returngiveModelOfthatitemsmemoryTask id）alsocancanbyExplicitpassreturncome：
          // other teamanchorbyfindnot reachHandle，cannotrelyguess id putSessionbindtootherpersonOfprivatememoryup。
          if (!task || !taskVisibleTo(task, exec)) return error(`Task not found: ${args.taskId}`)
          // thisItemspathnot viapassHostView，bind/continuedobeforepatchOncerepeatcore：HostalreadydeleteOfTasknot againbindintoSession。
          const check = recheckTeamAnchor(exec, task)
          if (!check.ok && check.reason === 'not-found') {
            return error(`Task not found: ${args.taskId}（teamTaskNot existOrnot belong tothisteam）`)
          }
          if (!check.ok) return error(`ReadteamTaskFail: ${check.error}`)
        }
        if (task.archived) {
          task.archived = false
          // traceaddandnotcover：teamTaskBranchalreadyviawritedoneoneItems hint，otherputitrushdrop。
          hint = hint ? `${hint}；alreadysolvearchive` : 'alreadysolvearchive'
        }
        if (args.title && args.title !== task.title) {
          task.title = args.title // rename（auto title may have instruction prefix，can clean up when continuing）
          hint = (hint ? hint + '；' : '') + `alreadychangename「${args.title}」`
        }
      } else {
        const matchVisible = taskVisibility(exec)
        const matches = store.getTasks().filter((t) => t.title === args.title && matchVisible(t))
        if (matches.length > 1) {
          const candidates = matches.map((t) => ({ taskId: t.id, title: t.title, updatedAt: t.updatedAt, archived: t.archived }))
          return truncate(JSON.stringify({ success: false, error: 'multiplesamenameTask', candidates }), config.maxOutputChars)
        }
        if (matches.length === 1) {
          task = matches[0]
          const check = recheckTeamAnchor(exec, task)
          if (!check.ok && check.reason === 'not-found') {
            return error(`Task not found: ${task.id}（teamTaskNot existOrnot belong tothisteam）`)
          }
          if (!check.ok) return error(`ReadteamTaskFail: ${check.error}`)
          if (task.archived) {
            task.archived = false
            hint = 'alreadysolvearchive'
          }
        } else {
          task = {
            id: genTaskId(root, args.title),
            projectHash: hash8(root),
            projectRoot: root,
            title: args.title,
            steps: null,
            files: [],
            archived: false,
            lastSessionId: sid,
            createdAt: now,
            updatedAt: now,
            lastActiveAt: now,
          }
          store.addTask(task)
          hint = 'alreadynewbuildTask'
        }
      }

      if (sid) {
        store.setBinding(sid, task.id)
        hint = (hint ? hint + '；' : '') + 'alreadybindthisSession'
      } else {
        hint = (hint ? hint + '；' : '') + '（takenot reachSession id，notcanholdlongbind）'
      }
      task.updatedAt = now
      task.lastActiveAt = now
      if (sid) task.lastSessionId = sid
      // solvearchive / changename / pokeactivemovetimeallisdirectlychange task：not markdirtyrule save() earlyreturn，tasks.json not write disk。
      store.markTasksDirty()
      store.save()

      // reversetowardconnectmanage：bindSuccessafter，putTaskStepssteppushbecomeHost todo/write（dsh clearSinglefollowwithmepluralOfTask）。
      // teamTaskanchoronlydomemoryworkusedomain：not pushclearSingle —— queuefriendselfOf todo not thatbyoneemptyOfthisgroundanchorcleardrop。
      if (shouldAdoptToHost(config) && !task.teamTaskId) {
        adoptStepsToSession(exec?.agent?.session || exec?.ctx?.session, task, { force: true })
      }

      // reflectionhookitem：switch away oldTasktimeAsyncreceivecut（Defaultclose，zerobecomethis；Failonlyrecordlog）
      if (prevBound && prevBound !== task.id) {
        fireReflect(config, host, root, prevBound, 'switch-away', resolveRoute(exec, config))
      }

      const card = {
        taskId: task.id,
        title: task.title,
        steps: task.steps,
        files: task.files,
        insights: task.insights || [], // v0.5：task level lessons/decisions/procedures
        // teamTaskOfidentityAnd advisory writeworkusedomain：Modelevidencethisjudge"thisItemsexperiencereturnwhichitemsteamTask"Andisnomoreboundary。
        ...(task.teamTaskId ? {
          team: {
            id: task.teamTaskId,
            status: task.teamTaskStatus || null,
            owner: task.teamOwnerName || null,
            writeScopes: task.teamWriteScopes || [],
            warnings: teamWarnings || [],
          },
        } : {}),
        // teamanchornot absorbreceiveStepsstep（See taskbridge Of todo/write），otheragainletitbythisgroundTaskOfsidestylerebuildclearSingle。
        hint: task.teamTaskId
          ? `${hint}；teamTaskonlycommonshareTasklevel memory，StepssteppleaseuseHostteamTaskboardmaintain`
          : `${hint}；pleaseevidencethisuse todo_write rebuildthisSessionclearSingle`,
        ...(store.lastSaveOk === false ? { persisted: false, warning: 'Memoryalreadybind，but tasks.json notwrite disk（Permission/Disk/Lock）；exitbeforewillRetry。' } : {}),
      }
      return truncate(JSON.stringify(card), config.maxOutputChars)
    },
  })
}

export function showTaskPanelTool(config) {
  return defineTool({
    name: 'show_task_panel',
    description: 'Open the task panel in the UI.',
    parameters: {},
    output: TEXT_OUTPUT,
    async execute() {
      // openpanelOfActionin**client**：thisToolnameby src/client/ShowTaskPanelNode.tsx recognizecollar，
      // resultnodeonerenderthenbybrowsesidetune `taskUIStore.open()`。
      //
      // HostProcessnonetouchtouchpanelStateOfchannel —— panelOf closed/minimized isbrowseside UI store，
      // and `ToolRunContext` only `deferContext()` / `concludeTurn()` Twoselfhavebecomemember
      // （packages/core/tools/src/index.ts:418），**none `ctx`**。old implementationread `exec.ctx` again
      // `emit('dsh:task-panel:show')`，thuseachtimesallReturn「Nonemethodgetupcontext」，panelfromnotOpenpass。
      return 'alreadyRequestOpenTaskpanel。'
    },
  })
}

export function archiveTaskTool(config, host) {
  return defineTool({
    name: 'archive_task',
    description: 'Archive a task (restore by selecting it again).',
    parameters: {
      taskId: { type: 'string', required: true, description: 'task id' },
      root: rootParam(),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const { root, store } = openProjectContext(exec, args, config)
      const task = store.getTask(memoryTaskIdFor(store, args.taskId, teamIdOf(exec)))
      if (!task || !taskVisibleTo(task, exec)) return truncate(JSON.stringify({ success: false, error: 'Task not found' }), config.maxOutputChars)
      if (task.archived) return truncate(JSON.stringify({ success: false, error: 'Already archived' }), config.maxOutputChars)
      task.archived = true
      task.updatedAt = new Date().toISOString()
      // archive = Stopcontinuedo：bindmustinsameTransactionIncleardrop，OtherwisethisSession（AndotherOfSession）downOnce
      // InjectedstillwillgetthissheetarchiveTaskcard，task level insights alsocontinuecanSee；downOnce load Of
      // _pruneBindings() willselfheal，butUseralreadyviainmidintervalfewStepsseedoneErrorState。
      store.removeBindingsForTask(task.id)
      store.markTasksDirty()
      store.save()
      // reflectionhookitem：archiveimmediatelyreceivecutmostendlesson（Defaultclose）
      fireReflect(config, host, root, args.taskId, 'archive', resolveRoute(exec, config))
      return truncate(JSON.stringify({
        success: true,
        archived: true,
        hint: 'alreadyarchive，select_task canRestore',
        ...(store.lastSaveOk === false ? { persisted: false, warning: 'Memoryalreadyarchive，but tasks.json notwrite disk（Permission/Disk/Lock）；exitbeforewillRetry。' } : {}),
      }), config.maxOutputChars)
    },
  })
}
