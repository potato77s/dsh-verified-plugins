// PR 1b reflection pipeline（v0.5，Defaultclose）
// - Trigger：select_task switch away oldTask / archive_task And /task archive /（reserve idleAnd compaction before）
// - input notDependencypairoriginal text：task snapshot（title + steps + files）mutualpairupreflection roundOfsummary changed（digest gate）
// - coldbut：sameTask cooldownMs inner、innercontainsummarynotchange → skippass（LLM zerocall）
// - produceoutonlywrite task leveldraft（source: reflect, draft: true），not direct write project/global；
//   by insight-store OfcrossTaskdedup/selfmovepromotesemanticHandle（2 itemsindependentTaskhitsamepit → upgrade project）
// - anyFailonlyrecordlog，absolutenot Throw、not Blockcallside
import { createHash } from 'node:crypto'
import { ProjectMemoryStore } from './store.js'
import { memoryRootFor } from './util/fs.js'
import { cfgInsight, saveInsight, GlobalStore, defaultGlobalFile } from './insight-store.js'
import { chatText, parseStructuredJson } from './llm.js'
import { noteDegraded } from './llm-route.js'
import { stepContent } from './util/task-view.js'

export const REFLECT_SYSTEM =
  'You distill task work into durable lessons and decisions for project memory. ' +
  'Only record things worth remembering: a real pitfall hit and fixed, a correction received, or a deliberate tradeoff decision. ' +
  'Normal development does not produce entries. ' +
  'Return a STRICT JSON object: {"lessons":[{"pattern":"toolbodyErrormodelstyle","fix":"fixpositivedomethod","files":["rel/path.ts"],"symbols":["fnName"],"confidence":0.8}], ' +
  '"decisions":[{"topic":"mainproblem","choice":"chooseWhat happened","reason":"why","confidence":0.9}]}. ' +
  'No markdown fences, no commentary, only the JSON object.'

export function taskReflectionSnapshot(task) {
  return {
    title: task ? task.title : '',
    steps: ((task && task.steps) || []).map((s) => stepContent(s)).filter(Boolean).join('\n'),
    files: ((task && task.files) || []).join('\n'),
  }
}

export function taskDigest(task) {
  const snap = taskReflectionSnapshot(task)
  return createHash('sha256')
    .update(JSON.stringify({ steps: snap.steps, files: snap.files }))
    .digest('hex')
    .slice(0, 16)
}

/** reflectionisnotophase（enabled / notreflectionpass / summaryalreadychange / coldbutalreadypass）。 */
export function isReflectDue(config, task, nowMs = Date.now()) {
  const rc = (config && config.reflection) || {}
  if (rc.enabled === false || rc.enabled == null) return { due: false, reason: 'disabled' }
  if (!task) return { due: false, reason: 'no-task' }
  const last = task.reflection || {}
  if (!last.lastAt) return { due: true, reason: 'never' }
  if (last.digest === taskDigest(task)) return { due: false, reason: 'unchanged' }
  const cooldown = typeof rc.cooldownMs === 'number' ? rc.cooldownMs : 1800000
  if (nowMs - Date.parse(last.lastAt) < cooldown) return { due: false, reason: 'cooldown' }
  return { due: true, reason: 'changed' }
}

function normalizeList(arr, max) {
  if (!Array.isArray(arr)) return []
  return arr.filter((x) => x && typeof x === 'object').slice(0, max)
}

/**
 * paircertainTaskdoOncereflection（canarchiveTaskaccording todo——archivepositiveisreceivecuttimemachine）。
 * fullprocess try/catch：callside fire-and-forget immediatelycan。
 */
