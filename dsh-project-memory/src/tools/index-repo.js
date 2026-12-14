import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, persistenceNote, rootParam } from './output.js'
import path from 'node:path'
import { existsSync, statSync } from 'node:fs'
import { assertIndexRoot, assertSafeRoot, excludedEntryForPath, listProjectFiles, memoryDirName, memoryRootFor, relativePath, resolveIndexRoot, scanLimits, storeKey } from '../util/fs.js'
import { DROP, OVERSIZE, UNCHANGED, commitFileUpdates, fileKind, planFileIndex, toFileUpdate } from '../index-pipeline.js'
import { ProjectMemoryStore } from '../store.js'
import { onFileIndexed, isTypeScriptFile, enhanceQueueStats } from '../enhancer.js'
import { clearIndexFailure, listIndexFailures } from '../index-failures.js'

/**
 * per batchCommitOfFilesnumber。old impl puts whole treeOf updates Accumulateto endOnceproperty commit：OncefullamountScanOf
 * peakValueMemory ≈ whole treeOfallItemsitem（homedirectorylevel directly OOM）。batchafterpeakValueAndtreeOfsize decouple。
 */
const COMMIT_BATCH = 200

export async function indexRepository(ctx, config, root, { reindex = false, allowUnsafe = false } = {}) {
  // firstValidaterootdirectory：missingdoneit，downsurface `new ProjectMemoryStore(...).load()` Of save() willput
  // Not existOf root connectsame .dsh-project-memory onestart mkdirSync outcome。
  assertIndexRoot(root)
  // againValidateSecurity：homedirectory / systemdirectory / Homebrew prefixwholebodyIndexwilleatfullMemory（issue #5）。
  assertSafeRoot(root, { allowUnsafe, config })
  const memoryDir = memoryRootFor(root, config.memoryDir)
  const store = new ProjectMemoryStore(memoryDir).load()

  const seen = new Set()
  const failures = []
  // enhanceonlycaninFilesOfbasefoundationItemsitem**write diskafter**queuequeue：TS enhanceis「MergeintoalreadyhaveItemsitem」，
  // iffirstatCommitrun，withafter setEntries willputenhanced resultwholesegmentcoverdrop。
  const tsFiles = []
  let batch = []
  let indexed = 0
  let updated = 0
  let skipped = 0

  const flushBatch = () => {
    if (!batch.length) return
    // midintervalbatchtimesnot do unseen Cleanup（mostafteronebatchstatisticsonedo）——Otherwiseper batchall musttimeshistorywholeitems store。
    commitFileUpdates(store, { updates: batch })
    batch = []
  }

  const { files, truncated, capped, skipped: nestedRoots, unreadable } = listProjectFiles(root, {
    ...scanLimits(config),
    nestedStoreName: memoryDirName(config),
    config,
  })
  for (const filePath of files) {
    const rel = storeKey(relativePath(root, filePath))
    seen.add(rel)
    const kind = fileKind(path.extname(filePath).toLowerCase())
    if (!kind) continue

    try {
      const st = statSync(filePath)
      const size = st.size
      const record = store.fileRecord(rel)
      const plan = await planFileIndex({ rel, filePath, kind, config, record, existingEntries: store.entries[rel], size, mtimeMs: st.mtimeMs, force: reindex })
      if (plan.key === UNCHANGED) {
        // innercontainno change、mtime changedone（touch / checkout stilloriginal）：putnew mtime recordreturngo，downOnceScanonlylifegetfastpath。
        if (typeof plan.mtimeMs === 'number') store.refreshMtime(rel, plan.mtimeMs)
        skipped++
        continue
      }
      if (plan.key === OVERSIZE) {
        // bodyaccumulateexceedlimitOfFiles：oldrecordonerulecleardrop，avoidretrievehitonealreadyvianot IndexOfFiles。
        batch.push({ rel, drop: true })
        skipped++
        if (batch.length >= COMMIT_BATCH) flushBatch()
        continue
      }
      // thisroundalreadySuccessHandle：ofbeforeanyinstanttimeFailallshouldfrom“backgroundFail”accountthisIninfolose。
      clearIndexFailure(root, rel)
      batch.push(toFileUpdate(rel, plan, record))
      if (plan.key === DROP) skipped++
      else if (plan.type === 'code') {
        updated++
        if (isTypeScriptFile(filePath)) tsFiles.push([rel, filePath])
      } else {
        indexed++
      }
      if (batch.length >= COMMIT_BATCH) flushBatch()
    } catch (err) {
      // withuporiginalcause：onlypathOfreportNonemethoddistinguish"no Permission"and"Parsedevicecrashdone"。
      failures.push(`${rel} (${err?.message || err})`)
    }
  }

  // receivetail：writecompletemostafteronebatch + CleanupthisroundnotSeetoOfoldItemsitem。
  // truncatetime**not do unseen Cleanup**：no scantoOfFilesnot waitatbydeletedone（`truncated` sametimecover"readnot reachOf
  // directory"——thatkindsituationdownCleanupwillsilentdeletedropderiveIndex，See src/util/fs.js walkDir）。
  const { removed } = commitFileUpdates(store, {
    updates: batch,
    unseen: truncated ? null : seen,
    root,
    isExcludedRel: (rel) => Boolean(excludedEntryForPath(path.join(root, rel), config)),
  })
  const stats = store.stats()
  let report =
    `Indexed project: ${root}\n` +
    `docs indexed: ${indexed}, code files updated: ${updated}, unchanged skipped: ${skipped}, removed: ${removed}\n` +
    `memory store: ${stats.files} files, ${stats.entries} entries, ${stats.experience} experience notes`
  if (unreadable.length) {
    const rels = unreadable.map((p) => storeKey(relativePath(root, p)))
    report +=
      `\ncould not read ${unreadable.length} director${unreadable.length === 1 ? 'y' : 'ies'} (permissions?): ${rels.join(', ')}` +
      '\n(scan incomplete → nothing is treated as deleted: previously indexed files under them are kept as-is; fix permissions and re-run)'
  }
  if (capped) {
    const { maxFiles, maxDepth } = scanLimits(config)
    report +=
      `\nscan truncated at the safety limit (maxFiles=${maxFiles}, maxDepth=${maxDepth}): only part of the tree was indexed.` +
      ' Raise maxScanFiles/maxScanDepth if this project is legitimately that large.'
  }
  if (nestedRoots.length) {
    const rels = nestedRoots.map((p) => storeKey(relativePath(root, p)))
    report +=
      `\nskipped ${nestedRoots.length} nested project root(s) with their own store: ${rels.join(', ')}` +
      "\n(their content lives in their own root's index; this root keeps no duplicate copy)"
    if (removed) report += `, ${removed} stale duplicate entr${removed === 1 ? 'y' : 'ies'} removed`
  }
  if (failures.length) {
    report += `\nfailed to index ${failures.length} file(s): ${failures.join(', ')}`
  }
  // alreadyDeleteOfFailitemalsoneedremove，OtherwiseOnceinstanttimeFailwillpermanentoutpresentinreportIn。
  for (const item of listIndexFailures(root, 50).items) {
    if (!existsSync(path.join(root, item.rel))) clearIndexFailure(root, item.rel)
  }
  // background（watch / lazyIndex）OfFailnot inthistimesScanIn，butitpluralsameimplywearing"thissomeFilesno intocorpus"。
  // pastonlywritelog，Userlooknot reach；thisInfollowwiththistimesresultonestartreport out。
  const background = listIndexFailures(root, 5)
  if (background.count) {
    const detail = background.items.map((i) => `${i.rel} — ${i.message.slice(0, 100)}`).join('; ')
    report += `\n${background.count} file(s) failing in background indexing (watch / lazy): ${detail}`
  }

  // Trigger TS enhancement for code files (TS/JS only), now that the base entries are on disk.
  const dropsBefore = enhanceQueueStats().dropped
  for (const [rel, filePath] of tsFiles) {
    onFileIndexed(store, rel, filePath, config, root)
  }
  const dropped = enhanceQueueStats().dropped - dropsBefore
  if (dropped) {
    report +=
      `\n${dropped} file(s) skipped TS enhancement (queue cap reached, lowest priority dropped first)` +
      ': their L1 regex symbols are unaffected; they are re-queued on the next index or change.'
  }

  return report + persistenceNote(store)
}

export function indexRepoTool(ctx, config) {
  return defineTool({
    name: 'index_repo',
    description:
      'Index a project into memory (docs + code symbols), incremental by content hash. '
      + 'Call once per project, then query_memory.',
    parameters: {
      root: rootParam({ required: true, description: 'project root (relative: session cwd)' }),
      reindex: {
        type: 'boolean',
        description: 'ignore hashes, force re-extraction',
      },
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      // mutualpair root bySessioncurrent working directoryParse（notHostProcess cwd）——See util/fs.js Of resolveIndexRoot。
      const root = resolveIndexRoot(exec, args.root)
      // transparentpassoriginalbeginenterref：Windows windformatpathin POSIX upwillby resolve become <cwd>/D:\...，
      // errortimeneedpointclearThis ispathwindformatproblem，andnot“directorybydeletedone”。
      assertIndexRoot(root, args.root)
      assertSafeRoot(root, { requested: args.root, config })
      return indexRepository(ctx, config, root, { reindex: Boolean(args.reindex) })
    },
  })
}