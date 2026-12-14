/**
 * memoryColumnTableOfpaging windowTool（pure function，None React Dependency），decision boundary by test/client-paging.test.mjs pin。
 * protocol：`/tasks insight list <scope> <offset> <limit>` → `{ scope, count, total, offset, items, nextOffset }`，
 * pairshouldHost src/commands/insight-actions.js Of `list` Branch；`nextOffset === null` ultimately，missing fieldbyfullamountDowngrade。
 */

/** eachpageItemsnumber。Hostside INSIGHT_PAGE_MAX=200 isanti-abuseusecap，normalforevergothisValue。 */
export const PAGE_SIZE = 30

/**
 * SingletimesRequestOfItemsnumberuplimit，mustAndHost `INSIGHT_PAGE_MAX`（src/commands/insight-actions.js）Consistent；
 * client bundle cannot import ServiceendModule，placewiththisInisnthtwocopyconstantamount，test/insight-paging.test.mjs
 * havehand overcrossassertputtwoedgepininonestart。
 * HostpairexceedlimitOf `limit` is**silent**clipto 200：ActionafterOfreplaywholecopyReplace，Loaddone 500 ItemsOfUserpointOnce
 * Actionthenwillbyhitreturn 200 Items，placewithmustfirstinclientcliphold。
 */
export const HOST_PAGE_MAX = 200

/** pretakementionbeforeamount：sentinelintoenterviewport**downside 600px** thenStarttakedownonepage，Datainrollultimatelyofbeforetopos。 */
export const PREFETCH_MARGIN = '600px 0px'

/** LoadpointshowOfdelaydisplaythresholdValue（mssecond）：thisgroundDatathroughconstanttens of mssecondthenreturncome，standimmediatelydisplayonlywill"flashonedown"。 */
export const SPINNER_DELAY_MS = 150

/**
 * concatonepageOfRequestCommandRow：DatachannelisCommandtextthis，protocolonlyinthisInconcatOnce。
 * @param {string} scope - `task` | `project` | `global`。
 * @param {number} offset - startbegindownmark。
 * @param {number} limit - thispageItemsnumber。
 * @returns {string} candirectlyhand overgive remote.commands.execute OfCommandRow。
 */
export function insightListLine(scope, offset, limit) {
  return `/tasks insight list ${scope} ${offset} ${limit}`
}

/**
 * traceaddonepageand**by id dedup**。dedupisRequiredOf：prefixreplay（See MemoryView.loadPrefix）AndConcurrency
 * Refreshallcancanletsame id outpresenttwotimes，repeatrepeatRowwithrepeatrepeatbybutton，pointerroronetheniserrordelete。
 * @param {ReadonlyArray<{id?: string}>} prev - alreadyrenderItemsitem。
 * @param {ReadonlyArray<{id?: string}>} page - newtoOfonepage。
 * @returns {Array} traceaddafterOfnumberGroup；Nonenewincreasetime**originalsampleReturn** prev（avoidNonemeaningOfrepeatrender）。
 */
export function appendUnique(prev, page) {
  if (!Array.isArray(page) || page.length === 0) return prev
  const seen = new Set(prev.map((row) => row && row.id))
  const fresh = page.filter((row) => row && !seen.has(row.id))
  if (fresh.length === 0) return prev
  return [...prev, ...fresh]
}

/**
 * putHostpayloadreturnonebecomewindowportState，compatiblecontainthreekindform：newHostdividepage（have `total` + `nextOffset`）、newHostnot 
 * dividepage（omit limit，`nextOffset === null`）、oldHost/old bundle（Twofieldallnone → viewforOncegivefull）。
 * @param {any} data - alreadyParseOf JSON payload。
 * @param {number} fallbackOffset - RequesttimeOf offset（payloadno give offset timeuseit）。
 * @returns {{items: any[], total: number, offset: number, nextOffset: number|null}} normalizewindowport。
 */
export function normalizeWindow(data, fallbackOffset = 0) {
  const items = Array.isArray(data && data.items) ? data.items : []
  const rawTotal = data && typeof data.total === 'number' ? data.total : data && typeof data.count === 'number' ? data.count : items.length
  const total = Number.isFinite(rawTotal) && rawTotal >= 0 ? rawTotal : items.length
  const offset = data && Number.isFinite(data.offset) ? data.offset : fallbackOffset
  const next = data && data.nextOffset
  const nextOffset = typeof next === 'number' && Number.isFinite(next) && next >= 0 ? next : null
  return { items, total, offset, nextOffset }
}

/**
 * pagefoottextcaseuseOf"alreadydisplay N / totalnumber"。
 * @param {number} loaded - alreadyrenderItemsnumber。
 * @param {number} total - Serviceendtotalnumber。
 * @returns {{loaded: number, total: number}} normalizeafterOfcalculatenumber（total not willsmallat loaded）。
 */
export function progressCounts(loaded, total) {
  const l = Number.isFinite(loaded) && loaded > 0 ? Math.floor(loaded) : 0
  const t = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0
  return { loaded: l, total: Math.max(l, t) }
}

/**
 * Requestgate：coordinatefirst screen / traceadd / Actionafterreplaythisfewclass**willrepeatstack**OfRequest。twothings mustdivideopen：
 *   - **passphaseResponsediscard**（relyseqnumber + workusedomainjudge）；
 *   - **newRequestaccording tosend**（onlysameone key positiveinflytimeonlydedup，avoidsentinelconnectcontinueTriggerrepeatrepeattakesamepage）。
 * use"haveinpathRequestthendirectly return"Oflayouterguardwillletcut scope timenewRequestbydiscarddrop、passphaseResponsealsobyworkusedomainCheck
 * discarddrop → newColumnTableforeveremptywhite。
 * @returns {{begin: Function, end: Function, isStale: Function}} gate。
 */
export function createRequestGate() {
  let seq = 0
  let inflightKey = null
  return {
    /**
     * applypleasesendstartOnceRequest。
     * @param {string} key - Requestidentity（scope|offset|limit|append）。
     * @returns {number|false} thatRequestOfseqnumber；same key alreadyinflytimeReturn false（dedup）。
     */
    begin(key) {
      if (inflightKey === key) return false
      inflightKey = key
      seq += 1
      return seq
    },
    /**
     * RequestEnd。
     * @param {string} key - Requestidentity。
     * @param {number} ticket - begin ReturnOfseqnumber。
     * @returns {boolean} itisnostillismostafterOnceRequest（decideLoadmarklogthatnot thatreturnfall）。
     */
    end(key, ticket) {
      if (inflightKey === key) inflightKey = null
      return ticket === seq
    },
    /**
     * thatResponseisnoalreadypassphase。
     * @param {number} ticket - sendouttimeOfseqnumber。
     * @param {string} requestedScope - sendouttimeOfworkusedomain。
     * @param {string} currentScope - currentworkusedomain。
     * @returns {boolean} true=mustwholecopydiscard。
     */
    isStale(ticket, requestedScope, currentScope) {
      return ticket !== seq || requestedScope !== currentScope
    },
  }
}
