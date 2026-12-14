// general text similarity：bidirectional token overlap（normalize 0..1）
// v0.5 dedup / Merge / reinforce sharedOf**unique**similarity metric；BM25 onlyUsed forsort，forbid as thresholdValue。
//
// normalizedefine：normalized = common token number / two textsthisin middlelongpersonOf token number（= min(ratioA, ratioB)）。
// itAnd v0.4 experience layer "bidirectional ratio ≥ t" judgeequivalent：
//   ratioA ≥ t and ratioB ≥ t  ⟺  overlap / max(lenA, lenB) ≥ t
// therefore "≥ 0.7 Merge / 0.65~0.7 reinforce" onlyneedinthisSingleonesizedegreeupcomparecompare，crossLibrary/crosslongdegreecancompare。
import { tokenize } from './util/search.js'

/**
 * normalizebidirectional token overlap。
 * @param {string} a
 * @param {string} b
 * @returns {number} 0..1
 */
export function normalizedTokenOverlap(a, b) {
  if (!a || !b) return 0
  const ta = tokenize(String(a))
  const tb = tokenize(String(b))
  if (!ta.length || !tb.length) return 0
  const sa = new Set(ta)
  const sb = new Set(tb)
  let overlap = 0
  for (const t of sa) if (sb.has(t)) overlap++
  return overlap / Math.max(sa.size, sb.size)
}

/** oneItems insight refAndmutualsimilardegreejudgeOftextthis（title + kind specialattrbody）。 */
export function insightMatchText(ins) {
  return `${ins.title || ''} ${ins.problem || ''} ${ins.pattern || ''} ${ins.topic || ''} ${ins.choice || ''} ${ins.body || ''}`.trim()
}

/**
 * incandidateColumnTableInfindAnd text repeatstackdividemosthigh（andnotarchive）OfoneItems。
 * @param {string} text
 * @param {Array<object>} items
 * @param {(item: object) => string} [getText]
 * @returns {{ item: object, score: number } | null}
 */
export function findBestOverlapMatch(text, items, getText = (it) => insightMatchText(it)) {
  let best = null
  let bestScore = 0
  for (const item of items) {
    if (item && item.archived) continue
    const score = normalizedTokenOverlap(text, getText(item))
    if (score > bestScore) {
      bestScore = score
      best = item
    }
  }
  return best ? { item: best, score: bestScore } : null
}
