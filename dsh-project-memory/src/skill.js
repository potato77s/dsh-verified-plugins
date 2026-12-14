// put"how to use project-memory"asHost skill expose，not documentationInOfonesegment description。
//
// whynot write `.dsh/skills/`：that timeputFileswriteintoUseritemitemOrGlobal home，andAndPluginVersiondecouple
// （upgradelevelPluginafter skill stillisoldOf）。RuntimeRegisterwithPackageupgradelevel，`resourceBase` pointtowardPackageinnerdirectory，
// Modelcanbymutualpairpathtake `scripts/pm-digest.mjs`。
//
// Hostnone `skills` Servicetimesilentskippass —— And `/tasks` samesetsoftDependencywritemethod（top level inject willletwholeitems
// halfedgeinmissingServicetime**not Mount**，thatismostbadOfFailform，See src/client/services.ts Ofsameclasscomment）。
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const SKILL_NAME = 'project-memory'
/** Packageinnerdirectory：`skills/project-memory/`（npm files whitenameSingleInhave `skills`）。 */
export const SKILL_DIR = fileURLToPath(new URL('../skills/project-memory/', import.meta.url))

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/

/**
 * split frontmatter Andbody。SKILL.md is**uniquefactsource**（name / description / body / resourcesourcedirectory），
 * RegistertimeonlyParseit，avoid"FilesInonecopy、generationcodeInonecopy"Ofdrift。
 * @param {string} text
 * @returns {{ meta: Record<string,string>, body: string }}
 */
export function parseSkillFile(text) {
  // recordthingthis/partdivideeditdevicesave UTF-8 timewillwith BOM：`^---` willthereforeMatchnot up，frontmatter wholesegmentbyignore，
  // skill Of name/description silentreturnfallDefaultValue。BOM notinnercontain，firststripdrop。
  const source = String(text || '').replace(/^\uFEFF/, '')
  const match = FRONTMATTER.exec(source)
  const meta = {}
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const at = line.indexOf(':')
      if (at <= 0) continue
      const key = line.slice(0, at).trim()
      let value = line.slice(at + 1).trim()
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1)
      }
      if (key) meta[key] = value
    }
  }
  return { meta, body: match ? source.slice(match[0].length) : source }
}

/**
 * construct `ctx.skills.register()` acceptOfRuntime skill。
 * @param {{ readFile?: (file: string, enc: string) => string, dir?: string }} [opts]
 * @returns {{ name: string, description: string, whenToUse?: string, source: string, path: string, Content: string, resourceBase: { kind: 'directory', path: string } }}
 */
export function buildProjectMemorySkill({ readFile = readFileSync, dir = SKILL_DIR } = {}) {
  const file = path.join(dir, 'SKILL.md')
  const { meta, body } = parseSkillFile(readFile(file, 'utf8'))
  const skill = {
    name: meta.name || SKILL_NAME,
    description: meta.description || 'Recall and maintain this project\'s long-term memory: indexed docs and code symbols, lessons, decisions, procedures, and cross-session tasks.',
    source: 'bundled',
    path: file,
    content: body.trim(),
    resourceBase: { kind: 'directory', path: dir },
  }
  if (meta.whenToUse) skill.whenToUse = meta.whenToUse
  return skill
}

/**
 * put skill RegisterintoHost。`ctx.inject(['skills'], …)` isOptionalDependency：nonethatServicetimeCallbacknot Execute，
 * Pluginremainingpartdivideaccording toconstantwork；RegisterFailonlyalert，not affectToolAndInjected。
 * @param {object} ctx
 * @param {{ build?: () => object, log?: { error: Function } }} [opts]
 */
export function setupSkill(ctx, { build = buildProjectMemorySkill, log = console } = {}) {
  const register = (skillsCtx) => {
    try {
      skillsCtx.skills.register(build())
    } catch (err) {
      log.error(`[dsh-project-memory] skill registration skipped: ${err?.message || err}`)
    }
  }
  try {
    if (typeof ctx.inject === 'function') ctx.inject(['skills'], register)
    else if (typeof ctx.get === 'function' && ctx.get('skills')) register(ctx)
  } catch (err) {
    log.error(`[dsh-project-memory] skill registration skipped: ${err?.message || err}`)
  }
}