export async function reflectTaskAfter({ config, llm, root, taskId, reason = 'transition', route = null }) {
  const rc = (config && config.reflection) || {}
  const fallback = { ok: false, skipped: 'disabled' }
  if (!rc.enabled) return fallback
  if (!llm) return { ok: false, skipped: 'no-llm' }
  try {
    const store = new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load()
    const task = store.getTask(taskId)
    const gate = isReflectDue(config, task)
    if (!gate.due) return { ok: false, skipped: gate.reason }
    // routeCheckplace ingateafter：nottophase/innercontainnotchangetimenot shouldkeepdown no-route Downgradenoise
    if (!route) {
      noteDegraded('llm.reflect.no-route', 'no provider/model route for reflection; skipping this reflection')
      return { ok: false, skipped: 'no-route' }
    }

    const snap = taskReflectionSnapshot(task)
    const user =
      `Task: ${snap.title || '(untitled)'}\n` +
      (snap.steps ? `Steps:\n${snap.steps.slice(0, 2000)}\n` : '') +
      (snap.files ? `Files touched:\n${snap.files.slice(0, 1000)}\n` : '') +
      `Trigger: ${reason}\n\nReturn the JSON object.`

    const raw = await chatText(llm, REFLECT_SYSTEM, user, { timeoutMs: 90000, route })
    const parsed = parseStructuredJson(raw)
    if (!parsed) return { ok: false, skipped: 'unparsable' }

    const cfg = cfgInsight(config)
    const globalStore = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()
    const maxLessons = typeof rc.maxLessonsPerReflect === 'number' ? rc.maxLessonsPerReflect : 3
    const maxDecisions = typeof rc.maxDecisionsPerReflect === 'number' ? rc.maxDecisionsPerReflect : 2
    const written = []

    for (const l of normalizeList(parsed.lessons, maxLessons)) {
      if (!(l.pattern || l.title)) continue
      const res = store.commit((s) =>
        saveInsight({
          store: s,
          globalStore,
          raw: {
            title: l.title || l.pattern,
            kind: 'lesson',
            pattern: l.pattern,
            fix: l.fix,
            files: l.files,
            symbols: l.symbols,
            confidence: typeof l.confidence === 'number' ? l.confidence : 0.7,
            draft: true,
          },
          scope: 'task',
          taskId,
          cfg,
          source: 'reflect',
        }),
      )
      if (res && res.ok) written.push({ kind: 'lesson', id: res.id, action: res.action })
    }
    for (const d of normalizeList(parsed.decisions, maxDecisions)) {
      if (!(d.topic || d.choice)) continue
      const res = store.commit((s) =>
        saveInsight({
          store: s,
          globalStore,
          raw: { title: d.topic, kind: 'decision', choice: d.choice, reason: d.reason, confidence: typeof d.confidence === 'number' ? d.confidence : 0.7, draft: true },
          scope: 'task',
          taskId,
          cfg,
          source: 'reflect',
        }),
      )
      if (res && res.ok) written.push({ kind: 'decision', id: res.id, action: res.action })
    }
    // markrecordreflectionprogress（coldbut/summarywithDiskforstandard）
    const now = new Date().toISOString()
    store.commit((s) => s.updateTask(taskId, { reflection: { lastAt: now, digest: taskDigest(task) } }))
    globalStore.commit() // task path may link to global（hit existing knowledge）
    return { ok: true, reason, written }
  } catch (err) {
    console.error(`[dsh-project-memory] reflection failed for ${taskId}: ${err?.message || err}`)
    return { ok: false, skipped: 'error', error: String(err?.message || err) }
  }
}

/** Tool/Commandlayer fire-and-forget：DefaultclosetimeimmediatelycheapReturn，absolutenot letErrorupthrow。 */
export function fireReflect(config, host, root, taskId, reason, route = null) {
  const rc = (config && config.reflection) || {}
  if (!rc.enabled) return Promise.resolve({ ok: false, skipped: 'disabled' })
  return reflectTaskAfter({ config, llm: host?.llm, root, taskId, reason, route }).catch((err) => {
    console.error(`[dsh-project-memory] fireReflect error: ${err?.message || err}`)
    return { ok: false, skipped: 'error' }
  })
}
