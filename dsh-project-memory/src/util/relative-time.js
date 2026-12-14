/**
 * mutualpairtime（Chinese）Ofunique implementation：panel、`list_tasks`、`/tasks` shared。
 *
 * two placescallsidepair"timebroken"OfphasewaitDifferent，placewith fallback isParameterandnotnthtwocopyimplement：
 *   - ServiceendputItemsitemhand overgiveModel，omittimewilllike"nonetimeInfo"，Default `'unknown'`；
 *   - panelisgivepersonlookOf，timebaddonethenkeepempty，not displaydirtychar。
 *
 * clientolddeputythisuse `new Date(iso).getTime()` directlycalculate diff：illegal ISO getto NaN，onepathcomparecompareallnot becomestand，
 * mostafterrenderbecome "NaNdaybefore"。receivecollecttothiscopyafter，illegal/missingtimeonerulego fallback（andnoteachwriteonesetcriteria）。
 * @param {string} [iso] ISO timepoke
 * @param {string} [fallback] ParseFailtimeOftextcase
 * @returns {string}
 */
export function timeAgo(iso, fallback = 'unknown') {
  const t = Date.parse(iso ?? '')
  if (!Number.isFinite(t)) return fallback
  const diff = Date.now() - t
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'justjust'
  if (m < 60) return `${m}divideclockbefore`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}smalltimebefore`
  return `${Math.floor(h / 24)}daybefore`
}
