// documentIndexOfstructured terms（pureRule、deterministic；Indexphase calls nothingModel）。
//
// motivation：retrieveonlyeat title/keywords/summary/sourcePath（util/search.js Of weightedFieldText），
// and summary fordoneInjectedbudgetbypress to 300 Chars —— one 3000 CharsOf chunk have ninebecomeinnercontainretrievenot reach。
// thisInput「InjecteduseOfshortsummary」and「retrieveuseOfterms」split open：summary stillthenshort，terms coverwholeitems chunk。
//
// pureRule、deterministic、canreplay：tokenizeRaw（latinword + CJK bigram + Russianworddry）→ gostopuseword/purenumberchar → wordfreqsort → truncate。
import { TOKENIZER_VERSION, tokenizeRaw } from './util/search.js'

export const MAX_TERMS = 160
export const MAX_KEYWORDS = 8

const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'any', 'can', 'had', 'her', 'was', 'one',
  'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'its', 'new', 'now', 'old', 'see', 'two',
  'way', 'who', 'boy', 'did', 'use', 'that', 'this', 'with', 'from', 'they', 'will', 'would', 'there',
  'their', 'what', 'about', 'which', 'when', 'make', 'like', 'time', 'just', 'know', 'take', 'into',
  'your', 'some', 'them', 'than', 'then', 'only', 'come', 'over', 'also', 'back', 'after', 'other',
  'many', 'most', 'such', 'even', 'much', 'more', 'been', 'were', 'have', 'each', 'does', 'doing',
  'should', 'could', 'these', 'those', 'being', 'where', 'while', 'because', 'before', 'between',
  'under', 'again', 'further', 'once', 'here', 'both', 'few', 'same', 'too', 'very', 'own', 'off',
  'per', 'via', 'etc', 'see', 'note', 'used', 'using', 'uses', 'may', 'must', 'shall',
])

/** one token isnoValuegetasretrieveterms。 */
function isUseful(token) {
  if (token.length < 2) return false
  if (STOPWORDS.has(token)) return false
  if (/^\d+$/.test(token)) return false
  return true
}

/**
 * wholeitems chunk Ofcharsurfaceterms（unique、bywordfreqsort、haveuplimit）。
 * @returns {string[]} termsnumberGroup（alreadydedup）
 */
export function extractTerms(text, { max = MAX_TERMS } = {}) {
  const counts = new Map()
  for (const token of tokenizeRaw(text)) {
    if (!isUseful(token)) continue
    counts.set(token, (counts.get(token) || 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length || a[0].localeCompare(b[0]))
    .slice(0, max)
    .map(([token]) => token)
}

/**
 * structuretransformOfretrievetermsstring（Used for entry.terms，andenter BM25 Ofretrievetextthis）。
 */
export function extractTermText(text, { max = MAX_TERMS } = {}) {
  return extractTerms(text, { max }).join(' ')
}

/**
 * RuletransformcloseKeyword：titlerepeatrepeatOncewithtakegetsmallamplitudeaddweight（replacegenerationPreviouslyDependency LLM Of 5–10 itemscloseKeyword）。
 */
export function extractKeywords(title, text, { max = MAX_KEYWORDS } = {}) {
  const source = title ? `${title} ${title} ${text}` : text
  return extractTerms(source, { max })
}

/**
 * old store Of doc Itemsitemnone `terms`、Or `termsVersion` fallafteratcurrenttokenizeContract：needneedOncefixtowardreturnfill，
 * OtherwiseinnercontainhashnotchangeOfFileswillbyskippass，newOfretrievecover（newincreasebookwritesystem / worddry / stopuseword）not willgenerateeffect。
 * onlypair doc Itemsitemjudge，code Itemsitem（symbolTable）not needneed terms。
 */
export function docEntriesNeedBackfill(entries) {
  // zeroItemsitemnot“oldItemsitemmissing terms”：emptydocumentthiscomethennone chunk；Return true willlet mtime fastpathforeverinvalid。
  if (!Array.isArray(entries)) return true
  if (entries.length === 0) return false
  return entries.some((e) => e && e.type === 'doc' &&
    (typeof e.terms !== 'string' || e.termsVersion !== TOKENIZER_VERSION))
}
