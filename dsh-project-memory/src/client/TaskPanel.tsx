/**
 * Task Panel — dsh web `shell.overlay` floatTaskpanel。
 * Container Component：ResponsibleDataget、CommandBridge、Statecoordinate
 * Presentational Componentin TaskComponents.tsx
 */
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@deepseek-ai/dsh-client-ui-primitives'
// icon gocompat layer：0.1.5 use IconXxx14/16，0.1.7+ changebecome IconXxxRegular + size prop
import {
  IconChevronDownOutline14,
  IconCloseOutline16,
  IconFolderOpenOutline16,
  IconQuestionOutline14,
} from './icons.ts'
import { en } from './locales.ts'
import { translatorFor } from './i18n.ts'
import { invokeCommand } from './commands.ts'
import { missingServices, service } from './services.ts'
import { useTaskData, useTaskDataActions, parseTaskPayloadText } from './task-data-store.ts'
import { useTaskUI, useTaskUIActions, PANEL_VIEWS } from './task-ui-store.ts'
import { MiniBar, TaskCard } from './TaskComponents.tsx'
import { MemoryView, invalidateInsightCache, type InsightScope } from './MemoryView.tsx'
import { TASK_PAGE_SIZE, TASK_PREFETCH_MARGIN, nextTaskCount } from './task-window.js'
import { pickSessionId } from './session-id.js'
import css from './TaskPanel.module.css'

const STATUS_CYCLE = ['pending', 'in_progress', 'completed'] as const
// ViewColumnTableOfuniquefactSourcein UI store（`/` menuSinglethatthreeRowalsoreadit）；thisInnot copy againonecopy。
const VIEW_CYCLE = PANEL_VIEWS

function useSessionId(ctx: any): string | null {
  const [, force] = useState(0)
  useEffect(() => {
    const list = service(ctx, 'sessions')?.list
    if (!list || typeof list.subscribe !== 'function') return
    return list.subscribe(() => force((n) => n + 1))
  }, [ctx])
  // snapshotstructurein dsh 0.1.7 changed（current/items → ids/byId）：ParseAndcompatiblecontainallin session-id.js，
  // thatInhaveSingletest；thisInonlyResponsibleSubscribeAndtakeValue。
  return pickSessionId(service(ctx, 'sessions')?.list?.getSnapshot?.())
}

interface ErrorBoundaryProps {
  children: ReactNode
  t: (key: string) => string
}

class PanelErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) {
    console.warn('[dsh-project-memory] task panel render crashed:', error)
  }
  render() {
    const { t } = this.props
    if (!this.state.failed) return this.props.children
    return (
      <button className={css.boundaryFallback} onClick={() => this.setState({ failed: false })} title={t('title')}>
        {t('panel.retry')}
      </button>
    )
  }
}

export function TaskPanelEntry({ ctx }: { ctx: any }) {
  const t = translatorFor(ctx)
  return (
    <PanelErrorBoundary t={t}>
      <TaskPanelView ctx={ctx} />
    </PanelErrorBoundary>
  )
}

