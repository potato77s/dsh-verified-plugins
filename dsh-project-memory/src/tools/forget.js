import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, persistenceNote, rootParam } from './output.js'
import { openProjectContext } from './context.js'
import { DELETED_KEEP, GlobalStore, defaultGlobalFile, removeMemory } from '../insight-store.js'
import { taskVisibility } from '../setup/team-task.js'
import { forgetVectorRows } from '../vector-index.js'

/** report to userOfoneRow：`ins_xxx《title》(project)`。title already in removeMemory Intruncate。 */
function line(e) {
  return `${e.id}《${e.title}》(${e.home})`
}

/**
 * Deleteleave traceOfreport suffix：putleave traceFilesOf**realpath**direct writeintoresult。
 *
 * whynot onlywriteinTooldescriptionIn、andiseachtimesDeleteallreport：descriptionisstatictextthis，saynot clearitemitemdirectoryinwhich
 * （`memoryDir` canconfig、project rootwithSessionchange）；andModelneed"selfgofind"thenmustfirstknowpath。thisItemsnot affect
 * anycriteria，onlyisputgroundaddress recursivetomanualIn。
 * @param {{keptIn?: string[]}} res - removeMemory OfReturn
 * @returns {string} directlyconcatinDeletereportaftersurfaceOftextthis（Noneleave tracetimeforemptystring）
 */
function keptHint(res) {
  const files = Array.isArray(res?.keptIn) ? res.keptIn : []
  if (!files.length) return ''
  return `\nLast ${DELETED_KEEP} deleted entries kept for manual recovery (read them to restore, then save again):\n`
    + files.map((f) => `- ${f}`).join('\n')
}

export function forgetTool(config) {
  return defineTool({
    name: 'forget',
    description:
      'Delete memories by id or keywords (task/project/global). Real deletion, no undo; '
      + 'the last 5 deleted entries stay in deleted.json. Above the match cap nothing is deleted, '
      + 'only the candidates are listed.',
    parameters: {
      id_or_query: {
        type: 'string',
        required: true,
        description: 'exact id or keywords; id takes priority',
      },
      root: rootParam(),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const { memoryDir, store, cfg } = openProjectContext(exec, args, config)
      const globalStore = new GlobalStore(cfg.globalFile || defaultGlobalFile()).load()
      let res
      store.commit((s) => {
        res = removeMemory({
          store: s,
          globalStore,
          idOrQuery: args.id_or_query,
          maxMatches: cfg.maxForgetMatches,
          // by id / closeKeywordallcannotdeletetothisSessionlooknot SeeOfteamTaskmemory（other teamOfprivateItemsitem）。
          taskVisible: taskVisibility(exec),
        })
        return res
      })
      globalStore.commit() // global side only persists if deleted
      if (res && res.removed.length) {
        // vectorCachealsois"thisItemsmemory"Ofonepartdivide：`vectors.json` InthatRowistitleOf 256 maintainequalValuepooltransform，
        // keepwearingthennot calculatetruedelete。thisInnot LoadModel（onlyreadFiles + originalitemrepeatwrite），FailalsoonlyisCacheremnantkeep。
        try { forgetVectorRows({ dir: memoryDir, ids: res.removed.map((e) => e.id) }) } catch { /* cache delete failure does not affect delete promise */ }
      }
      if (res && res.tooMany) {
        const head = res.matches.slice(0, 10).map(line)
        const more = res.matches.length > head.length ? ` …（common ${res.matches.length} Items）` : ''
        return `Matched ${res.matches.length} memories (cap ${cfg.maxForgetMatches}), removed none — narrow the query or delete by id:\n` + head.map((l) => `- ${l}`).join('\n') + more
      }
      if (!res || !res.ok || !res.removed.length) return 'No matching memory found.'
      return `Removed ${res.removed.length} memory entries:\n`
        + res.removed.map((e) => `- ${line(e)}`).join('\n') + persistenceNote(store, globalStore)
        + keptHint(res)
    },
  })
}
