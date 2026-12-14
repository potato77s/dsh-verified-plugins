// ToolExecuteentryOfproject context：rootParse/Validate、memory directory、store Load、insight Config。
// Validatemust before create directory：OtherwiseonetypoOf root willby mkdir becomeliteraldirectory。
import { assertIndexRoot, memoryRootFor, resolveSafeIndexRoot } from '../util/fs.js'
import { ProjectMemoryStore } from '../store.js'
import { cfgInsight } from '../insight-store.js'

export function openProjectContext(exec, args, config) {
  const root = resolveSafeIndexRoot(exec, args.root, config)
  assertIndexRoot(root, args.root || root)
  const memoryDir = memoryRootFor(root, config.memoryDir)
  const store = new ProjectMemoryStore(memoryDir).load()
  const cfg = cfgInsight(config)
  return { root, memoryDir, store, cfg }
}
