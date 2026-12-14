/**
 * crossProcessby id MergesameItemsitemColumnTable（project/global insights AndTaskembedded insights sharedonecopyimplement）。
 *
 * thisset criteria originallyin `store.js` Of insights Merge、`insight-store.js` Of global MergeAnd `store.js`
 * Of `mergeTaskInsights` Ineach copyonecopy，and in-memory guardalreadyviadrift（twocopyuse `isRecord`、onecopyonlyjudge
 * `?.id`）。threeplacemustpairsamehistorygiveoutsameoneresult：DiskmissingItemsitemultimatelyis"pairsidedeletedone"stillis"mestillno write"，
 * judgeerrorOfcostdivideotheris**repeatactivealreadydeletememory**And**silentdiscardOnceWrite**，allnotdisplayproblem。
 *
 * threeItemscriteria，byorder：
 *   1. tombstone：thisProcessdeletedropOf id onerulenot writereturn——DiskupOfdeputythisalsocannotletitrepeatactive；
 *   2. Diskmissing、thisgroundhave：only**thisProcessnewbuild**OfItemsitemonlypatchwrite；Otherwiseispairsidedeletedone，discarddropthisgroundolddeputythis；
 *   3. twoedgeallhave：`updatedAt` newpersonwin，**flatmanualtakethisground**（`>=`）。thisgroundjustchangeOfItemsitemAndDisksamemssecondtime
 *      mutualtrustthisProcessOfchangemove；reversepasscomewillin"writediskbeforealsoreadreturnoldValue"timesilentcoverjustdoOffixchange。
 *
 * dirtyData（null / numberGroup / None id）twoedgeallskippass：OnceMergenot thatputdirtyValuewriteintoDisk，neitherthatletwholetimesMerge
 * throw error；normalItemsitemallwithCharsstring id And ISO `updatedAt`，unaffected byaffect。
 *
 * order：DiskItemsiteminbefore（Map keepholdinsertenterseq），thisProcessnewbuildOfbythisgroundordertraceadd。
 * @module dsh-project-memory/util/merge-by-id
 */

import { isRecord, newerIso } from './value.js'

const NONE = new Set()

/**
 * MergeDiskAndMemoryInOfItemsitemColumnTable。
 * @param {object} args
 * @param {unknown} args.diskItems - DiskupreadtoOfnumberGroup；nonnumberGroup（Filesmissing/lossbad/oldshape）Return null，
 *   bycallsidedecide"keepkeepMemorydeputythis"stillis"FilterdirtyValueafterwritereturn"——twokind fail-safe byeachOfstoragesemanticdecide。
 * @param {unknown} args.localItems - thisProcessMemoryInOfnumberGroup；nonnumberGroupbyemptyHandle。
 * @param {Set<string>} [args.deletedIds] - thisProcessdeletedropOf id（tombstone）。
 * @param {Set<string>} [args.createdIds] - thisProcessnewbuildOf id（Diskmissingtimeallowpatchwrite）。
 * @returns {object[] | null} Mergeresult；`diskItems` notnumberGrouptimefor null。
 */
export function mergeById({ diskItems, localItems, deletedIds = NONE, createdIds = NONE }) {
  if (!Array.isArray(diskItems)) return null
  const deleted = deletedIds || NONE
  const created = createdIds || NONE
  const byId = new Map()
  for (const item of diskItems) if (isRecord(item) && item.id) byId.set(item.id, item)
  for (const item of Array.isArray(localItems) ? localItems : []) {
    if (!isRecord(item) || !item.id) continue
    if (deleted.has(item.id)) continue
    const prev = byId.get(item.id)
    if (!prev) {
      // Disknone：thisProcessnewbuildOfonlypatchwrite；Otherwiseis**pairsidedeletedone**，discarddropMemoryInOfolddeputythis。
      if (created.has(item.id)) byId.set(item.id, item)
      continue
    }
    if (newerIso(item.updatedAt, prev.updatedAt) >= 0) byId.set(item.id, item)
  }
  // tombstonemostafterstatisticsonedelete：thisgroundnumberGroupInalreadyviaremoveOfItemsitem（originalground splice）not willoutpresentinupsurfaceOfloopIn。
  for (const id of deleted) byId.delete(id)
  return [...byId.values()]
}

/**
 * maintain「thisProcessmutualpairuptimeswrite diskbaseline」Of id changemorecollect，provide {@link mergeById} Of `deletedIds` / `createdIds`。
 *
 * Rule：baselineInhave、presentinnone → intotombstone；presentinhave、baselineInnone → intonewbuildcollect；stillinOf id fromtombstoneInrevokereturn
 * （deletedonealsoaddreturncomenot calculateDelete，OtherwiseMergewillputthisItemsmemorywipedrop）。
 *
 * thisset bookkeeping originallyin project store Of `replaceInsightItems` / `_mergeAuxFromDisk` And
 * global store Of `commit` Ineach copyonecopy，write diskbeforethatcopyonlypatchdonetombstone、fewdonenewbuildBranch。newbuildBranchonlyin
 * 「ItemsiteminDiskupmissing」timedecidepatchwritestilliswhenpairsidedeletedone；fewrecordOnceOfcostisthatItemsnewmemoryinwrite disktimeby
 * silentdiscarddrop。threeplacepresentinsharedthiscopy，`created` pass null Tableshowcallsideonlymaintaintombstone。
 *
 * enterrefiscallsidecrossmultipletimes save longphaseholdhaveOf Set，placewiththisInin placeUpgrade；id bycallsidefirstuse `.filter(Boolean)`
 * receivecollectpass（empty id writeintotombstoneonlywillwhitewhiteoccupyoneKey），thisInnot againperItemsjudgetype。non Set Of iterable willby
 * copybecome Set（TestAndoldcallsideconvenientprofit），not changeenterref。
 * @param {Iterable<string>} baseIds - uptimesSuccesswrite disktimeOf id collectcombine
 * @param {Iterable<string>} currentIds - currentMemoryInOf id collectcombine
 * @param {{ deleted: Set<string>, created?: Set<string>|null }} sets - needin placeUpgradeOftombstone/newbuildcollectcombine
 * @returns {void}
 */
export function trackIdChanges(baseIds, currentIds, { deleted, created = null }) {
  const base = baseIds instanceof Set ? baseIds : new Set(baseIds || [])
  const current = currentIds instanceof Set ? currentIds : new Set(currentIds || [])
  for (const id of base) if (!current.has(id)) deleted.add(id)
  for (const id of current) {
    deleted.delete(id)
    if (created !== null && !base.has(id)) created.add(id)
  }
}
