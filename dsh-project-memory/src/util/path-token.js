/**
 * path token extract（pure function、zeroDependency，readiness And ops shared）。
 *
 * whywill havethisModule：samesetRuleoriginallyin `readiness.js`（extract human infoinfo/ToolParameterInOfpath）And
 * `ops.js`（extract shell CommandOfwriteitemmark）Ineach copydoneonecopy，and `ops.js` thatcopyCommentswritewearing
 * 「And readiness.extractPaths sameRule」—— actuallynot：itonlycopydone「withextendnameOfpath」，
 * missdone「click openheadOfbareFilesname」（`.gitIgnore` / `.npmrc` / `.env`）。
 *
 * afterresultnottextcaseproblem：`ops.targets` positiveis `when.writes` OfMatchsurface，thus
 * `rm -f .gitIgnore` in ops sideextractnot outwriteitemmark（Measured targets=[]），oneItemsclearsurewritedone
 * `writes: ['.gitIgnore']` Oflessonbysilentleakcall —— commentstillinreplacethiscopydriftbearkeep。
 * receivecollecttothisIn，Keep onlyonefact，TwocallsidegetOfissameresult。
 *
 * Rule（twoclass token，first「withextendname」after「click openhead」，eachbyoutpresentorderdedup）：
 *   1. withextendnameOfpath：`src/util/fs.js`、`README.md`、`.env.bak`（pointcalculatenormalChars）；
 *   2. click openheadOfbareFilesname：onlyrecognize token startbeginplace（Rowfirst / emptywhite / refnumber / leftbracketnumberafter）Of `.xxx`
 *      —— `src/.env` thisclassmidsuffixpointFilesnamenoneextendnamecanrely，AndnormalpointnumberNonemethoddistinguish，not inRuleinner；
 *      callsideifalreadyknowcompletewholepath，shoulddirectlyandenter，andnotpointhopefromtextthisInguess。
 *
 * **twokinddivideseparatesymbolallcalculate**：Windows upOf `D:\proj\src\a.ts` / `src\util\fs.js` isconstantstate，onlyrecognize `/`
 * willputitcutbecome `a.ts` / `fs.js`，writeitemmarkthenonlyremainingbareFilesname（`when.writes` InwithdirectoryOfcriteria
 * thereforeforevernot hit）。iooutstatisticsonebecome `/` divideseparate，And store In rel Key、Writephase `normalizeCitationFiles()`
 * OfportpathConsistent；Absoluteprefix（disksymbol、diskexternaldirectory）byMatchsidebypathaftersuffixHandle，not inthisInguess。
 *
 * onlyExportfuncnumber、not Exportregex：Globalregexonedawnby `.test()`/`.exec()` usepassthenwith `lastIndex` State，
 * commonshareoutgowaitatput「ordersensitive」Ofpitonestartcommonshare。`matchAll` innerpartcloneregex，thisInNoneState。
 * @module dsh-project-memory/util/path-token
 */

const PATH_TOKEN = /(?:[A-Za-z0-9_.@-]+[\\/])*[A-Za-z0-9_.@-]+\.[A-Za-z][A-Za-z0-9]{0,7}\b/g
const DOTFILE_TOKEN = /(?:^|[\s"'`(])(\.[A-Za-z0-9_-]{2,})/g

/**
 * textthis → path token（dedup、ordersurefix、Nonedeputyworkuse）。
 * @param {unknown} text - ToolcallParameter、human infoinfoOr shell Command。
 * @returns {string[]} dedupafterOfpath token（`/` divideseparate）；empty/missingioenterReturn `[]`。
 */
export function extractPathTokens(text) {
  const s = String(text || '')
  if (!s) return []
  const out = new Set()
  for (const m of s.matchAll(PATH_TOKEN)) out.add(m[0].replace(/\\/g, '/'))
  for (const m of s.matchAll(DOTFILE_TOKEN)) out.add(m[1])
  return [...out]
}
