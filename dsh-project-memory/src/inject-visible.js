/**
 * InjectedreconcileOfcanSeepropertyIndex：with session.surface as truth source，ProcessCacheonlydo fallback。
 * EventdriveUpgrade；compaction onlymark dirty，downOnce ensure timefullamount rebuild。
 */

import { createHash } from 'node:crypto'
import { isOwnInjection } from './util/message-source.js'

const ITEM_LINE_RE = /^\s*-\s+\[(ins_[^\]\s]+)\].*$/gm
// oneItemsinfoinfomostmultiplewithreturnmultiplefewItems provenance：Default maxItemsPerSession=60，write 40 willleakrecordtail，
// Restart/CompressrebuildafteralreadyInjectedItemsitemwillagainsendonetimes。uplimitonlypreventmanualwrite/lossbadOfdifferentconstantlongnumberGroup。
const MAX_PROVENANCE_ITEMS = 1024

function surfaceOf(session) {
  const surface = session && session.surface
  if (!surface || !Array.isArray(surface.nodes) || typeof session.eventAt !== 'function') return null
  return surface
}

export function createVisibleState() {
  return {
    ready: false,
    dirty: true,
    surfaceGen: null,
    genSupported: false,
    nodeCount: 0,
    firstSeq: null,
    // none replaceGeneration OfoldHost：waitlongReplace/midintervalReplaceNonemethodrelylongdegreeOrfirstnodesendpresent，
    // each N times ensure doOncefullamount rebuildfallback（30k nodeagree 9ms，spreadto 32 Stepscanignore）。
    fallbackScans: 0,
    degraded: false,
    items: new Map(), // id -> hash | null（null = known visible but hash unknown）
    // oldinfoinfo（None provenance）by“wholeRowtextthis hash”recordaccount：body/conclusionchangedonethennot againcalculatecanSee，
    // avoidBefore `hash=null` pairany hash allcanSee、editafterforevernot repeatsend。
    legacy: new Map(), // id -> Set(lineHash)
    legacyBlocks: new Set(), // old procedure whole text fingerprint（body has no id）
    blocks: new Set(),
    // onlyintruepositivescanto surface/Eventtimelogrecord；Used fordistinguish pending Ofoptimisticblock。
    confirmedBlocks: new Set(),
    // Taskcard（entry）Ofstablefingerprint：Itemsitemallbyskippasstime，cardthisbodynot thatindownoneSteps/RestartafteragainsendOnce。
    entries: new Set(),
    // Injectedafterinfoinfostillno byHost append timeOfoptimisticlogrecord；downOnce ensureVisible if surface Infindnot reachthenundo。
    pending: [],
    rollback: null,
  }
}

export function isAvailable(session) {
  return surfaceOf(session) !== null
}

/** oldinfoinfoRowfingerprint：sameRowtextthis（godropfirsttailemptywhite）onlycalculatesameItemscanSeeInjected。 */
export function lineHash(text) {
  return createHash('sha256').update(String(text).trim()).digest('hex').slice(0, 12)
}

function parseItemLines(text) {
  const out = []
  for (const match of String(text || '').matchAll(ITEM_LINE_RE)) out.push({ id: match[1], hash: lineHash(match[0]) })
  return out
}

function mergeProvenance(state, memory) {
  if (!memory || typeof memory !== 'object') return
  if (typeof memory.b === 'string' && memory.b) {
    state.blocks.add(memory.b)
    state.confirmedBlocks.add(memory.b)
  }
  if (typeof memory.e === 'string' && memory.e) state.entries.add(memory.e)
  if (!Array.isArray(memory.i)) return
  let count = 0
  for (const pair of memory.i) {
    if (!Array.isArray(pair) || typeof pair[0] !== 'string') continue
    state.items.set(pair[0], typeof pair[1] === 'string' ? pair[1] : null)
    if (++count >= MAX_PROVENANCE_ITEMS) break
  }
}

