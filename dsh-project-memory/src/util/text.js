/**
 * CancelinfoInOfplain text block（multiple text blocks by lineRowconcat）。
 * HostinfoinfoblockAndflowstyle shards allcancan missing field，thisInpairempty block/emptyinfoinfoonerule skipandnotthrow error。
 * @param {{ Content?: Array<{ type?: unknown, text?: unknown } | null> } | null | undefined} message
 * @returns {string}
 */
export function textOf(message) {
  const blocks = (message && message.content) || []
  return blocks
    .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text)
    .join('\n')
}

export function truncate(text, maxChars) {
  if (typeof text !== 'string') return String(text)
  // nonlimitedValue（missingConfig / Teststub）originalsampleReturn，andnotioout “...[truncated at undefined chars]”。
  if (!Number.isFinite(maxChars)) return text
  if (text.length <= maxChars) return text
  return text.slice(0, maxChars) + `\n\n...[truncated at ${maxChars} chars]`
}

export const MAX_SUMMARY = 300

/** symboldeclareRowOfuplimit。notlimitlongOf interface typebodywillputoneRowsupporttofew KB。 */
export const MAX_DECLARATION = 200

/**
 * symbolOfoneRowdeclare：compressflatemptywhiteandlimitlong。Measuredonereal TS repoLibraryIn，notlimitlongOftypebodybodylet
 * symbol `text` fieldreachto 5.6MB（anditcurrentnoneanyinfocostperson）；limitlongafterkeephold"oneRowdeclare"Ofsemantic，
 * alsonot willputgenerationcodelayerbodyaccumulatefrom ~0.5% pushto 30%+。
 * @param {unknown} text
 * @param {number} max
 * @returns {string}
 */
export function oneLineDeclaration(text, max = MAX_DECLARATION) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim()
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat
}

/** Injecteduseshortsummary：compressflatemptywhite，bysentenceitemedgeboundarytruncateto max Chars。pure function，None LLM。 */
export function summarizeText(text, max = MAX_SUMMARY) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim()
  if (!flat) return ''
  if (flat.length <= max) return flat
  const clip = max - 1
  const clipped = flat.slice(0, clip)
  const lastBreak = Math.max(clipped.lastIndexOf('。'), clipped.lastIndexOf('.'), clipped.lastIndexOf(';'))
  return lastBreak > clip * 0.4 ? clipped.slice(0, lastBreak + 1) : clipped + '…'
}