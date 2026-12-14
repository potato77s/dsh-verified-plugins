/**
 * dsh-project-memory Client Entry
 *
 * dsh web (rc.1) Of client PluginContractfor cordis client plugin：
 *   export const inject = [<client Servicename>...]
 *   export function apply(ctx) { ... }
 *
 * thisPlugin**no top-level `inject` declareRequiredService**（See services.ts）：itisassembly-time gate，missingoneitemHost
 * thenrootthisnot call apply()，Tablepresentis"Pluginoutproblem、boundarysurfaceupbutsilentinfolose"。Servicechangeby `service()` presentfieldprobe，
 * missingdoneaccording toconstantMount、panelupdisplayoriginalcause、logInhitoneItemspointnamemissingitemOfalert。
 *
 * panelRegisterinto `shell.overlay`（Frame levelfloatlayer，additive ColumnTableslot）：
 * thatslotby ui-layout Of AppFrame declarerender（scope root，independentatrollmovecontaindevice），
 * Default click-through，Itemsitemselfneedopenstart pointer-events。
 *
 * onlyDependencyHost seed mentionprovideOfModule（react / dsh-client-ui-primitives），
 * Datavia remote.commands.execute Execute /tasks Commandget JSON snapshot。
 *
 * otheroneOptionalenhance：self-builtOf `/` menuSinglesource（slash.ts），putthreeItemsCommandreceiveintoonewithchartmarkand
 * smallsectiontitleOf「workflow」Group。it**wholebodyisOptionalOf**——Hostnone slash TriggerdeviceServicetimesilentskippass。
 */
import { createElement } from 'react'
import { TaskPanelEntry } from './TaskPanel.tsx'
import { TaskCommandNode } from './TaskCommandNode.tsx'
import { registerShowTaskPanelView } from './ShowTaskPanelNode.tsx'
import { taskUIStore } from './task-ui-store.ts'
import { createSlashSource } from './slash.ts'
import { DEGRADED_GRACE_MS, later, missingServices, service } from './services.ts'
import { registerSettingsCard } from './settings-card.tsx'

const NS = 'dsh-project-memory'

export const name = NS

/**
 * top level `inject` **keepempty**（RequiredServiceOfsoftDependencyclearSinglein services.ts Of `REQUIRED_SERVICES`）。
 *
 * thisnotomit，andisContractchoosechoose：cordis Oftop level inject isassembly-time gate，missingoneitemthenrootthisnot call
 * `apply()` —— wholeitems client halfedgesilentinfolose。keepemptyafter apply() onefixwillbycall，Servicemissingby
 * `missingServices()` inRuntimesayclear（panelupdisplay + logalert）。
 */
export const inject: readonly string[] = []

/**
 * Registerself-builtOf `/` menuSinglesource（See slash.ts）。
 *
 * wholesegmentallis**Optionalenhance**：Hostnone `inputTriggers` Service、OrthatServicereplacedoneContracttime，absolutecannottherefore
 * letwholeitems client Pluginhangdrop——that timeconnectTaskpanelonestartinfolose。`inputTriggers` thereforenot intoany `inject`
 * declare，andisgoembedset `ctx.inject` + twolayer try/catch（top level inject notfullsufficienttime cordis rootthisnot will
 * call apply，See services.ts）。
 * @param ctx - client rootupcontext
 */
function registerSlashSource(ctx: any): void {
  if (typeof ctx?.inject !== 'function') {
    console.warn(`[${NS}] host has no ctx.inject — slash menu group disabled`)
    return
  }
  try {
    // onlywaittruepositiveusetoOftwoitem：`inputTriggers` isRegisterentry，`sessions` usecomeinfocostTrigger token。
    // thatthreeRow**not sendHostCommand**（pureclientopenpanelpage），placewithnot put `remote.commands` writeintothisIn ——
    // fewoneassembly-time gate，thenfewonekind"menuSingleGroupforevernot outpresent"Ofsilentform。
    ctx.inject(['inputTriggers', 'sessions'], (scope: any) => {
      try {
        const inputTriggers = scope?.inputTriggers
        if (!inputTriggers || typeof inputTriggers.registerSource !== 'function') {
          console.warn(`[${NS}] host has no inputTriggers.registerSource — slash menu group disabled`)
          return
        }
        const source = createSlashSource(scope, {
          sessions: scope.sessions,
          // menuSingleRowis「OpenpanelOfcertainonepage」：directlyfallto UI store，not bypassHostCommand
          // （panelOf closed/view isbrowsesideState，HostCommandtouchnot reach）。
          openView: (view) => taskUIStore.actions.openView(view),
        })
        scope.effect(() => inputTriggers.registerSource(source), 'dsh-project-memory: slash source')
      } catch (err) {
        console.warn(`[${NS}] slash source registration failed:`, err)
      }
    })
  } catch (err) {
    console.warn(`[${NS}] slash source injection failed:`, err)
  }
}

