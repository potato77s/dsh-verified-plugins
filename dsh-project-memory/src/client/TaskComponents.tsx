/**
 * Task Panel Presentational Component — MiniBar（fold miniItems）And TaskCard（Taskcard）。
 * pure render + card localRowinternal edit/dragState，Actionvia props Callbackhand overgivecontaindevice（TaskPanel.tsx）。
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@deepseek-ai/dsh-client-ui-primitives'
// icon gocompat layer：0.1.5 use IconXxx14/16，0.1.7+ changebecome IconXxxRegular + size prop
import {
  IconChevronDownOutline14,
  IconChevronUpOutline14,
  IconCheckOutline16,
  IconPlayOutline16,
  IconFolderOpenOutline16,
} from './icons.ts'
import { createTranslate } from './locales.ts'
import { insightKindLabel } from './kind-label.js'
import { useTaskDrag } from './task-hooks.ts'
import { type Task, type TaskStep } from './task-data-store.ts'
import { timeAgo } from '../util/relative-time.js'
import css from './TaskPanel.module.css'

type InsightAction = 'confirm' | 'promote' | 'delete'

function StepIcon({ status }: { status: TaskStep['status'] }) {
  if (status === 'completed') return <IconCheckOutline16 className={css.stepDone} />
  if (status === 'in_progress') return <IconPlayOutline16 className={css.stepRun} />
  return <span className={css.stepPending} />
}

/**
 * double clickjudgewindowport（ms）。
 * Singlehit（such ascardexpand/collapse）willdelaythattimelongExecute：ifphaseintervalreceivetonthtwotimespointhitruleby“double click”HandleandCancelSinglehit，
 * fromandavoid“nthonedownfirstexpand/collapse、layoutposmoveafternthtwodownpointnot reachitemmark”Ofproblem。
 * numberValueiscanperceiveAndcanrelypropertyOffoldmid：toosmallslowdouble clickwillinvalid，toolargeSinglehitwillshow“flesh”。
 */
const CLICK_SINGLE_DELAY_MS = 250

/**
 * Rowinnerselfadaptshouldhighdegreetextthiseditdevice（textarea）。
 * editbodyverifyAndSingleRowioenterConsistent（Enter Commit / Shift+Enter replaceRow / Esc Cancel / losefocusCommit），
 * buthighdegreewithinnercontainselfmoveincreaselong（byrealboundaryrenderRowhightestamount），mostmultiple maxRows Rowafterinnerpartrollmove，
 * ResolvelongStepsstep/longTasknameonlycansqueezeinoneRowInhorizontaltowardrollmoveeditOfproblem。
 */
interface InlineEditorProps {
  value: string
  className?: string
  maxRows?: number
  disabled?: boolean
  onValueChange: (value: string) => void
  onCommit: () => void
  onCancel: () => void
}

function InlineEditor({ value, className, maxRows = 8, disabled = false, onValueChange, onCommit, onCancel }: InlineEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  // indrawsystembeforebyrealinnercontaintestamountandwritedeadhighdegree：innercontain <= maxRows RowtimejustgoodPackagehold，exceedoutafterinnerpartrollmove。
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    const cs = getComputedStyle(el)
    const lineHeight = parseFloat(cs.lineHeight) || 20
    const padV = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
    const borderV = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
    const cap = maxRows * lineHeight + padV + borderV
    const height = Math.min(el.scrollHeight, cap)
    el.style.height = `${height}px`
    el.style.overflowY = el.scrollHeight > cap ? 'auto' : 'hidden'
  }, [value, maxRows])

  return (
    <textarea
      ref={ref}
      className={className}
      rows={1}
      value={value}
      autoFocus
      disabled={disabled}
      spellCheck={false}
      onChange={(e) => onValueChange(e.target.value)}
      onFocus={(e) => {
        // lightmarkputtoendtail，facilitatedirectlyinoriginaltextaftercontinueioenter
        const len = e.target.value.length
        e.target.setSelectionRange(len, len)
      }}
      onBlur={onCommit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          onCommit()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          onCancel()
        }
      }}
    />
  )
}

interface MiniBarProps {
  label: string
  hint: string
  showHints: boolean
  position: { x: number; y: number }
  theme: string
  onMove: (pos: { x: number; y: number }) => void
  open: () => void
}

