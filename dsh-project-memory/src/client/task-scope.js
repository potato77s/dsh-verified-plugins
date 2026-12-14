/**
 * crossTagpageTaskBroadcastOf**project scope**judge（pure function，None React / None BroadcastChannel Dependency）。
 *
 * why need it：SyncchannelnameisfixedOf（samebrowsedevicesame originOfall dsh pagesurfacesharedone
 * `dsh-pm-tasks-data`），andinfoinfobodyonlywithTasknumberGroup。noneworkusedomainjudgetime，in A itemitempointonedownRefresh，
 * B itemitemOfTagpagepanelthenwillbystickup A OfTaskColumnTable——itselfkeepkeepwearing B Of `boundTaskId`，
 * thusTablepresentfor"binddo notnamediscarddone"。channelnamecannotbyitemitemsplit：project rootisDatatoreachafteronlyknowOf，
 * and `new BroadcastChannel` inModuleLoadphasethenneedfixname。
 *
 * criteriadeliberate**strict**：infoinfoInnoneroot、Orthispagestillno surefixroot，allnot accept。
 *  - Noneroot：oldHost/old bundle Ofpayload，rathercannot Syncneitherguess；
 *  - thispageunknownroot：itselfthatOnce `/tasks` willdecidereturnattr，not firstborrowotherpersonOfData（avoidshorttempdisplayerroritemitem）。
 * twosideallalreadyknowandmutualwaittimeonlyaccept——thispositiveis"sameitemitemOfTwoTagpage"。
 *
 * @param {string|null|undefined} localRoot - thispagecurrentDataOfproject root（notSyncpassfor null）
 * @param {unknown} incomingRoot - BroadcastinfoinfoInOfproject root
 * @returns {boolean} true = thisItemsBroadcastbelong tosameoneitemitem，canwithsetuse
 */
export function broadcastAppliesTo(localRoot, incomingRoot) {
  if (typeof incomingRoot !== 'string' || incomingRoot === '') return false
  if (typeof localRoot !== 'string' || localRoot === '') return false
  return rootKey(localRoot) === rootKey(incomingRoot)
}

/** Windows/macOS OfFilessystemlargesmallwritenot sensitive；Linux upcannotputTwoonlydifflargesmallwriteOfrootwhenbecomeone。 */
function caseInsensitiveFs() {
  const platform = typeof navigator !== 'undefined' ? String(navigator.platform || '') : ''
  if (/win/i.test(platform) || /mac/i.test(platform)) return true
  const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '') : ''
  return /Windows|Macintosh/i.test(ua)
}

/** rootOfspecKey：statisticsonedivideseparatesymbol、godropendtaildivideseparatesymbol；largesmallwritenot sensitiveplatformagainfoldlargesmallwrite。 */
function rootKey(root) {
  let key = String(root).replace(/\\/g, '/')
  if (key.length > 1) key = key.replace(/\/+$/, '')
  return caseInsensitiveFs() ? key.toLowerCase() : key
}

/**
 * from `/tasks` payloadIntakeproject root（oldHostnonethatKey）。
 * @param {unknown} value - `payload.root`
 * @returns {string|null} nonemptyCharsstringonlycalculateroot
 */
export function payloadRoot(value) {
  return typeof value === 'string' && value !== '' ? value : null
}
