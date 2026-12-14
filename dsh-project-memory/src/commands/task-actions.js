// /task <verb> <taskId> UserCommand：Task Panel cardAction（not viaModel）。
//   switch  <taskId>  — bind currentSessionto thatTask（auto unarchive），equivalent select_task(taskId)
//   archive <taskId>  — archivethatTask
// ReturnValueAnd /tasks samesnapshottextthis（contains JSON payload），panelParseafter immediatelytimeRefresh，Noneneed run againOnce /tasks。
import { taskStoreFor, projectRootFor, NO_PROJECT_ROOT_NOTE, adoptStepsToSession, shouldAdoptToHost } from '../setup/taskbridge.js'
import { renderTaskSnapshot, buildTaskPayload } from './tasks.js'
import { fireReflect } from '../reflection-pipeline.js'
import { resolveRoute } from '../llm-route.js'
import { fencedJson, invocationContext } from './invocation.js'
import { recheckTeamAnchor, taskVisibility, taskVisibleTo } from '../setup/team-task.js'
import { STEP_STATUSES, sortTasksByRecency, stepContent, stepProgress, stepStatus } from '../util/task-view.js'

/**
 * teamTaskOfStepsstepnotthisgroundData：anchoronlystoreTasklevel memory，Stepsstepbelong toHostteamTaskboard。
 * panelOfSingleStepsedit/wholecopyreturnwriteallgothisInreject，avoidputcertainitemsbecomememberOfclearSinglewriteintocommonshareanchor。
 */
function teamStepsError(task) {
  return { kind: 'error', text: `[task] 「${task.title}」isteamTask：StepsstepbyHostteamTaskboardmaintain，memoryanchoronlystoreTasklevel memory` }
}

function describeTask(t) {
  const { done, total } = stepProgress(t)
  return `「${t.title}」（Stepsstep ${done}/${total}）`
}

/**
 * raw godropbefore n itemsemptywhitedivideseparate token afterOf**originalbeginremainingremaindertextthis**（keepkeepinnerpartemptywhiteAndrefnumber）。
 * oldwritemethod `raw.split(/\s+/).slice(n).join(' ')` willputtitle/JSON InOfconnectcontinuespacecompressbecomeone，
 * `/tasks rename <id> "a  b"` thuschangenamebecome "a b"。
 */
function restAfter(raw, n) {
  let i = 0
  let seen = 0
  while (i < raw.length && seen < n) {
    while (i < raw.length && /\s/.test(raw[i])) i++
    if (i >= raw.length) break
    while (i < raw.length && !/\s/.test(raw[i])) i++
    seen++
  }
  return raw.slice(i).replace(/^\s+/, '')
}

function withTaskSnapshot(config, cwd, sid, store, note, exec = null) {
  // snapshotwillwriteintoSessionhistory：teamanchorKeep onlythisSessioncanSeeOfthatsome（And /tasks samecriteria）。
  const visible = exec ? taskVisibility(exec) : null
  const tasks = visible ? store.getTasks().filter(visible) : store.getTasks()
  const active = sortTasksByRecency(tasks.filter((t) => !t.archived))
  const archived = tasks.length - active.length
  const boundId = sid ? store.getBoundTaskId(sid) : null
  const root = projectRootFor(cwd, config)
  const human = `itemitem ${root}\n${note}\nTask: ${active.length} set${archived ? `（returnarchive ${archived}）` : ''}`
    + (store.lastSaveOk === false ? '\n⚠ tasks.json notwrite disk（Permission/Disk/Lock）；Memoryalreadychangemore，exitbeforewillRetry。' : '')
  const payload = buildTaskPayload(active, boundId, archived, root)
  return { kind: 'success', text: fencedJson(human, payload) }
}