function recordMessage(state, message) {
  const memory = message?.source?.memory
  if (memory && memory.v === 1) {
    mergeProvenance(state, memory)
    return
  }
  // bodyreturnreturnonlypair**thisPluginselfOf**oldinfoinfogenerateeffect。Compresssummary、session-reference Of recall、UserstickstickOf
  // memoryblock、itemProxyparaphraseallcancanPackagecontains `- [ins_x] ...` Row；putitpluralwhenalreadyInjectedwillpermanentcompresssystemthissomeItemsitem
  //（hash=null → any hash allcalculatecanSee），editafterneitheragainrepeatsend。
  if (!isOwnInjection(message?.source)) return
  const text = Array.isArray(message.content)
    ? message.content.map((b) => (b && b.type === 'text' && typeof b.text === 'string' ? b.text : '')).join('\n')
    : ''
  for (const { id, hash } of parseItemLines(text)) {
    let seen = state.legacy.get(id)
    if (!seen) {
      seen = new Set()
      state.legacy.set(id, seen)
    }
    seen.add(hash)
  }
  // old procedure bodyis `【title】\n1. …`，none id：wholeblock hash isuniquecanreconcileOffingerprint。
  for (const match of text.matchAll(/【[^】]+】[\s\S]*?(?=\n【|$)/g)) {
    state.legacyBlocks.add(lineHash(match[0]))
  }
}

function scanNodes(session, state, fromIndex = 0) {
  const surface = surfaceOf(session)
  if (!surface) return
  for (const seq of surface.nodes.slice(fromIndex)) {
    const event = session.eventAt(seq)
    if (!event || event.type !== 'user/message') continue
    recordMessage(state, event.data)
  }
  if (surface.nodes.length) state.firstSeq = surface.nodes[0]
  state.nodeCount = surface.nodes.length
}

/**
 * optimisticlogrecordOfendcalculate：Hostcancanin waterfall after、append ofbeforemidstop（abort / prepareRequest Fail），
 * infoinfono into surface。thistimecannotputthissomeItemsitemwhenbecome“alreadyinupcontextIn”，OtherwisewholeitemsSessionallnot againpatchsend。
 * onlyundononein surface ScanresultInoutpresentOf pending；outpresentdonethenturnpositive。
 */
function settlePending(state) {
  if (!state.pending.length) return
  const dropped = []
  for (const pending of state.pending) {
    if (state.confirmedBlocks.has(pending.block)) continue
    state.blocks.delete(pending.block)
    for (const [id, hash] of pending.items) {
      if (state.items.get(id) === hash) state.items.delete(id)
    }
    dropped.push(pending)
  }
  state.pending = []
  if (dropped.length) {
    state.rollback = {
      ids: dropped.flatMap((p) => p.ids),
      chars: dropped.reduce((n, p) => n + p.chars, 0),
      step: Math.max(...dropped.map((p) => p.step ?? -1)),
    }
  }
}

/** takego“uponeStepsOfInjectedno into surface”Ofaccount，callsideRollbackquota/hit/Itemsitemcoldbut。 */
export function takeRollback(state) {
  if (!state) return null
  const rollback = state.rollback
  state.rollback = null
  return rollback || null
}

/** constantresidentTaskcardisnostillcanSee（Itemsitemfullbyskippasstime，cardthisbodynot thatrepeatrepeatsend）。 */
export function isEntryVisible(state, entryHash) {
  return Boolean(state && entryHash && state.entries.has(entryHash))
}

/** old procedure OfwholeblocktextthisisnostillcanSee（bodyNone id，onlycanbywholeblock hash reconcile）。 */
export function isLegacyBodyVisible(state, body) {
  return Boolean(state && body && state.legacyBlocks.has(lineHash(body)))
}

/**
 * clearemptyonesheetSessionOf「alreadycanSee」accountthis。sixsheetTablemustonestartclear：onlyclearonepartdividewillletdownoneroundputoldblockwhenbecome"alreadyviasendpass"
 * andnot againrepeatsend（fakecanSee），Orputnewblockwhenbecome"alreadysurerecognize"（reconcileerror）。extractbecomefuncnumberisfordonewillcomeaddnthsevensheetTabletimenot willleak。
 */
