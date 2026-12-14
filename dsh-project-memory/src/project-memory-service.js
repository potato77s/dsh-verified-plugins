/**
 * nativeService seam（D3-1）：`ctx.provide('projectMemory', api)`，v1 only four verbs
 * `recall / remember / forget / stats`。pure addition、fullSync、zero LLM；
 * `remember/forget` isWriteport，first pass `assertSafeRoot`，`recall/stats` onlyread。
 */
import path from 'node:path'
import { assertIndexRoot, assertSafeRoot, memoryRootFor, normalizeCitationFiles } from './util/fs.js'
import { ProjectMemoryStore, storeOverview } from './store.js'
import { cfgInsight, defaultGlobalFile, GlobalStore, removeMemory, saveInsight } from './insight-store.js'
import { insightBodyText, recallItems } from './recall.js'
import { forgetVectorRows } from './vector-index.js'

/** Defaultfour layersAnd `recallItems` OfDefaultValuekeepholdConsistent。 */
const DEFAULT_LAYERS = ['doc', 'symbol', 'experience', 'insight']

/** `snippet` isdisplayusesummary，not tracerequestfulltext；bodyfallbackuse `insightBodyText`（experienceItemsitemnone summary）。 */
const SNIPPET_CHARS = 300

function resolveRoot(root) {
  return path.resolve(root || process.cwd())
}

/** itemitem/global Two store allbyeachclassdoProcessinnerCache。 */
function openStores(root, config) {
  const cfg = cfgInsight(config)
  const memoryDir = memoryRootFor(root, config && config.memoryDir)
  const store = new ProjectMemoryStore(memoryDir).load()
  // AndTool/selfmoveInjectedsameone global Parseorder：Explicitly configuresetpriority，OtherwiseUserhomedirectorydownOfDefaultFiles。
  const globalStore = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()
  return { cfg, memoryDir, store, globalStore }
}

/** callreturnItemsitemOfSourcepath：insight Adaptergive `sourcePath`，originalbeginexperienceItemsitemgive `files[0]` / `sourceFile`。 */
function sourcePathOf(item) {
  if (!item || typeof item !== 'object') return ''
  if (typeof item.sourcePath === 'string' && item.sourcePath) return item.sourcePath
  if (Array.isArray(item.files) && typeof item.files[0] === 'string' && item.files[0]) return item.files[0]
  if (typeof item.sourceFile === 'string' && item.sourceFile) return item.sourceFile
  return ''
}

/** `path:line`；NoneRownumberonlypath，NoneSourceforemptystring。 */
function citationOf(root, item) {
  const rel = sourcePathOf(item)
  if (!rel) return ''
  const abs = path.isAbsolute(rel) ? rel : path.join(root, rel)
  return typeof item?.sourceLine === 'number' && item.sourceLine > 0 ? `${abs}:${item.sourceLine}` : abs
}

function snippetOf(item) {
  if (!item) return ''
  // doc/symbol use summary/text；insight Adapteruse summary；experienceItemsitemreturnto insightBodyText。
  const text = item.summary || item.text || (item.kind ? insightBodyText(item) : '') || ''
  return String(text).slice(0, SNIPPET_CHARS)
}

