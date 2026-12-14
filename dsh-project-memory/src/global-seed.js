// global.json idempotentInitializeAndseed（v0.5）
// - ensureGlobalInit：ensure document structureAndFilesexists（idempotent，onlyfill missing id）
// - do nothinginnerset"personalexperience"seed（WSL sendPackagesuch attributesUserData，byUser/Testmentionprovide seeds）
import { GlobalStore, defaultGlobalFile } from './insight-store.js'

/**
 * ensure global storageFiles/structurethenthread。
 * @param {object} [config] plugin config（insight.globalFile cancoverDefaultpath）
 * @param {Array<object>} [seeds] seedItemsitem（needcontainsstable id）；onlyfill missing id，absolutenot cover
 * @returns {{ store: GlobalStore, file: string, created: boolean, seeded: number }}
 */
export function ensureGlobalInit(config = {}, seeds = []) {
  const c = (config.insight || {})
  const file = typeof c.globalFile === 'string' && c.globalFile ? c.globalFile : defaultGlobalFile()
  const store = new GlobalStore(file).load()
  let created = false
  if (!store.doc.createdAt) {
    store.doc.createdAt = new Date().toISOString()
    created = true
  }
  let seeded = 0
  for (const seed of seeds || []) {
    if (!seed || !seed.id) continue
    if (store.items().some((it) => it.id === seed.id)) continue
    const now = new Date().toISOString()
    store.items().push({
      kind: 'procedure',
      ...seed,
      scope: seed.scope || 'global',
      source: seed.source || 'seed',
      createdAt: seed.createdAt || now,
      updatedAt: seed.updatedAt || now,
    })
    seeded++
  }
  if (created || seeded) store.markDirty()
  store.commit(() => undefined)
  return { store, file, created, seeded }
}

export { defaultGlobalFile }
