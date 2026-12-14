// /tasks UserCommand：not viaModel，directly show this projectTaskoverview（non-archived + archive count + currentSessionbind）。
// sametimeembedded structured JSON provide Client end Task Panel Parserender interactivepanel。
// renderTaskSnapshot / buildTaskPayload Exportprovide task-actions.js repeatuse（panelActionafterReturnsamesnapshot）。
import { memoryRootFor } from '../util/fs.js'
import { ProjectMemoryStore } from '../store.js'
import { NO_PROJECT_ROOT_NOTE, projectRootFor } from '../setup/taskbridge.js'
import { fencedJson, invocationContext } from './invocation.js'
import { sortTasksByRecency, stepContent, stepProgress, stepStatus, timeAgo } from '../util/task-view.js'
import { taskVisibility } from '../setup/team-task.js'

// snapshotwilloriginalsamplewriteintoSessionhistory（command/done），noneuplimittimeonedifferentconstantTaskthen canputSingleItemsinfoinfohold to dozens MB。
// truncateonlysendgeneratein**displaypayload**In，dont touch store；exceedoutpartdivideby totals informcallside。
const SNAPSHOT_LIMITS = { steps: 50, files: 50, insights: 20 }

function cappable(list, max) {
  const arr = Array.isArray(list) ? list : []
  return { slice: arr.slice(0, max), total: arr.length }
}

export function buildTaskPayload(tasks, boundId, archived, root = null) {
  return JSON.stringify({
    tasks: tasks.map((t) => {
      const steps = cappable(t.steps, SNAPSHOT_LIMITS.steps)
      const files = cappable(t.files, SNAPSHOT_LIMITS.files)
      const insights = cappable((t.insights || []).filter((i) => !i.archived), SNAPSHOT_LIMITS.insights)
      const truncated = steps.total > steps.slice.length || files.total > files.slice.length || insights.total > insights.slice.length
      return {
        id: t.id,
        title: t.title,
        steps: steps.slice.map((s) => ({ content: stepContent(s), status: stepStatus(s) })),
        files: files.slice.map((f) => ({ path: f, line: undefined })),
        lastActiveAt: t.lastActiveAt,
        updatedAt: t.updatedAt,
        archived: t.archived || false,
        insights: insights.slice.map((i) => ({ id: i.id, kind: i.kind || 'lesson', title: i.title || '', draft: i.draft === true })),
        ...(t.teamTaskId ? { teamTaskId: t.teamTaskId, teamTaskStatus: t.teamTaskStatus || null } : {}),
        ...(truncated ? {
          totals: {
            steps: steps.total,
            files: files.total,
            insights: insights.total,
            // truncateafter UI cannotagainusebefore 50 Stepsjudge“fullpartComplete”。
            completedSteps: (Array.isArray(t.steps) ? t.steps : []).filter((x) => stepStatus(x) === 'completed').length,
          },
        } : {}),
      }
    }),
    boundId: boundId || null,
    archived,
    // project root：clientuseitputcrossTagpageBroadcastlimitfixinsameoneitemitemIn（Differentitemitemsharedonebrowsedevicetime，
    // nonethisKeythenwillput A itemitemOfTaskstickto B itemitemOfpanelup）。
    root: root || null,
  })
}

/**
 * generatebecome /tasks classsnapshotOfcompletewholeiooutput textthis（personclasscanreadoverview + JSON payload）。
 * `exec`（`{ agent }`）givefixtimethenKeep onlythatSessioncanSeeOfTask：snapshotwillwriteintoSessionhistory，
 * other teamOfteamanchorconnectsame insight id/titleallcannotfromthisInleakgiveModel；none agent upcontexttimebyoldRowfordisplayfullpart。
 * @param {object} config
 * @param {string} cwd
 * @param {string|null} sid
 * @param {object|null} [exec]
 */
export function renderTaskSnapshot(config, cwd, sid, exec = null) {
  const root = projectRootFor(cwd, config)
  if (!root) return { kind: 'error', text: NO_PROJECT_ROOT_NOTE }
  const store = new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load()
  const visible = exec ? taskVisibility(exec) : null
  const tasks = visible ? store.getTasks().filter(visible) : store.getTasks()
  // recentactiveOfinbefore：panel/`/tasks`/list_tasks threeplacesameorder（See util/task-view.js）。
  const active = sortTasksByRecency(tasks.filter((t) => !t.archived))
  const archived = tasks.length - active.length
  const boundId = sid ? store.getBoundTaskId(sid) : null
  const bound = boundId ? tasks.find((t) => t.id === boundId) : null

  if (!active.length) {
    const payload = buildTaskPayload([], boundId, archived, root)
    const note = `itemitem ${root}\nTaskrecord: 0 set${archived ? `（returnarchive ${archived}）` : ''}。letModelStartdryactiveandmaintain todo clearSingleafterwillselfmovebuildarchive。`
    return { kind: 'success', text: fencedJson(note, payload) }
  }
  const teamCount = active.filter((t) => t.teamTaskId).length
  const teamNote = teamCount ? `（containsteamTask ${teamCount} set）` : ''
  const lines = [`itemitem ${root}`, `Task: ${active.length} set${archived ? `（returnarchive ${archived}）` : ''}${teamNote}`, '']
  for (const t of active) {
    const { done, total } = stepProgress(t)
    // teamanchornot storeStepsstep：otherput"HostteamTaskboardupOfprogress"displaybecome"NoneStepsstep"。
    const progress = total ? `${done}/${total}` : (t.teamTaskId ? 'SeeHostteamTaskboard' : 'NoneStepsstep')
    const inProgress = (t.steps || []).find((s) => stepStatus(s) === 'in_progress')
    const step = inProgress ? ` · current: ${stepContent(inProgress)}` : ''
    const marker = bound && bound.id === t.id ? '（thisSessionbind）' : ''
    // teamTaskAndself-builtTasksamenametimenot toatbylookbecomeonepiecething：marknoteitfromHostOfteamTaskboard。
    const team = t.teamTaskId ? `（teamTask ${t.teamTaskId}${t.teamTaskStatus ? ` · ${t.teamTaskStatus}` : ''}）` : ''
    const files = (t.files || []).slice(0, 8)
    const fileLine = files.length ? `\n  Files: ${files.join(', ')}${t.files.length > 8 ? ' …' : ''}` : ''
    lines.push(`● ${t.title}${marker}${team}  Stepsstep ${progress}${step} · ${timeAgo(t.lastActiveAt || t.updatedAt)}${fileLine}`)
  }
  lines.push('', 'continueconnect/changename/archive：directlytellModel（list_tasks / select_task / archive_task）。')
  const humanText = lines.join('\n')
  const payload = buildTaskPayload(active, boundId, archived, root)
  return { kind: 'success', text: fencedJson(humanText, payload) }
}

export function tasksCommandDefinition(config, ctx) {
  return {
    name: 'tasks',
    description: 'querylookthisitemitemOfTaskclearSingle（fewsetTask、progress、involveFiles、currentbind）',
    handler: (invocation) => {
      try {
        const { agent, cwd, sid } = invocationContext(invocation)
        return renderTaskSnapshot(config, cwd, sid, agent ? { agent } : null)
      } catch (err) {
        return { kind: 'error', text: `[tasks] ${err?.message || err}` }
      }
    },
  }
}
