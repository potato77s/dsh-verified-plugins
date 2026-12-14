// IndexoneFilesOf**unique**implement。
//
// this logicBeforein index_repo（batch）、watch（poll）、lazy（fs/observed lazyIndex）Ineach copyonecopy，
// threecopywithaftereachhitpatch、alreadyviadrift：index_repo multipleoneredundantOf dump pre-check、bodyaccumulateexceedlimittimedeleteoldrecord，
// and watch/lazy keepkeepoldrecord；terms returnfillAndSingletimesreaddiskOfwritemethodalsoeachnot mutualsame。
// presentin「thisFilesthatnot thatread、readoutcomethatwritewhatItemsitem」onlyinthisIndefineOnce；
// callsideKeep onlyselfOfcompilequeue（batchcalculatenumber、watch Of mtime snapshot、lazy OfrootParseAnddeputyworkuse）。
import { existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { isSupportedCode, isSupportedDoc, readFileForIndex } from './util/fs.js'
import { buildDocEntries } from './doc-pipeline.js'
import { docEntriesNeedBackfill } from './doc-index.js'
import { scanSymbols } from './symbols.js'

/** not IndexOfaftersuffix。 */
export const UNSUPPORTED = 'unsupported'
/** Filesexceed maxFileSizeMb（readwriteofbeforefirstjudge，avoidwholecopyreadintocomeagainreject）。 */
export const OVERSIZE = 'oversize'
/** innercontainhashnotchange，andNoneneedreturnfillterms。 */
export const UNCHANGED = 'unchanged'
/** documentnot canIndex（dump / extractReturn null）→ from store remove。 */
export const DROP = 'drop'
/** haveinnercontainneedWrite store。 */
export const WRITE = 'write'

/** aftersuffix → 'code' | 'doc' | null。 */
export function fileKind(ext) {
  if (isSupportedCode(ext)) return 'code'
  if (isSupportedDoc(ext)) return 'doc'
  return null
}

function exceedsSizeCap(size, config) {
  return !!config.maxFileSizeMb && size > config.maxFileSizeMb * 1024 * 1024
}

/**
 * Read + judgerepeat + extractItemsitem。ThrowOfdifferentconstant（readdiskFail、PDF ParseFail……）bycallsidebyeachStrategyHandle：
 * index_repo receiveinto failures summarize，watch deduphitprintandcanRetry，lazy recordoneRowlog。
 *
 * @returns {{key: string, hash?: string, size?: number, type?: string, entries?: object[]}}
 *   key for UNSUPPORTED / OVERSIZE / UNCHANGED / DROP / WRITE ofone。
 * @param {object} args
 * @param {number} [args.size] callsidealready statSync timepass in，avoidrepeatrepeat stat。
 * @param {number} [args.mtimeMs] callsidealready statSync timepass in；And `record.mtimeMs` buildbecome"notchange"fastpath。
 * @param {boolean} [args.force] index_repo Of reindex：ignorehashskippass。
 * @param {boolean} [args.noMtimeFastPath] Disable"mtime+size notchangeimmediatelyskippass"Offastpath：Explicit index_doc
 *   mustbyinnercontainjudgerepeat（rsync -t ofclassOfstilloriginalwillkeepkeep mtime，fastpathwillputchangedOfinnercontainwhennotchange）。
 */
export async function planFileIndex({ rel, filePath, kind, config, record, existingEntries = [], size, mtimeMs, force = false, noMtimeFastPath = false }) {
  if (!kind) return { key: UNSUPPORTED }
  let fileSize = size
  let fileMtime = mtimeMs
  if (typeof fileSize !== 'number' || typeof fileMtime !== 'number') {
    const st = statSync(filePath)
    if (typeof fileSize !== 'number') fileSize = st.size
    if (typeof fileMtime !== 'number') fileMtime = st.mtimeMs
  }
  if (exceedsSizeCap(fileSize, config)) return { key: OVERSIZE, size: fileSize }

  // old store Of doc Itemsitemmissing terms → immediatelymakehashnotchangealsorepeatextractOnce（Oncepropertyreturnfill）。
  const backfill = kind === 'doc' && docEntriesNeedBackfill(existingEntries)
  // fastpath：mtime + size allno movethennot readdisk、not hash。lazyIndexby `fs/observed` Trigger，repeatrepeatreadsameone
  // Filesnot thateachtimeswholeread + sha256。costAnd make/tsc sametakegive up（rsync -t keepkeep mtime Ofstilloriginalperceivenot reach，
  // needneedtimeuse reindex: true forcerepeatread）。
  if (!force && !noMtimeFastPath && !backfill && record && typeof record.mtimeMs === 'number' && record.mtimeMs === fileMtime && record.size === fileSize) {
    return { key: UNCHANGED }
  }

  // Singletimesreaddisk：same buffer provideinnercontainhashAndbodyDecodemakeuse（notchangemoreOfFilesnot Decode）。
  const { hash, buffer } = readFileForIndex(filePath)
  if (!force && record && record.sha256 === hash && !backfill) {
    // innercontainno changebut mtime changedone（touch / checkout / stilloriginal）：putnew mtime recordreturngo，Otherwisefastpathforeverlifenot mid，
    // eachtimesScanall mustrewholereadthisFiles。callsideResponsible `refreshMtime`。
    return record.mtimeMs === fileMtime ? { key: UNCHANGED } : { key: UNCHANGED, mtimeMs: fileMtime }
  }

  if (kind === 'code') {
    return { key: WRITE, hash, size: fileSize, type: 'code', entries: scanSymbols(rel, filePath, buffer.toString('utf8')), mtimeMs: fileMtime }
  }
  // dump judgein buildDocEntries innerpart（uniquetruesource）：not canIndexOfdocumentReturn null。
  const entries = await buildDocEntries(rel, filePath, {
    chunkChars: config.chunkChars,
    maxChunks: config.maxChunksPerFile,
    maxFileSizeMb: config.maxFileSizeMb,
    maxPdfPages: config.maxPdfPages,
  })
  return entries === null ? { key: DROP } : { key: WRITE, hash, size: fileSize, type: 'doc', entries, mtimeMs: fileMtime }
}

/**
 * plan → write diskuseOfUpgraderecord。onlyaccept DROP / WRITE：UNCHANGED / OVERSIZE bycallsideselfskippass，
 * errorpasswilldirectlythrow error——silentwriteintooneItems entries=undefined OfrecordonlyistruepositiveOfpit。
 * `expectedHash` is CAS basestandard：ScanafterFilesalsobychangemovetime，commit willrejectthistimesWrite，
 * callsideevidencethisRollbackselfOfsnapshot（See commitFileUpdates OfReturnValue）。
 */
export function toFileUpdate(rel, plan, record) {
  if (plan.key === DROP) return { rel, drop: true }
  if (plan.key !== WRITE) throw new Error(`toFileUpdate: unexpected plan key ${plan.key}`)
  return {
    rel,
    expectedHash: record?.sha256 ?? null,
    hash: plan.hash,
    size: plan.size,
    type: plan.type,
    entries: plan.entries,
    mtimeMs: plan.mtimeMs,
  }
}

/**
 * onebatchUpgradeOncepropertywrite disk：Write / remove → cleardropthisroundnotSeetoOfoldItemsitem。
 * SingleTransactionOfgoodplaceis store only save Once，watch eachroundnot willreverserepeatrepeatwrite。
 *
 * not againrebuild doc↔symbol chainconnect：chainconnectisReadphase solveOfderiveclosesystem（See src/link.js），
 * placewiththisInalsononedonethatitems「midintervalbatchtimesskippasschainconnect、mostafteronebatchstatisticsonedo」Of `link` Parameter。
 *
 * @param {{updates: object[], unseen?: Set<string>|null, root?: string|null,
 *   isExcludedRel?: ((rel: string) => boolean)|null}} args
 *   `root` giveouttime，ExplicitIndexpass、andFilesstillindiskupOfItemsitemnot willby unseen Cleanupdeletedrop：itpluralthiscomethennot in
 *   ScanclearSingleIn（.gitIgnore exclude），"no scanto"not waitat"bydeletedone"。
 *   `isExcludedRel` mustfirstat explicit exemptexemptgenerateeffect：roots.exclude is"thistreeitemtreeonerulenot intoIndex"，
 *   Explicit index_doc passOfFilesalsocannotcausefor explicit markrecordandinexcludeaftercontinuecanretrieve。
 * @returns {{stale: string[], removed: number}} stale is CAS Fail（Concurrencychangemove）Of rel，
 *   callshouldletitpluralkeephold「notfallsnapshot」State，downoneroundRetry。
 */
export function commitFileUpdates(store, { updates, unseen = null, root = null, isExcludedRel = null }) {
  const stale = []
  let removed = 0
  store.commit((s) => {
    for (const update of updates) {
      if (update.drop) {
        s.removeFile(update.rel)
        continue
      }
      if (!s.applyFileUpdate(update.rel, update)) stale.push(update.rel)
    }
    if (unseen) {
      for (const rel of Object.keys(s.files)) {
        if (unseen.has(rel)) continue
        // excludeRulepriorityat explicit：by roots.exclude hitOfFilesimmediatelymakeExplicitIndexpassalsomustremove。
        if (isExcludedRel && isExcludedRel(rel)) {
          s.removeFile(rel)
          removed++
          continue
        }
        if (root && s.files[rel]?.explicit && existsSync(path.join(root, rel))) continue
        s.removeFile(rel)
        removed++
      }
    }
  })
  return { stale, removed }
}
