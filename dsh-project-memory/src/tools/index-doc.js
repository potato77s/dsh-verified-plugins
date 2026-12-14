import { defineTool } from '@deepseek-ai/dsh-tools'
import { TEXT_OUTPUT, persistenceNote, rootParam } from './output.js'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { assertIndexRoot, assertReadableFile, assertSafeRoot, excludedEntryForPath, findProjectRoot, memoryRootFor, resolveIndexRoot, sessionMemoryRootOrNull, storeKey } from '../util/fs.js'
import { DROP, OVERSIZE, UNCHANGED, WRITE, fileKind, planFileIndex } from '../index-pipeline.js'
import { ProjectMemoryStore } from '../store.js'

export function indexDocTool(ctx, config) {
  return defineTool({
    name: 'index_doc',
    description:
      'Index one document (PDF/MD/txt) into project memory; unchanged files are skipped.',
    parameters: {
      file_path: {
        type: 'string',
        required: true,
        description: 'absolute path of the document',
      },
      root: rootParam({ description: 'project root (default: session project root)' }),
    },
    output: TEXT_OUTPUT,
    async execute(args, exec) {
      // relative path bySessioncurrent working directoryParse；direct use falls toHostProcess cwd（web profile Inmaybe /）。
      const rawPath = typeof args.file_path === 'string' ? args.file_path : ''
      // first only do“existsandcanread”Check（unlimited size）：huge/by exclude OfFilesalso must be ableParseout root，
      // canputoldIndexremove。
      const filePath = assertReadableFile(
        path.isAbsolute(rawPath) ? rawPath : path.resolve(resolveIndexRoot(exec), rawPath),
        0,
      )
      // roots.exclude is"thistreeitemtreeInOfFilesonerulenot intoIndex"：Explicit index_doc alsoneedservefrom。
      const excluded = excludedEntryForPath(filePath, config)
      const explicit = args.root && args.root.trim() ? args.root : null
      let root
      if (explicit) {
        // mutualpair root bySessioncurrent working directoryParse（notHostProcess cwd）。
        root = resolveIndexRoot(exec, explicit)
        assertIndexRoot(root, explicit)
        assertSafeRoot(root, { requested: explicit, config })
      } else {
        // AndlazyIndexsame order：FilesselfOfitemitemmarkrecordpriority，itstimesonlyisSessionmemoryroot（SecuritybutNonemarkrecordOf cwd）。
        const sessionRoot = sessionMemoryRootOrNull(exec, config)
        root = findProjectRoot(filePath, { sessionRoot, config })
        if (!root) {
          // by exclude OfFilesinNonemarkrecorddirectoryInfirsthitexcludeRule：reportexcludeoriginalcause（thistimealsononecanCleanupOf store）。
          if (excluded) {
            return (
              `Not indexed: ${filePath} is inside the subtree excluded by \`roots.exclude\` entry ${JSON.stringify(excluded.raw)}. ` +
              'Remove that entry from `config.roots.exclude` under `- id: project-memory` if this file should be indexed.'
            )
          }
          return (
            `Not indexed: ${filePath} is not inside a detected project ` +
            '(no .git / package.json / pyproject.toml … marker above it). Pass root explicitly to place the memory store.'
          )
        }
      }
      const memoryDir = memoryRootFor(root, config.memoryDir)
      // root canwithisExplicitpass inOf。FilesmusttrueOfin root ofinner：Otherwise rel willchangebecome `../x`，refusepath
      // escapeoutproject root，downOnceScanneithercancanagainSeetoit（alreadynot willbyCleanup，alsono methodbyitemitemmutualpairpathrefuse）。
      const relRaw = path.relative(root, filePath)
      if (!relRaw || relRaw === '..' || relRaw.startsWith(`..${path.sep}`) || path.isAbsolute(relRaw)) {
        return (
          `Not indexed: ${filePath} is outside the index root ${root}. ` +
          'Pass the document\'s own project root (or omit root to detect it from the document path).'
        )
      }

      const rel = storeKey(relRaw.split(path.sep).join('/'))
      // index_doc onlyacceptdocument。Previouslynot Validateaftersuffix，generationcodeFileswillby buildDocEntries whentextthisextractbecome
      // oneItems doc chunk，anduse type:'doc' coverdrop index_repo writedownOfsame rel symbolItemsitem——
      // symbollayerwithimmediatelyquerynot reacheastwest，straighttodownOnce index_repo onlyselfheal。
      const kind = fileKind(path.extname(filePath).toLowerCase())
      if (kind !== 'doc') {
        const why = kind === 'code'
          ? 'this is a source file; use index_repo (or lazy indexing) for code symbols'
          : 'unsupported extension (index_doc accepts PDF/MD/txt)'
        return `Not indexed: ${rel} — ${why}. The existing record was left untouched.`
      }
      const storeExists = existsSync(memoryDir)
      const store = new ProjectMemoryStore(memoryDir).load()

      // byexclude / huge：oldVersionkeepdownOfIndexmustremove，Otherwise query_memory willcontinuehitalreadyDeleteOfinnercontain。
      // butnone store timeabsolutecannotfordone“Cleanup”firstbuildoneEmpty store（oldContract：rejectnot producegeneratedeputyworkuse）。
      const dropStale = (reason) => {
        if (!storeExists) return reason
        return store.commit((s) => {
          s.removeFile(rel)
          return reason
        }) + persistenceNote(store)
      }
      if (excluded) {
        return dropStale(
          `Not indexed: ${filePath} is inside the subtree excluded by \`roots.exclude\` entry ${JSON.stringify(excluded.raw)}. ` +
          `Removed stale index (if any). Remove that entry from \`config.roots.exclude\` under \`- id: project-memory\` if this file should be indexed.`,
        )
      }

      // judgerepeat/returnfill/exceedlimit/extractItemsitemfullgo index-pipeline Ofunique implementation：index_doc onlyResponsible"howwhatputresultsaygiveUser"。
      // `noMtimeFastPath`：ExplicitIndexmustbyinnercontainjudgerepeat，cannotby mtime+size fastpathdeceivepast。
      const plan = await planFileIndex({
        rel,
        filePath,
        kind,
        config,
        record: store.fileRecord(rel),
        existingEntries: store.entries[rel] || [],
        noMtimeFastPath: true,
      })

      if (plan.key === OVERSIZE) {
        const sizeLimit = config.maxFileSizeMb
        const size = typeof plan.size === 'number' ? plan.size : 0
        return dropStale(`Not indexed: ${rel} is now ${(size / 1024 / 1024).toFixed(1)} MB, over the ${sizeLimit} MB limit. Removed stale index (if any).`)
      }

      if (plan.key === UNCHANGED) {
        const existing = store.fileRecord(rel)
        // oldrecordnone explicit timeinthisInpatchup：Otherwisere index_doc Oncealsorescuenot returnbyScanCleanupdropOfFiles。
        if (existing && !existing.explicit) store.commit((s) => s.markFile(rel, { ...existing, explicit: true }))
        return `Skipped (unchanged): ${rel}\nAlready indexed with ${(store.entries[rel] || []).length} entry/entries.` + persistenceNote(store)
      }

      if (plan.key === DROP) {
        const text = store.commit((s) => {
          s.removeFile(rel)
          return `Skipped: ${rel} looks like a reflection dump, not a document.`
        })
        return text + persistenceNote(store)
      }

      if (plan.key !== WRITE) {
        // UNSUPPORTED alreadyinupsurfaceuse fileKind blockpass；remaining key outpresentimmediatelygenerationcodeError，rathercanerrorneithersilentwritedirtyrecord。
        throw new Error(`index_doc: unexpected plan key ${plan.key}`)
      }

      return store.commit((s) => {
        s.setEntries(rel, plan.entries)
        // explicit：thisFilesmaybeby .gitIgnore excludeOf（ExplicitIndexunaffected by gitIgnore limitsystem），
        // ScanclearSingleInforevernot will haveit —— Cleanuptimerelythismarkrecorddistinguish"no scanto"And"bydeletedone"。
        const record = { sha256: plan.hash, size: plan.size, type: 'doc', indexedAt: new Date().toISOString(), explicit: true }
        if (typeof plan.mtimeMs === 'number' && Number.isFinite(plan.mtimeMs)) record.mtimeMs = plan.mtimeMs
        s.markFile(rel, record)
        const preview = plan.entries
          .map((e) => `  - ${e.title} @ ${rel}:${e.sourceLine}`)
          .join('\n')
        return `Indexed: ${rel}\nEntries: ${plan.entries.length}\n${preview}`
      }) + persistenceNote(store)
    },
  })
}