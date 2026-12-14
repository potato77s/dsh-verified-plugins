import { CYRILLIC_WORD_RE, RU_STOPWORDS, normalizeRuWord, stemRu } from './ru.js'

export const CJK_RANGE =
  /[\u3400-\u9fff\uf900-\ufaff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af]/

/**
 * onesegment continuousOf CJK Chars。tokenizetimeuseitOncepropertytakeoutallsegment，takegeneration"perChars test accumulate again"OfStatemachine。
 *
 * from `CJK_RANGE` deriveandnotcopy otheronecopyCharsclass：「what counts CJK」fullrepoLibraryonlythathaveonedefine，
 * changeCharsrangetimenot will havetwo placesnot Sync。`u` letCharsclassbycodepointMatch——currentCharscollectfullin BMP，
 * iooutAndperCharsjudgeConsistent；willcomeifneedacceptenterincreasepatchplane（U+20000 start），segmentinnerOftwoelementGroupcutdivide
 * mustoneandchangebecomebycodepoint，`test/tokenizer-equivalence.test.mjs` InhaveoneItemssentineluseexamplewillinthattimeFail。
 *
 * iooutAndperCharsimplementperbyteConsistent，bysameItemsdiffdivideTestguardhold。
 */
const CJK_RUN_RE = new RegExp(`${CJK_RANGE.source}+`, 'gu')

/**
 * tokenizeContractOfVersionnumber。change tokenizeRaw Of**iooutcollectcombine**（newincreasebookwritesystem、worddry、stopuseword）thenneed +1：
 * write diskOf doc `terms` isitArtifact，oldVersionwriteOf terms Innonenewterms，mustlet
 * `docEntriesNeedBackfill` TriggerOncerepeatextract（See doc-index.js）。
 * 1 = hidestyleOfoldVersion（thattimeItemsitemupnonethisfield），2 = addenterRussianworddry/stopuseword。
 */
export const TOKENIZER_VERSION = 2

const SYNONYMS = new Map([
  ['DatabaseConnectpool', ['Connectpool', 'DB pool', 'db pool']],
  ['Connectpool', ['DatabaseConnectpool', 'DB pool', 'db pool']],
  ['DB pool', ['DatabaseConnectpool', 'Connectpool']],
  ['db pool', ['DatabaseConnectpool', 'Connectpool']],
])

export function extractCjkPhrases(text) {
  const phrases = []
  let run = ''
  for (const ch of text) {
    if (CJK_RANGE.test(ch)) {
      run += ch
    } else if (run.length >= 3) {
      phrases.push(run)
      run = ''
    } else {
      run = ''
    }
  }
  if (run.length >= 3) phrases.push(run)
  return phrases
}

function expandQuery(query) {
  if (!query) return { original: '', expanded: [], cjkPhrases: [] }
  const lower = query.toLowerCase()
  const expanded = new Set([lower])
  for (const [key, vals] of SYNONYMS) {
    if (lower.includes(key.toLowerCase())) {
      for (const v of vals) expanded.add(v.toLowerCase())
    }
  }
  const cjkPhrases = extractCjkPhrases(query)
  return { original: lower, expanded: [...expanded], cjkPhrases }
}

/**
 * Query/IndexsharedOftokenizedevice。
 *
 * `stem:false` onlyUsed for**alreadyvia tokenize passOnce、connectdowncomestillwillagain tokenize Once**OfQueryconcatstring
 * （See recall.js Of `gatedQueryText`）。Snowball worddrynotidempotentOf：`память → памя → пам`。
 * such asresultthisInfirstworddry、callsideagainworddryOnce，RussianQuerywordthenwillandIndextermspairnot up。
 *
 * thisswitchonlyaffectRussianBranch（latin/CJK noneworddryStepsstep）；Default `true`，alreadyhavecallsideRowforunchanged。
 * @param {string} text
 * @param {{ stem?: boolean }} [opts]
 * @returns {string[]}
 */
