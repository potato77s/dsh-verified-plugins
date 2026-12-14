import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, rootParam } from './output.js'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { assertIndexRoot, assertSafeRoot, memoryRootFor, resolveIndexRoot, rootRejection, sessionMemoryRootOrNull, storeKey } from '../util/fs.js'
import { ProjectMemoryStore } from '../store.js'
import { cfgValue } from '../util/config.js'
import { normalizeWatchIntervalMs } from '../watch.js'

export function watchRepoTool(watchManager, config) {
  return defineTool({
    name: 'watch_repo',
    description:
      'Auto-refresh a project on change; watch=false stops.',
    parameters: {
      root: rootParam({ required: true, description: 'project root (relative: session cwd)' }),
      watch: {
        type: 'boolean',
        description: 'false = stop watching',
      },
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      const root = resolveIndexRoot(exec, args.root)
      // Not existOfroot not written into watchlist：watch each round will commit → save → mkdirSync，recreate it。
      // rootis**Files**also block：Otherwise save() Of mkdirSync will throw bare ENOTDIR。
      // homedirectory / systemdirectory / Homebrew prefixneitherListen：overall pollScanwilleatfullMemory（issue #5）。
      if (args.watch !== false) {
        try {
          assertIndexRoot(root, args.root)
          assertSafeRoot(root, { requested: args.root, config })
        } catch (err) {
          return `Not watching: ${err.message}`
        }
      }
      const memoryDir = memoryRootFor(root, config.memoryDir)
      // SessionmemoryrootAndToolsidesamesetParse（markrecordpriority → Session cwd）；takenot reachthenskip mirror。
      const sessionRoot = sessionMemoryRootOrNull(exec, config)
      const sessionMemoryDir = sessionRoot ? memoryRootFor(sessionRoot, config.memoryDir) : null

      const mirrorSessionWatchlist = async (present) => {
        // Sessionrootnot canuse（homedirectory/systemdirectoryandNonemarkrecord）timeskip mirror：that timeinnot thathaveproject memoryOfdirectoryIn
        // create watch.json，and watch.json onedawnfallinthatIn，downtimeswiththatdirectoryfor cwd startalsowillputitreadreturncome。
        if (!sessionRoot || !sessionMemoryDir) return true
        // Windows/macOS largesmallwritenot sensitive：samedirectoryOftwokindwritemethodcannotwhenbecomeTwo store mutualmutualmirrorlike。
        if (storeKey(path.resolve(sessionMemoryDir)) === storeKey(path.resolve(memoryDir))) return true
        const sessionStore = new ProjectMemoryStore(sessionMemoryDir).load()
        const removed = sessionStore.removeWatch(root)
        const added = present ? sessionStore.addWatch(root) : false
        if (removed || added) return sessionStore.save() !== false
        return true
      }

      if (args.watch === false) {
        watchManager.removeRoot(root)
        // dangerrootOf store onerulenot readnot write：load() onehistorylegacykeepOfhuge store lightreaddiskthen can OOM
        // （thispositiveisneedfixOffieldscene），andwriteitwillinhomedirectoryIncreate .dsh-project-memory。thatcopy
        // watch.json presentinalsononeanystartpathwillRead（restorePersisted onlyrecognizeSession cwd），
        // keepwearingimmediatelycan；SessionsideOfmirrorlikeItemsitemaccording toconstantremove。
        // rootcancanearlyalreadybyDelete：thistime**cannot** load/commit，Otherwise save() Of mkdirSync willput
        // watch_repo juststopdropOfpathreCreateoutcome。watch.json OfCleanuponlypairstillexistsOfroothavemeaning。
        if (existsSync(root) && !rootRejection(root, config)) {
          new ProjectMemoryStore(memoryDir).load().commit((s) => s.removeWatch(root))
        }
        await mirrorSessionWatchlist(false)
        return `Stopped watching: ${root}`
      }
      const rootStore = new ProjectMemoryStore(memoryDir).load()
      rootStore.commit((s) => s.addWatch(root))
      const mirrored = await mirrorSessionWatchlist(true)
      watchManager.addRoot(root)
      const intervalMs = normalizeWatchIntervalMs(Number(cfgValue(config, 'watchInterval')) * 1000)
      watchManager.start(intervalMs)
      // ProcessinneralreadyviainListen，but watch.json no writeSuccesstimeRestartwillsilentdiscardlose：mustletcallsidelookSee。
      const persisted = rootStore.lastSaveOk !== false && mirrored
      const warning = persisted
        ? ''
        : '\nWarning: watchlist was not persisted (busy/read-only store); this process keeps watching, but a restart will not restore it.'
      return `Watching ${root} (interval ${intervalMs / 1000}s). Docs/code changes will be re-indexed silently.${warning}`
    },
  })
}
