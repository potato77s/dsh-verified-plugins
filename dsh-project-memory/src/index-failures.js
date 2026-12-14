/**
 * backgroundIndexFailOfProcessinternal ledger：onlyResponsible"put silentFailreport out"，not write disk。
 *
 * watch OfFailpastonlyhitoneRowlog，lazyIndexOfSingleFilesFaileven wholesegmentswallow（`catch {}`），thus
 * "certainsomeFilesonestraightno intocorpus"noneanycanobservesurface。thisInbyrootrecordholdrecentFailOf rel Andoriginalcause，
 * by index_repo / pm_stats oneandreportout。
 *
 * not persistisdeliberateOf：watch eachroundallwillRetry，problemstillintimeFailwillrelogrecord；RestartafterimmediatelyalsocanlookSee。
 */

const MAX_PER_ROOT = 50
const byRoot = new Map()

export function recordIndexFailure(root, rel, message) {
  let failures = byRoot.get(root)
  if (!failures) {
    failures = new Map()
    byRoot.set(root, failures)
  }
  failures.set(rel, { message: message || 'index failed', at: Date.now() })
  // uplimitonlypreventlosecontrol（OncebrokenupthousanditemsFilestimeotherputMemoryeatdrop）；exceedoutthendiscardmostearlylogrecordOf。
  if (failures.size > MAX_PER_ROOT) failures.delete(failures.keys().next().value)
}

export function clearIndexFailure(root, rel) {
  const failures = byRoot.get(root)
  if (!failures) return
  failures.delete(rel)
  if (failures.size === 0) byRoot.delete(root)
}

/** byrecentFailtimereverse orderReturn `{ count, items }`；`items` tomultiple limit Items。 */
export function listIndexFailures(root, limit = 5) {
  const failures = byRoot.get(root)
  if (!failures) return { count: 0, items: [] }
  const items = [...failures.entries()]
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, Math.max(0, limit))
    .map(([rel, value]) => ({ rel, message: value.message }))
  return { count: failures.size, items }
}

/** Testuse：accountthisisModulelevelState，useexampleofintervalneedcancleardrynet。 */
export function _resetIndexFailuresForTest() {
  byRoot.clear()
}
