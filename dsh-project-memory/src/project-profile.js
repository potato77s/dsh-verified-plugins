// PR 2 project techStackprofile（tags）：Parse package.json / go.mod / Cargo.toml → MemoryCache
// usage：global procedure Of trigger.scope Filter（Andprofile tags intersection empty then skip）
import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'

const cache = new Map() // root -> { tags: string[], stamp: string }

function tryRead(file) {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return null
  }
}

/** CacheKey：threeclear copySingleOf mtime concat string；missinguse `-`，thissamplenone package.json OfitemitemalsocanhitCache。 */
function manifestStamp(root) {
  const parts = []
  for (const name of ['package.json', 'go.mod', 'Cargo.toml']) {
    try {
      parts.push(`${name}:${statSync(path.join(root, name)).mtimeMs}`)
    } catch {
      parts.push(`${name}:-`)
    }
  }
  return parts.join('|')
}

function depsOf(manifest, fields) {
  const tags = new Set()
  for (const f of fields) {
    const deps = manifest && manifest[f]
    if (!deps || typeof deps !== 'object') continue
    for (const name of Object.keys(deps)) {
      if (typeof name !== 'string' || !name) continue
      tags.add(name.toLowerCase())
      if (!name.startsWith('@')) continue
      // scoped Packagename `@scope/pkg`：needaddOfis **scope**（`vue`），notPackagenamesegment（`compiler-sfc`）。
      // oldwritemethod `name.split('/')[1]` let `@vue/*` itemitemforevertakenot reach `vue` tag，
      // trigger.scope:['vue'] / Legacy scope FilterwillputmostmutualcloseOfthatItems procedure silentjudgedead；
      // and `@malformed`（none `/`）willinthisInthrow error，differentconstantby collectTags wholeitemsswallow → fullitemitem tags clearzero。
      const parts = name.slice(1).split('/')
      if (parts[0]) tags.add(parts[0].toLowerCase())
      if (parts[1]) tags.add(parts[1].toLowerCase())
    }
  }
  return tags
}

/**
 * Parseproject techStack tags。with mtime Cache；anyParseFailReturnemptycollect（not throw）。
 * @param {string} root
 * @returns {string[]}
 */
export function projectTags(root) {
  if (!root) return []
  const stamp = manifestStamp(root)
  const cached = cache.get(root)
  if (cached && cached.stamp === stamp) return cached.tags
  const tags = collectTags(root)
  cache.set(root, { tags, stamp })
  return tags
}

function collectTags(root) {
  const tags = new Set()
  try {
    const pkg = JSON.parse(tryRead(path.join(root, 'package.json')) || '{}')
    for (const t of depsOf(pkg, ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'])) tags.add(t)
    for (const k of Array.isArray(pkg.keywords) ? pkg.keywords : []) if (typeof k === 'string') tags.add(k.toLowerCase())
    if (pkg.name) tags.add(String(pkg.name).toLowerCase())
  } catch {
    // package.json missingOrlossbad → continuetryitsitclearSingle
  }
  const go = tryRead(path.join(root, 'go.mod'))
  if (go) {
    const m = go.match(/^module\s+(\S+)/m)
    if (m) tags.add(m[1].toLowerCase())
  }
  const cargo = tryRead(path.join(root, 'Cargo.toml'))
  if (cargo) {
    const m = cargo.match(/^\s*name\s*=\s*"([^"]+)"/m)
    if (m) tags.add(m[1].toLowerCase())
  }
  return [...tags]
}
