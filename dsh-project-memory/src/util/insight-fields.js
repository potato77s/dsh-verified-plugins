// insight kind ↔ body field ownership：save_lesson in placeUpgrade、panel /insight edit AndmemoryColumnTableshared。
// ALL_CONTENT Does not contain trigger —— any kind all can bring authored trigger，cut kind cannot deleteInjectedsurface。

const KIND_CONTENT = {
  lesson: ['pattern', 'fix'],
  decision: ['choice', 'reason'],
  procedure: ['steps', 'trigger'],
  experience: ['problem', 'solution'],
}

/**
 * each kind Of「solveanswer」field（writeside / ColumnTablesummarysideOfuniqueonecopyMap）。
 *
 * bycome：panelput textarea OfbodyCommittowhichitemsfield（MemoryView.submitNew）、edittimefromwhichitemsfield
 * prefill（MemoryView.rowToForm）、memoryColumnTableOfcombinebecomesummarytakewhichitemsfieldwhenbody（insight-actions.insSummary）
 * originallyeachwriteonecopy if/else chain，threeplacemustpairsame kind pointtowardsamefield，copyleakoneplacethenis"editafterbodymovedonehome"。
 * Mapbasis KIND_CONTENT Ofconfigpair：eachkind kind is [symptomstate, solveanswer]，solveanswerimmediatelybody；
 * procedure Ofbodyis steps（noneSinglefieldbody），unknown kind falltothroughuse body。
 *
 * queryTableuse `Object.hasOwn` andnot `map[kind] || 'body'`：kind isexternalcomeCharsstring（dirty JSON / manualchange
 * store），`__proto__` / `constructor` willhitPrototypebecomemember，Returnfuncnumberthennotfieldnamedone。
 */
const BODY_FIELD = { lesson: 'fix', decision: 'reason', experience: 'solution' }

/**
 * kind → bodyplaceinfieldname。
 * @param {unknown} kind - memoryItemsitemOf kind（maybemissing/dirtyValue）。
 * @returns {'fix'|'reason'|'solution'|'body'} fieldname；procedure Andunknown kind allis `body`。
 */
export function bodyFieldOf(kind) {
  return typeof kind === 'string' && Object.hasOwn(BODY_FIELD, kind) ? BODY_FIELD[kind] : 'body'
}

/** AndbodyconfigpairOf「symptomstate」field：newbuildItemsitemtimeusetitlemirrorlikeit（KIND_CONTENT Ofotheronehalf）。 */
const TITLE_FIELD = { lesson: 'pattern', decision: 'choice', experience: 'problem' }

/** titlemissingtimeOfoccupypossymbol：itnotinnercontain，vectorEncodemustwhenemptystringHandle（OtherwiseallNonetitleItemsitemcommonshareonecopyvectortextthis）。 */
export const UNTITLED_TITLE = '(untitled)'

/**
 * oneItemsmemoryOftitle：**uniqueonecopy**fallback chain，Writeside（`normalizeInsight`）AndvectorEncode（`vectorText`）shared。
 *
 * why mustshared：WritetimevectorEncodetakeOfisnormalizeofbeforeOf raw（onlyrecognize title willletQuerytextthischangebecomeemptystring），
 * andwrite diskafterReloadEncodeOfisnormalizeafterOf title——twoItemschainonedawnDifferent，sameItemsmemoryWrite/RestartafterEncodetextthisDifferent，
 * vectordedupAndnearneighborretrievethenneedlepairtwocopyDifferentOftextthis。
 * fallbackorder：title → pattern → problem → choice → topic → body；`body` inchaintail，
 * let"onlybody"OfItemsitemnot toatfallbecome `(untitled)`（that timeletallthisclassItemsitemcommonsharesamevectortextthis）。
 * statisticsone trim afterscreenshot 200：not  trim OfwordsfirsttailemptywhitewillletWritesideAndReloadsidediffoneChars。
 * @param {unknown} item - normalizebefore/afterOfmemoryItemsitem。
 * @returns {string} title；noneanycanusefieldtimeforemptystring（bycallsidedecideisnoreturnfall `(untitled)`）。
 */
export function titleOf(item) {
  const raw = item?.title || item?.pattern || item?.problem || item?.choice || item?.topic || item?.body
  return String(raw ?? '').trim().slice(0, 200)
}

/**
 * kind → newbuildtimeusetitlemirrorlikeOffieldname。
 * @param {unknown} kind - memoryItemsitemOf kind（maybemissing/dirtyValue）。
 * @returns {'pattern'|'choice'|'problem'|null} fieldname；procedure Andunknown kind nonepairshouldfield。
 */
export function titleFieldOf(kind) {
  return typeof kind === 'string' && Object.hasOwn(TITLE_FIELD, kind) ? TITLE_FIELD[kind] : null
}

const ALL_CONTENT = ['body', 'pattern', 'fix', 'problem', 'solution', 'choice', 'reason', 'steps']

/** cut kind aftercleardropnot belong tonew kind Ofoldinnercontainfield；procedure keepkeepthroughuse body。 */
export function pruneKindFields(item, oldKind) {
  if (!item || item.kind === oldKind || !KIND_CONTENT[item.kind]) return
  const keep = new Set(KIND_CONTENT[item.kind])
  const keepBody = item.kind === 'procedure'
  for (const f of ALL_CONTENT) {
    if (keep.has(f) || (keepBody && f === 'body')) continue
    delete item[f]
  }
}