/**
 * MountTaskpanel（`shell.overlay` floatlayer + SessioninnerCommandnode + `show_task_panel` ToolView）。
 *
 * `slots` sameissoftDependency：presentbecomeOfthenuse；nonethen**waitit**（cordis Of `ctx.inject` isembedsetInjected，
 * onlygatethissegmentCallback，Pluginthisbodyaccording tosampleMount）。waitnot reachtimeby {@link reportDegradedLater} descriptionoriginalcause。
 * @param ctx - client rootupcontext
 */
function registerTaskPanel(ctx: any): void {
  const mount = (slots: any, effect?: (fn: () => () => void) => void): void => {
    if (!slots || typeof slots.inject !== 'function') {
      console.warn(`[${NS}] host has no slots service — task panel disabled`)
      return
    }
    // each register allhangto effect up：HMR/DisableagainEnabletimefirstreleaseputoldRegister，Otherwisesame id repeatrepeatRegisterwillthrow。
    const keep = (off: unknown): void => {
      if (typeof off !== 'function') return
      const dispose = () => {
        try {
          off()
        } catch {
          // Hostalreadyviasplitdropthisslot：ignore
        }
      }
      if (typeof effect === 'function') effect(() => dispose)
    }
    const register = (spec: object, component: any): void => {
      try {
        keep(slots.register(spec, component))
      } catch (err) {
        console.warn(`[${NS}] slot registration failed:`, err)
      }
    }

    try {
      slots.inject('shell.overlay', () => register(
        {
          name: 'shell.overlay',
          id: 'dsh-project-memory-task-panel',
          order: 100, // float layer order：below toast/popup is enough，higher renders later
        },
        () => createElement(TaskPanelEntry, { ctx })
      ))

      // SessioninnerCommandnode：byCommandname key connectmanagerender，Replaceinnersetlargesegmenttextthiscard
      // （textthiscontains JSON payload，onlypanelneedneedit），avoidpayloadspampairwords。
      // MergeafteronlyremainingoneItemsUserCommand /tasks（sub-verballrecordinsameoneCommandnamedown）。
      slots.inject('conversation.chat.commandview', () => register(
        { name: 'conversation.chat.commandview', key: 'tasks' },
        () => createElement(TaskCommandNode, { ctx })
      ))

      // ToolcallView：`show_task_panel` Ofuniquerealboundaryeffectresultthenisopenpanel，andpanelStateinbrowseside；
      // HostProcesstouchnot reachit（HostContractIn `ToolRunContext` none `ctx`）。recognizecollarthis**Toolname**after，
      // Toolresultonerenderthenput panelOpen —— See ShowTaskPanelNode.tsx。
      registerShowTaskPanelView(slots, keep)
    } catch (err) {
      console.warn(`[${NS}] task panel registration failed:`, err)
    }
  }

  if (typeof ctx?.inject === 'function') {
    try {
      ctx.inject(['slots'], (scope: any) => mount(scope?.slots ?? service(ctx, 'slots'), scope?.effect))
      return
    } catch (err) {
      console.warn(`[${NS}] slots injection failed:`, err)
    }
  }
  mount(service(ctx, 'slots'), typeof ctx?.effect === 'function' ? ctx.effect.bind(ctx) : undefined)
}

/**
 * passdonewidelimitphasestillthenreadnot reachRequiredServicetime，hit**oneItems**pointnamemissingitemOfalert。
 *
 * whynot in `apply()` Inimmediatelyreport：assemblyisAsyncOf，apply timecertainitemsServicestillno  provide isnormalOf
 * （thatsampleeachtimesstartallwillerrorreport）。widelimitphaseafterstillmissing，thenistrueOfmissing —— thisItemslogis"silentinfolose"Ofreversesurface。
 * @param ctx - client rootupcontext
 */
function reportDegradedLater(ctx: any): void {
  later(ctx, DEGRADED_GRACE_MS, () => {
    const missing = missingServices(ctx)
    if (missing.length === 0) return
    console.warn(
      `[${NS}] degraded: client service(s) unavailable in this assembly: ${missing.join(', ')}`
      + ' — the client half is mounted anyway; the task panel shows the same reason.',
    )
  })
}

export function apply(ctx: any): void {
  // top levelnot againhaveanyhardDependency：thisInOffewStepsallinmissingServicetimeDowngrade，absolutenot earlyreturn（earlyreturnthenissilentinfolose）。
  registerTaskPanel(ctx)
  registerSlashSource(ctx)
  // Plugindetail pageOfcanviewtransformsetting：Hostnone settings / configForms timewholesegmentnot run（See settings-card.tsx）。
  registerSettingsCard(ctx)
  reportDegradedLater(ctx)
}