export function tokenizeRaw(text, { stem = true } = {}) {
  if (!text) return []
  const lower = text.toLowerCase()
  const tokens = []
  const latin = lower.match(/[a-z0-9_]+/g) || []
  for (const tok of latin) tokens.push(tok)
  // westIner（onlydodoneRussian）：cutword → govirtualword → Snowball worddry。
  // latinAnd CJK Branchkeepholdoriginalsample（oldUserOfdividenumber/thresholdValueallisinthatsetiooutupmarkfixOf，moveitpluralneedSingleuniqueevaluatereview）。
  for (const raw of lower.match(CYRILLIC_WORD_RE) || []) {
    const word = normalizeRuWord(raw)
    if (word.length < 2 || RU_STOPWORDS.has(word)) continue
    // ≤3 Charsnot worddry：Russianshrinkwrite（ИИ / БД / ОС）in Snowball downwillbytrimbecomeSinglecharmother
    // （`ии` → `и`），thatalreadydiscardsemanticalsoandvirtualwordcollisioncar；thissomeshortwordthiscomealsononecantrimOfformattail。
    const token = word.length <= 3 || !stem ? word : stemRu(word)
    if (token.length >= 2) tokens.push(token)
  }
  // CJK：by「connectcontinuesegment」endcalculate —— segmentlong 1 produceSinglechar，segmentlong ≥2 producefullpartmutualneighbortwoelementGroup。
  // old implementationisperCharsaccumulate + encounternon CJK endcalculate，twopersoniooutperbyteConsistent（diffdivideTestSeeup）。
  for (const run of lower.match(CJK_RUN_RE) || []) {
    if (run.length === 1) tokens.push(run)
    else for (let i = 0; i < run.length - 1; i++) tokens.push(run.slice(i, i + 2))
  }
  return tokens
}

export function tokenize(text) {
  return [...new Set(tokenizeRaw(text))]
}

const K1 = 1.5
const B = 0.75

function avgDocLen(docs) {
  if (!docs.length) return 1
  return docs.reduce((sum, d) => sum + d.length, 0) / docs.length
}

export function buildBm25(docs, getFieldText, getPhraseFields) {
  const documents = docs.map((doc) => {
    const text = getFieldText(doc)
    const terms = tokenizeRaw(text)
    const tf = {}
    for (const t of terms) tf[t] = (tf[t] || 0) + 1
    const rawFields = getPhraseFields ? getPhraseFields(doc) : [(doc.title || ''), (doc.keywords || []).join(' ')]
    const phraseFields = Array.isArray(rawFields) ? rawFields : [rawFields]
    const phraseText = phraseFields.filter(Boolean).join(' ').toLowerCase()
    return { doc, length: terms.length, tf, phraseText }
  })
  const df = {}
  for (const d of documents) {
    for (const t of Object.keys(d.tf)) df[t] = (df[t] || 0) + 1
  }
  const N = documents.length
  const avgdl = avgDocLen(documents)
  const idf = (t) => Math.log(1 + (N - (df[t] || 0) + 0.5) / ((df[t] || 0) + 0.5))
  return {
    idf,
    score(query) {
      const { expanded, cjkPhrases } = expandQuery(query)
      const qTokens = new Set()
      for (const term of expanded) {
        for (const tok of tokenizeRaw(term)) qTokens.add(tok)
      }
      const q = [...qTokens]
      if (!q.length) return []
      const avgLen = avgdl
      return documents
        .map((d) => {
          const len = d.length || 1
          let score = 0
          let matched = 0
          for (const t of q) {
            const tf = d.tf[t] || 0
            if (!tf) continue
            matched++
            score += idf(t) * ((tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * len) / avgLen)))
          }
          for (const phrase of cjkPhrases) {
            const lowerPhrase = phrase.toLowerCase()
            if (d.phraseText.includes(lowerPhrase)) {
              score *= 1.5
            }
          }
          // `matched` = **hitOfDifferentQuerywordnumber**。callsideuseitdomostsmallmutualclosepropertygate：
          // Singleitemsslicesegment（`no` thiskindfrom `--no-edit` cutoutcomeOf 2 Charsword）alsocanlet score>0，
          // and score>0 thisbodynot buildbecome"mutualclose"Ofevidence。
          return { doc: d.doc, score, matched }
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
    },
  }
}

export function weightedFieldText(entry) {
  const parts = []
  for (let i = 0; i < 5; i++) parts.push(entry.title || '')
  parts.push((entry.keywords || []).join(' '))
  parts.push(entry.summary || '')
  // symbolOfoneRowdeclare（Sign/Reload/typebody）alsoiscanretrievefact：onlywrite disknot retrievewaitatwhitestore。
  parts.push(entry.text || '')
  // structureterms：coverwholeitems chunk Ofcharsurfaceterms，put「onlybefore 300 Charscanretrieve」fill back（Indexphasezero LLM）
  parts.push(entry.terms || '')
  parts.push(entry.sourcePath || '')
  return parts.join(' ')
}

