/**
 * Task Panel Hooks — Stepsstep drag interaction logic（useTaskDrag）。
 * onlyDependency react + task-data-store type，dont touchData/UI store。
 */
import { useEffect, useRef, useState, useCallback } from 'react'

interface DragState {
  fromIndex: number
  stepContent: string
  clientX: number
  clientY: number
  dragging: boolean
}

/**
 * useTaskDrag — Stepsstep drag reorder（bindTaskinner，sameTaskcardOfStepsstepRowmove between）。
 *
 * interactionModel（dragfullprocessbyhold mousemark）：
 *  - StepsstepRowupbydown（leftKey、nonbybutton/input area）→ intoenterprebrowse；
 *  - byhold 350ms not loose，Orbyholdaftermoveexceed 6px → wakestartfollowwithmousemarkOffloatghostcard；
 *  - ghost hovertothisTaskcardinnerOfStepsstepRowtimedisplayblue insertenterline（uphalf=insertto thatRowbefore，downhalf=insertto thatRowafter）；
 *  - loosemanual（mouseup）：fallinhaveeffectposition → onReorder fallitem；fallincardexternal/otherOfTaskcard/originalRow
 *    （insertenterselfbeforeafter）/bybuttonioenterwaitcontrolup → Cancel；
 *  - 350ms inneroriginalgroundloosemanual = normalpointhit，not producegenerateghost；Esc → Cancel。
 */
export function useTaskDrag(
  taskId: string,
  isBound: boolean,
  onReorder: (fromIndex: number, toIndex: number) => void
) {
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null)

  // mostnewValuemirrorlike：dragphaseinterval window Listenonlyin“SessionStart/End”timeMount/Uninstall，
  // avoideachtimes mousemove UpgradeStatecauseListendevicerepeathang、connect 350ms fixtimedeviceallbycleardrop。
  const dragRef = useRef(dragState)
  dragRef.current = dragState
  const longPressTimer = useRef<number | undefined>(undefined)
  const dragOrigin = useRef<{ x: number; y: number } | null>(null)

  const clearTimer = useCallback(() => {
    if (longPressTimer.current !== undefined) {
      window.clearTimeout(longPressTimer.current)
      longPressTimer.current = undefined
    }
  }, [])

  const cancelDrag = useCallback(() => {
    clearTimer()
    dragOrigin.current = null
    document.body.style.userSelect = ''
    setDropTargetIndex(null)
    setDragState(null)
  }, [clearTimer])

  const startDrag = useCallback((
    fromIndex: number,
    stepContent: string,
    e: React.MouseEvent
  ) => {
    if (!isBound || e.button !== 0) return
    if (dragRef.current) return // already has preview/drag session
    e.preventDefault()
    e.stopPropagation()
    document.body.style.userSelect = 'none'
    dragOrigin.current = { x: e.clientX, y: e.clientY }
    setDropTargetIndex(null)
    setDragState({ fromIndex, stepContent, clientX: e.clientX, clientY: e.clientY, dragging: false })
    clearTimer()
    longPressTimer.current = window.setTimeout(() => {
      longPressTimer.current = undefined
      // 350ms longby → wakestartghostcard
      setDragState(prev => (prev ? { ...prev, dragging: true } : null))
    }, 350)
  }, [isBound, clearTimer])

  /** calculatecalculatecertainRowup y sitmarkpairshouldOfinsertenterpos（Rownumberdownmark：uphalf=thatRowbefore，downhalf=thatRowafter）；nonthisTaskcardReturn null */
  const dropIndexAt = useCallback((row: Element, clientY: number): number | null => {
    const parentOl = row.closest('ol')
    if (!parentOl || !parentOl.closest(`article[data-task-id="${taskId}"]`)) return null
    const index = Array.from(parentOl.children).indexOf(row)
    const rect = row.getBoundingClientRect()
    return clientY < rect.top + rect.height / 2 ? index : index + 1
  }, [taskId])

  /** in (x,y) placeendcalculate：hithaveeffectfallpointrulerepeatqueue，OtherwiseCancel；andEndthistimesdrag */
  const commitDrop = useCallback((x: number, y: number) => {
    const cur = dragRef.current
    if (!cur || !cur.dragging) return
    const el = document.elementFromPoint(x, y) as HTMLElement | null
    // loosemanualpointinbybutton/ioenterwaitinteractioncontrolup：not fallitem，directlyCancel
    if (el && !el.closest('button, input, textarea, a')) {
      const row = el.closest('[data-step-row]')
      if (row) {
        const drop = dropIndexAt(row, y)
        if (drop !== null) {
          // RowdownmarkshapestyleOffallpoint：inserttoitemmarkRowbefore/after；fallinselforiginalposviewforCancel（not producegenerateemptyPush）
          const effective = drop > cur.fromIndex ? drop - 1 : drop
          if (effective !== cur.fromIndex) onReorder(cur.fromIndex, drop)
        }
      }
    }
    cancelDrag()
  }, [dropIndexAt, onReorder, cancelDrag])

  const active = dragState !== null

  useEffect(() => {
    if (!active) return

    const onMouseMove = (e: MouseEvent) => {
      const cur = dragRef.current
      if (!cur) return
      if (!cur.dragging) {
        // notto 350ms：moveexceedthresholdValueviewfordragStart（need notdeadwaitlongby）
        const origin = dragOrigin.current
        if (!origin) return
        if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < 6) return
        clearTimer()
        setDragState(prev => (prev ? { ...prev, dragging: true, clientX: e.clientX, clientY: e.clientY } : null))
      } else {
        setDragState(prev => (prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : null))
      }
      const row = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-step-row]')
      setDropTargetIndex(row ? dropIndexAt(row, e.clientY) : null)
    }

    const onMouseUp = (e: MouseEvent) => {
      const cur = dragRef.current
      if (!cur) return
      if (cur.dragging) {
        // dragmidloosemanual = fallitem/Cancel
        commitDrop(e.clientX, e.clientY)
      } else {
        // 350ms inneroriginalgroundloosemanual = normalpointhit
        cancelDrag()
      }
    }

    const onClick = (e: MouseEvent) => {
      // fallback：mouseup sendgenerateinwindowportexternalwaitsituationtime，downOncepointhitdirectlyendcalculate
      const cur = dragRef.current
      if (!cur || !cur.dragging) return
      commitDrop(e.clientX, e.clientY)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelDrag()
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('click', onClick, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.userSelect = ''
    }
  }, [active, taskId, dropIndexAt, onReorder, cancelDrag, commitDrop])

  useEffect(() => () => clearTimer(), [clearTimer])

  return { dragState, dropTargetIndex, startDrag, cancelDrag }
}