function TaskPanelView({ ctx }: { ctx: any }) {
  const t = translatorFor(ctx)
  const data = useTaskData()
  const ui = useTaskUI()
  // missingOfclientService：panelaccording toconstantMount，butmustputoriginalcauseswinginboundarysurfaceup（OtherwiseUserseeOfis
  // "panelin、DataforeverSyncFail"thiskindnonecauseresultOftwotimesconfused）。
  const degraded = missingServices(ctx)
  const sessionId = useSessionId(ctx)
  const [syncing, setSyncing] = useState(false)
  const syncingRef = useRef(false)
  // cutSessiontimeold /tasks cancanstillinfly：LockcannotputnewSessionOfRefreshonestartswallow，queuequeuetoLockreleaseputafterpatchsend。
  const pendingRefreshRef = useRef(false)
  // Responsemustby**sendstarttime**OfSessionjudge，oldclosePackageInOf sessionId cannotcovernewSessionOfData。
  const sessionIdRef = useRef(sessionId)
  sessionIdRef.current = sessionId
  const [syncedAt, setSyncedAt] = useState(0)
  const [syncError, setSyncError] = useState<string | null>(null)
  // hintInfoswitchfallin UI store（persist）：closedropafterpanelinnerallhoverstop title bubbleallnot againbounceout。
  const showHints = ui.showHints
  const dataActions = useTaskDataActions()
  const uiActions = useTaskUIActions()
  // Viewpagesamefallin UI store：`/` menuSingleOfthreeRowis"Opencertainonepage"，itpluralmustcanfromthisComponentexternalsurfacecutpage。
  const view = ui.view
  const cycleView = () => {
    const i = VIEW_CYCLE.indexOf(view)
    uiActions.setView(VIEW_CYCLE[(i + 1) % VIEW_CYCLE.length])
  }
  const viewTitle =
    view === 'task' ? t('panel.title')
      : view === 'global' ? t('view.global')
        : t('view.project')

  const tasks = Array.isArray(data.tasks) ? data.tasks : []
  const activeTasks = tasks.filter((task) => !task.archived)
  const boundTask = data.boundTaskId ? tasks.find((task) => task.id === data.boundTaskId) ?? null : null
  // gradualintorender：first screenonebatchcard，scroll toColumnTablebottombysentinel putoutdownonebatch。Datathiscomethenin `/tasks` payloadIn
  // （SingleTaskOfStepsstep/FilesalreadybyServiceendtruncate），thisIncontrolOfis DOM numberamount，notRequest。
  const [shownCount, setShownCount] = useState(TASK_PAGE_SIZE)
  const listRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const visibleTasks = activeTasks.slice(0, Math.min(shownCount, activeTasks.length))

  const applyPayload = (text: string | undefined, requestSessionId: string | null): boolean => {
    // oldSessionOfResponsenot getfalltonewSession：applyPayload isoldclosePackage，sessionId alsoalreadypassphase。
    if (requestSessionId !== sessionIdRef.current) return false
    const parsed = parseTaskPayloadText(text)
    if (!parsed) return false
    dataActions.setTasks({ tasks: parsed.tasks, boundTaskId: parsed.boundId, archivedCount: parsed.archived, root: parsed.root, sessionId })
    setSyncedAt(Date.now())
    setSyncError(null)
    return true
  }

  const runLine = async (line: string): Promise<boolean> => {
    const result = await invokeCommand(ctx, sessionId, line)
    if (!result.ok) {
      setSyncError(result.error === 'no-channel' ? t('panel.no-channel') : (result.error || t('panel.sync-failed')))
      return false
    }
    return applyPayload(result.text, sessionId)
  }

  // Lockuse ref andnotrendersnapshotInOf state：same tick OftwotimesTriggeralsocanbyblock。
  const withLock = async (fn: () => Promise<unknown>): Promise<void> => {
    if (syncingRef.current) return
    syncingRef.current = true
    setSyncing(true)
    try {
      await fn()
    } finally {
      syncingRef.current = false
      setSyncing(false)
      if (pendingRefreshRef.current) {
        pendingRefreshRef.current = false
        refreshRef.current()
      }
    }
  }

  /**
   * onlytakeData，**not **smoothmanual switch。
   *
   * old implementationinthisInpatchOnce `/tasks switch <boundId>`（Conditionis"new boundId AndMemoryInOfDifferent"），
   * intentisRefreshafterletHost todo followwithbindTask。butthatismultipleremainderOf：HostOf todo clearSingleis
   * `sessionProjections` InOf `todos` Singleelement（by `todo/write` Eventfoldandcome），Restart/replaceTagpage
   * allwillfromSessionlogrebuild，not needneedwhoagainpushOnce；and switch will `session.append('todo/write')`，
   * thus"Openpanel/cutOnceSession"thenwriteOnceSessionhistory（stillsmoothmanualRefreshTaskOf lastActiveAt）。
   * truepositiveOfbindActionallhaveclearsureentry：`select_task`、`/tasks switch`、panel cardOfcutreplacebybutton，
   * itpluraleachwillpushHostclearSingle（adoptStepsToSession），not needneedpatrolcheckstylepatchwrite。
   */
  const refresh = async (): Promise<void> => {
    if (syncingRef.current) {
      pendingRefreshRef.current = true
      return
    }
    await withLock(() => runLine('/tasks'))
  }

  const handleAction = async (verb: 'switch' | 'archive', taskId: string): Promise<void> => {
    await withLock(() => runLine(`/tasks ${verb} ${taskId}`))
  }

  // v0.5：TaskcardinnerlinkmemoryAction（confirm/promote/delete atTasklayer），withafterRefreshTaskData
  const handleInsightTask = async (action: 'confirm' | 'promote' | 'delete', id: string): Promise<void> => {
    await withLock(async () => {
      // ActionFailtimenot needusewithafterOf /tasks SuccessputErrorcleardrop（Userwillsee“pointdoneno reverseshould”）。
      const ok = await runLine(`/tasks insight ${action} task ${id}`)
      if (!ok) return
      // memorypageOf 30s Cachenot knowTaskcardInjustchangedItemsitem；not invalidwilldisplayoldRow（evenalreadyDeleteOfRow）。
      invalidateInsightCache(sessionId, data.root ?? null)
      await runLine('/tasks')
    })
  }

  const cycleStatus = (taskId: string, index: number) => {
    const task = data.tasks.find((tt) => tt.id === taskId)
    if (!task) return
    const cur = STATUS_CYCLE.indexOf((task.steps || [])[index]?.status as (typeof STATUS_CYCLE)[number])
    const next = STATUS_CYCLE[(cur + 1) % STATUS_CYCLE.length]
    void withLock(() => runLine(`/tasks step ${taskId} ${index} ${next}`))
  }

  const commitStepText = (taskId: string, index: number, value: string) => {
    const task = data.tasks.find((tt) => tt.id === taskId)
    const trimmed = value.trim()
    if (!task) return
    const same = (task.steps || [])[index]?.content === trimmed
    if (same || !trimmed) return
    void withLock(() => runLine(`/tasks step-text ${taskId} ${index} ${JSON.stringify(trimmed)}`))
  }

  const reorderSteps = (taskId: string, fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return
    const task = data.tasks.find((tt) => tt.id === taskId)
    if (!task) return
    // ServiceendbydragOf from/to selfcalculatefallpoint；thisInnot againreturnwritewholecopynumberGroup。
    void withLock(() => runLine(`/tasks step-move ${taskId} ${fromIndex} ${toIndex}`))
  }

  const commitTitle = (taskId: string, value: string) => {
    const task = data.tasks.find((tt) => tt.id === taskId)
    const trimmed = value.trim()
    if (!task) return
    const same = task.title === trimmed
    if (same || !trimmed) return
    void withLock(() => runLine(`/tasks rename ${taskId} ${JSON.stringify(trimmed)}`))
  }

  const expand = () => {
    uiActions.open()
    if (Date.now() - Math.max(data.lastUpdate, syncedAt) > 5_000) {
      void refresh()
    }
  }

  const THEMES = ['native', 'glass', 'brutal', 'mono'] as const
  const style = (THEMES as readonly string[]).includes(ui.theme) ? ui.theme : 'native'
  const styleLabel = t(`style.${style}` as keyof typeof en)
  const cycleTheme = () => {
    const i = THEMES.indexOf(style as (typeof THEMES)[number])
    uiActions.setTheme(THEMES[(i + 1) % THEMES.length])
  }

  const panelRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  // dragphaseintervalpositiononlyintothisground state；mouseup onlywrite UI store（Otherwiseeach mousemove allSyncwrite localStorage）。
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)
  const dragPosRef = useRef<{ x: number; y: number } | null>(null)

  const handleDragStart = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return
    const rect = panelRef.current?.getBoundingClientRect()
    if (!rect) return
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top }
    const onMove = (ev: MouseEvent) => {
      if (!drag.current) return
      const width = panelRef.current?.offsetWidth ?? 380
      const x = Math.max(8, Math.min(window.innerWidth - width - 8, ev.clientX - drag.current.dx))
      const y = Math.max(8, Math.min(window.innerHeight - 64, ev.clientY - drag.current.dy))
      dragPosRef.current = { x, y }
      setDragPos({ x, y })
    }
    const onUp = () => {
      drag.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      if (dragPosRef.current) uiActions.setPanelPosition(dragPosRef.current)
      dragPosRef.current = null
      setDragPos(null)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // panelOpen/cutpagetimepatchOnceData。memorypagealsosend：itneed `boundTaskId`（Downgradebybutton）And `root`
  // allfrom `/tasks` payloadcome，onlyinTaskpagesendwillletmemorypageget null，DowngradebybuttonforeverDisable。
  // Commandnodethisbodyby TaskCommandNode hide，placewiththistimespatchDatanot willinpairwordsInkeepdowncanSeeRow。
  const refreshRef = useRef<() => void>(() => {})
  refreshRef.current = () => { void refresh() }
  // recordholdthiscopyDatabelong towhichitemsSession：cutSessionmustNoneConditionRefresh，cannotby 5s sectionflowswallowOnceafterpermanentdisplayolditemitem。
  const syncedSessionRef = useRef<string | null>(null)
  useEffect(() => {
    if (ui.closed || !sessionId) return
    if (syncedSessionRef.current !== sessionId) {
      syncedSessionRef.current = sessionId
      dataActions.reset()
      refreshRef.current()
      return
    }
    if (Date.now() - Math.max(data.lastUpdate, syncedAt) < 5_000) return
    refreshRef.current()
  }, [ui.closed, ui.view, sessionId])

  // replaceSessionreturntofirst screen；sameSessionInOfActionRefreshnot receivereturnalreadyputOfbatchtimes（Userscroll towhichthenstopinwhich）。
  useEffect(() => {
    setShownCount(TASK_PAGE_SIZE)
  }, [sessionId])

  // sentinelintoviewportthenputoutdownonebatch（Datainthisground，Noneneedpretake）。root must beColumnTableselfOfrollmovecontaindevice，
  // useviewportwhen root willNoneviewpanel 480px Ofuplimit、Onceputlight。none IntersectionObserver timebypagefootbybuttonfallback。
  // deps Inmustwith closed/minimized：receivetominiItemsOrcompletely hiddentimeColumnTable DOM willUninstall，Componentrealexamplebutstillactivewearing，
  // not repeatrunthis effect Ofwords，reexpandafternewsentinelno personobserve——ColumnTablewillstopinnthonebatch，andandnoneanyerror。
  useEffect(() => {
    if (ui.closed || ui.minimized || view !== 'task' || shownCount >= activeTasks.length) return
    const sentinel = sentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShownCount((n) => nextTaskCount(n, activeTasks.length))
      },
      { root: listRef.current ?? null, rootMargin: TASK_PREFETCH_MARGIN },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [ui.closed, ui.minimized, view, shownCount, activeTasks.length])

  // completely hidden：not renderanyeastwest
  if (ui.closed) {
    return null
  }

  // foldstate：miniItems
  if (ui.minimized) {
    const label = boundTask
      ? `${t('minibar.current')}: ${boundTask.title}`
      : activeTasks.length > 0
        ? `${t('minibar.current')}: ${activeTasks.length} ${t('minibar.tasks')}`
        : t('minibar.no-task')
    return (
      <MiniBar
        label={label}
        hint={t('minibar.click-expand')}
        showHints={showHints}
        position={ui.panelPosition}
        theme={style}
        onMove={uiActions.setPanelPosition}
        open={expand}
      />
    )
  }

  const doneCount = activeTasks.filter((task) => {
    const steps = task.steps || []
    // payloadin >50 Stepstimebytruncate：mustuseServiceendtotalamountjudge，Otherwise“before 50 StepsallComplete”willerrordisplayforwholeSingleComplete。
    const totalSteps = task.totals?.steps ?? steps.length
    const done = task.totals?.completedSteps ?? steps.filter((s) => s.status === 'completed').length
    return totalSteps > 0 && done === totalSteps
  }).length

  return (
    <div
      className={css.panel}
      ref={panelRef}
      style={{ left: (dragPos ?? ui.panelPosition).x, top: (dragPos ?? ui.panelPosition).y }}
      data-theme={style === 'native' ? undefined : style}
    >
      <div className={css.dragHandle} onMouseDown={handleDragStart} title={showHints ? t('task.drag') : undefined}>
        <div className={css.handleGrip} />
      </div>
      <header className={css.header}>
        <div className={css.headerLeft}>
          <Button
            type="button"
            className={css.headerIconBtn}
            onClick={cycleTheme}
            title={showHints ? styleLabel : undefined}
            aria-label={styleLabel}
          >
            <IconFolderOpenOutline16 className={css.headerIcon} />
          </Button>
          <h2 className={css.headerTitle}>{viewTitle}</h2>
        </div>
        <div className={css.headerRight}>
          <Button
            variant="ghost"
            size="sm"
            onClick={cycleView}
            aria-label={t('view.cycle')}
            title={showHints ? `${t('view.cycle')}（${view} → ${VIEW_CYCLE[(VIEW_CYCLE.indexOf(view) + 1) % VIEW_CYCLE.length]}）` : undefined}
          >
            {/* lucide notebook-tabs（view cycle icon） */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 6h4" />
              <path d="M2 10h4" />
              <path d="M2 14h4" />
              <path d="M2 18h4" />
              <rect width="16" height="20" x="4" y="2" rx="2" />
              <path d="M15 2v20" />
              <path d="M15 7h5" />
              <path d="M15 12h5" />
              <path d="M15 17h5" />
            </svg>
          </Button>
          {view === 'task' && (
            <span className={css.counts}>
              {activeTasks.length > 0
                ? `${t('panel.active')} ${activeTasks.length} · ${doneCount}/${activeTasks.length}`
                : ''}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            className={showHints ? undefined : css.hintsOff}
            onClick={() => uiActions.toggleHints()}
            aria-pressed={!showHints}
            aria-label={showHints ? t('panel.hints-off') : t('panel.hints-on')}
            title={showHints ? t('panel.hints-off') : t('panel.hints-on')}
          >
            <IconQuestionOutline14 size={16} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => uiActions.minimize()}
            aria-label={t('panel.minimize')}
            title={showHints ? t('panel.minimize') : undefined}
          >
            <IconChevronDownOutline14 />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => uiActions.close()}
            aria-label={t('panel.close')}
            title={showHints ? t('panel.close') : undefined}
          >
            <IconCloseOutline16 />
          </Button>
        </div>
      </header>

      {degraded.length > 0 && (
        <div className={css.notice}>{t('panel.degraded', { names: degraded.join(', ') })}</div>
      )}
      {/* when session service itself missing，"stillnoneSession"is misleading：the fallback note above is the reason。 */}
      {!sessionId && service(ctx, 'sessions') !== undefined && <div className={css.notice}>{t('panel.no-session')}</div>}
      {syncError && <div className={css.notice}>{t('panel.sync-failed')}: {syncError}</div>}

      {view !== 'task' ? (
        <MemoryView ctx={ctx} sessionId={sessionId} scope={view as InsightScope} root={data.root ?? null} boundTaskId={data.boundTaskId} showHints={showHints} t={t} />
      ) : activeTasks.length === 0 ? (
        <div className={css.emptyState}>
          <p className={css.emptyTitle}>{t('panel.empty')}</p>
          <p className={css.emptyDesc}>{t('panel.empty-desc')}</p>
          {syncing && <p className={css.syncHint}>{t('panel.syncing')}</p>}
        </div>
      ) : (
        <div ref={listRef} className={css.taskList}>
          {visibleTasks.map((task) => {
            const expanded = ui.expandedTaskIds.includes(task.id)
            const isBound = data.boundTaskId === task.id
            return (
              <TaskCard
                key={task.id}
                task={task}
                isBound={isBound}
                expanded={expanded}
                onToggleExpand={() => uiActions.toggleTaskExpanded(task.id)}
                onSwitch={() => handleAction('switch', task.id)}
                onUnbind={() => runLine('/tasks unbind')}
                onArchive={() => handleAction('archive', task.id)}
                onRename={(value) => commitTitle(task.id, value)}
                onEditStep={(index, value) => commitStepText(task.id, index, value)}
                onCycleStatus={(index) => cycleStatus(task.id, index)}
                onReorderSteps={(from, to) => reorderSteps(task.id, from, to)}
                onInsightAction={(action, id) => void handleInsightTask(action, id)}
                showHints={showHints}
                syncing={syncing}
                t={t}
              />
            )
          })}
          {syncing && <div className={css.syncHint}>{t('panel.syncing')}</div>}
          {shownCount < activeTasks.length && (
            <>
              <div ref={sentinelRef} className={css.memSentinel} aria-hidden="true" />
              {/* old browser/test stub has no IntersectionObserver：give a button，never stop silently。 */}
              {typeof IntersectionObserver === 'undefined' && (
                <div className={css.memFooter}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShownCount((n) => nextTaskCount(n, activeTasks.length))}
                  >
                    {t('panel.loadMore')}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}