function resetVisible(state) {
  state.items.clear()
  state.legacy.clear()
  state.legacyBlocks.clear()
  state.blocks.clear()
  state.confirmedBlocks.clear()
  state.entries.clear()
}

export function ensureVisible(session, state) {
  const surface = surfaceOf(session)
  if (!surface || state.degraded) return false
  const gen = Number.isFinite(surface.replaceGeneration) ? surface.replaceGeneration : null
  state.genSupported = gen !== null
  if (!state.genSupported) {
    state.fallbackScans += 1
    if (state.fallbackScans >= 32) {
      state.fallbackScans = 0
      state.dirty = true
    }
  }
  if (!state.ready || state.dirty || (state.genSupported && gen !== state.surfaceGen)
    || (!state.genSupported && (surface.nodes.length < state.nodeCount
      || (state.firstSeq !== null && surface.nodes[0] !== state.firstSeq)))) {
    resetVisible(state)
    state.firstSeq = null
    state.nodeCount = 0
    state.dirty = false
    state.ready = true
    state.surfaceGen = gen
    try {
      scanNodes(session, state)
    } catch {
      state.degraded = true
      resetVisible(state)
      return false
    }
    settlePending(state)
    return true
  }
  // Eventflowcancanmiss（HostVersiondiffdifferent）：onlypatchscantailtraceaddOfnode。
  if (surface.nodes.length > state.nodeCount) {
    try {
      scanNodes(session, state, state.nodeCount)
    } catch {
      state.degraded = true
      resetVisible(state)
      return false
    }
  }
  settlePending(state)
  return true
}

export function onSessionEvent(state, event) {
  if (!state || !event) return
  if (typeof event.type === 'string' && event.type.startsWith('compaction/')) {
    state.dirty = true
    return
  }
  if (event.type !== 'user/message') return
  recordMessage(state, event.data)
}

/**
 * Injectedafterstandimmediatelylogrecord（infoinfocancanstillno  commit to surface）；downoneStepssendpresent surface Innonethenundo。
 * noteintentthisIn**cannot**go mergeProvenance：itputblockmarkbecome“alreadysurerecognize”，andthisItemsinfoinfothiscarvestillno into surface。
 */
export function recordInjected(state, message, meta = {}) {
  const memory = message?.source?.memory
  if (memory && memory.v === 1) {
    const block = typeof memory.b === 'string' ? memory.b : ''
    if (block) state.blocks.add(block)
    const items = []
    for (const pair of Array.isArray(memory.i) ? memory.i : []) {
      if (!Array.isArray(pair) || typeof pair[0] !== 'string') continue
      const hash = typeof pair[1] === 'string' ? pair[1] : null
      state.items.set(pair[0], hash)
      items.push([pair[0], hash])
    }
    state.pending.push({ block, items, chars: Number(meta.chars) || 0, step: Number.isFinite(meta.step) ? meta.step : null, ids: (meta.reasons || []).map((r) => r && r.id).filter(Boolean) })
    return
  }
  recordMessage(state, message)
}

/**
 * @param {object} state canSeepropertyIndex
 * @param {string} id Itemsitem id
 * @param {string} hash currentItemsitembodyfingerprint
 * @param {string[]} [LegacyHashes] oldinfoinfocancankeepdownOfwholeRowfingerprint（See lineHash）
 */
export function isItemVisible(state, id, hash, legacyHashes = []) {
  if (!state) return false
  if (state.items.has(id)) {
    const seen = state.items.get(id)
    return seen === null || seen === hash
  }
  const lines = state.legacy.get(id)
  return Boolean(lines && legacyHashes.some((h) => lines.has(h)))
}

export function isBlockVisible(state, block) {
  return Boolean(state && block && state.blocks.has(block))
}

export function provenanceOf(block, reasons, max = MAX_PROVENANCE_ITEMS, entry = null) {
  const items = []
  for (const reason of reasons || []) {
    if (!reason || !reason.id || !reason.hash) continue
    items.push([reason.id, reason.hash])
    if (items.length >= max) break
  }
  return { v: 1, b: String(block || ''), i: items, ...(entry ? { e: String(entry) } : {}) }
}
