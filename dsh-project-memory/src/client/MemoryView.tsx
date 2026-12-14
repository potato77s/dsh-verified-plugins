/**
 * Memory View — memory three scopesColumnTable（Task draft / Project / Global）
 * DatachannelAndTaskpanelConsistent：remote.commands.execute Execute `/tasks insight …`，take JSON payload。
 * Action：confirm(draftaudit) / promote(towarduppromote) / demote(towarddownDowngrade，need bindTask) / archive / restore / delete
 *
 * ColumnTableis**increaseamountLoad**Of：first screenonlytake PAGE_SIZE Items，rollultimatelybefore 600px pretakedownonepagetraceadd。
 * dividepageOfdecision logicin ./paging.js（Pure function, unit testable），thisComponentonlyputitconnecttorenderup。
 */
import { useEffect, useCallback, useRef, useState } from 'react'
import { Button } from '@deepseek-ai/dsh-client-ui-primitives'
import { invokeCommand } from './commands.ts'
import { insightKindLabel } from './kind-label.js'
import { bodyFieldOf, titleFieldOf } from '../util/insight-fields.js'
import { HOST_PAGE_MAX, PAGE_SIZE, PREFETCH_MARGIN, SPINNER_DELAY_MS, appendUnique, createRequestGate, insightListLine, normalizeWindow, progressCounts } from './paging.js'
import css from './TaskPanel.module.css'

export type InsightScope = 'task' | 'project' | 'global'

export interface InsightRow {
  id: string
  kind: string
  scope: InsightScope
  title: string
  body?: string
  fix?: string
  solution?: string
  reason?: string
  pattern?: string
  problem?: string
  choice?: string
  draft?: boolean
  archived?: boolean
  confidence?: number | null
  hitCount?: number
  members?: number
  files?: number
  symbols?: number
  trigger?: { keywords: string[]; scope: string[] } | null
  steps?: string[]
  // ColumnTablepayloadmostmultiplewith 50 ItemsStepsstep；edittimemustknoworiginalItemsitemisnobytruncate，Otherwisereturnpasswilldeletedropnth 51 Itemsstart。
  stepsTotal?: number
  taskId?: string
  taskTitle?: string
  updatedAt?: string
}

interface ListPayload {
  scope: InsightScope
  count: number
  total: number
  offset: number
  nextOffset: number | null
  items: InsightRow[]
}

/**
 * cutpageCache：Task/itemitem/GlobalthreepageinsameonepanelIncomereturncuttime，30 secondinnerdirectlyrepeatuseuponecopyColumnTable，
 * not againsend /tasks insight list。HosteachtimesCommandallwillinSessionInkeepone command node，
 * and"cutreturnjustonlythatpage"andnot needneedreproveclearDatano change；ActionafterOf reloadWindow willUpgradeCache。
 */
const INSIGHT_CACHE_TTL_MS = 30_000
const INSIGHT_CACHE_MAX = 12
interface InsightCacheEntry {
  rows: InsightRow[]
  total: number
  nextOffset: number | null
  at: number
}
const insightCache = new Map<string, InsightCacheEntry>()

function insightCacheKey(sessionId: string | null, scope: InsightScope, root: string | null, boundTaskId: string | null): string {
  // sameSessionIn cd tootheroneitemitemtime sessionId unchanged；not with root willputuponeitemitemOfColumnTablerepeatusepasscome。
  // task pagestillDependencycurrentbindOfTask：replacebindaftermustretake，cannotrepeatuseuponeTaskOfdraftColumnTable。
  return `${sessionId || ''}|${root || ''}|${scope}|${boundTaskId || ''}`
}

function readInsightCache(sessionId: string | null, scope: InsightScope, root: string | null, boundTaskId: string | null): InsightCacheEntry | null {
  const key = insightCacheKey(sessionId, scope, root, boundTaskId)
  const hit = insightCache.get(key)
  if (!hit) return null
  if (Date.now() - hit.at > INSIGHT_CACHE_TTL_MS) {
    insightCache.delete(key)
    return null
  }
  return hit
}

