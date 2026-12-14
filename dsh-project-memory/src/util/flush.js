/**
 * exit/UninstallbeforeOflast write disk fallback。
 *
 * why need：saveFailafterOfbackgroundRetry**cannot**when correctpropertyguarantee——UserEndpairwords、closedrop dsh timenot willwait
 * 20s OfRetry。positivesurepropertyfromtwopoint：① `save()` inLockcompetetimeSyncwaitwait（Default 15s，See store.js Of save）；
 * ② ten thousandonestillFail，ProcessnormalexitOrPluginUninstalltimeagainSyncwriteOnce。
 *
 * RegisterOfisdirty store（andnotall store）：onlyMemoryInstillhavenotwrite diskchangemoreOfonlyneedneed flush。
 * `process.on('exit')` onlyallowSyncgenerationcode，`save()` thisbodyisSyncOf，placewiththisIndirectlycall。
 * trustnumbercauseOfdifferentconstantexit（SIGKILL / notHandleOf SIGINT）not guaranteegotothisIn——thatisoperateworksystemOfedgeboundary。
 */

/** @type {Set<{ flushPending?: (timeoutMs: number) => boolean }>} */
const pending = new Set()
let installed = false

function install() {
  if (installed) return
  installed = true
  process.on('exit', () => {
    flushDirtyStores({ timeoutMs: 1500 })
  })
}

/**
 * markrecord"this store havenotwrite diskOfchangemore"。
 * @param {{ flushPending?: (timeoutMs: number) => boolean }} store
 */
export function trackDirty(store) {
  pending.add(store)
  install()
}

/**
 * write diskSuccessafterCancelmarkrecord。
 * @param {object} store
 */
export function untrackDirty(store) {
  pending.delete(store)
}

/**
 * Sync flush alldirty store。exithookitemAndPlugin disposer shared；Testcandirectlycall。
 * @param {{ timeoutMs?: number }} [opts] each store mostmultiplewaitLockmultiplelong（exitpathneedshort，avoid"closenot drop"）
 * @returns {number} Successwrite diskOf store number
 */
export function flushDirtyStores({ timeoutMs = 1500 } = {}) {
  let saved = 0
  for (const store of [...pending]) {
    try {
      if (typeof store.flushPending === 'function' && store.flushPending(timeoutMs)) saved++
    } catch {
      // exitpathupOfFailonlycanputdiscard：not throw、not hitprint，avoidputCloseflowprocesschangebecomeErrorbouncewindow
    }
  }
  return saved
}

/** onlyprovideTest：currentstillhavemultiplefewitemsdirty store hangwearing。 */
export function _pendingDirtyCountForTest() {
  return pending.size
}
