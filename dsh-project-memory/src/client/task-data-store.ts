/**
 * Task Data Store — only manageServiceendSyncOfData（tasks、boundTaskId、archivedCount）
 * - SingletowardDataflow：CommandExecuteresult → setTasks → BroadcastgiveotherTagpage
 * - None UI State，None localStorage，pureMemory + BroadcastChannel Sync
 */
import { useSyncExternalStore } from 'react'
import { broadcastAppliesTo, payloadRoot } from './task-scope.js'

export interface TaskStep {
  content: string
  status: 'pending' | 'in_progress' | 'completed'
}

export interface TaskFile {
  path: string
  line?: number
}

export interface TaskInsight {
  id: string
  kind: string
  title: string
  draft?: boolean
}

export interface Task {
  id: string
  title: string
  steps: TaskStep[]
  files: TaskFile[]
  lastActiveAt: string
  updatedAt: string
  archived?: boolean
  insights?: TaskInsight[]
  /** payloadbytruncatetimeOfreal total；normalTasknonethisKey。 */
  totals?: { steps: number; files: number; insights: number; completedSteps: number }
  /** HostteamTaskanchor：panelnot renderemptyOfStepsstepsegment（StepsstepbyteamTaskboardmaintain）。 */
  teamTaskId?: string
}

export interface TaskPayload {
  tasks: Task[]
  boundId: string | null
  archived: number
  /** project root。oldHostnonethisKey（null）：crossTagpageSyncinunknownroottimefall back"onlybySession"Handle。 */
  root?: string | null
}

export function parseTaskPayloadText(text?: string | null): TaskPayload | null {
  if (!text) return null
  let jsonBlock: string | null = null
  const fenced = text.match(/```(?:json)?\s*\n([\s\S]*?)\n```/)
  if (fenced) jsonBlock = fenced[1]
  else {
    const lastBrace = text.lastIndexOf('{')
    if (lastBrace !== -1) jsonBlock = text.slice(lastBrace)
  }
  if (!jsonBlock) return null
  try {
    const data = JSON.parse(jsonBlock)
    if (!Array.isArray(data.tasks)) return null
    return {
      tasks: data.tasks,
      boundId: data.boundId ?? null,
      archived: data.archived ?? 0,
      root: payloadRoot(data.root),
    }
  } catch {
    return null
  }
}

interface TaskDataState {
  tasks: Task[]
  boundTaskId: string | null
  archivedCount: number
  /** thiscopyDataOfproject root：Broadcastbyitdoworkusedomain，avoidmultipleitemitemTagpagemutualmutualcover。 */
  root: string | null
  /** WritethiscopyDataOfSession；crossTagpageonlypairsameSessionSync boundTaskId。 */
  sessionId: string | null
  /** mostaftershoulduse/producegenerateOfBroadcasttime：chaosseqsnapshotbyitdiscard。 */
  lastSyncAt: number
  lastUpdate: number
}

// notallHostallhave BroadcastChannel（SSR / old WebView / Testreplacebody）。missingitonlyClosecrossTagpageSync，
// cannotletwholeitems client halfedgein apply ofbeforethen ReferenceError。
const SYNC_CHANNEL = typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('dsh-pm-tasks-data')
  : null

let dataState: TaskDataState = {
  tasks: [],
  boundTaskId: null,
  archivedCount: 0,
  root: null,
  sessionId: null,
  lastSyncAt: 0,
  lastUpdate: 0,
}

const dataListeners = new Set<() => void>()

function setDataState(next: TaskDataState | ((prev: TaskDataState) => TaskDataState)): void {
  // compatiblecontainpairimageAndfuncnumberstyle updater（BroadcastChannel onceerrorput updater whenpairimageWrite，
  // cause dataState changebecomefuncnumber、tasks discardlose → panelcrashcollapse）。Writeonerulenormalizeforcompletewhole shape。
  const patch = typeof next === 'function' ? next(dataState) : next
  dataState = {
    tasks: Array.isArray(patch?.tasks) ? patch.tasks : [],
    boundTaskId: patch?.boundTaskId ?? null,
    archivedCount: typeof patch?.archivedCount === 'number' ? patch.archivedCount : 0,
    root: payloadRoot(patch?.root),
    sessionId: typeof patch?.sessionId === 'string' && patch.sessionId ? patch.sessionId : null,
    lastSyncAt: typeof patch?.lastSyncAt === 'number' ? patch.lastSyncAt : 0,
    lastUpdate: typeof patch?.lastUpdate === 'number' ? patch.lastUpdate : 0,
  }
  for (const listener of dataListeners) listener()
}

