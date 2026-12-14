/**
 * memory kind Ofdisplay name（pure function、zeroDependency，panel cardAndmemoryViewshared）。
 *
 * whySingleuniqueoneModule：same「kind → dictionary key」Maporiginallyintwo places each copyonecopy
 * （TaskComponents.tsx Of insightKindLabel、MemoryView.tsx Of kindText，percharmutualsame）。
 * newincrease kind timeleakchangeoneplace，TwoboundarysurfacethenwillpairsameItemsmemorydisplayDifferentOfTag；anddictionary key thisbody
 * is locales.ts Ofonewaitcitizen（`mem.kind.*` zh-entwocopy），Mapnot thatscatterfallinComponentIn。
 *
 * semantic（deliberatefixdead，edgeaffinity inputalsouseTestpin）：
 *  - fouritemscombinemethod kind onerulego `t(key)`，languagecutreplacebydictionaryselfResponsible；
 *  - remainingValue**originalsampleReturn**（Charsstringtransform），absolutenot Fallback tocertainitemsDefault kind —— dirtyDataneedletcallsidelookSee；
 *  - use `hasOwn` andnot `map[kind] ?? kind` queryTable：`kind: '__proto__'` / `'constructor'`
 *    inpairimageliteralupwillhitPrototypebecomemember（Returnfuncnumber/pairimage），React renderpairimagewilldirectlythrow
 *    "Objects are not valid as a React child"。non kind OfKeymustwhenbecomeillegalValueHandle。
 * @module dsh-project-memory/client/kind-label
 */

/** kind → dictionary key（uniqueonecopy；And locales.ts Of `mem.kind.*` oneonepairshould）。 */
export const KIND_LABEL_KEYS = Object.freeze({
  lesson: 'mem.kind.lesson',
  decision: 'mem.kind.decision',
  procedure: 'mem.kind.procedure',
  experience: 'mem.kind.experience',
})

/**
 * oneItemsmemoryOf kind display name。
 * @param {unknown} kind - memoryItemsitemOf kind（maybemissing/dirtyValue）。
 * @param {any} t - translatefuncnumber。thisIndeliberatenot narrowbecome `(key: string) => string`：ComponentOf t is
 *   `ReturnType<typeof createTranslate>`（key fordictionaryliteralandcollect），narrowwillletstrict modestyledownOf
 *   funcnumberParameterreversechangeCheckrejectcall；key thisbodybythisModulemastermanage，callsideonlyneedneed"cantranslateoneCharsstring key"。
 * @returns {string} thisgroundtransformafterOfTag；illegal kind originalsampleCharsstringtransform。
 */
export function insightKindLabel(kind, t) {
  const key = typeof kind === 'string' && Object.hasOwn(KIND_LABEL_KEYS, kind) ? KIND_LABEL_KEYS[kind] : null
  if (key === null) return String(kind ?? '')
  return t(key)
}
