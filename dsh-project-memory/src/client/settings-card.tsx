/**
 * Plugindetail pageOf「common settings」card。
 *
 * seat is `plugins.bundle.config`（key = Packagename），appearance likeHostselfOfPlugincardlong：
 * oneRowtitle + description + fold arrow，**Defaultcollapse**；expandafterisoneColumnswitch，bottom rightpairalignedonesave。
 *
 * Datasurface**fullygoHostsetting**，not self-builtnthtwocopyConfig：
 *   Config Inmarked `.volatile()` Offield → Host settings documentOfonenamingspace（ns = Itemsitem id
 *   `project-memory`）→ client `ctx.configForms.get('project-memory')` readwrite → HostValidate +
 *   revision fence + volatile originalgroundUpgrade（not RestartPlugin）。thisInalreadynot write profile Of yml，neitherCache
 *   Value：cardforeverisHostthatcopyConfigOfproject，CommandRowchangeConfigandthisInchangeConfigissameItemschainpath。
 *
 * onlyput**UsertrueOfwillthinktune、andtunedonenot willletmemorylosetrue**OfKnob（See SETTINGS_FIELDS Comments）。
 * memoryDir / roots / insight.* thisclassonechangethenreplaceDatapositionOrneedneedreasonsolveupcontextOf，stillkeepin profile。
 */
