/**
 * TaskColumnTableOfprogressive render window（pure function，None React Dependency）。
 *
 * TaskDatawhole in panel payloadIn（`/tasks` snapshot，SingleTaskOfStepsstep/FilesalreadybyServiceendtruncate），
 * thisInonlydecide**rendermultiplefewercard**：first screen TASK_PAGE_SIZE sheet，scroll toColumnTablebottombysentinel putoutdownonebatch。
 * not changechangeServiceendgiveOforder，neithermovealreadyexpandcardOf UI State——onlyisput DOM numberamountfollowviewporthanghook。
 * decision boundary by test/client-task-window.test.mjs pin。
 */

/** per batchrenderOfTaskcardnumber。cardcomparememoryRowhigh（agree 70px start，expandaftermorehigh），batchtimestakesmallsome。 */
export const TASK_PAGE_SIZE = 12

/**
 * sentinelOfpretakeremainderamount。thisInintentionalis 0：TaskDatathiscometheninpayloadIn，putdownonebatchisSyncOf、nonewaitwait，
 * pretakeonlywilllet"first screen 12 sheet"changebecome"first screen 24 sheet"（12 sheetfoldcardagree 520px，600px Ofpretakewithwidewillimmediately
 * againTriggerOnce）。scroll toColumnTablebottomtimedownonebatchwhenfieldoutpresent，Userlooknot reachLoadstate。
 */
export const TASK_PREFETCH_MARGIN = '0px'

/**
 * againputonebatchafterrendertonthfewsheet。
 * @param {number} current - currentrenderuplimit。
 * @param {number} total - currentactiveTasktotalnumber。
 * @param {number} [step] - per batchsheetnumber，Default TASK_PAGE_SIZE。
 * @returns {number} newOfrenderuplimit：not exceed total，neithercompare current small（illegalioenterby 0 startcalculate）。
 */
export function nextTaskCount(current, total, step = TASK_PAGE_SIZE) {
  const t = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0
  if (t === 0) return 0
  const s = Number.isFinite(step) && step > 0 ? Math.floor(step) : TASK_PAGE_SIZE
  const c = Number.isFinite(current) && current > 0 ? Math.floor(current) : 0
  return Math.min(t, c + s)
}
