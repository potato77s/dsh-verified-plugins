import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, rootParam } from './output.js'
import { assertIndexRoot, memoryRootFor, resolveSafeIndexRoot } from '../util/fs.js'
import { ProjectMemoryStore, storeOverview } from '../store.js'
import { cfgInsight, defaultGlobalFile, GlobalStore } from '../insight-store.js'
import { cfgEngine } from '../auto-inject.js'
import { resolveVectorLayer, vectorIndexSummary, vectorItemsFrom } from '../vector-index.js'
import { truncate } from '../util/text.js'
import { listIndexFailures } from '../index-failures.js'

const TOP_N = 30

export function statsTool(config) {
  return defineTool({
    name: 'pm_stats',
    description:
      'Show store totals, last index time and the per-file index list.',
    parameters: {
      root: rootParam(),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const root = resolveSafeIndexRoot(exec, args.root, config)
      // read path also verify root exists：OptionalOfvector layer（leanvec）inIndexEmpty store will write disk vectors Cache，
      // thus"passed wrongone root"then caninarbitrarycanwritepositioncreate `<root>/.dsh-project-memory` —— andreport
      // onlyis"Empty store"，looks like"thisitemitemnonememory"。And index_repo/watch_repo sameguardrail。
      assertIndexRoot(root, args.root || root)
      const store = new ProjectMemoryStore(memoryRootFor(root, config.memoryDir)).load()
      const overview = storeOverview(store)
      const files = Object.entries(store.files).sort((a, b) => String(b[1].indexedAt || '').localeCompare(String(a[1].indexedAt || '')))
      const lines = [
        `Memory store: ${store.dir}`,
        `Files indexed: ${overview.files} | Entries: ${overview.entries} | Experience notes: ${overview.experience}`,
        overview.latest ? `Last index: ${overview.latest}` : 'Last index: never',
      ]
      // backgroundIndexFail（watch / lazyIndex）pastonlywritelog：thisInfollow store Stateonestart report，avoid
      // "lookingonecutnormal、realboundaryhaveFilesfromno intopasscorpus"。
      const background = listIndexFailures(root, 3)
      if (background.count) {
        const detail = background.items.map((i) => `${i.rel} (${truncate(i.message, 60)})`).join('; ')
        lines.push(`Index failures: ${background.count} file(s) — ${detail}`)
      }
      if (files.length) {
        lines.push('')
        for (const [rel, rec] of files.slice(0, TOP_N)) {
          const count = (store.entries[rel] || []).length
          lines.push(`- ${rel} [${rec.type}] entries: ${count}, indexed at ${rec.indexedAt || 'unknown'}`)
        }
        if (files.length > TOP_N) lines.push(`- ... ${files.length - TOP_N} more files`)
      }
      // Optional vector layerOf**State**（Does not containModelLoad）：thislayersilentDowngradetooawesome——`vectorDir` typoone
      // charmotherAnd"not installed leanvec"iniooutupfullyonesample，andtwopersonOfsemanticdifferenceis"sortInhavenonesemantic"。
      // onlyreportthreepiececanjudgeOfeastwest：cancannotuse、CacheIndexpairnot pairgetup、Writededupopenno open。
      {
        const engine = cfgEngine(config)
        const off = typeof engine.vectorDir === 'string' && engine.vectorDir.trim().toLowerCase() === 'off'
        let resolved = { dir: null }
        try { resolved = off ? { dir: null } : await resolveVectorLayer(engine.vectorDir) } catch { resolved = { dir: null } }
        const memDir = memoryRootFor(root, config.memoryDir)
        const cfgI = cfgInsight(config)
        const globalStore = new GlobalStore(cfgI.globalFile || defaultGlobalFile()).load()
        const vs = vectorIndexSummary({ dir: memDir, items: vectorItemsFrom(store, globalStore) })
        const state = resolved?.dir ? `on (leanvec @ ${resolved.dir})` : off ? "off (vectorDir: 'off')" : 'off (leanvec notParseto)'
        lines.push('')
        lines.push(`Vector: ${state} | re-rank alpha ${engine.vectorAlpha} | write-dedup ${engine.vectorDedup ? 'on' : 'off'}`)
        lines.push(
          vs.rows
            ? `Vector index: ${vs.rows} rows · ${vs.live} live / ${vs.stale} stale · ${(vs.bytes / 1024).toFixed(0)} KB · model ${vs.model || '?'} · updated ${vs.updatedAt || '?'}`
            : 'Vector index: stillnotbuildstand（firsttimesQuery/WritetimeBuild）',
        )
      }
      return truncate(lines.join('\n'), config.maxOutputChars)
    },
  })
}