import {
  Button, SettingsFormModel, Switch, settingsNumberField,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { service } from './services.ts'
import type {
  SettingsFieldSpec, SettingsFieldState, SettingsFormActions, SettingsFormScope, SettingsFormShell,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store'
import { useEffect, type ReactNode } from 'react'
import { IconChevronDownOutline14 } from './icons.ts'
import { createTranslate, en, type LocaleDict } from './locales.ts'
import css from './SettingsCard.module.css'

/** bundle Packagename：`plugins.bundle.config` Of key mustAnd profile InInstallOfPackagenameConsistent。 */
export const SETTINGS_PACKAGE_NAME = '@dsh-verified/dsh-project-memory'
/** This plugin declares on profile Of loader Itemsitem id（bundle Of cordis.patch.yml fixdeadOfthatitems），alsois settings namingspace。 */
export const SETTINGS_ENTRY_ID = 'project-memory'
/** cardtextcaseOf locale namingspace。Andpanelsharedonecopydictionary，butindependentRegister，mutualnot affect。 */
export const SETTINGS_NS = 'dsh-project-memory.settings'

/**
 * cardeditOffield；orderimmediatelyrenderorder。
 *
 * enterchoosemarkstandardonlytwoItems：**Userwillmainmovethinktune**，and**tunebaddonenot willletmemorylosetrue**。
 *   - `autoIndexOnFirstUse`：replaceitemitemtimemostconstantSeeOfdemand（"startthenputthisInIndexgood"），Defaultclose。
 *   - `watchInterval`：backgroundRefreshuniqueValuegettuneOfbecomethisKnob（freqrate）。monitorviewthisbody**not mentionprovideClose**——
 *     closedropaftermemoryonlywillmorecomemoreold，thatnotonechooseitem，isonepit。
 *   - `llmQueryExpansion`：uniquedirectlyflower token Ofswitch，thatbyUserselfdecide。
 * deliberate**none**Of：lazyIndexing（Default on，closedroponlywillletassertchangeold）、enableTypeScript（innerpartimplement
 * finesection，UserNonefromjudge）、watch（Seeup）、memoryDir / roots / Scanuplimit（changeOfisDatafallinwhich）。
 */
export const SETTINGS_FIELDS = [
  'autoIndexOnFirstUse',
  'watchInterval',
  'llmQueryExpansion',
] as const
export type SettingsFieldName = typeof SETTINGS_FIELDS[number]

/** cardrenderOfonecopyState：TableSinglelevelState + expandState + eachfieldOfdraft。 */
export interface SettingsCardState extends SettingsFormShell {
  /** cardisnoexpand；Defaultcollapse，AndHostOfPlugincardConsistent。 */
  readonly expanded: boolean
  readonly fields: Readonly<Record<SettingsFieldName, SettingsFieldState>>
}

/** slotposRegistersideInjectedgiveComponentOfActionAndsnapshothookitem。 */
export interface SettingsCardFace extends SettingsFormActions {
  /** collapse / expandcard。 */
  toggleExpanded: () => void
  hooks: {
    /** rendererbindbecome `useSettingsCard`。 */
    settingsCard: SnapshotStore<SettingsCardState>
  }
}

/** rendererhand overgiveComponentOf props。`t` byslotposOf `locale` chooseitemParse。 */
export interface SettingsCardProps {
  /** Hostonlypair bundle pageneed `page`；`summary` inthiscardnonepairshouldobject。 */
  readonly view?: 'summary' | 'page'
  readonly t?: (key: keyof LocaleDict, params?: Record<string, string | number>) => string
  readonly useSettingsCard?: <S>(selector: (state: SettingsCardState) => S) => S
  readonly toggleExpanded?: () => void
  readonly edit?: (field: string, text: string) => void
  readonly save?: () => void
  readonly discard?: () => void
}

/** layouterfield：draftis `'true'` / `'false'`，itsittextthisjudgeforillegal（blocksave，andnotswallow）。 */
function settingsBooleanField(field: string): SettingsFieldSpec {
  return {
    field,
    format: value => typeof value === 'boolean' ? String(value) : '',
    parse: text => text === 'true'
      ? { kind: 'set', value: true }
      : text === 'false'
        ? { kind: 'set', value: false }
        : undefined,
  }
}

/** put `project-memory` namingspacebridgetocardOfStateup。 */
export class SettingsCardController {
  private readonly form: SettingsFormModel<Record<string, unknown>>
  private readonly store: SnapshotStore<SettingsCardState>
  private expanded = false

  /**
   * @param scope - HostcommonshareConfigTableSingle（`ctx.configForms.get('project-memory')`）
   */
  constructor(scope: SettingsFormScope<Record<string, unknown>>) {
    this.form = new SettingsFormModel(scope, [
      settingsBooleanField('autoIndexOnFirstUse'),
      settingsNumberField('watchInterval'),
      settingsBooleanField('llmQueryExpansion'),
    ])
    this.store = this.form.bind(() => this.projection())
  }

  /**
   * constructslotposInjectedsurface。
   * @returns snapshothookitem、expandActionAndTableSingleAction
   */
  inject(): SettingsCardFace {
    return {
      hooks: { settingsCard: this.store },
      toggleExpanded: () => {
        this.expanded = !this.expanded
        // expandStatenot intoTableSingleModel；projectselfpushOnce，otherwait scope changetransform。
        this.store.set(this.projection())
      },
      ...this.form.actions(),
    }
  }

  /** releaseputpairHostnamingspaceOfSubscribe。 */
  dispose(): void {
    this.form.dispose()
  }

  private projection(): SettingsCardState {
    const fields = {} as Record<SettingsFieldName, SettingsFieldState>
    for (const field of SETTINGS_FIELDS) fields[field] = this.form.field(field)
    return { ...this.form.shell(), expanded: this.expanded, fields }
  }
}

/** oneRow：leftsidetitle + description，rightsidecontrol（AndHostPlugincardOfRowsamebuild）。 */
function SettingRow(props: {
  readonly title: string
  readonly hint: string
  readonly children: ReactNode
}) {
  return (
    <div className={css.row}>
      <div className={css.labelBox}>
        <span className={css.label}>{props.title}</span>
        <span className={css.hint}>{props.hint}</span>
      </div>
      <div className={css.control}>{props.children}</div>
    </div>
  )
}

/** HostExportOf"canrenderComponent"：normalfuncnumberComponent，Or `forwardRef` / `memo` ReturnOfpairimage。 */
function isComponent(value: unknown): boolean {
  return typeof value === 'function' || (typeof value === 'object' && value !== null)
}

/** renderermissinghookitemtimeOfoccupyposState：cardonlydisplaytitle，not readanyHostValue。 */
const UNAVAILABLE_STATE: SettingsCardState = {
  available: false,
  writable: false,
  dirty: false,
  invalid: false,
  saving: false,
  failed: false,
  expanded: false,
  fields: Object.fromEntries(
    SETTINGS_FIELDS.map(field => [field, { text: '', overridden: false, invalid: false }]),
  ) as Record<SettingsFieldName, SettingsFieldState>,
}

/** non Hook Ofstablereturnreturn：hook numberamountintwotimesrenderofintervalunchanged，avoidConditioncall Hooks。 */
const fallbackHook = <S,>(selector: (state: SettingsCardState) => S): S => selector(UNAVAILABLE_STATE)

/**
 * renderthisPluginOfcommon settings。
 * @param props - TableSinglesnapshotAndAction（byslotposInjected）
 * @returns foldcard；`summary` Viewnot render
 */
export function SettingsCard(props: SettingsCardProps) {
  const t = props.t ?? createTranslate(en)
  const useSettingsCard = props.useSettingsCard ?? fallbackHook
  // Hook mustNoneConditioncall：`summary` onlyaffectaftersurfaceOfReturn，not affect hook order。
  const state = useSettingsCard(snapshot => snapshot)
  const discard = props.discard
  // awayopenpagesurfacetimediscarddropnotsaveOfdraft（AndHostsettingTableSingleOfagreefixConsistent；collapsecardnot calculateawayopen）。
  useEffect(() => () => { discard?.() }, [discard])
  if (props.view === 'summary') return null
  const edit = props.edit
  const save = props.save
  if (edit === undefined || save === undefined) return null
  const disabled = !state.writable || state.saving
  const on = (field: SettingsFieldName): boolean => state.fields[field]?.text === 'true'
  const toggle = (field: SettingsFieldName, next: boolean): void => { edit(field, next ? 'true' : 'false') }
  const expanded = state.expanded === true
  const saveBlocked = !state.dirty || state.invalid || state.saving || !state.writable

  return (
    <div className={expanded ? `${css.card} ${css.cardOpen}` : css.card} data-project-memory-settings>
      <button
        type="button"
        className={css.header}
        aria-expanded={expanded}
        onClick={props.toggleExpanded}
      >
        <span className={css.headText}>
          <span className={css.name}>{t('settings.title')}</span>
          <span className={css.desc}>{t('settings.subtitle')}</span>
        </span>
        {state.dirty ? <span className={css.unsaved}>{t('settings.unsaved')}</span> : null}
        <span className={expanded ? `${css.chevron} ${css.chevronOpen}` : css.chevron}>
          <IconChevronDownOutline14 />
        </span>
      </button>
      {expanded
        ? (
          <div className={css.body}>
            {state.available
              ? (
                <>
                  {!state.writable ? <p className={css.notice}>{t('settings.form.readOnly')}</p> : null}
                  <SettingRow title={t('settings.autoIndexOnFirstUse.title')} hint={t('settings.autoIndexOnFirstUse.hint')}>
                    <Switch
                      checked={on('autoIndexOnFirstUse')} disabled={disabled}
                      label={t('settings.autoIndexOnFirstUse.title')}
                      onChange={(next) => { toggle('autoIndexOnFirstUse', next) }}
                    />
                  </SettingRow>
                  <SettingRow title={t('settings.watchInterval.title')} hint={t('settings.watchInterval.hint')}>
                    <input
                      className={css.number}
                      type="number"
                      min={5}
                      max={600}
                      step={1}
                      inputMode="numeric"
                      aria-label={t('settings.watchInterval.title')}
                      value={state.fields.watchInterval.text}
                      disabled={disabled}
                      aria-invalid={state.fields.watchInterval.invalid || undefined}
                      onChange={(event) => { edit('watchInterval', event.target.value) }}
                    />
                    <span className={css.unit}>{t('settings.unit.seconds')}</span>
                  </SettingRow>
                  <SettingRow title={t('settings.llmQueryExpansion.title')} hint={t('settings.llmQueryExpansion.hint')}>
                    <Switch
                      checked={on('llmQueryExpansion')} disabled={disabled}
                      label={t('settings.llmQueryExpansion.title')}
                      onChange={(next) => { toggle('llmQueryExpansion', next) }}
                    />
                  </SettingRow>
                  <div className={css.actions}>
                    {state.failed ? <p className={css.failed} role="status">{t('settings.form.saveFailed')}</p> : null}
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={saveBlocked}
                      onClick={save}
                    >
                      {state.saving ? t('settings.form.saving') : t('settings.form.save')}
                    </Button>
                  </div>
                </>
              )
              : <p className={css.notice}>{t('settings.form.unavailable')}</p>}
          </div>
        )
        : null}
    </div>
  )
}

/**
 * Registercard（softDependency，forevernot Throw）。
 *
 * twolayergate：
 *   1. embedset `inject(['slots','configForms','locale'])` —— HostnonesettingServicetimethisInrootthisnot run；
 *   2. `configForms.whileServed(['project-memory'])` + `slots.inject('plugins.bundle.config')`
 *      —— namingspaceno byHostmentionprovide、OrthatVersionnonethisslottime，not keepdownanyRegistertraces。
 * @param ctx - client rootupcontext
 */
export function registerSettingsCard(ctx: any): void {
  if (typeof ctx?.inject !== 'function') return
  // none configForms = thisHostrootthisnonesettingcardability（oldHost），silentskippassispositivesureDowngrade。
  // butitexists、slots/locale butmissingonetime，embedset inject willforevernot Callbackandnot error——thistimemustpointname。
  if (service(ctx, 'configForms')) {
    const missing = ['slots', 'configForms', 'locale'].filter((name) => !service(ctx, name))
    if (missing.length) {
      console.warn(`[${SETTINGS_NS}] settings card unavailable: missing client service(s) ${missing.join(', ')}`)
    }
  }
  try {
    ctx.inject(['slots', 'configForms', 'locale'], (scope: any) => {
      try {
        mountSettingsCard(scope)
      } catch (err) {
        console.warn(`[${SETTINGS_NS}] settings card registration failed:`, err)
      }
    })
  } catch (err) {
    console.warn(`[${SETTINGS_NS}] settings card injection failed:`, err)
  }
}

/**
 * inalreadythenthreadOf scope upMountcard。
 * @param scope - threeServicealignedprepareOfembedsetupcontext
 */
function mountSettingsCard(scope: any): void {
  const slots = scope?.slots
  const configForms = scope?.configForms
  const locale = scope?.locale
  if (typeof slots?.inject !== 'function' || typeof configForms?.get !== 'function'
    || typeof configForms?.whileServed !== 'function' || typeof locale?.register !== 'function') return
  // cardOfsavebybutton / switchfromHost ui-primitives：missinganyoneallotherRegister，avoidrendertimeonlyexplode。
  //
  // ⚠ Componentnot waitatfuncnumber：Hostuse `forwardRef` Packagedone Button（Exportispairimage `{ $$typeof, render }`），
  // use `typeof x === 'function'` judgewillputitwhenbecome"Not exist"，cardinrealHostupwholeblockinfolose。
  // thistheniswheninitial"Testfullgreen、boundarysurfaceno eastwest"Oforiginalcause —— judgemustacceptfuncnumberAndpairimagetwokindExportshape。
  if (typeof SettingsFormModel !== 'function' || !isComponent(Switch) || !isComponent(Button)) {
    console.warn(`[${SETTINGS_NS}] host ui-primitives has no settings controls — visual settings disabled`)
    return
  }
  const effect = typeof scope.effect === 'function' ? scope.effect.bind(scope) : null
  const keep = (dispose: unknown): void => {
    if (typeof dispose !== 'function' || effect === null) return
    effect(() => () => {
      try {
        dispose()
      } catch {
        // Hostalreadyviasplitdropthislayer：ignore
      }
    })
  }
  try {
    keep(locale.register(SETTINGS_NS, { en }))
  } catch (err) {
    // same namespace alreadyRegister（HMR no waitto disposer）：alongusealreadyhavedictionary，cardaccording toconstanthang。
    console.warn(`[${SETTINGS_NS}] locale dictionary already registered:`, err)
  }
  const controller = new SettingsCardController(configForms.get(SETTINGS_ENTRY_ID))
  keep(() => controller.dispose())
  keep(configForms.whileServed([SETTINGS_ENTRY_ID], () => slots.inject('plugins.bundle.config', () => slots.register({
    name: 'plugins.bundle.config',
    key: SETTINGS_PACKAGE_NAME,
    locale: SETTINGS_NS,
    inject: () => controller.inject(),
  }, SettingsCard))))
}
