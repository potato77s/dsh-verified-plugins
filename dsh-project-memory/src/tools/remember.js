import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, persistenceNote, rootParam } from './output.js'
import { openProjectContext } from './context.js'
import { normalizeCitationFiles } from '../util/fs.js'
import { saveInsight, GlobalStore, defaultGlobalFile } from '../insight-store.js'
import { ensureGlobalInit } from '../global-seed.js'
import { vectorItemsFrom } from '../vector-index.js'
import { createWriteCosine } from '../auto-inject.js'

export function rememberTool(config) {
  return defineTool({
    name: 'remember',
    description:
      'Save a problem→solution note as kind:experience; same dedup as save_lesson. '
      + 'Prefer save_lesson for anything else.',
    parameters: {
      problem: {
        type: 'string',
        required: true,
        description: 'problem / symptom',
      },
      solution: {
        type: 'string',
        required: true,
        description: 'concrete fix',
      },
      root: rootParam(),
      source_file: {
        type: 'string',
        description: 'related file (project-relative)',
      },
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const { root, memoryDir, store, cfg } = openProjectContext(exec, args, config)
      // And save_lesson sameItemsconstraint：files only collect project internal relative paths，outside project/escape rootOfdiscard and report。
      const citation = normalizeCitationFiles(args.source_file ? [args.source_file] : [], root)
      ensureGlobalInit(config) // idempotent：project write may be auto promoted to global
      const globalStore = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()
      // And save_lesson sameItemsWritepath ⇒ samesetdedup/Auto-merge/Near-neighbor hint；not installed leanvec time `cosine` for null，
      // fall backpurewordmethod（Andold versionexperiencelayerRowforConsistent）。
      const cosine = await createWriteCosine(config, { storeDir: memoryDir, items: vectorItemsFrom(store, globalStore) })
      const raw = {
        title: args.problem,
        kind: 'experience',
        problem: args.problem,
        solution: args.solution,
        files: citation.files.length ? citation.files : undefined,
        confidence: 1,
      }
      let result
      store.commit((s) => {
        result = saveInsight({ store: s, globalStore, raw, scope: 'project', cfg, source: 'agent', cosine })
        return result
      })
      globalStore.commit()
      if (!result || !result.ok) return `Failed: ${result?.error || 'WritenotComplete'}`
      const verb = result.action === 'created' ? 'Saved' : 'Updated existing'
      const dropped = citation.dropped.length
        ? `\n（${citation.dropped.length} items source_file notitemiteminnerpath，alreadydiscard）`
        : ''
      return `${verb} experience note (${result.id}).${result.hint ? ` ${result.hint}` : ''}${dropped}${persistenceNote(store, globalStore)}`
    },
  })
}
