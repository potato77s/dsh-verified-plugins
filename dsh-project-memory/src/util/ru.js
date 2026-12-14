// Russian（westIner）termsnormalize：word segments、virtualwordTable、Snowball worddry。
//
// whySingleuniqueoneFiles：retrieve（BM25 Index + Query）、documentcloseKeyword、intentwordMatchall mustusesamesetnormalize；
// scatterin search.js / readiness.js Ininevitable drift。thisInonlyput**pure function + constantamount**，NoneState、NoneDependency。
//
// range：**onlydoRussian**（U+0400–U+04FF InOfrussiantextcharmother；ukrainianlanguage і/ї/є insamezoneinterval，
// willbyRussianRuleHandle——alreadyknowOfnearsimilar，waittruehavepersonuseagaindividelanguageTable）。greek/hebrewcome/apullbwait
// stillthencutnot out token，belong toaftercontinueindependentwork，not needinthisInfillhalfbecomeproduct。

/** westInercharmotherzoneinterval。Used for"thissegmenttextthisthatnot thatgoRussianBranch"Ofjudge。 */
export const CYRILLIC_RANGE = /[\u0400-\u04ff]/

/** one"word"：connectcontinuewestInercharmother。numberchar/latinmixqueuenot andintocome（`0xC0000142` stillgolatinBranch）。 */
export const CYRILLIC_WORD_RE = /[\u0400-\u04ff]+/g

const VOWELS = new Set(['а', 'е', 'и', 'о', 'у', 'ы', 'э', 'ю', 'я'])

/**
 * RussianvirtualwordTable（smallwrite、ё alreadyreturnonebecome е）。
 *
 * AndenglishtextDifferent：**englishtextvirtualwordnot inthisIngodrop**（`tokenizeRaw` pairlatinwordkeepholdoriginalsample，rely IDF lowerweight），
 * causeforenglishtextOfthresholdValue/evaluatetestallisin"virtualwordkeepkeep"OfcorpusupmarkfixOf，moveitwillwholebodyflatmoveoldUserOfdividenumber。
 * RussianisnewopenOflanguage，fromnthonedaythenusemoredrynetOfdomethod：virtualwordnot intoIndexneitherintoQuery。
 * thisnot pairnameis**haveintentOf**，otherfordone"Consistent"putenglishtextalsochangedone——thatisOnceindependentOfRowforchangemore。
 */
export const RU_STOPWORDS = new Set([
  'и', 'в', 'во', 'не', 'что', 'он', 'на', 'я', 'с', 'со', 'как', 'а', 'то', 'все', 'она',
  'так', 'его', 'но', 'да', 'ты', 'к', 'у', 'же', 'вы', 'за', 'бы', 'по', 'только', 'ее',
  'мне', 'было', 'вот', 'от', 'меня', 'еще', 'нет', 'о', 'из', 'ему', 'теперь', 'когда',
  'даже', 'ну', 'вдруг', 'ли', 'если', 'уже', 'или', 'ни', 'быть', 'был', 'него', 'до',
  'вас', 'нибудь', 'опять', 'уж', 'вам', 'ведь', 'там', 'потом', 'себя', 'ничего', 'ей',
  'может', 'они', 'тут', 'где', 'есть', 'надо', 'ней', 'для', 'мы', 'тебя', 'их', 'чем',
  'была', 'сам', 'чтоб', 'без', 'будто', 'чего', 'раз', 'тоже', 'себе', 'под', 'будет',
  'тогда', 'кто', 'этот', 'того', 'потому', 'этого', 'какой', 'совсем', 'ним', 'здесь',
  'этом', 'один', 'почти', 'мой', 'тем', 'чтобы', 'нее', 'сейчас', 'были', 'куда', 'зачем',
  'всех', 'никогда', 'можно', 'при', 'наконец', 'два', 'об', 'другой', 'хоть', 'после',
  'над', 'больше', 'тот', 'через', 'эти', 'нас', 'про', 'всего', 'них', 'какая', 'много',
  'разве', 'три', 'эту', 'моя', 'впрочем', 'хорошо', 'свою', 'этой', 'перед', 'иногда',
  'лучше', 'чуть', 'том', 'нельзя', 'такой', 'им', 'более', 'всегда', 'конечно', 'всю',
  'между', 'это', 'эта', 'этих', 'этим', 'этими', 'тому', 'который', 'которая', 'которое',
  'которые', 'которого', 'которой', 'которых', 'которым', 'которыми', 'свой', 'своя', 'свое',
  'свои', 'своего', 'своей', 'своих', 'своим', 'своими', 'весь', 'вся', 'каждый', 'любой',
  'некоторый', 'такие', 'такая', 'такое', 'такого', 'почему', 'поэтому', 'отчего',
])

