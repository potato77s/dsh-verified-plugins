/**
 * self-built `/` Triggersource：threeViewentries synthesized into one「workflow」Group，onlyto menuSingleInaddRow，not sendCommand；Hostonlygive
 * nthoneside definitionId assemblyFacade，placewithtitlegocandidateOf `section`（`slash.menu` by ui-input-trigger uniqueoccupy）。
 * panel `closed`/`view` isbrowsesideState，directlytune `openView(view)`；neitherimplement matchSpace / matchEnter。
 */
import type { ComponentType } from 'react'
import { translatorFor, type Translator } from './i18n.ts'
import type { PanelView } from './task-ui-store.ts'
import { IconChecklistOutline16, IconGlobeOutline16, IconLightOutline16 } from './icons.ts'

/** sourceOfstablemarkrecognize：same trigger innerunique，repeatrepeatRegisterwillthrow error。 */
export const SLASH_SOURCE_NAME = 'project-memory'

/**
 * GroupOfsortweight（moresmallmorerelybefore，notsettimeDefault 0）。HostinnersetsourcealltakeDefault 0，placewith 1 = queuein
 * 「instruction / skillcan / itemwisdomcanbody」after；otherPluginifalsokeepDefault 0 willqueueinmepluralbeforesurface，1 ismostconnectnearOffoldmid。
 */
export const SLASH_SOURCE_ORDER = 1

/** oneRowcandidate：candidate name Andtitlesame origin（thisgroundtransformtextthis），namenameimmediatelyidentity、immediatelytitle。 */
interface SlashRow {
  /** dictionary key：alreadyworkcandidate name（Groupinneruniqueidentity）alsoworkRowtitle。 */
  readonly labelKey: string
  /** Rowdescriptiondictionary key。 */
  readonly descriptionKey: string
  /** Rowchartmark；chartmarknamebyHostVersionselfadaptshould，See icons.ts。 */
  readonly icon: ComponentType<{ size?: number; className?: string }>
  /** quotaexternalSearchword：candidate name isChinese，latinioenter（task / memory…）relythissomehit。 */
  readonly match: readonly string[]
  /** pointhitafterOpenOfpanelViewpage。**pureclientAction**，not bypassHostCommand。 */
  readonly view: PanelView
}

/** menuSinglethreeRow。orderimmediatelyrenderorder；titlerepeatusepanelalreadyhaveOf view.* textcase，guaranteeAndpanelViewnameConsistent。 */
const ROWS: readonly SlashRow[] = [
  {
    labelKey: 'view.task',
    descriptionKey: 'slash.tasks-desc',
    icon: IconChecklistOutline16,
    match: ['tasks', 'task'],
    view: 'task',
  },
  {
    labelKey: 'view.project',
    descriptionKey: 'slash.project-desc',
    icon: IconLightOutline16,
    match: ['memory', 'project', 'insight'],
    view: 'project',
  },
  {
    labelKey: 'view.global',
    descriptionKey: 'slash.global-desc',
    icon: IconGlobeOutline16,
    match: ['memory', 'global', 'insight'],
    view: 'global',
  },
]

/** thisPluginOf client upcontextproject：onlylookgettothisfewitemsability，avoidputwholeitems cordis ctx passintocome。 */
export interface SlashSourceDeps {
  /** SessionService（`sessions`）：put sessionId replacereturnSession scope，Used forinfocostTrigger token。 */
  readonly sessions: any
  /** Openpanelandcuttopointfixpage（`taskUIStore.actions.openView`）。InjectedRather thandirectly import，sideconvenientmostsmallreplacebodySingletest。 */
  openView(view: PanelView): void
}

/**
 * oneroundcandidate：putthreeRowassemblybecomemenuSingleRow，againbyQueryAndpositionFilter。
 * threeRowallnot connectParameter（Actionfullinpanel cardIn），placewithpositionFilteronlydoonepiecething：non leading positionnot bouncethiswholeGroup
 * （RowinneroutpresentOf `/` multiplehalfispath）。
 * @param t - translatefuncnumber。
 * @param req - HostgiveOfcandidateRequest（query / position）。
 * @returns menuSingleRow；forevernot Throw。
 */