function broadcastDataUpdate(
  tasks: Task[],
  archivedCount: number,
  root: string | null,
  boundTaskId: string | null,
  sessionId: string | null,
  sentAt: number,
): void {
  if (!SYNC_CHANNEL) return
  SYNC_CHANNEL.postMessage({
    type: 'PROJECT_TASKS_UPDATED',
    payload: {
      tasks: Array.isArray(tasks) ? tasks : [],
      archivedCount,
      root,
      boundTaskId,
      sessionId,
      sentAt,
    },
  })
}

if (SYNC_CHANNEL) {
  SYNC_CHANNEL.onmessage = (event) => {
    const msg = event.data
    if (msg?.type !== 'PROJECT_TASKS_UPDATED' || !msg.payload) return
    const { tasks, archivedCount, root, boundTaskId, sessionId, sentAt } = msg.payload
    // channelnameisfixedOf（samebrowsedevicesame originOfall dsh pagesurfacesharedone），placewith**must**byproject rootFilter：
    // Otherwisein A itemitempointonedownRefresh，B itemitemOfTagpagepanelthenbystickup A OfTaskColumnTable（anditstillkeepkeepselfOf
    // boundTaskId，looks like"binddiscarddone"）。twosideallalreadyknowrootandDifferent → discard；thispagestillnot knowroot（stillno 
    // Syncpass）→ alsodiscard，letitselfthatOnce /tasks decidereturnattr，not firstborrowotherpersonOfData。
    if (!broadcastAppliesTo(dataState.root, root)) return
    // samebrowsedeviceOftimeclockcancompare：latetoOfoldsnapshotcannotputnewStatecoverreturngo。
    if (typeof sentAt === 'number' && sentAt < dataState.lastSyncAt) return
    setDataState(prev => ({
      ...prev,
      tasks: Array.isArray(tasks) ? tasks : [],
      archivedCount: typeof archivedCount === 'number' ? archivedCount : prev.archivedCount,
      // onlyinsameSessioninnerSyncbind：sameitemitemDifferentSessionOfTaskColumnTablecanwithcommonshare，bindcannotmutualmutualcover。
      ...(sessionId && prev.sessionId && sessionId === prev.sessionId
        ? { boundTaskId: typeof boundTaskId === 'string' ? boundTaskId : null }
        : {}),
      lastSyncAt: typeof sentAt === 'number' ? sentAt : prev.lastSyncAt,
      lastUpdate: Date.now(),
    }))
  }
}

export const taskDataStore = {
  subscribe(listener: () => void): () => void {
    dataListeners.add(listener)
    return () => { dataListeners.delete(listener) }
  },
  getSnapshot(): TaskDataState {
    return dataState
  },
  actions: {
    setTasks(payload: {
      tasks: Task[]
      boundTaskId: string | null
      archivedCount: number
      root?: string | null
      sessionId?: string | null
    }): void {
      const nextTasks = payload.tasks || []
      const nextArchived = payload.archivedCount ?? 0
      const nextRoot = payloadRoot(payload.root)
      // notmentionprovide sessionId Ofcallpoint（Commandnode）cannotputalreadyhaveSessionclearempty，OtherwisebindSyncbysmoothmanualclosedrop。
      const nextSession = payload.sessionId === undefined
        ? dataState.sessionId
        : (typeof payload.sessionId === 'string' && payload.sessionId ? payload.sessionId : null)
      const sentAt = Date.now()
      setDataState({
        tasks: nextTasks,
        boundTaskId: payload.boundTaskId ?? null,
        archivedCount: nextArchived,
        root: nextRoot,
        sessionId: nextSession,
        lastSyncAt: sentAt,
        lastUpdate: sentAt,
      })
      broadcastDataUpdate(nextTasks, nextArchived, nextRoot, payload.boundTaskId ?? null, nextSession, sentAt)
    },
    reset(): void {
      setDataState({
        tasks: [],
        boundTaskId: null,
        archivedCount: 0,
        root: null,
        sessionId: null,
        lastSyncAt: 0,
        lastUpdate: 0,
      })
    },
  },
}

export function useTaskData(): TaskDataState {
  return useSyncExternalStore(taskDataStore.subscribe, taskDataStore.getSnapshot, taskDataStore.getSnapshot)
}

export function useTaskDataActions() {
  return taskDataStore.actions
}