// Snowball Russian Of ending Table。**mustwholesheetaccording tocopy**（contains ив/ыв changebodyAnd group semantic）：
// copyself snowballstemmer 3.1.1 generatebecomeOf russian_stemmer.py；DevelopmenttimeusesameVersiondopassfullamountofflinepairaccording to，
// repoLibraryinnercanrepeatrunOffixedsampleexampleSee test/fixtures/ru-stems.json（200 itemswordshape）。
// self“simpletransform”wordtailTablewillimmediatelybiasaway。
// eachItems = [wordtail, group]；Matchtake**mostlong**wordtail。group semantic：1 = stillrequirebeforeoneCharsis а/я。
const SUFFIX = (list) => list
  .slice()
  .sort((a, b) => b[0].length - a[0].length)

const GERUND = SUFFIX([
  ['вшись', 1], ['ившись', 2], ['ывшись', 2],
  ['вши', 1], ['ивши', 2], ['ывши', 2],
  ['в', 1], ['ив', 2], ['ыв', 2],
])

const ADJECTIVE = SUFFIX([
  ['ее', 1], ['ие', 1], ['ое', 1], ['ые', 1], ['ими', 1], ['ыми', 1], ['ей', 1],
  ['ий', 1], ['ой', 1], ['ый', 1], ['ем', 1], ['им', 1], ['ом', 1], ['ым', 1],
  ['его', 1], ['ого', 1], ['ему', 1], ['ому', 1], ['их', 1], ['ых', 1], ['ею', 1],
  ['ою', 1], ['ую', 1], ['юю', 1], ['ая', 1], ['яя', 1],
])

const PARTICIPLE = SUFFIX([
  ['ем', 1], ['нн', 1], ['вш', 1], ['ивш', 2], ['ывш', 2], ['щ', 1], ['ющ', 1], ['ующ', 2],
])

const REFLEXIVE = SUFFIX([['сь', 1], ['ся', 1]])

const VERB = SUFFIX([
  ['ла', 1], ['ила', 2], ['ыла', 2], ['на', 1], ['ена', 2], ['ете', 1], ['ите', 2],
  ['йте', 1], ['ейте', 2], ['уйте', 2], ['ли', 1], ['или', 2], ['ыли', 2], ['й', 1],
  ['ей', 2], ['уй', 2], ['л', 1], ['ил', 2], ['ыл', 2], ['ем', 1], ['им', 2], ['ым', 2],
  ['н', 1], ['ен', 2], ['ло', 1], ['ило', 2], ['ыло', 2], ['но', 1], ['ено', 2],
  ['нно', 1], ['ет', 1], ['ует', 2], ['ит', 2], ['ыт', 2], ['ют', 1], ['уют', 2],
  ['ят', 2], ['ны', 1], ['ены', 2], ['ть', 1], ['ить', 2], ['ыть', 2], ['ешь', 1],
  ['ишь', 2], ['ю', 2], ['ую', 2],
])

const NOUN = SUFFIX([
  ['а', 1], ['ев', 1], ['ов', 1], ['е', 1], ['ие', 1], ['ье', 1], ['и', 1], ['еи', 1],
  ['ии', 1], ['ами', 1], ['ями', 1], ['иями', 1], ['й', 1], ['ей', 1], ['ией', 1],
  ['ий', 1], ['ой', 1], ['ам', 1], ['ем', 1], ['ием', 1], ['ом', 1], ['ям', 1],
  ['иям', 1], ['о', 1], ['у', 1], ['ах', 1], ['ях', 1], ['иях', 1], ['ы', 1], ['ь', 1],
  ['ю', 1], ['ию', 1], ['ью', 1], ['я', 1], ['ия', 1], ['ья', 1],
])

const DERIVATIONAL = SUFFIX([['ост', 1], ['ость', 1]])
const TIDY = SUFFIX([['ейше', 1], ['ейш', 1], ['н', 2], ['ь', 3]])

/**
 * in `w` OfwordtailInfindmostlongMatch，andwordtailstartpoint ≥ `region`（Snowball Of region constraint）。
 * @returns {{start: number, group: number}|null} start = wordtailstartpointdownmark
 */
function among(w, table, region = 0) {
  for (const [suffix, group] of table) {
    if (w.endsWith(suffix)) {
      const start = w.length - suffix.length
      if (start >= region) return { start, group }
      // morelongOfwordtailmoreboundarydonenot generationTablemoreshortOfalsomoreboundary（shortwordtailstartpointmorerelyafter）：continuetowardsdownfindmostlong**combinemethod**Match。
    }
  }
  return null
}