export function buildSlashCandidates(t: Translator, req: any): readonly Record<string, unknown>[] {
  if (req?.position !== undefined && req.position !== 'leading') return []
  const query = typeof req?.query === 'string' ? req.query.trim().toLowerCase() : ''
  const rows = ROWS.map((row) => {
    const title = t(row.labelKey)
    return {
      name: title,
      // label And name mutualsame → MenuView not rendertailwithothername（thissomeisViewentry，notCommandname）
      label: title,
      description: t(row.descriptionKey),
      icon: row.icon,
      // eachoneRowallwith section → MenuView not renderGrouptitleRow，onlyrenderthistitle。
      section: t('slash.group'),
      // **not with line**：thisthreeRownotCommand，isOpenpanelcertainonepage；Actionin onPick Inby name queryTablegetto。
      terms: [title, ...row.match].map((term) => term.toLowerCase()),
    }
  })
  return rows
    .filter((row) => query === '' || row.terms.some((term) => term.startsWith(query)))
    .map(({ terms: _terms, ...candidate }) => candidate)
}

/**
 * putTrigger token fromdraftIndeletedrop（span do CAS：draftbychangedthenreject，whatallnot move）。
 * AndHost command sourceinfocostmenuSinglepointhitissameItemsContractEvent。
 * @returns true Tableshowsurerealinfocostdropdone。
 */
function consumeSpan(deps: SlashSourceDeps, pick: any): boolean {
  try {
    const scope = deps.sessions?.scope?.(pick?.session?.sessionId)
    if (!scope || typeof scope.bail !== 'function') return false
    return scope.bail(scope, 'slash/input-consume-token', {
      guard: { kind: 'span', span: pick.span },
    }) === true
  } catch (err) {
    console.warn('[dsh-project-memory] slash token consume failed:', err)
    return false
  }
}

/**
 * OncemenuSinglepointhit：infocostdropTrigger token after**directlyOpenpanelOfpairshouldpage** —— thisthreeRowis「OpencertainitemsView」not
 * 「ExecuteCommand」，`closed`/`view` isbrowsesideState；not Return claim iscausefornoneParameterneedfill，infocostFailstillcutpage。
 * @param t - translatefuncnumber（bycurrentlanguageputcandidate name Mapreturn ROWS）。
 * @param deps - SessionServiceAnd UI store Action。
 * @param pick - HostgiveOfpointhitpayload。
 * @returns PickOutcome；takenot reachcanuseshapetimeReturn undefined（menuSingleaccording toconstantClose，draftnot move）。
 */
export function dispatchSlashPick(t: Translator, deps: SlashSourceDeps, pick: any): unknown {
  const title = pick?.candidate?.name
  if (typeof title !== 'string' || title === '') return undefined
  const row = ROWS.find((candidate) => t(candidate.labelKey) === title)
  if (row === undefined) return undefined
  consumeSpan(deps, pick)
  try {
    deps.openView(row.view)
  } catch (err) {
    console.warn(`[dsh-project-memory] open view ${row.view} failed:`, err)
  }
  return 'handled'
}

/**
 * createRegistergive `ctx.inputTriggers.registerSource` Ofsourcepairimage。
 * @param ctx - client rootupcontext（onlyread locale）。
 * @param deps - SessionServiceAndCommandExecutechannel。
 * @returns Triggersource；onlyDependencyHostOfpublicopenContractfield。
 */
export function createSlashSource(ctx: any, deps: SlashSourceDeps): Record<string, unknown> {
  const t = translatorFor(ctx)
  return {
    trigger: '/',
    name: SLASH_SOURCE_NAME,
    order: SLASH_SOURCE_ORDER,
    // Grouptitlenot render：Rowupallhave section，MenuView willuse section titletakegenerationit。
    showGroupTitle: false,
    candidates: async (_session: unknown, req: any) => buildSlashCandidates(t, req),
    onPick: (pick: any) => dispatchSlashPick(t, deps, pick),
  }
}