export function makeSearchText(entry) {
  return weightedFieldText(entry).toLowerCase()
}

// description：document/symbolOflineupretrievego `rankEntriesStreaming`（recall.js），itnot rebuildwholeLibrary BM25，
// andisuseprematerializeOf `searchText` + each store CacheOf idf。onceviaexistsOf `rankEntries` /
// `rankEntriesMerged`（eachtimescallall buildBm25 fullLibrarytokenize，70k ItemsitemMeasured p50 1.4s）alreadyDelete——
// itpluralinProductionpathupnonecallside，keepwearingonlywillbyerroruse。

export function rankEntriesMergedScored(entries, queries, limit = 8) {
  if (!queries.length) return entries.slice(0, limit).map((entry) => ({ entry, score: 0, matched: 0 }))
  const bm25 = buildBm25(entries, weightedFieldText)
  const merged = new Map()
  for (const query of queries) {
    for (const r of bm25.score(query)) {
      const id = r.doc.id || r.doc.sourcePath
      const prev = merged.get(id)
      if (prev) {
        if (r.score > prev.score) prev.score = r.score
        if (r.matched > prev.matched) prev.matched = r.matched
      } else {
        merged.set(id, { entry: r.doc, score: r.score, matched: r.matched })
      }
    }
  }
  return [...merged.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

// description：experiencelayer（`kind:'experience'`）oncehaveselfOfhitdividedevice `rankExperienceScored`（v0.4 Of
// `{problem,solution}` shape）。statisticsonestorageafteritAndinsight layerissameoneentity，alsoby `save_lesson` writeout
// （none problem/solution Parameter），independenthitdividedevicewillputthatkindItemsitemhitbecome 0 divideandNoneplacecanquery。presentby
// `recall.js` useAndinsight layermutualsameOf `insightToEntry` Adapterhitdivide，thisfuncnumberwithabilityonestartDelete。

const LATIN_TERM_RE = /^[a-z0-9_]+$/
const WORD_CHAR_RE = /[a-z0-9_]/

function countOccurrences(text, token) {
  if (!token) return 0
  let count = 0
  let pos = 0
  // latintermsmustbywordedgeboundarycalculatenumber：`searchText` not token transformOf，usebare indexOf willlet `cat` hit
  // "concatenate"、`log` hit "dialog"，Andby token statisticscalculateOf IDF Differentsource（False positives + dividenumbernot cancompare）。
  // CJK bigram / westInerworddrynone ASCII wordedgeboundary，keepholditemstringcalculatenumber。
  const bounded = LATIN_TERM_RE.test(token)
  while ((pos = text.indexOf(token, pos)) !== -1) {
    if (!bounded
      || (!WORD_CHAR_RE.test(text[pos - 1] || '') && !WORD_CHAR_RE.test(text[pos + token.length] || ''))) {
      count++
    }
    pos += token.length
  }
  return count
}

const STREAM_K1 = 1.2
const STREAM_B = 0.75

export function rankEntriesStreaming(entries, queries, idf, limit = 8) {
  if (!queries.length) return entries.slice(0, limit).map((entry) => ({ entry, score: 0 }))
  const merged = new Map()
  for (const query of queries) {
    const { expanded, cjkPhrases } = expandQuery(query)
    const qTokens = new Set()
    for (const term of expanded) {
      for (const tok of tokenizeRaw(term)) qTokens.add(tok)
    }
    const queryTokens = [...qTokens]
    if (!queryTokens.length) continue
    for (const entry of entries) {
      const text = entry.searchText || weightedFieldText(entry).toLowerCase()
      const len = text.length || 1
      let score = 0
      for (const t of queryTokens) {
        const tf = countOccurrences(text, t)
        if (!tf) continue
        const idfVal = idf[t] || 1
        score += idfVal * ((tf * (STREAM_K1 + 1)) / (tf + STREAM_K1 * (1 - STREAM_B + (STREAM_B * len) / 1000)))
      }
      for (const phrase of cjkPhrases) {
        const lowerPhrase = phrase.toLowerCase()
        if (text.includes(lowerPhrase)) {
          score *= 1.5
        }
      }
      if (score > 0) {
        const id = entry.id || entry.sourcePath
        const existing = merged.get(id)
        if (!existing || score > existing.score) {
          merged.set(id, { entry, score })
        }
      }
    }
  }
  return [...merged.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}