/** Actionwillcross scope changechangeColumnTable：wholecopyinvalidthis session/root OfCache，Otherwiseitemmarkpage 30s innerstilldisplayoldColumnTable。 */
export function invalidateInsightCache(sessionId: string | null, root: string | null): void {
  const prefix = `${sessionId || ''}|${root || ''}|`
  for (const key of [...insightCache.keys()]) {
    if (key.startsWith(prefix)) insightCache.delete(key)
  }
}

function writeInsightCache(
  sessionId: string | null,
  scope: InsightScope,
  root: string | null,
  boundTaskId: string | null,
  rows: InsightRow[],
  total: number,
  nextOffset: number | null,
): void {
  const key = insightCacheKey(sessionId, scope, root, boundTaskId)
  insightCache.delete(key)
  insightCache.set(key, { rows, total, nextOffset, at: Date.now() })
  while (insightCache.size > INSIGHT_CACHE_MAX) {
    const oldest = insightCache.keys().next().value
    if (oldest === undefined) break
    insightCache.delete(oldest)
  }
}

export function parseInsightPayloadText(text?: string | null): ListPayload | null {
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
    if (!Array.isArray(data.items)) return null
    // dividepagefieldgo paging.js returnone：oldHostnone total/nextOffset timeby"Oncegivefull"Downgrade，
    // newHostrulegiveoutrealOfdownonepageroammark。
    const w = normalizeWindow(data, 0)
    return { scope: data.scope ?? 'project', count: w.total, total: w.total, offset: w.offset, nextOffset: w.nextOffset, items: w.items }
  } catch {
    return null
  }
}