export function MiniBar({ label, hint, showHints, position, theme, onMove, open }: MiniBarProps) {
  const barRef = useRef<HTMLDivElement>(null)
  const down = useRef<{ dx: number; dy: number; sx: number; sy: number; moved: boolean } | null>(null)

  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    const rect = barRef.current?.getBoundingClientRect()
    if (!rect) return
    down.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, sx: e.clientX, sy: e.clientY, moved: false }
    const onMoveEv = (ev: MouseEvent) => {
      const d = down.current
      if (!d) return
      if (!d.moved && Math.abs(ev.clientX - d.sx) + Math.abs(ev.clientY - d.sy) > 4) d.moved = true
      if (d.moved) {
        const w = barRef.current?.offsetWidth ?? 260
        const h = barRef.current?.offsetHeight ?? 34
        const x = Math.max(8, Math.min(window.innerWidth - w - 8, ev.clientX - d.dx))
        const y = Math.max(8, Math.min(window.innerHeight - h - 8, ev.clientY - d.dy))
        onMove({ x, y })
      }
    }
    const onUpEv = () => {
      const d = down.current
      down.current = null
      window.removeEventListener('mousemove', onMoveEv)
      window.removeEventListener('mouseup', onUpEv)
      if (d && !d.moved) open()
    }
    window.addEventListener('mousemove', onMoveEv)
    window.addEventListener('mouseup', onUpEv)
  }

  return (
    <div
      ref={barRef}
      className={css.miniBar}
      style={{ left: position.x, top: position.y }}
      data-theme={theme === 'native' ? undefined : theme}
      onMouseDown={onMouseDown}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open()
        }
      }}
      role="button"
      tabIndex={0}
      title={showHints ? hint : undefined}
      aria-label={hint}
    >
      <IconFolderOpenOutline16 className={css.miniIcon} />
      <span className={css.miniText}>{label}</span>
      <IconChevronUpOutline14 className={css.miniChevron} />
    </div>
  )
}

interface TaskCardProps {
  task: Task
  isBound: boolean
  expanded: boolean
  onToggleExpand: () => void
  onSwitch: () => void
  onUnbind: () => void
  onArchive: () => void
  onRename: (value: string) => void
  onEditStep: (index: number, value: string) => void
  onCycleStatus: (index: number) => void
  onReorderSteps: (fromIndex: number, toIndex: number) => void
  onInsightAction?: (action: InsightAction, id: string) => void
  showHints: boolean
  syncing: boolean
  t: ReturnType<typeof createTranslate>
}