/**
 * TaskActionHandledevice。
 *
 * ⚠️ thisInReturnOfdefine**not againasHostCommandRegister**：MergeafteruniqueOfUserCommandis `/tasks`
 * （See workflow.js），thisHandledeviceisitOfsub-verbBranch（`/tasks switch|archive|unbind|rename|todos …`），
 * bycardbyknob via remote.commands.execute drive。`name` / `description` / `input` thereforeonlyremainingdescriptionmeaning，
 * truepositivebymakeuseOfis `handler`——itread `invocation.rawInput` selfRowtokenize，Mergebeforeafteronecharnotchange。
 * @param {object} config - PluginConfig
 * @param {object} ctx - Hostupcontext
 * @returns {{name: string, description: string, input: object, handler: Function}}
 */
export function taskCommandDefinition(config, ctx) {
  return {
    name: 'task',
    description: 'TaskpanelAction：/tasks switch <Taskid> cutreplacebind，/tasks archive <Taskid> archive，/tasks unbind CancelcurrentTaskbind',
    input: { hint: 'switch|archive <Taskid> | unbind' },
    handler: (invocation) => {
      try {
        const { agent, session, sid, cwd } = invocationContext(invocation)
        const raw = (invocation?.rawInput || '').trim()
        const [verb, taskId, ...rest] = raw.split(/\s+/)

        // NoneParameter：waitsame /tasks（not error、not forceioenterTask id）——
        // switch/archive/unbind bycardbybuttonselfmovecall，UserNoneneedmanual type。
        if (!verb) {
          const snap = renderTaskSnapshot(config, cwd, sid, agent ? { agent } : null)
          if (snap.kind === 'success') {
            snap.text = `[Task] usemethod: /task switch|archive <Taskid> | unbind（cardbybuttonwillselfmovecall；not withParameterwaitsame /tasks）\n\n${snap.text}`
          }
          return snap
        }
        if (!['unbind', 'todos', 'rename', 'step', 'step-move', 'step-text'].includes(verb) && (!taskId || rest.length)) {
          return { kind: 'error', text: '[task] usemethod: /task switch|archive <Taskid> | unbind' }
        }
        const { root, store } = taskStoreFor(cwd, config)
        if (!store) return { kind: 'error', text: NO_PROJECT_ROOT_NOTE }

        if (verb === 'unbind') {
          if (sid) store.removeBinding(sid)
          store.save()
          // pushempty todo/write cleardropioenterframeupsideOfHostTaskclearSingle（TaskBridge emptywrite=clearempty，not againselfmovebuildarchive）
          if (session && typeof session.append === 'function') {
            session.append('todo/write', { todos: [] })
          }
          const note = 'alreadyCancelcurrentTaskbindandclearemptySessionTaskclearSingle（needneedtimecanletModelreplan）'
          return withTaskSnapshot(config, cwd, sid, store, note, agent ? { agent } : null)
        }

        // SingleStepsoriginalitemwrite：clientnot againreturnwritewholecopy steps，avoidTwoConcurrencyActionmutualmutualcover。
        if (verb === 'step' || verb === 'step-move' || verb === 'step-text') {
          if (!taskId) return { kind: 'error', text: `[task] ${verb} needneedTask id` }
          const task = store.getTask(taskId)
          if (!task || !taskVisibleTo(task, { agent })) return { kind: 'error', text: `[task] findnot reachTask: ${taskId}` }
          if (task.teamTaskId) return teamStepsError(task)
          if (!Array.isArray(task.steps)) task.steps = []
          if (verb === 'step') {
            const index = Number(rest[0])
            const status = rest[1]
            if (!Number.isInteger(index) || !STEP_STATUSES.has(status) || !task.steps[index]) {
              return { kind: 'error', text: '[task] step needneed <index> <pending|in_progress|completed>' }
            }
            const prev = task.steps[index]
            task.steps[index] = {
              ...(prev && typeof prev === 'object' ? prev : { content: stepContent(prev) }),
              status,
            }
          } else if (verb === 'step-move') {
            const from = Number(rest[0])
            const to = Number(rest[1])
            if (!Number.isInteger(from) || !Number.isInteger(to)
              || from < 0 || from >= task.steps.length || to < 0 || to > task.steps.length) {
              return { kind: 'error', text: '[task] step-move needneedcombinemethodOf from/to（0 ≤ to ≤ Stepsstepnumber）' }
            }
            const [moved] = task.steps.splice(from, 1)
            const target = to > from ? to - 1 : to
            task.steps.splice(Math.max(0, Math.min(target, task.steps.length)), 0, moved)
          } else {
            const index = Number(rest[0])
            const payload = restAfter(raw, 3).trim()
            let content = payload
            try {
              const parsed = JSON.parse(payload)
              if (typeof parsed === 'string') content = parsed
            } catch { /* non JSON take as-is when payload */ }
            if (!Number.isInteger(index) || !task.steps[index] || !content.trim()) {
              return { kind: 'error', text: '[task] step-text needneed <index> <jsontextthis>' }
            }
            const prev = task.steps[index]
            task.steps[index] = {
              ...(prev && typeof prev === 'object' ? prev : { content: stepContent(prev) }),
              content: content.trim(),
            }
          }
          const now = new Date().toISOString()
          task.updatedAt = now
          task.lastActiveAt = now
          store.markTasksDirty()
          store.save()
          if (shouldAdoptToHost(config)) adoptStepsToSession(session, task)
          return withTaskSnapshot(config, cwd, sid, store, `alreadyUpgrade「${task.title}」Stepsstep`, agent ? { agent } : null)
        }

        // /task rename <Taskid> <jsontitle> —— double clickTasktitlechangename
        if (verb === 'rename') {
          if (!taskId) return { kind: 'error', text: '[task] rename needneedTask id（bycarddouble clickcall）' }
          const payload = restAfter(raw, 2).trim()
          let title = payload
          try {
            const parsed = JSON.parse(payload)
            if (typeof parsed === 'string') title = parsed
          } catch { /* non JSON take as-is when payload */ }
          title = title.trim()
          if (!title) return { kind: 'error', text: '[task] titlecannotforempty' }
          const task = store.getTask(taskId)
          if (!task || !taskVisibleTo(task, { agent })) return { kind: 'error', text: `[task] findnot reachTask: ${taskId}` }
          const oldTitle = task.title
          task.title = title
          task.updatedAt = new Date().toISOString()
          task.lastActiveAt = task.updatedAt
          // directlychange task innercontain → mustmarkdirty：save() no dirtymarkrecordwillearlyreturn（changemovesilentdiscardlose），resident keepaccountalsostopinoldwaterpos。
          store.markTasksDirty()
          store.save()
          const teamNote = task.teamTaskId ? '（onlylocal memorytitle，HostteamTasknotchange）' : ''
          const note = `alreadychangename「${oldTitle}」→「${title}」${teamNote}`
          return withTaskSnapshot(config, cwd, sid, store, note, agent ? { agent } : null)
        }

        // /task todos <json> —— carddouble clickeditStepsstepafter，putwholecopynewclearSinglewritereturnbindTaskandpushHost
        // （AndModel todo_write samesetData，onlyissendstartsideisUserpanel）
        if (verb === 'todos') {
          const rawJson = restAfter(raw, 1).trim()
          let todos
          try {
            todos = JSON.parse(rawJson)
          } catch {
            return { kind: 'error', text: '[task] todos needneed JSON numberGroupParameter（bypanelselfmovegeneratebecome）' }
          }
          if (!Array.isArray(todos)) {
            return { kind: 'error', text: '[task] todos needneed JSON numberGroupParameter（bypanelselfmovegeneratebecome）' }
          }
          const norm = todos
            .map((s) => ({ content: String(stepContent(s)).trim(), status: stepStatus(s) }))
            .filter((s) => s.content.length > 0)
          const boundId = sid ? store.getBoundTaskId(sid) : null
          if (!boundId) {
            return { kind: 'error', text: '[task] notbindTask，NonemethodeditStepsstep；firstincardup“cutreplacetothisTask”' }
          }
          const task = store.getTask(boundId)
          if (!task || !taskVisibleTo(task, { agent })) return { kind: 'error', text: '[task] bindTaskNot exist' }
          if (task.teamTaskId) return teamStepsError(task)
          task.steps = norm
          task.updatedAt = new Date().toISOString()
          task.lastActiveAt = task.updatedAt
          store.markTasksDirty()
          store.save()
          if (shouldAdoptToHost(config)) {
            adoptStepsToSession(session, task, { force: true })
          }
          const note = `alreadyUpgrade「${task.title}」Stepsstep（${norm.length} Items）`
          return withTaskSnapshot(config, cwd, sid, store, note, agent ? { agent } : null)
        }

        if (verb === 'switch') {
          const task = store.getTask(taskId)
          if (!task || !taskVisibleTo(task, { agent })) return { kind: 'error', text: `[task] findnot reachTask: ${taskId}（/tasks querylook）` }
          // originalbeginanchornot viapassHostView：bindbeforepatchOncerepeatcore，HostalreadydeleteOfTasknot againcutintocome。
          const check = recheckTeamAnchor({ agent }, task)
          if (!check.ok && check.reason === 'not-found') return { kind: 'error', text: `[task] teamTaskalreadyNot exist: ${task.title}` }
          if (!check.ok) return { kind: 'error', text: `[task] ReadteamTaskFail: ${check.error}` }
          const prevBound = sid ? store.getBoundTaskId(sid) : null
          if (task.archived) task.archived = false
          if (sid) {
            store.setBinding(sid, task.id)
          }
          task.updatedAt = new Date().toISOString()
          task.lastActiveAt = task.updatedAt
          store.markTasksDirty() // switch will resolve archive：this also falls into tasks.json（not only binding）
          store.save()
          // reflectionhookitem：switch away oldTaskAsyncreceivecut（Defaultclose）
          if (prevBound && prevBound !== task.id) {
            fireReflect(config, { llm: ctx?.llm }, root, prevBound, 'switch-away', resolveRoute(session ? { agent: { session } } : undefined, config))
          }
          // reversetowardconnectmanage：cutreplaceSuccessafterputTaskStepssteppushbecomeHost todo/write（dsh clearSinglefollowwith）；emptyStepsstepalsoneedpushempty。
          // teamanchoronlycommonsharememory：pushemptyclearSinglewillcleardropcurrentbecomememberselfOf todo，skippass。
          if (shouldAdoptToHost(config) && !task.teamTaskId) {
            adoptStepsToSession(session, task, { force: true })
          }
          const teamNote = task.teamTaskId ? '；teamTaskonlycommonshareTasklevel memory（StepssteppleaseuseHostteamTaskboard）' : ''
          const note = `alreadycutreplacebind: ${describeTask(task)}${sid ? '' : '（takenot reachSession id，notholdlongbind）'}${teamNote}`
          return withTaskSnapshot(config, cwd, sid, store, note, agent ? { agent } : null)
        }

        if (verb === 'archive') {
          const task = store.getTask(taskId)
          if (!task || !taskVisibleTo(task, { agent })) return { kind: 'error', text: `[task] findnot reachTask: ${taskId}（/tasks querylook）` }
          if (task.archived) return { kind: 'error', text: `[task] alreadyarchive: ${task.title}` }
          task.archived = true
          task.updatedAt = new Date().toISOString()
          // archive = Stopcontinuedo：bindoneandcleardrop，Otherwise binding.json willpermanentpointtowardthisItemsalreadyarchiveTask。
          store.removeBindingsForTask(task.id)
          store.markTasksDirty()
          store.save()
          // reflectionhookitem：archiveimmediatelyreceivecut（Defaultclose）
          fireReflect(config, { llm: ctx?.llm }, root, taskId, 'archive', resolveRoute(session ? { agent: { session } } : undefined, config))
          const teamNote = task.teamTaskId ? '；onlylocal memoryanchor，HostteamTasknotchange' : ''
          const note = `alreadyarchive: ${describeTask(task)}（select_task canRestore）${teamNote}`
          return withTaskSnapshot(config, cwd, sid, store, note, agent ? { agent } : null)
        }

        return { kind: 'error', text: `[task] unknownAction: ${verb}（switch|archive）` }
      } catch (err) {
        return { kind: 'error', text: `[task] ${err?.message || err}` }
      }
    },
  }
}
