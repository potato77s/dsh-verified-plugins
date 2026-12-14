/**
 * `show_task_panel` ToolcallOfSessioninnerView —— itOffunction is**put panelOpen**。
 *
 * whythisthings mustinthisIndo：panelOfdisplayState（closed / minimized）is**browseside**Of
 * （`task-ui-store.ts`），HostProcesstouchnot reachit。HostsideoriginalthiswriteOfis
 * `exec.ctx.events.emit('dsh:task-panel:show')`，andHostContractInrootthisnone `ctx`：
 *
 *   packages/core/tools/src/index.ts:418
 *   export interface ToolRunContext extends ToolExecution {
 *     deferContext(context: UserMessage): void
 *     concludeTurn(): void
 *   }
 *
 * thusthatitemsTooleachtimesallonlyReturn「Nonemethodgetupcontext」，panelfromcomenot willOpen —— PluginInuniqueOf
 * HostCommandoutside，This isnthtwoitems"writedonebutno generateeffect"Ofsurface（detailSee CHANGELOG 0.5.14）。
 *
 * positivesureOfpositionisHostgiveoutOfextendpoint：`ui-tool` Registerdone `conversation.chat.node`（key `tool-call`），
 * itsdownhaveitemsby**Toolname**dividesendOfitemslot `tool.call.toolview`（Contractoriginaltext：*Any name is allowed,
 * including tools registered by your package. Register with `key: '<tool name>'`*）。
 * inthisInrecognizecollar `show_task_panel` this key，Toolresultonerenderthenput panelOpen。
 */
import { useEffect, useRef } from 'react'
import { taskUIStore } from './task-ui-store.ts'

/**
 * onlyin**presentfieldExecute**timeOpenpanel。
 *
 * historynodeinRefresh / cutreplaceSessionafterMounttimewill**directly**placeat `result` stagesegment；presentfieldcallrulewillfirstviapass
 * `preparing` / `start`。thisAnd `/tasks` CommandnodeuseOfcriteriasamemodel（See `TaskCommandNode.tsx`
 * Of `live` ref）：Refreshafteronlydisplay、not againopenpanel，OtherwiseeachtimesOpenSessionallwillbounceOncepanel。
 */
export function ShowTaskPanelNode(props: any) {
  const phase = props?.phase
  const live = useRef(phase !== 'result')
  useEffect(() => {
    if (phase !== 'result' || !live.current) return
    live.current = false
    taskUIStore.actions.open()
  }, [phase])
  // not renderanyRow：recognizecollar key will**Replace**throughuseToolRow，andthistimescallOffullpartmeaningthenisopenpanel，
  // keeponeRow"Openpanel"Ofnoisenot such asletpanelselfsaywords。
  return null
}

/** put `show_task_panel` OfViewRegisterintoHostOf `tool.call.toolview` slot。 */
export function registerShowTaskPanelView(slots: any, keep?: (off: unknown) => void): void {
  slots.inject('tool.call.toolview', () => {
    const off = slots.register(
      { name: 'tool.call.toolview', key: 'show_task_panel' },
      ShowTaskPanelNode,
    )
    if (typeof keep === 'function') keep(off)
  })
}