export function TaskCard({
  task,
  isBound,
  expanded,
  onToggleExpand,
  onSwitch,
  onUnbind,
  onArchive,
  onRename,
  onEditStep,
  onCycleStatus,
  onReorderSteps,
  onInsightAction,
  showHints,
  syncing,
  t,
}: TaskCardProps) {
  const steps = task.steps || []
  const { dragState, dropTargetIndex, startDrag, cancelDrag } = useTaskDrag(task.id, isBound, onReorderSteps)

  // Rowinternal editState（thiscard local）：double clickintoenter，Enter/losefocusCommit，Esc Cancel。
  const [stepEdit, setStepEdit] = useState<{ index: number; value: string } | null>(null)
  const [titleEdit, setTitleEdit] = useState<{ value: string } | null>(null)

  const done = steps.filter((s) => s.status === 'completed').length
  const pct = steps.length > 0 ? Math.round((done / steps.length) * 100) : 0
  // expandafterultimatelyhavenoneeastwestcanlook：teamcardnot renderemptyOf“Stepsstep”segment，ifalsononeFiles/memoryItemsitem，
  // expandonlywillkeeponewithedgeframeOfemptyframe，placewithdirectlynot renderbody，alsonot displayexpandarrowhead。
  const showStepsSection = !(task.teamTaskId && steps.length === 0)
  const showFilesSection = (task.files?.length ?? 0) > 0
  const insights = Array.isArray(task.insights) ? task.insights : []
  const showInsightsSection = Boolean(onInsightAction) && insights.length > 0
  const hasBody = showStepsSection || showFilesSection || showInsightsSection

  const commitStepEdit = (index: number) => {
    if (!stepEdit || stepEdit.index !== index) return
    // SyncmidCommitwillby withLock silentdiscarddrop；keepkeepeditstate，waitthisroundEndagainletUserCommit。
    if (syncing) return
    const value = stepEdit.value
    setStepEdit(null)
    onEditStep(index, value)
  }

  const commitTitleEdit = () => {
    if (titleEdit === null) return
    if (syncing) return
    const value = titleEdit.value
    setTitleEdit(null)
    onRename(value)
  }

  // —— cardheadSinglehit(expand/collapse)Anddouble click(editTaskname)Oftimeseqjudge ——
  // SinglehitActiondelay CLICK_SINGLE_DELAY_MS Execute；ifinwindowportinnerreceivetonthtwotimespointhit，CancelSinglehit、
  // hitTasknameruledirectlyintoenteredit，avoid“nthonedownalreadyexpand/collapse、layoutposmove、nthtwodownpointnot reachTaskname”。
  const headClickTimer = useRef<number | null>(null)
  // editStatedown，pointcardheadarbitraryplacewillfirstTriggerlosefocusCommit；thattimespointhitnot shouldagainwhenwork“cutreplaceexpand”OfSinglehit。
  const suppressHeadClick = useRef(false)
  useEffect(() => () => {
    if (headClickTimer.current !== null) window.clearTimeout(headClickTimer.current)
  }, [])

  const handleHeadClick = (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => {
    if (suppressHeadClick.current) {
      // upOnce mousedown fallintitleeditframeinner（losefocusCommitproducegenerate），swallowthistimespointhit，not cutreplaceexpand
      suppressHeadClick.current = false
      return
    }
    if (titleEdit !== null) return
    const target = e.target as HTMLElement
    const onTitle = isBound && target.closest('[data-card-title]') !== null
    if (headClickTimer.current !== null) {
      // nthtwotimespointhit → double click：CancelwaitExecuteOfSinglehitAction
      window.clearTimeout(headClickTimer.current)
      headClickTimer.current = null
      if (onTitle) setTitleEdit({ value: String(task.title ?? '') })
      else onToggleExpand()
      return
    }
    headClickTimer.current = window.setTimeout(() => {
      headClickTimer.current = null
      onToggleExpand()
    }, CLICK_SINGLE_DELAY_MS)
  }

  return (
    <article data-task-id={task.id} className={`${css.card}${isBound ? ` ${css.cardBound}` : ''}`}>
      <div
        className={css.cardHead}
        role="button"
        tabIndex={0}
        onClick={handleHeadClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleHeadClick(e)
          }
        }}
        onMouseDownCapture={() => {
          // titleEditing，pointhitcardheadarbitraryplaceallwillfirstlosefocusCommit；markrecordthattimespointhitwithin onClick midswallow，
          // avoid“changenameCommitonedown、cardalsocollapse/expandonedown”Oferrorcutreplace。
          if (titleEdit !== null) suppressHeadClick.current = true
        }}
        onDoubleClick={(e) => e.preventDefault()}
        aria-expanded={expanded}
      >
        <div className={css.cardTitleRow}>
          {isBound && <span className={css.boundBadge}>{t('task.current')}</span>}
          {isBound && titleEdit !== null ? (
            <InlineEditor
              className={css.editorArea}
              value={titleEdit.value}
              maxRows={4}
              disabled={syncing}
              onValueChange={(value) => setTitleEdit({ value })}
              onCommit={commitTitleEdit}
              onCancel={() => setTitleEdit(null)}
            />
          ) : (
            <span
              data-card-title
              className={`${css.cardTitle}${isBound ? ` ${css.cardTitleEditable}` : ''}`}
              title={isBound && showHints ? t('task.title-edit') : undefined}
              onDoubleClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                if (isBound && !syncing) setTitleEdit({ value: String(task.title ?? '') })
              }}
            >
              {task.title}
            </span>
          )}
        </div>
        <div className={css.cardMeta}>
          {steps.length > 0 && <span className={css.progressText}>{done}/{steps.length}</span>}
          <span className={css.updated}>{timeAgo(task.updatedAt || task.lastActiveAt, '')}</span>
          {hasBody && <span className={css.chevron}>{expanded ? <IconChevronUpOutline14 /> : <IconChevronDownOutline14 />}</span>}
        </div>
      </div>
      {steps.length > 0 && (
        <div className={css.track}>
          <div className={css.trackFill} style={{ width: `${pct}%` }} />
        </div>
      )}
      {expanded && hasBody && (
        <div className={css.cardBody}>
          {/* team task card does not render empty“step”segment（steps maintained by host team task board），other cards remain unchanged。 */}
          {showStepsSection && (
            <div className={css.section}>
              <div className={css.sectionLabel}>
                {t('task.steps')}
                {steps.length > 0 && <span className={css.sectionCount}>{steps.length}</span>}
              </div>
              {steps.length > 0 ? (
                <>
                  <ol className={css.stepsList}>
                    {steps.map((step, i) => {
                      const stepIsEditing = stepEdit !== null && stepEdit.index === i
                      const stepIsDragging = dragState?.dragging && dragState.fromIndex === i
                      const isDropTarget = dropTargetIndex === i
                      const isDropTargetAfter = dropTargetIndex === i + 1
                      return (
                        <li
                          key={i}
                          data-step-row
                          className={`${css.stepRow}${stepIsDragging ? ` ${css.stepDragging}` : ''}${isDropTarget ? ` ${css.dropTargetBefore}` : ''}${isDropTargetAfter ? ` ${css.dropTargetAfter}` : ''}`}
                          onMouseDown={(e) => {
                            if (e.button !== 0) return
                            if (!isBound || syncing) return
                            // interactioncontrol（Statechartmark、editioenterframewait）upnot intoenterdrag
                            const el = e.target as HTMLElement
                            if (el.closest('button, input, textarea, a')) return
                            startDrag(i, step.content, e)
                          }}
                        >
                          {isBound ? (
                            <button
                              type="button"
                              className={css.stepToggle}
                              disabled={syncing}
                              onClick={(e) => { e.stopPropagation(); onCycleStatus(i) }}
                              title={showHints ? `${t('step.completed')}/${t('step.in-progress')}/${t('step.pending')}` : undefined}
                            >
                              <StepIcon status={step.status} />
                            </button>
                          ) : (
                            <StepIcon status={step.status} />
                          )}
                          {stepIsEditing ? (
                            <InlineEditor
                              className={css.editorArea}
                              value={stepEdit!.value}
                              maxRows={10}
                              disabled={syncing}
                              onValueChange={(value) => setStepEdit({ index: i, value })}
                              onCommit={() => commitStepEdit(i)}
                              onCancel={() => setStepEdit(null)}
                            />
                          ) : (
                            <span
                              className={`${css.stepContent}${step.status === 'completed' ? ` ${css.stepContentDone}` : ''}${step.status === 'in_progress' ? ` ${css.stepContentRun}` : ''}${isBound ? ` ${css.stepEditable}` : ''}`}
                              title={isBound && showHints ? t('step.edit-hint') : undefined}
                              onDoubleClick={(e) => {
                                e.stopPropagation()
                                if (isBound && !syncing) setStepEdit({ index: i, value: String(step.content ?? '') })
                              }}
                            >
                              {step.content}
                            </span>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                  {dragState && dragState.dragging && (
                    <div
                      className={css.dragGhost}
                      style={{
                        left: dragState.clientX + 12,
                        top: dragState.clientY - 20,
                      }}
                    >
                      <div className={css.dragGhostCard}>
                        <span className={css.dragGhostContent}>{dragState.stepContent}</span>
                        <button
                          type="button"
                          className={css.dragGhostClose}
                          style={{ pointerEvents: 'auto' }}
                          onClick={(e) => { e.stopPropagation(); cancelDrag() }}
                          title={showHints ? t('drag.cancel') : undefined}
                          aria-label={t('drag.cancel')}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className={css.muted}>{t('panel.empty-desc')}</div>
              )}
            </div>
          )}

          {showFilesSection && (
            <div className={css.section}>
              <div className={css.sectionLabel}>
                {t('task.files')}
                <span className={css.sectionCount}>{task.files.length}</span>
              </div>
              <ul className={css.filesList}>
                {task.files.slice(0, 12).map((file, i) => (
                  <li key={i}>
                    <button
                      className={css.fileRow}
                      onClick={() => navigator.clipboard?.writeText(file.path)}
                      title={showHints ? `${t('file.copy')}: ${file.path}${file.line ? `:${file.line}` : ''}` : undefined}
                    >
                      <span className={css.fileDot} />
                      <span className={css.filePath}>{file.path}</span>
                      {file.line && <span className={css.fileLine}>:{file.line}</span>}
                    </button>
                  </li>
                ))}
                {(task.files?.length ?? 0) > 12 && (
                  <li className={css.muted}>… total {task.files.length} pieces</li>
                )}
              </ul>
            </div>
          )}

          {onInsightAction && showInsightsSection && (
            <div className={css.section}>
              <div className={css.sectionLabel}>
                {t('mem.section-label')}
                <span className={css.sectionCount}>{insights.length}</span>
              </div>
              <ul className={css.memList}>
                {insights.map((ins) => (
                  <li key={ins.id} className={css.memRow}>
                    <div className={css.memTitle}>
                      <span className={css.kindBadge}>{insightKindLabel(ins.kind, t)}</span>
                      <span>{ins.title || ins.id}</span>
                      {ins.draft && <span className={`${css.badge} ${css.badgeDraft}`}>{t('mem.draft')}</span>}
                    </div>
                    <div className={css.memActs}>
                      {ins.draft && (
                        <Button variant="outline" size="sm" disabled={syncing} onClick={() => onInsightAction('confirm', ins.id)}>
                          {t('mem.confirm')}
                        </Button>
                      )}
                      <Button variant="outline" size="sm" disabled={syncing} onClick={() => onInsightAction('promote', ins.id)}>
                        {t('mem.promote')}
                      </Button>
                      <Button variant="outline" size="sm" disabled={syncing} onClick={() => onInsightAction('delete', ins.id)}>
                        {t('mem.delete')}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={css.cardFooter}>
            <Button variant="outline" size="sm" disabled={isBound || syncing} onClick={onSwitch}>
              {t('task.switch')}
            </Button>
            {isBound && (
              <Button variant="outline" size="sm" disabled={syncing} onClick={onUnbind} title={showHints ? t('task.unbind') : undefined}>
                {t('task.unbind')}
              </Button>
            )}
            <Button variant="outline" size="sm" disabled={syncing} onClick={onArchive}>
              {t('task.archive')}
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}
