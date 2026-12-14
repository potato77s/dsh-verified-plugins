/**
 * TaskStepsstepOfReadAnddisplay（pure function，zeroDependency，commands/ And tools/ shared）。
 *
 * StepsstepinDataInappearedthreekindshape：early bareCharsstring、`{ text }` timegeneration、presentinOf `{ Content, status }`。
 * 「taketextthis / returnoneState / numberCompletedegree / take exec Session id」thisseveral things originalthisin
 * commands/tasks.js、commands/task-actions.js、tools/query-memory.js、tools/task-tools.js、
 * tools/lesson-tools.js、setup/taskbridge.js、auto-inject.js、reflection-pipeline.js Ineach copydoneonecopy，
 * andandalreadyviadriftbecometwokindtaketextthissemantic（`??` And `||`）andthreekindStatereturnone（NoneValidate / Set whitenameSingle / numberGroupwhitenameSingle）。
 * receivecollecttothisIn，Keep onlyonefact：
 *   - textthis：Content priority，missingonlyreturnreturn text；**Content foremptystringnot againreturnreturn**（ExplicitclearemptyOfStepsstepnot thattopoutold text）；
 *   - State：onlyrecognizeHost todo/write OfthreecombinemethodValue，remaining（containsbareCharsstringStepsstep）onerule pending。
 */

import { isoMs } from './value.js'

/** Host todo/write recognizegetOfthreeState。 */
export const STEP_STATUSES = new Set(['pending', 'in_progress', 'completed'])

/**
 * Stepssteptextthis。CharsstringStepssteporiginalsampleReturn；pairimageStepsstepby `Content ?? text ?? ''` read。
 * @param {string | { Content?: unknown, text?: unknown } | null | undefined} step
 * @returns {string} nonCharsstringOf Content/text（manualchange tasks.json OfdirtyData）alsoturnbecomeCharsstring
 */
export function stepContent(step) {
  if (typeof step === 'string') return step
  const value = step?.content ?? step?.text
  if (typeof value === 'string') return value
  return value == null ? '' : String(value)
}

/**
 * StepsstepState：illegalValue、missingValue、AndNoneStateInfoOfbareCharsstringStepssteponerulereturnoneto `pending`。
 * @param {string | { status?: unknown } | null | undefined} step
 * @returns {'pending' | 'in_progress' | 'completed'}
 */
export function stepStatus(step) {
  if (typeof step === 'string') return 'pending'
  const status = step?.status
  return STEP_STATUSES.has(status) ? status : 'pending'
}

/**
 * Taskprogress：alreadyCompleteStepsnumber / totalStepsnumber。
 * @param {{ steps?: unknown[] } | null | undefined} task
 * @returns {{ done: number, total: number }}
 */
export function stepProgress(task) {
  const steps = task?.steps || []
  let done = 0
  for (const step of steps) {
    if (stepStatus(step) === 'completed') done++
  }
  return { done, total: steps.length }
}

/**
 * oneItemsTaskOf"recentactive"timecarve（mssecond）：AnddisplayOf timeAgo sameportpath，illegaltimeby 0。
 *
 * perfieldfallback（`lastActiveAt` → `updatedAt` → `createdAt`）isdeliberateOf：certainitemsfieldbymanualchangebecomedirtyValue
 * （`"unknown"`）time**not occupypos**，returntodownonecanParseOfValue。`store.pruneTasks()` OfarchivetrimAnd
 * empty team anchorrecyclealsoreadthiscopy——originallyeach copydoneonecopy `new Date(x || y || z || 0).getTime()`，
 * dirtyfieldwillchangebecome NaN letsortordernotdefine，AndpaneldisplayOffirstafterpairnot up。
 * @param {{lastActiveAt?: unknown, updatedAt?: unknown, createdAt?: unknown}} task
 * @returns {number} mssecondtimepoke；fullpartmissing/illegaltimefor 0。
 */
export function recencyMs(task) {
  return isoMs(task?.lastActiveAt) || isoMs(task?.updatedAt) || isoMs(task?.createdAt)
}

/**
 * TaskColumnTableOfdisplayorder：recentactiveOfinbefore。panel、`/tasks`、`list_tasks` sharedthiscopy，
 * OtherwisesamebatchTaskinthreeplacesortDifferent。andColumnby id upgradeseq，guaranteeRefresh/dividepagestable。
 * @param {Array<object>} tasks
 * @returns {Array<object>} newnumberGroup（not changeenterref）。
 */
export function sortTasksByRecency(tasks) {
  const list = Array.isArray(tasks) ? [...tasks] : []
  return list.sort((a, b) => recencyMs(b) - recencyMs(a) || String(a?.id ?? '').localeCompare(String(b?.id ?? '')))
}

// mutualpairtimealreadymoveto ./relative-time.js：clientpanelalsoneedusesameimplement（originallyisnthtwocopydeputythis，
// illegaltimeinpanelrenderbecome "NaNdaybefore"）。thisInturnoutwithkeephold commands/ And tools/ OfalreadyhaveImportunchanged。
export { timeAgo } from './relative-time.js'

/** ToolExecuteupcontextInOfSession id：agent.session priority，returntransformto ctx.session。 */
export function sessionIdOf(exec) {
  return exec?.agent?.session?.id || exec?.ctx?.session?.id
}
