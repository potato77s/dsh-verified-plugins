// doc → symbol cross reference：**Readphase solve**，no longer materialize into entry。
//
// old implementation（≤0.5.10）each timeIndexCommittimeput「this chunk hitOfallsymbol id」writeinto
// `entry.linkedSymbols` andwrite disk。Measuredonereal TypeScript repoLibrary（thisrepoLibraryOf 361MB store）：
// 17174 items chunk common 3,948,420 itemslink slot，onlypairshould 15,456 itemssymbol，Single chunk mostmultiple 2231 items；
// anduniqueOfinfocostperson `query_memory` onlyreadbefore 5 items——storedoneinfocostamountOf 46 times。
//
// morerootthisOfproblemisitput**crossentityderiveclosesystem**solidtransformintodonesourcerecord：doc chainconnectOfhaveeffectpropertytakedecideatsymbolTableOf
// currentState，andsymbolisindependentWriteOf。thusmusttraceinvalid（`markFile` markdirty、"documentfirstIndex、symbolafterto
// rulechainconnectdiscardlose"），andandeachIndexCommitpointall mustpairwholeLibrarydo O(chunks × symbols) fullTablerepeatscan。
//
// presentin：entry onlystorefact；chainconnectinQuerytimeuseeach store OfsymbolIndexsolvecalculate，becomethis O(this chunk wordnumber)，
// anddaythenreversemapcurrentsymbolTable——afterIndexOfsymbolalsocanchainup，`markFile` thatsetinvalidmachinesystemwithofDelete。

const LATIN_NAME = /^[A-Za-z0-9_]+$/
const CJK_CHAR = /[\u3400-\u9fff\uf900-\ufaff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af]/
/** And latin edgeboundaryafterview `[a-z0-9_$]` sameCharscollect：cutoutOfworddirectlycanqueryreversequeueTable。 */
const LATIN_WORD = /[a-z0-9_$]+/g

function buildMatcher(name) {
  const lower = name.toLowerCase()
  if (LATIN_NAME.test(name)) {
    return { re: new RegExp(`(?<![a-z0-9_$])${lower}(?![a-z0-9_$])`) }
  }
  const escaped = lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // tailstatisticsoneblock CJK + charmothernumberchardownplanline，preventstoppure CJK nameerrorchainmixcombineaftersuffix、mixcombinenameerrorchainmorelongaftersuffix
  return { re: new RegExp(`${escaped}(?!${CJK_CHAR.source})(?![a-z0-9_$])`) }
}

/** pure latin symbolnamebywholewordqueryreversequeue；remaining（CJK / mixcombine / with `$`）keepkeepregexreturnreturn，semanticAndold implementationConsistent。 */
export function buildSymbolIndex(store) {
  const latin = new Map() // lowerName -> symbol[]
  const other = []
  const otherByName = new Map()
  for (const entry of store.allEntries()) {
    if (!entry || entry.type !== 'symbol') continue
    const name = Array.isArray(entry.keywords) ? entry.keywords[0] : undefined
    if (typeof name !== 'string' || name.length < 3) continue
    const key = name.toLowerCase()
    if (LATIN_NAME.test(name)) {
      const bucket = latin.get(key)
      if (bucket) bucket.push(entry)
      else latin.set(key, [entry])
      continue
    }
    const existing = otherByName.get(key)
    if (existing) {
      existing.syms.push(entry)
      continue
    }
    const { re } = buildMatcher(name)
    const record = { reGlobal: new RegExp(re.source, 'g'), syms: [entry] }
    otherByName.set(key, record)
    other.push(record)
  }
  return { latin, other }
}

/** each store onecopysymbolIndex，by `store.entriesVersion` invalid（any entry changemoreimmediatelyrebuild）。 */
const indexCache = new WeakMap()

function symbolIndexOf(store) {
  const version = store.entriesVersion
  const cached = indexCache.get(store)
  if (cached && cached.version === version) return cached.index
  const index = buildSymbolIndex(store)
  indexCache.set(store, { version, index })
  return index
}

/**
 * solvecalculateoneItems doc entry mentiontoOfsymbol，bymutualclosedegreetakebefore `limit` items。
 *
 * criteriaAndold linkEntries same origin（title / summary / terms / keywords fouritemsfield），
 * sortfor：hittimesnumber → namecharlongdegree → id（stableseq）。old implementationhand overgiveinfocostpersonOfbefore 5 itemsissymbolTableOf
 * insertenterseq，immediately「arbitrary 5 items」，thisalsoisthistimesoneandfixdropOfRowfor。
 *
 * @param {object} store with `allEntries()` And `entriesVersion` Of ProjectMemoryStore
 * @param {object} doc waitsolvecalculateOf doc entry
 * @param {number} limit mostmultipleReturnmultiplefewitemssymbol entry
 * @returns {object[]} symbol entry ColumnTable（cancanforempty）
 */
export function resolveLinkedSymbols(store, doc, limit = 5) {
  if (!store || !doc || doc.type !== 'doc' || !(limit > 0)) return []
  const haystack = `${doc.title || ''} ${doc.summary || ''} ${doc.terms || ''} ${
    Array.isArray(doc.keywords) ? doc.keywords.join(' ') : ''
  }`.toLowerCase()
  if (!haystack.trim()) return []

  const { latin, other } = symbolIndexOf(store)
  const hits = new Map() // symbol entry -> hit count

  if (latin.size) {
    const counts = new Map() // token -> in haystack occurrence count in
    for (const token of haystack.match(LATIN_WORD) || []) counts.set(token, (counts.get(token) || 0) + 1)
    for (const [token, n] of counts) {
      const bucket = latin.get(token)
      if (!bucket) continue
      for (const symbol of bucket) hits.set(symbol, (hits.get(symbol) || 0) + n)
    }
  }
  for (const { reGlobal, syms } of other) {
    reGlobal.lastIndex = 0
    const n = haystack.match(reGlobal)?.length || 0
    if (!n) continue
    for (const symbol of syms) hits.set(symbol, (hits.get(symbol) || 0) + n)
  }
  if (!hits.size) return []

  const nameOf = (e) => (Array.isArray(e.keywords) && e.keywords[0]) || e.title || ''
  return [...hits.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1]
      const delta = nameOf(b[0]).length - nameOf(a[0]).length
      if (delta !== 0) return delta
      return String(a[0].id).localeCompare(String(b[0].id))
    })
    .slice(0, limit)
    .map(([entry]) => entry)
}