/** onlyconstruct api，not Responsible provide；`ctx` keepgivewillcomeneedneedHostabilitytimeuse。 */
export function createProjectMemoryService(ctx, config) {
  return {
    recall(query, opts = {}) {
      const q = String(query ?? '')
      // emptyQuerynot“fullpart”：ranker willputbefore limit Itemswhenhit（dividenumber 0）。
      if (!q.trim()) return { results: [] }
      if (opts.layers !== undefined && !Array.isArray(opts.layers)) {
        throw new Error('projectMemory.recall: layers must be an array')
      }
      const root = resolveRoot(opts.root)
      // onlyreadmovewordalsoneedpassrootguardrail：by deny Ofrootcannotborrow recall Load（huge store Of load thisbodythendanger），
      // morecannotinLoadtimesmoothmanualbuildout `.dsh-project-memory` / `.gitIgnore`。
      assertSafeRoot(root, { config })
      assertIndexRoot(root, opts.root)
      const limit = Number.isFinite(opts.limit) && opts.limit > 0 ? Math.min(50, Math.floor(opts.limit)) : 8
      const layers = Array.isArray(opts.layers) && opts.layers.length ? opts.layers : DEFAULT_LAYERS
      const { store, globalStore } = openStores(root, config)
      const recalled = recallItems({
        store,
        globalStore,
        queries: [q],
        layers,
        limit,
        // task levelItemsitemonlyinbindTasktimecanSee；remember(scope:'task') writeintogoOfmustcanreadreturncome。
        boundTaskId: opts.taskId || null,
      })
      const results = (recalled.flat || []).map((hit) => {
        const item = hit.item || {}
        return {
          id: item.insightId || item.id || '',
          title: String(item.title || item.problem || '(untitled)'),
          snippet: snippetOf(item),
          citation: citationOf(root, item),
        }
      })
      return { results }
    },

    remember(entry, opts = {}) {
      const root = resolveRoot(opts.root)
      const scope = opts.scope || 'project'
      const taskId = opts.taskId
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error('projectMemory.remember: entry must be an object')
      }
      // callsideError：inOpen store ofbeforethenreport。
      if (scope === 'task' && !taskId) {
        throw new Error("projectMemory.remember: scope='task' requires taskId")
      }
      // Writeportfirst passrootguardrail，rejectsendgeneratein store directorybybuildoutcomeofbefore。
      assertSafeRoot(root, { config })
      // onlypass assertSafeRoot not enough：typoOf root（Not exist）alsowillby store Of mkdir buildoutcome。
      assertIndexRoot(root, opts.root)
      // And save_lesson sameItemsWritephasepathconstraint：only collect project internal relative paths。
      const citations = normalizeCitationFiles(entry.files, root)
      const raw = { ...entry, files: citations.files }
      const { cfg, store, globalStore } = openStores(root, config)
      let saved
      // And save_lesson sameItemsWritepathAndwrite disktimemachine。
      store.commit((s) => {
        saved = saveInsight({ store: s, globalStore, raw, scope, taskId, cfg, source: 'api' })
        return saved
      })
      globalStore.commit()
      if (!saved || !saved.ok) {
        throw new Error(`projectMemory.remember failed: ${saved && saved.error ? saved.error : 'unknown error'}`)
      }
      return {
        id: saved.id,
        action: saved.action,
        // project And global taskonesideno write diskallcalculatenotpersist：onlyquery store willput global writeFailreportbecomeSuccess。
        ...(store.lastSaveOk === false || globalStore.lastCommitOk === false ? { persisted: false } : {}),
      }
    },

    // v1 ContractonlyReturn `{ deleted }`：hitnumberexceed `maxForgetMatches` timequotaexternalwith `tooMany/matched`，
    // remainingFailAnd"nonehit"sameshape（`deleted: []`），keepholdfourmovewordReturnshapestable。
    forget(idOrQuery, opts = {}) {
      const root = resolveRoot(opts.root)
      // Deletealsoiswritediskentry：first passrootguardrail，rejectsendgeneratein store / Deleteleave traceFilesbywriteoutofbefore。
      assertSafeRoot(root, { config })
      assertIndexRoot(root, opts.root)
      const { cfg, memoryDir, store, globalStore } = openStores(root, config)
      let removed
      store.commit((s) => {
        removed = removeMemory({ store: s, globalStore, idOrQuery, maxMatches: cfg.maxForgetMatches })
        return removed
      })
      globalStore.commit()
      const deleted = ((removed && removed.removed) || []).map((it) => it.id)
      // vectorCachealsois"thisItemsmemory"Ofonepartdivide：And forget Toolsamepromise，keepwearingthennot calculatetruedelete。
      // CacheCleanupFailnot affectDeletepromise（Itemsitemalreadyviafromtruemutualsourceremove）。
      try {
        forgetVectorRows({ dir: memoryDir, ids: deleted })
      } catch {
        /* ignore：vectors.json is cache，not source of truth */
      }
      return {
        deleted,
        // hitexceed cap timenoneanyDelete：callsideneedneedcandistinguish“no hit”And“hittoomultiple、rejectdelete”。
        ...(removed && removed.tooMany ? { tooMany: true, matched: (removed.matches || []).length } : {}),
        ...(store.lastSaveOk === false || globalStore.lastCommitOk === false ? { persisted: false } : {}),
      }
    },

    stats(opts = {}) {
      const root = resolveRoot(opts.root)
      assertSafeRoot(root, { config })
      assertIndexRoot(root, opts.root)
      const { store, globalStore } = openStores(root, config)
      const overview = storeOverview(store)
      return {
        files: overview.files,
        entries: overview.entries,
        experience: overview.experience,
        latest: overview.latest,
        insights: store.insightItems().length,
        // task levelItemsitemnot in insights.json In：not Single columnwilllet remember(scope:'task') OfWritein stats Ininfolose。
        taskInsights: store.getTasks().reduce((n, t) => n + (Array.isArray(t?.insights) ? t.insights.length : 0), 0),
        global: globalStore.items().length,
      }
    },
  }
}

/**
 * InstallService：oldHost/Teststubnone `ctx.provide` time**Securityskippass**（Return null，not throw），
 * Otherwise `ctx.provide('projectMemory', api)` andReturnsameone api。
 * @param {object} ctx - cordis upcontext
 * @param {object} config - Plugin Config
 * @returns {object|null} alreadyRegisterOf api；HostNone provide timefor null
 */
export function installProjectMemoryService(ctx, config) {
  if (typeof ctx?.provide !== 'function') return null
  const api = createProjectMemoryService(ctx, config)
  ctx.provide('projectMemory', api)
  return api
}
