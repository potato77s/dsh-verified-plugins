// assist LLM callOfrouteParse（only recall phaseOptional：Queryextend / reflection）。
//
// background：Host LlmRuntime.stream require provider/model required，missing throws NO_ADAPTER。
// thisModuleResponsible：
//   1) fromTool exec / Session / ConfigParseout (provider, model)；
//   2) put「Nonemethodroute / callFail」recordbecomecanSeeOf degraded record，andnotsilentDowngrade。
//
// ParsePriority（AndHost compaction summarizer same order，againpatchoneItemsbackground hint）：
//   config.llm Explicitoverwritewrite > exec Session requestHeader().config > exec agent options >
//   recentOnce request/header EventrecorddownOfroute（background watch/lazy fallback）。
//
// logrecordRule：routeonlyaffectassistcallgowhichitemsModel，not changechangeretrieve/sortRowfor。

/** recentOnceinSessionInobservetoOfroute，provideNone exec OfbackgroundIndex（watch/lazy）fallback。 */
let routeHint = null

/** Nonemethodroute / callFailkeepdownOfcanSeetraces：code -> { code, reason, at, count }。 */
const degraded = new Map()

function normalize(provider, model, source) {
  if (typeof provider !== 'string' || !provider) return null
  if (typeof model !== 'string' || !model) return null
  return { provider, model, source }
}

function routeFromSession(session) {
  try {
    const config = session?.requestHeader?.()?.config
    return normalize(config?.provider, config?.model, 'session')
  } catch {
    return null
  }
}

/** recorddownSessioncurrentroute，asbackgroundIndexOffallback。by request/header Eventdrive。 */
export function rememberRoute(session) {
  const route = routeFromSession(session)
  if (route) routeHint = { provider: route.provider, model: route.model }
}

/** Explicitly configuresetOfroute（config.llm.provider + config.llm.model sametimeexistsonlycalculate）。 */
function routeFromConfig(config) {
  return normalize(config?.llm?.provider, config?.llm?.model, 'config')
}

/**
 * ParseOnceassist LLM callOfroute。
 * @param exec - ToolExecuteupcontext（cancontains agent.session / agent.options），canforempty。
 * @param config - PluginConfig（cancontains llm overwritewrite）。
 * @returns {{provider: string, model: string, source: string}|null}
 */
export function resolveRoute(exec, config) {
  const configured = routeFromConfig(config)
  if (configured) return configured

  const fromExecSession = routeFromSession(exec?.agent?.session)
  if (fromExecSession) return fromExecSession

  const options = exec?.agent?.options
  const fromOptions = normalize(options?.provider, options?.model, 'agent')
  if (fromOptions) return fromOptions

  if (routeHint) return { ...routeHint, source: 'session-hint' }
  return null
}

/**
 * recordOnceDowngrade（allowDowngrade，not allowsilent）。same code onlyhitprintOnce，avoidper chunk spam；
 * calculatenumberAndrecentoriginalcausekeepkeepdowncome，provide pm_stats / TestRead。
 */
export function noteDegraded(code, reason) {
  const at = new Date().toISOString()
  const prev = degraded.get(code)
  if (prev) {
    prev.count += 1
    prev.at = at
    prev.reason = reason
    return prev
  }
  const record = { code, reason, at, count: 1 }
  degraded.set(code, record)
  console.warn(`[dsh-project-memory] degraded ${code}: ${reason}`)
  return record
}

/** currenttiredcalculateOfDowngraderecord（snapshot，by code dedup）。 */
export function degradedList() {
  return [...degraded.values()].map((d) => ({ ...d }))
}

/** Testuse：clearemptyroute hint AndDowngraderecord。 */
export function resetRouteState() {
  routeHint = null
  degraded.clear()
}