/**
 * Snowball Russian Of RV / R2（strictaccording to snowballstemmer Of mark_regions persentencepairshould）。
 * RV = nthoneelementsoundafter；R2 = RV afteragainviahistoryOnce"elementsound→nonelementsound"Ofedgeboundaryafter。
 */
function markRegions(w) {
  const n = w.length
  const isV = (i) => i >= 0 && i < n && VOWELS.has(w[i])
  let pV = n
  let p2 = n
  let i = 0
  while (i < n && !isV(i)) i++
  if (i >= n) return { pV, p2 }
  pV = i + 1
  i = pV
  while (isV(i)) i++
  if (i >= n) return { pV, p2 }
  i += 1
  while (i < n && !isV(i)) i++
  if (i >= n) return { pV, p2 }
  i += 1
  while (isV(i)) i++
  if (i >= n) return { pV, p2 }
  p2 = i + 1
  return { pV, p2 }
}

/** group 1 OfattachaddCondition：tightneighborwordtailOfbeforeoneCharsis а/я，andthatCharsalsoin RV inner。 */
function vowelBefore(w, start, rv) {
  const ch = w[start - 1]
  return (ch === 'а' || ch === 'я') && start - 1 >= rv
}

// Step 1 OfdivideGroupAndorderaccording toreftestimplement：deputymoveword → reversebody → shapecontainword（canstacktokenizetail）→ moveword → nameword。
// noteintentthreeclass group 1 OfsemanticfullyConsistent：**onlyrequire**beforeconnect а/я，DeleteOfstillonlyiswordtailthisbody。
function step1(w, rv) {
  const g = among(w, GERUND, rv)
  if (g && (g.group === 2 || vowelBefore(w, g.start, rv))) return w.slice(0, g.start)
  const r = among(w, REFLEXIVE, rv)
  if (r) w = w.slice(0, r.start)
  const a = among(w, ADJECTIVE, rv)
  if (a) {
    const stem = w.slice(0, a.start)
    const p = among(stem, PARTICIPLE, rv)
    if (p && (p.group === 2 || vowelBefore(stem, p.start, rv))) return stem.slice(0, p.start)
    return stem // suffix condition not met：adjective suffix deleted，suffix retained
  }
  const v = among(w, VERB, rv)
  if (v && (v.group === 2 || vowelBefore(w, v.start, rv))) return w.slice(0, v.start)
  const n = among(w, NOUN, rv)
  if (n) return w.slice(0, n.start)
  return w
}

/**
 * Russianworddry（Snowball Russian，persentenceport snowballstemmer 3.1.1 Ofimplement）。
 *
 * whynot use"stripaftersuffixTable"：thatclassimplementnone RV/R2 constraint、neitherdistinguish group beforesetCondition，
 * moreshortOfwordmorecontaineasyerrorMerge。portversionuse 8,354 itemswordshape（2,354 itemsgeneratebecomewordshape + 6,000 itemswithmachinestring）
 * AndreftestimplementdodoneperwordConsistentpropertypairaccording to（0 placenot Consistent），cover RV/R2 edgeboundary、group beforesetCondition、tidy Of н Handle。
 *
 * @param {string} word already lowercase Ofword（ё willinthisInreturnonebecome е）
 * @returns {string}
 */
export function stemRu(word) {
  let w = String(word || '').toLowerCase().replace(/ё/g, 'е')
  if (!w || !CYRILLIC_RANGE.test(w)) return w
  const { pV, p2 } = markRegions(w)
  w = step1(w, pV)
  // Step 2：wordtail и（mustin RV inner）
  if (w.endsWith('и') && w.length - 1 >= pV) w = w.slice(0, -1)
  // Step 3：deriveaftersuffix ость / ост（startpointmustin R2 inner）
  const d = among(w, DERIVATIONAL, p2)
  if (d) w = w.slice(0, d.start)
  // Step 4：mosthighlevel / нн→н / gosoftsoundsymbol。
  // noteintentreftestimplementOf slice_del onlydelete"wordtailthisbody"：нн→н isdeletedropone н，notTwo。
  const t = among(w, TIDY, pV) // reference implementation tidy still subject to RV constraint（limit_backward not restored）
  if (t) {
    if (t.group === 3) {
      w = w.slice(0, t.start) // ь
    } else if (t.group === 2) {
      if (w[t.start - 1] === 'н') w = w.slice(0, t.start) // previous is н only delete this н
    } else {
      w = w.slice(0, t.start) // ейше/ейш
      if (w.endsWith('нн')) w = w.slice(0, -1) // after is нн when againtrimone н
    }
  }
  return w
}

/** ё returnonebecome е（sameonewordOftwokindconcatwrite/ioentermethodshouldwhenhit）。 */
export function normalizeRuWord(word) {
  return String(word || '').toLowerCase().replace(/ё/g, 'е')
}
