/**
 * Task UI Store — only local UI State（closed、minimized、position、expandedTaskIds、theme、showHints）
 * - persist to localStorage（key: dsh-pm-task-panel-ui）
 * - no crossTagpageSync（eachTagpageindependent）
 * - start/Refreshforce closed: true，panelDefaultnot display
 */
import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'dsh-pm-task-panel-ui'

/**
 * panelOfthreeViewpage。**SingleonefactSource**：panelOfcutpagebybuttonAnd `/` menuSingleOfthreeRowallreadit。
 * twoedgeeach copyonecopyinevitable drift —— Measuredthenisthissample：menuSingleRowgoExecuteHostCommand"openmemorypage"，andpanelOf view
 * isComponentinnerpart state，whoalsoenoughnot wearingit，thuspointhitnoneanycanSeeeffectresult。
 */
export const PANEL_VIEWS = ['task', 'project', 'global'] as const
export type PanelView = (typeof PANEL_VIEWS)[number]

/** putarbitraryValuereceivecollectbecomeonecombinemethodViewpage（dirty localStorage / externalpartpass inall mustpassthisclose）。 */
export function normalizeView(value: unknown): PanelView {
  return (PANEL_VIEWS as readonly unknown[]).includes(value) ? (value as PanelView) : 'task'
}

interface TaskUIState {
  expandedTaskIds: string[]
  panelPosition: { x: number; y: number }
  minimized: boolean
  closed: boolean
  theme: string
  /** isnodisplayhoverstophintInfo（title bubble）；false timepanelinnerallfunctioncanhintallnot bounceout。 */
  showHints: boolean
  /**
   * currentViewpage。place in store andnot TaskPanel Ofbureaupart state —— `/` menuSinglethatthreeRowthenis
   * 「Opencertainonepage」，itpluralfrom**Componentexternalsurface**Trigger，musthaveonecanaddressingOffallpoint。
   */
  view: PanelView
}

function defaultPosition(): { x: number; y: number } {
  if (typeof window !== 'undefined') {
    return { x: Math.max(16, window.innerWidth - 408), y: 72 }
  }
  return { x: 0, y: 0 }
}

/** positionmustkeepinviewportinner：replacesmallscreen/pull outdropexternalconnectscreenafter，persistOfsitmarkcancanalreadyvialooknot See。 */
function clampPosition(value: unknown): { x: number; y: number } {
  if (typeof window === 'undefined') return defaultPosition()
  const pos = value as { x?: unknown; y?: unknown } | null | undefined
  const x = Number(pos?.x)
  const y = Number(pos?.y)
  if (!Number.isFinite(x) || !Number.isFinite(y)) return defaultPosition()
  return {
    x: Math.max(8, Math.min(x, window.innerWidth - 80)),
    y: Math.max(8, Math.min(y, window.innerHeight - 40)),
  }
}

/**
 * starttimeOfinitialbeginState：
 * - closed constfor true（not Read localStorage Of closed），Refreshafterpanelhide；
 * - remaining（expanditem/position/mainproblem）canRestoreuptimesSessionpreference，minimized DefaultfoldbecomeminiItems。
 */
function getDefaultUIState(): TaskUIState {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        return {
          expandedTaskIds: Array.isArray(parsed.expandedTaskIds) ? parsed.expandedTaskIds : [],
          panelPosition: clampPosition(parsed.panelPosition),
          minimized: parsed.minimized !== false,
          closed: true,
          theme: typeof parsed.theme === 'string' ? parsed.theme : 'native',
          showHints: parsed.showHints !== false,
          // ViewpagecanRestore：itis"uptimesinlookwhichonepage"，RefreshafterstillthatstopinthatIn（And closed Different）。
          view: normalizeView(parsed.view),
        }
      }
    } catch { /* corrupt state — fall through to defaults */ }
  }
  return {
    expandedTaskIds: [],
    panelPosition: defaultPosition(),
    minimized: true,
    closed: true,
    theme: 'native',
    showHints: true,
    view: 'task',
  }
}

function persistUI(state: TaskUIState): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch { /* storage full/unavailable — non-fatal */ }
}

let uiState: TaskUIState = getDefaultUIState()
const uiListeners = new Set<() => void>()

function setUIState(next: TaskUIState): void {
  uiState = next
  persistUI(next)
  for (const listener of uiListeners) listener()
}

export const taskUIStore = {
  subscribe(listener: () => void): () => void {
    uiListeners.add(listener)
    return () => { uiListeners.delete(listener) }
  },
  getSnapshot(): TaskUIState {
    return uiState
  },
  actions: {
    toggleTaskExpanded(taskId: string): void {
      const prev = uiState
      const ids = prev.expandedTaskIds.includes(taskId)
        ? prev.expandedTaskIds.filter((id) => id !== taskId)
        : [...prev.expandedTaskIds, taskId]
      setUIState({ ...prev, expandedTaskIds: ids })
    },
    expandAll(taskIds: string[]): void {
      setUIState({ ...uiState, expandedTaskIds: taskIds })
    },
    setPanelPosition(pos: { x: number; y: number }): void {
      setUIState({ ...uiState, panelPosition: clampPosition(pos) })
    },
    open(): void {
      setUIState({ ...uiState, minimized: false, closed: false })
    },
    /**
     * cutpagebutnot moveopencombineState（panelInthatitemsloopbybuttonuse）。
     * illegalValueoneruleignore —— thisentrywillbymenuSingleRowAnddirty localStorage touchto，silentreturnonecomparethrow errorcombineadapt。
     */
    setView(view: PanelView): void {
      if (!(PANEL_VIEWS as readonly unknown[]).includes(view)) return
      if (uiState.view === view) return
      setUIState({ ...uiState, view })
    },
    /**
     * Openpanelandcuttopointfixpage —— `/` menuSinglethatthreeRowOf**fullpart**Action。
     *
     * pureclient：not againbypass `remote.commands.execute('/tasks insight list …')` onecircle。thatItemspath
     * onlyinpairwordsInkeepdownoneCommandnode，andclientrenderCommandnodeOfisby**Commandname**dividesendOf
     * `TaskCommandNode`（`name === 'tasks'`），ittakeTaskParsedevicegosolvememorypayload，ParsemustthenFail
     * —— thuspointmenuSingle"openmemorypage"whatallnot will sendgenerate。
     * @param view - itemmarkViewpage；illegalValuedirectlyignore（not Openpanel，avoid"pointdoneno reverseshouldstillbouncewindow"）。
     */
    openView(view: PanelView): void {
      if (!(PANEL_VIEWS as readonly unknown[]).includes(view)) return
      setUIState({ ...uiState, view, minimized: false, closed: false })
    },
    minimize(): void {
      setUIState({ ...uiState, minimized: true, closed: false })
    },
    close(): void {
      setUIState({ ...uiState, minimized: true, closed: true })
    },
    setTheme(theme: string): void {
      setUIState({ ...uiState, theme })
    },
    toggleHints(): void {
      setUIState({ ...uiState, showHints: !uiState.showHints })
    },
    setShowHints(showHints: boolean): void {
      setUIState({ ...uiState, showHints })
    },
    reset(): void {
      setUIState(getDefaultUIState())
    },
  },
}

export function useTaskUI(): TaskUIState {
  return useSyncExternalStore(taskUIStore.subscribe, taskUIStore.getSnapshot, taskUIStore.getSnapshot)
}

export function useTaskUIActions() {
  return taskUIStore.actions
}
