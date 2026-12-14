/**
 * SessionColumnTablesnapshot → currentSession id（HostVersioncompat layer）。
 *
 * snapshot structureHostchangedOnce，oldwritemethodonlyrecognizenthonekind：
 *   - dsh ≤0.1.6：`{ current?: id, items: [{ sessionId, blank }] }`
 *   - dsh 0.1.7+：`{ ids: id[], byId: Record<id, SessionSummary>, phase, projectionsBySession }`
 *     —— `current` And `items` **allNot existdone**。
 *
 * afterresultone（forever null）：0.1.7 up `snap.current` and `snap.items` allis undefined → oldgenerationcodeforever
 * Return null → paneldisplay「stillnoneSession」、memoryViewreport `SyncFail: no session / commands service`。
 * and**TaskViewrenderOfis task-data-store InOfCachesnapshot**，lookstartcomestillnormal，placewiththisfailure verycontaineasyby
 * errorreadbecome"Dataformatstyle/oldVersioncompatiblecontain"problem。
 *
 * afterresulttwo（Does not followcutreplace）：light"takeonenon null Of id"not enough —— fallbacktakeOfisHostColumnTableInnthonenon blank Of
 * Session，it**not withUsercutreplacepairwordsandchangetransform**，panelwillonestraightstopinsameoneSession（fromanddisplayerroritemitemOfTask）。
 * 0.1.7 judge"currentSession"Ofpositivestylebasisis `SessionSummary.retainedBy.mainView > 0`：
 * mainViewpositivein retain OfthatitemsthenisUserpositiveinlookOfthatitems（nthonesidesamemodelcriteria，See ui-layout/DocumentTitle.tsx
 * And ui-session）。itthenin**ColumnTablesnapshotOf byId Rowup**，and retain calculatenumberchangetransformwill `list.set(...)` reRelease
 * snapshot（session-controller/.../sessions/service.ts Of publishRetention），placewithSubscribe
 * `ctx.sessions.list` OfComponentwillincutreplaceSessiontimeselfmoverepeatrender —— thisItemsmustgosnapshotinnerfield，cannototheropen
 * `retainInfo()` Subscribe，Otherwisecutreplacenot willTriggerrepeatrender。
 *
 * MeasuredshapeSee `packages/api/session-controller/src/client/sessions/service.ts` Of
 * `SessionListState` / `SessionSummary`。
 */

/** positivenumberonlycalculateholdhave（retain calculatenumbermissing/0/negativeonerulewhennone）。 */
function heldCount(value) {
  return typeof value === 'number' && value > 0 ? value : 0
}

/** fromoneRow summary extractoutthisModulecloseheartOfthreefact。 */
function rowFacts(row) {
  return {
    blank: row?.blank === true,
    /** mainViewpairthisItemsSessionOf retain calculatenumber；> 0 immediately"Userpositiveinlookit"。 */
    mainView: heldCount(row?.retainedBy?.mainView),
  }
}

/**
 * puttwokindsnapshotshapestatisticsonebecome `{ id, blank, mainView }` ColumnTable，orderkeepholdHostgiveOforder。
 * @param {object|undefined|null} snap - `ctx.sessions.list.getSnapshot()`
 * @returns {Array<{id: string, blank: boolean, mainView: number}>} recognizenot outOfshapeReturnemptynumberGroup
 */
export function sessionRows(snap) {
  if (!snap || typeof snap !== 'object') return []
  // oldshape：items InEach rowselfwith sessionId / blank / retainedBy
  if (Array.isArray(snap.items)) {
    return snap.items
      .map((row) => ({ id: row?.sessionId, ...rowFacts(row) }))
      .filter((row) => typeof row.id === 'string' && row.id !== '')
  }
  const byId = snap.byId && typeof snap.byId === 'object' ? snap.byId : null
  // 0.1.7 shape：ids TablereachHostColumnTablebecomemember（orderweightprestige），RowDatain byId In
  if (Array.isArray(snap.ids)) {
    return snap.ids
      .map((id) => ({ id, ...rowFacts(byId?.[id]) }))
      .filter((row) => typeof row.id === 'string' && row.id !== '')
  }
  // only byId Ofhalfbecomeproductshape：stillthencanuse，onlyisdiscarddoneHostorder
  if (byId) {
    return Object.keys(byId)
      .map((id) => ({ id, ...rowFacts(byId[id]) }))
      .filter((row) => typeof row.id === 'string' && row.id !== '')
  }
  return []
}

/**
 * chooseoutonecanUsed forExecuteCommandOfSession id（immediately"UserpositiveinlookOfthatitems"）。
 *
 * Priority：
 *  1. oldshapeOfExplicit `current`（≤0.1.6 Ofweightprestigefield，keepholdoriginalsemantic）；
 *  2. `retainedBy.mainView > 0` OfSession（0.1.7 Ofweightprestigecriteria，**followwithSessioncutreplace**）；
 *  3. nthonenon blank → nthone（pairtwokindshapealladaptuseOffallback）。
 * @param {object|undefined|null} snap - `ctx.sessions.list.getSnapshot()`
 * @returns {string|null} Session id；takenot reachReturn null（callsideevidencethisdisplay「stillnoneSession」）
 */
export function pickSessionId(snap) {
  if (!snap || typeof snap !== 'object') return null
  if (typeof snap.current === 'string' && snap.current !== '') return snap.current
  const rows = sessionRows(snap)
  const live = rows.find((row) => row.mainView > 0)
  if (live) return live.id
  const chosen = rows.find((row) => !row.blank) ?? rows[0]
  return chosen ? chosen.id : null
}