export function MemoryView({
  ctx,
  sessionId,
  scope,
  root,
  boundTaskId,
  showHints,
  t,
}: {
  ctx: any
  sessionId: string | null
  scope: InsightScope
  root: string | null
  boundTaskId: string | null
  showHints: boolean
  t: any
}) {
  const [rows, setRows] = useState<InsightRow[]>([])
  const [total, setTotal] = useState(0)
  // dividepagephaseintervalColumnTablecancanbyotherplacechangemove（Delete/promote）：offset windowportwillwholebodybeforemove，appendUnique onlycandedup、
  // patchnot returnmissOfRow。recordholdServiceend total，sendpresentchangetransformthenreturntonthonepagerepeattake。
  const totalRef = useRef(0)
  const [nextOffset, setNextOffset] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  // FailOfthatonepage：Retrymustreplayit，andnotonlyrepeattakenthonepage（Otherwise nextOffset/rows unchanged，
  // observedevicenot willrearm，boundarysurfaceforevercardin“alreadydisplay 30 / 60”）。
  const failedPageRef = useRef<{ offset: number; append: boolean } | null>(null)
  // Loadpointshowdelaydisplay：thisgroundDatatens of mssecondthenreturncome，immediatelydisplayonlywill"flashonedown"（See paging.js）。
  const [showSpinner, setShowSpinner] = useState(false)
  const [busy, setBusy] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', kind: 'lesson', body: '', steps: '', trigger: '' })
  const [savedTip, setSavedTip] = useState<string | null>(null)
  // rollmovecontaindevice（IntersectionObserver Of root）：sentinelisno"canSee"mustmutualpairthiscontaindevicejudge，
  // useviewportwhen root willletpanelselfOf 480px uplimitinvalid。
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const runLine = useCallback(
    async (line: string): Promise<{ ok: boolean; text: string }> => {
      // AndTaskpanelsameItemsCommandlayer：Timeout/Cancel、`{ok:false,error}` envelope、ErrorreturnoneallonlyinthisIndoOnce。
      const result = await invokeCommand(ctx, sessionId, line)
      return result.ok ? { ok: true, text: result.text } : { ok: false, text: result.error || 'command failed' }
    },
    [ctx, sessionId],
  )

  // Concurrencycontrolgo paging.js Of createRequestGate()：passphaseResponsediscard、newRequestaccording tosend。
  // （earlyphaseuse"haveinpathRequestthen return"Oflayouterguardtime，cut scope OfnewRequestwillbydirectlydiscarddrop，
  //  newColumnTablethusonestraightemptywearing——See createRequestGate Comments。）
  const gateRef = useRef<ReturnType<typeof createRequestGate> | null>(null)
  if (gateRef.current === null) gateRef.current = createRequestGate()
  // workusedomainchangedoneaftertoreachOfpassphaseResponsemustdiscard，Otherwisewillputupone scope OfItemsitemtraceaddintocome。
  const scopeRef = useRef(scope)
  useEffect(() => {
    scopeRef.current = scope
  }, [scope])
  // cut scope / Session / itemitemtimeclosedropeditTableSingle：Otherwisein project pageclick openOf Edit willput project id
  // sendto global layer（newbuildTableSinglemorewillputinnercontainwriteintootheronelayer）。
  useEffect(() => {
    setShowNew(false)
    setEditingId(null)
    setForm({ title: '', kind: 'lesson', body: '', steps: '', trigger: '' })
    setSavedTip(null)
  }, [scope, sessionId, root])

  /**
   * takeonepageandfalltoStateIn。
   * @param offset startbegindownmark。
   * @param limit thispageItemsnumber。
   * @param append true=traceaddtoalreadyrenderColumnTable；false=Replacebecomethispage（first screenOrprefixreplay）。
   * @param opts.prefix prefixreplaytimeignore total changetransform（bycallsideconnectcontinuetakepagestraighttoitemmarkItemsnumber）。
   * @returns thispageItemsnumberAnddownonepage offset；Requestbytakegeneration/Failtimefor null。
   */
  const load = useCallback(
    async (
      offset: number,
      limit: number,
      append: boolean,
      opts: { prefix?: boolean } = {},
    ): Promise<{ count: number; nextOffset: number | null } | null> => {
      // noneactiveSessiontimenot sendCommand、neithererror：paneltoppartalreadyviadisplay「stillnoneSession」，
      // againreportOnce"SyncFail"willletpersonwithformemoryLibrarybaddone（0.1.7 upSessionsnapshotstructurechangetransformtimethenisthisTableimage）。
      if (!sessionId) {
        setRows([])
        setTotal(0)
        setNextOffset(null)
        setError(null)
        setLoading(false)
        failedPageRef.current = null
        return null
      }
      const requestedScope = scopeRef.current
      const key = `${requestedScope}|${offset}|${limit}|${append}`
      const ticket = gateRef.current!.begin(key)
      if (ticket === false) return null
      if (!append) setLoading(true)
      setLoadingMore(append)
      setError(null)
      const spinner = window.setTimeout(() => setShowSpinner(true), SPINNER_DELAY_MS)
      try {
        const res = await runLine(insightListLine(requestedScope, offset, limit))
        // alreadybyUpgradeOfRequesttakegeneration，Orcutdoneworkusedomain：thiscopyResponsebelong touponeColumnTable，wholecopydiscard。
        if (gateRef.current!.isStale(ticket, requestedScope, scopeRef.current)) return null
        if (!res.ok) {
          failedPageRef.current = { offset, append }
          setError(res.text)
          return null
        }
        const parsed = parseInsightPayloadText(res.text)
        if (!parsed) {
          failedPageRef.current = { offset, append }
          setError('unparsable payload')
          return null
        }
        if (append && !opts.prefix && parsed.total !== totalRef.current) {
          // ColumnTableinflippagetimechangedone：discarddropthispage，from 0 retake，avoidpermanentleakRow。
          totalRef.current = parsed.total
          void loadRef.current(0, PAGE_SIZE, false)
          return null
        }
        failedPageRef.current = null
        totalRef.current = parsed.total
        setRows((prev) => {
          const next = append ? appendUnique(prev, parsed.items) : parsed.items
          writeInsightCache(sessionId, requestedScope, root, boundTaskId, next, parsed.total, parsed.nextOffset)
          return next
        })
        setTotal(parsed.total)
        setNextOffset(parsed.nextOffset)
        return { count: parsed.items.length, nextOffset: parsed.nextOffset }
      } finally {
        window.clearTimeout(spinner)
        // LoadmarklogonlybymostafterOnceRequestreturnfall：passphaseRequestmentionbeforecleardropwillletboundarysurface"lookstartcomeLoadcompletedone"。
        if (gateRef.current!.end(key, ticket)) {
          setShowSpinner(false)
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [runLine, sessionId, root, boundTaskId],
  )

  // load Ofidentitywith runLine change（ctx/sessionId changetransform）；use ref holdhaveit，letdownsurfaceOf effect
  // onlyDependency scope/sessionId thisTwo**originalbeginValue**——putfuncnumberidentitypullintoDependencywillrepeatrun effect and
  // Nonelimitbrush /insight Command（old implementationuse 800ms freqcontrolbypassopen，thisInfromrootupavoid）。
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  }, [load])

  useEffect(() => {
    // replace scope / replaceSession = replacedoneoneColumnTable：firstlook 30 secondCache，hitthennot sendCommand。
    setRows([])
    setTotal(0)
    totalRef.current = 0
    setNextOffset(null)
    setError(null)
    failedPageRef.current = null
    if (!sessionId) return
    const cached = readInsightCache(sessionId, scope, root, boundTaskId)
    if (cached) {
      // Cachehitnot sendRequest，butmustpushintogateseqnumber：Otherwiseupone scope/project OfinpathResponse
      // stillwillbyjudgefor“mostnew”，putoldColumnTablesettocurrent root up。
      const gate = gateRef.current!
      const key = `cache|${scope}|${root || ''}|${boundTaskId || ''}`
      const ticket = gate.begin(key)
      if (ticket !== false) gate.end(key, ticket)
      setRows(cached.rows)
      setTotal(cached.total)
      totalRef.current = cached.total
      setNextOffset(cached.nextOffset)
      // uponepageOfinpathRequestcancanstillno returnfall；CachehittimedirectlyputLoadstateclosedrop。
      setLoading(false)
      setLoadingMore(false)
      setShowSpinner(false)
      return
    }
    void loadRef.current(0, PAGE_SIZE, false)
  }, [scope, sessionId, root, boundTaskId])

  // rollultimatelyofbeforethentakedownonepage（rootMargin 600px）。sentinelinfolose（nextOffset=null）immediatelyStop。
  useEffect(() => {
    if (nextOffset === null || typeof IntersectionObserver === 'undefined') return
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) void loadRef.current(nextOffset, PAGE_SIZE, true)
      },
      // root usepanelselfOfrollmovecontaindevice；takenot reachtimefall backviewport（stillcompare"not Load"good）。
      { root: scrollRef.current ?? null, rootMargin: PREFETCH_MARGIN },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [nextOffset, rows.length])

  /**
   * Reload**alreadyLoadOfwholeitemsprefix**（notrepeatsetbecomenthonepage）：ActionafterUserOfpositionnot thatskipreturntoppart。
   * HostSinglepageuplimitis HOST_PAGE_MAX，exceedittimemustconnectcontinuepullmultiplepage，OtherwiseOnceActionwillput 500 Items
   * alreadyLoadColumnTablescreenshotreturn 200 Items（old implementationsayOf“remainderdownby nextOffset traceadd”，
   * butReplacestyleLoadnot willselfmovetraceadd）。
   */
  const loadPrefix = useCallback(async (desired: number): Promise<void> => {
    const target = Math.max(PAGE_SIZE, desired || 0)
    let offset = 0
    let loaded = 0
    for (let guard = 0; guard < 100 && loaded < target; guard++) {
      const win = await loadRef.current(offset, Math.min(HOST_PAGE_MAX, target - loaded), offset !== 0, { prefix: true })
      if (!win) break
      loaded += win.count
      if (win.nextOffset === null) break
      offset = win.nextOffset
    }
  }, [])
  const reloadWindow = useCallback(async (): Promise<void> => {
    await loadPrefix(rows.length)
  }, [loadPrefix, rows.length])

  const act = async (action: string, id: string): Promise<void> => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const line = `/tasks insight ${action} ${scope} ${id}${action === 'demote' && scope === 'project' && boundTaskId ? ` ${boundTaskId}` : ''}`
      const res = await runLine(line)
      if (!res.ok) {
        setError(res.text)
      } else {
        invalidateInsightCache(sessionId, root)
        await reloadWindow()
      }
    } finally {
      setBusy(false)
    }
  }

  const rowToForm = (row: InsightRow) => {
    // bodyby kind takespecialattrfield（fix/solution/reason），avoidputAndtitlemutualsameOf pattern/problem whenbody。
    // procedure Of row.body isServiceend insSummary combinebecomeOf“Stepsstep N Items：…”——itnotbody，
    // TableSingleInalsononepairshouldioenterframe；prefillafterCommitwillputcombinebecomesummarywriteintoreal body，placewiththisInnot prefill。
    const main = row.kind === 'procedure' ? '' : row[bodyFieldOf(row.kind)]
    const body = main && main !== row.title ? main : ''
    return {
      title: row.title || '',
      kind: row.kind || 'lesson',
      body,
      steps: Array.isArray((row as InsightRow & { steps?: string[] }).steps) ? ((row as InsightRow & { steps?: string[] }).steps as string[]).join('\n') : '',
      trigger: (row.trigger?.keywords || []).join(','),
    }
  }

  const startEdit = (row: InsightRow) => {
    setEditingId(row.id)
    setForm(rowToForm(row))
    setShowNew(true)
    setError(null)
  }

  const closeForm = () => {
    setShowNew(false)
    setEditingId(null)
    setForm({ title: '', kind: 'lesson', body: '', steps: '', trigger: '' })
  }

  // cutreplacetypetimeputcurrentioenterMigratetoitemmarktypeOfmaininnercontainzone，avoidreplacetypeafter“justwriteOfeastwestinfolose”
  const changeKind = (next: string) => {
    setForm(prev => {
      if (prev.kind === next) return prev
      const fromProc = prev.kind === 'procedure'
      const toProc = next === 'procedure'
      let body = prev.body
      let steps = prev.steps
      if (fromProc && !toProc && !body && steps.trim()) body = steps.trim() // procedure → body
      if (toProc && !fromProc && !steps.trim() && body.trim()) steps = body.trim() // body → step
      return { ...prev, kind: next, body, steps }
    })
  }

  const submitNew = async (): Promise<void> => {
    if (scope === 'task' && !editingId) return
    if (busy) return
    const title = form.title.trim()
    if (!title) return
    setBusy(true)
    setError(null)
    try {
      const fields: Record<string, unknown> = { title, kind: form.kind }
      // titlemirrorlikeonlyUsed for**newbuild**：edittime pattern/choice/problem not outpresentinTableSingleIn，
      // NoneConditionreturnpasswillputitpluralsilentcoverbecometitle（andHostOf edit pathnot write prev，Nonemethodstilloriginal）。
      if (!editingId) {
        const titleField = titleFieldOf(form.kind)
        if (titleField) fields[titleField] = title
      }
      // procedure Ofbodyby steps Tablereach；not needput body onestartCommit（itonlymaybecombinebecomesummary）。
      // edittimemustputthisTableSingleownhaveOffieldallwithup（emptystring/emptynumberGroupTableshowclearempty）：HostonlyMergeoutpresentOfKey，
      // omitwilllet“clearemptybody/Stepsstep”changebecomesilentemptyoperatework。
      if (form.kind !== 'procedure' && (editingId || form.body.trim())) {
        fields[bodyFieldOf(form.kind)] = form.body.trim()
      }
      const editingRow = editingId ? rows.find((r) => r.id === editingId) : null
      // procedure OfColumnTablepayloadbyHostscreenshotto 50 Items：edittitle/bodytimeifwholecopyreturnpass，willdeletedropnth 51 Itemsstart。
      // payloadwith stepsTotal timewithitforstandard；nonethatfield（oldHost）keepholdoriginalRowfor。
      const stepsTruncated = Boolean(editingId && (editingRow?.stepsTotal ?? 0) > 50)
      if (form.kind === 'procedure' && (editingId || form.steps.trim()) && !stepsTruncated) {
        fields.steps = form.steps.split('\n').map((s) => s.trim()).filter(Boolean)
      }
      if (form.kind === 'procedure' && (editingId || form.trigger.trim())) {
        fields.trigger = { keywords: form.trigger.split(/[,，]/).map((s) => s.trim()).filter(Boolean) }
      }
      const line = editingId
        ? `/tasks insight edit ${scope} ${editingId} ${JSON.stringify(fields)}`
        : `/tasks insight save ${scope} ${JSON.stringify(fields)}`
      const res = await runLine(line)
      if (!res.ok) {
        setError(res.text)
      } else {
        setSavedTip(t('mem.saved'))
        closeForm()
        window.setTimeout(() => setSavedTip(null), 2500)
        invalidateInsightCache(sessionId, root)
        await reloadWindow()
      }
    } finally {
      setBusy(false)
    }
  }

  const items = rows
  const progress = progressCounts(items.length, total)

  return (
    <div className={css.memoryPane} ref={scrollRef}>
      <div className={css.memToolbar}>
        <span className={css.memCount}>
          {scope === 'task' ? t('mem.scope.task') : scope === 'global' ? t('mem.scope.global') : t('mem.scope.project')}
          {total > 0 ? ` · ${total}` : ''}
        </span>
        <span className={css.memToolbarActs}>
          {savedTip && <span className={css.badge}>{savedTip}</span>}
          {scope !== 'task' && !showNew && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => { setShowNew(true); setEditingId(null); setError(null) }}>{t('mem.new')}</Button>
          )}
          <Button variant="outline" size="sm" onClick={() => void reloadWindow()} disabled={loading} title={showHints ? t('panel.refresh') : undefined} aria-label={t('panel.refresh')}>
            ↻
          </Button>
        </span>
      </div>
      {showNew && scope !== 'task' && (
        <div className={css.memNew}>
          <input className={css.stepInput} placeholder={t('mem.f.title')} value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
          <div className={css.memNewRow}>
            <label className={css.memLabel}>{t('mem.f.kind')}
              <select className={css.stepInput} value={form.kind} onChange={(e) => changeKind(e.target.value)}>
                <option value="lesson">lesson</option>
                <option value="decision">decision</option>
                <option value="procedure">procedure</option>
                <option value="experience">experience</option>
              </select>
            </label>
          </div>
          {form.kind !== 'procedure' && (
            <textarea className={css.stepInput} placeholder={t('mem.f.body')} rows={2} value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })} />
          )}
          {form.kind === 'procedure' && (
            <>
              <textarea className={css.stepInput} placeholder={t('mem.f.steps')} rows={3} value={form.steps}
                onChange={(e) => setForm({ ...form, steps: e.target.value })} />
              <input className={css.stepInput} placeholder={t('mem.f.trigger')} value={form.trigger}
                onChange={(e) => setForm({ ...form, trigger: e.target.value })} />
            </>
          )}
          <div className={css.memActs}>
            <Button variant="outline" size="sm" disabled={busy || !form.title.trim()} onClick={() => void submitNew()}>{t('mem.save')}</Button>
            <Button variant="outline" size="sm" onClick={closeForm}>{t('mem.cancel')}</Button>
          </div>
        </div>
      )}
      {error && (
        <div className={css.notice}>
          {t('mem.error')}: {error}
          {/* failure must provide exit：in incremental load"cardholdnot move"and"alreadyviaLoadcomplete"looks the same，no retry button
              user can only rely on toggle panel luck。 */}
          <Button
            variant="outline"
            size="sm"
            disabled={loading || loadingMore}
            onClick={() => {
              const failed = failedPageRef.current
              if (failed) void loadRef.current(failed.offset, PAGE_SIZE, failed.append)
              else void reloadWindow()
            }}
          >{t('mem.retry')}</Button>
        </div>
      )}
      {loading && !items.length && <div className={css.muted}>{t('mem.loading')}</div>}
      {!loading && !error && items.length === 0 && <div className={css.muted}>{t('mem.empty')}</div>}
      <div className={css.memList}>
        {items.map((row) => {
          const canDemoteToTask = scope === 'project' && !!boundTaskId
          return (
            <div key={row.id} className={`${css.memRow}${row.archived ? ` ${css.memRowArchived}` : ''}`}>
              <div className={css.memRowMain}>
                <span className={css.memTitle}>
                  <span className={css.kindBadge}>{insightKindLabel(row.kind, t)}</span>
                  {row.title || row.body}
                </span>
                <span className={css.memMeta}>
                  {row.draft && <span className={`${css.badge} ${css.badgeDraft}`}>{t('mem.draft')}</span>}
                  {row.archived && <span className={`${css.badge} ${css.badgeArchived}`}>{t('mem.archived')}</span>}
                  {row.taskTitle && <span className={css.badge}>@{row.taskTitle}</span>}
                  {row.members !== undefined && row.members > 0 && <span className={css.badge}>×{row.members}</span>}
                  {row.confidence != null && <span className={css.badge}>{Math.round(row.confidence * 100)}%</span>}
                  {row.trigger && row.trigger.keywords.length > 0 && <span className={css.badge}>⚡{row.trigger.keywords.slice(0, 2).join(',')}</span>}
                </span>
              </div>
              {row.body && row.body !== row.title && <div className={css.memBody}>{String(row.body).slice(0, 160)}</div>}
              <div className={css.memActs}>
                {scope !== 'task' && <Button variant="outline" size="sm" disabled={busy} onClick={() => startEdit(row)}>{t('mem.edit')}</Button>}
                {scope === 'task' && !row.archived && (
                  <>
                    {row.draft && <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('confirm', row.id)}>{t('mem.confirm')}</Button>}
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('promote', row.id)}>{t('mem.promote')}</Button>
                  </>
                )}
                {scope === 'project' && (
                  <>
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('promote', row.id)}>{t('mem.promote')}</Button>
                    <Button variant="outline" size="sm" disabled={busy || !canDemoteToTask} title={showHints && !canDemoteToTask ? t('mem.needs-bound') : undefined} onClick={() => void act('demote', row.id)}>{t('mem.demote')}</Button>
                  </>
                )}
                {scope === 'global' && (
                  <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('demote', row.id)}>{t('mem.demote')}</Button>
                )}
                {row.archived
                  ? <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('restore', row.id)}>{t('mem.restore')}</Button>
                  : <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('archive', row.id)}>{t('mem.archive')}</Button>}
                <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('delete', row.id)}>{t('mem.delete')}</Button>
              </div>
            </div>
          )
        })}
        {/* incremental load sentinel + footer。prefetch by above IntersectionObserver driven（scroll to bottom before 600px），
            here only responsible for：① place sentinel；② put"alreadydisplay N / totalnumber"make clear，make infinite scroll predictable；
            ③ environment no IntersectionObserver degrades to manual button when，never stop silently。 */}
        {items.length > 0 && (
          <div className={css.memFooter}>
            {nextOffset !== null && <div ref={sentinelRef} className={css.memSentinel} aria-hidden="true" />}
            {nextOffset !== null && typeof IntersectionObserver === 'undefined' && (
              <Button variant="outline" size="sm" disabled={loadingMore} onClick={() => void loadRef.current(nextOffset, PAGE_SIZE, true)}>
                {t('mem.loadMore')}
              </Button>
            )}
            <span className={css.muted}>
              {progress.loaded < progress.total
                ? t('mem.progress', { loaded: progress.loaded, total: progress.total })
                : t('mem.allLoaded', { total: progress.total })}
              {showSpinner && loadingMore ? ` · ${t('mem.loadingMore')}` : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
