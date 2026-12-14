## 0.7.4-verified.4 (2026-12-13)

**Verified fork**: English-first, CN-stripped, security-audited.

- **Locale completion**: All 141 hardcoded Chinese strings in source code moved to locale dictionaries (`locale/en.json`, `locale/zh.json`, `src/client/locales.ts`).
- **TaskCommandNode**: Now uses translation function `t()` for all user-facing strings (running/failed/completed status, task list labels).
- **TaskPanel ErrorBoundary**: Now uses translated strings for retry button and title.
- **strip-cn verification**: 0 hardcoded Chinese strings found outside locale files.
- **TypeScript**: Fixed build with TypeScript 5.6.3 compatibility.

## 0.7.4 (2026-12-10)

**Compatible**：no new config keys，no store format changes，`client/` artifacts unchanged，direct in-place upgrade。

- **Fix**：`roots.allowUnsafe` toalreadycompilationOfroot policysameeffective——root derivation path previously Ignored it，same config via different entry points may allow different directories（only when both `policy` and `allowUnsafe` can this be hit）。
- **Fix**：`gitAware: false` no longerbywhenbecome git failsgo refreshalert——it is caller requesting direct walk；genuinely cannot list files still alerts and suppresses this round's deletion。
- **Fix**：Task archive pruning and empty team anchor cleanup now read same「recently active」time，manually corrupted timestamps no longer become `NaN`，pruning order matches panel display。
- **Internal**：Cross-process id change accounting consolidated to `trackIdChanges`，pre-write path completed new branch creation——previously only tombstones，directly splicing new entries would be treated as peer deletions and lost during merge。
- **Internal**：Two store lock retry intervals merged into `LOCK_RETRY_DELAYS`，and `staleMs` coupling written in one place；Root policy compilation consolidated to `resolveRootPolicy`，traversal no longer repeatedly expands `roots.*` list。
- **Test**：added id accounting、root policy、task ordering and forced walk regression cases，total 1167 items（78 test files）。

## 0.7.3 (2026-12-01)

**Compatible**：no new config keys，no store format changes，`client/` artifacts unchanged，direct in-place upgrade。

- **Task-level memory direct read/write by id**：`query_memory` and `save_lesson` both accept `task_id`（local task or host team task `task-<n>`），can read/write task memory without binding session；team task auto-creates anchor on first write。
- **Ownership validation**：unknown, other team, or deleted team tasks error directly；`list_tasks`、panel, update/delete by id only expose tasks visible in this session；archived tasks do not participate in recall。
- **Empty anchor cleanup**：exceeds 30 days no activity、team anchors with no task memory and no session binding auto-cleaned；deleted only after write merge，will not delete memory just written by another process。
- **Param conflict explicit error**：`task_id` and `type: 'task'` when both given, explains difference，explicit `scope` takes priority。
- **Internal**：Cross-process merge by id consolidated to single implementation，no behavior change。
- **Tool description slimmed**：`save_lesson` Of trigger rules and `query_memory` Ofusage moved into `project-memory` skill，resident schema smaller。

## 0.7.2 (2026-11-24)

**Compatible**：no new config keys，MemoryLibraryformatunchanged；`client/` artifacts rebuilt，direct in-place upgrade。

- **Team tasks can serve as memory scope**：After selecting host team task, teammates claiming same task can read task-level memory without promoting to project level first。
- **Team task sync**：Status, assignee, and write domain follow host changes；Completion does not archive; only deletion archives and unbinds；Team task card does not show local steps。
- **Task panel**：sorted by recent activity；list scrollable, expand does not squeeze other tasks；many tasks render only first screen, load more on scroll。

## 0.7.1 (2026-11-18)

**Compatible**：no new config keys，no store format changes，`client/` artifacts rebuilt，direct in-place upgrade。Dev dependenciesfrom dsh `0.2.2-rc.3` aligned to `0.2.2-rc.5`（runtime dependencies unchanged；rc.4/rc.5 ishost sideOfModelanomalous response、LiveShare andServiceendSearchFix，does not affect interfaces used by this plugin）。

- **Client**：Memory kind display names consolidated to `src/client/kind-label.js`，panel cards and memory view share the same mapping（Previously `TaskComponents.tsx` and `MemoryView.tsx` each had their own copy）。Invalid kinds stringified as-is，`__proto__` / `constructor` such values no longer hit prototype members——Old implementation passed objects to React rendering and threw errors，entire page would not open。
- **Client**：Panel and `/` menu language entry consolidated to `src/client/i18n.ts`（only recognizes `active === 'zh'`, all others and missing locale service fall back to English），no longer each stores a copy。
- **Dependencies**：`dsh-tools` / `dsh-llm` / four client Packageupgraded to `0.2.2-rc.5`；Old `package-lock.json` pinned peer to `rc.3`，incremental upgrade would fail due to peer conflicts，changed to delete lock and `node_modules` then install from scratch。
- **Build**：clean install brought transitive dependency `rolldown` from `1.2.14` to `1.2.19`，`client/client.js` only comment format changed（`//#region` to `//`），no code difference。
- **Test**：Added `test/client-kind-label.test.mjs`（4 items），total 1096 items。

## 0.7.0 (2026-11-12)

**Compatible**：`shards/` Ofpersistencelayoutfrom「onefileoneshard」toby 32KB targetOfhash bucket（`bucket-000xx.json`，`format.json` record `bucketCount` / `bucketSize`）——New version reads old layout, auto-reshuffles on first write, no manual index rebuild needed；**OldVersionunreadablenewlayout**（willseeempty store），needfallbackpleasebackup first `.dsh-project-memory/`。Stats tool `memory_stats` renamed to `pm_stats`（and `dsh-memory-tiers` name collision），prompt、skill andautomationInwritedeadOldnameOfplacesneedupdate accordingly。no new config keys，`client/` artifacts unchanged。

- **Tools**：Stats tool `memory_stats` renamed to `pm_stats`——`dsh-memory-tiers` also registers `memory_stats`，when both enabled in same processlate registrant's entire fiber fails due to `tool "memory_stats" is already registered` fails；After rename, both plugins can coexist（no behavior changes except tool name，`test/tool-schema-size` added regression assertion）。（PR #12，@chen3tu）
- **Tools**：Registration changed to individual try/catch——In future, if any tool name is taken by another pluginonly that tool is dropped and logged by name，other tools, client panel and `/tasks` work normally（Previously a single name collision would fail the entire fiber，12 tools disappearing together）。
- **Storage**：Bucket compaction writes empty buckets as empty files，Ignores out-of-bounds buckets on load，avoids deleted entries reviving after cleanup failure/crash；Session binding by“change relative to load baseline”merged，tombstones cleared after successful write；Task archive merged by explicit changes not `updatedAt` merged；Migration protection no longer full reshuffle on every save；File hot timestamp takes latest；Injection rollback restores `lastHitAt`。
- **Injection**：Compression keeping only card-only messages also zeroes session entry quota, no longer permanently blind。
- **Tools/Commands**：`index_doc` rejects source files，avoids overwriting symbol index；`roots.exclude` takes precedence over explicit exemptions；`watch_repo` explicitly warns when watchlist not persisted；Service `remember/forget` also checks global persistence；Deleted session roots no longer rebuilt by TaskBridge；`session/disposed` adds delayed write flush；`git -C … checkout/rm` correctly extracts write target。
- **Client**：Editing no longer `pattern/choice/problem` silently overwrites as title；When switching sessions, old `/tasks` response discarded and new refresh queued；Task card action invalidates memory cache；Cache hit advances request gate；Pagination failure retries replay failed page；When procedure steps truncated, full steps not returned `steps`；Inline editing prohibited during sync。
- **Other**：Tool schema budget includes tool name；`file-peak` Error path corrected；README test count aligned with current suite。

- **Full fix（Storage / Injection reconciliation / Tools / Client）**，no new config keys，`client/` artifacts rebuilt。
  - **Injection reconciliation**：Body fallback only recognizes this plugin's own messages（compression summary/recall `- [ins_…]` no longer permanently suppresses entries）；Optimistic next-step registration reconciled with surface (host abort no longer blinds entire session)；`historyLost` also zeroes session quota；provenance limit aligned with `maxItemsPerSession` aligned；`reconcile` adds `degraded / genSupported / historyLost`。
  - **Bypass log**：Log creates directory then immediately adds `.gitIgnore`；Main log `dropped` truncated to 40 and records `droppedTotal`（1000 candidate single line from 113KB reduced to KB level）。
  - **Persistence**：Read failure（EACCES/EISDIR）enters read-only mode, does not overwrite unreadable shards；Rewrite does not revive cross-process deletions；Bucket expansion by amortized count；Cross-process task merge by fields (steps / files / fileMeta) instead of whole-record either/or。
  - **Tools/Commands**：`save_lesson` / `remember` / `forget` / `select_task` / `archive_task` / `/tasks` gives when not persisted `persisted:false` or explicit warning；`roots.deny/exclude` effective on symlink aliases；Native service `recall/stats` also passes root guard；TaskBridge relative paths resolved by session cwd；Explicit task switch/clear steps pushes empty host list；`/insight edit|list` validates scope；services `recall` supports `taskId`。
  - **Client**：Memory page open also fetches `/tasks`（Degraded button no longer permanently disabled）；Memory page commands use unified `invokeCommand`（timeout/cancel/error envelope）；Pagination detects total change, returns to first page and refetches；`BroadcastChannel` soft degrades when missing；Root comparison normalizes case/separators；Switching scope closes edit form；Settings service partially missing, logs specifics。
  - **Docs/Packaging**：README performance table updated to v3 measured；`pm-digest` distinguishes bucket count from source file count；removed outdated `client/client.d.ts`，clean before build `client/` artifacts。

- **Second round of fixes**：completes previous batch of“half-fixes”andlow-priority design items，no new config keys。
  - Old messages（no `source.memory`）switch to using**full line text hash** toaccount：body/conclusion changed will re-send，no longer because `hash=null` permanently suppress；procedure old messages may still re-send once (old bodies had no id)。
  - Old host（no `replaceGeneration`）every 32 ensure does a full rebuild，equal-length/middle replacement also detected；removed write-only `maxSeq`。
  - `index_repo` / `index_doc` at `save()` not persisted also appends warning consistent with write tools。
  - `/tasks` snapshot for steps/files/insights truncated respectively to 50/50/20，excess reported by `totals` reported，avoids single command message bloat。
  - `/insight edit|save` Of `files` when discarded, count reported in text。
  - Service `stats` adds `taskInsights`；`forget` when hits exceed cap, returns `tooMany/matched`，no longer same shape as“no hit”same shape。
  - Client action prefix reload changed to**continuous pagination**until original count（single page still ≤200），exceeds 200 items no longer truncated。
  - Cross-tab broadcast adds `sessionId / boundTaskId / sentAt`：same project same session sync binding，out-of-order snapshots discarded by time。
  - `tool-schema-size` from `toolDefinitions()` generated from registry，new tools automatically enter budget。
  - **addschargeFix**：Injectionbyhost abort/discardedtimerollbackquota、coldhowever、`seen` andhitcalculatecount（`recordHit` supportsnegative delta），pre-step adds abort gate；taskcarduse `e` fingerprinttoaccount，entryfullbyskippassOfnextoneSteps/Restartno longerrepeatsendcard；Old procedure bywholeblocktext hash toaccount。
  - **Storage**：bucket compactionrepeatqueueby“realboundarywritepassOfbucket”clean（empty bucketInOfdeletedItemsitemnot againrevive）；lockinnermergedRead failuretimeputdiscardthistimeswrite（not coveranother process）；`format.json` Read failurenot then cleanup dropnewbucket；`pruneTasks` Ofarchivenot bycrossProcessmergedRollback；lockAdded `up`（uptime）judgeRestart；turn/end flush makeuse 1.5s budget。
  - **Tools**：`/tasks insight` writecommandwrite diskfailsReturn error whilenot is success；nativeServicefourmovewordrequesting root storeat；`index_doc` exceedlarge/excludewhenremoveOldIndex（no store whennot build）；archivedTaskrejects task levelwrite；`index_repo` success/deleteafterclearreasonafterplatformfailsaccountthis。

- **store layout v3：targetsizehash bucket**。`shards/` from“onefileone shard”to `bucket-*.json`（target 32KB，by `sha256(relPath) % bucketCount` divideconfig，bucket countwithbodyaccumulateextendshrink）。totalIndexOffileoperateworkcountagreeloweroneamountlevel；SingleFilesupdateonlyrewriteitbelong toOfonebucket。Old `format.json` v2 / perfiledividesliceatfirsttime `save()` whenselfmovemigrate，migrateafterDeleteOlddivideslice。
  - Compatibleproperty：New versioncanread v2 andselfmovemigrate；**OldVersioncannot read v3 bucket**（willseeempty store），surerecognizeneedreturnreturnwhenpleasebackup first `.dsh-project-memory/`。
  - lossbadseparateawayparticledegreefrom“Singlefile”changefor“Singlebucket”：onebucketlossbadwillaffectbucketinnerfile，itpluralwillatdownOncescantimereindex。

## 0.6.12 (2026-11-09)

**Compatible**：no new config keys，no store format changes，`client/` artifacts unchanged；direct in-place upgradeimmediatelycan。

- **InternalRefactor**：`isRecord`、ISO timecomparecompareandinfoinfotaketextthisconsolidated to `src/util/value.js` / `src/util/text.js`；12 itemsToolscommonuse `TEXT_OUTPUT` anditemsitemupnexttextInitialize。
- **cut kind OffieldCleanup**unifiedto `src/util/insight-fields.js`，`save_lesson` andpaneleditsharedwithonecriteria。
- **timepokeonlyacceptnonemptyCharsstring**：missing、illegalornonCharsstringoneruleby 0 Handle（Previouslynumbercharwilluses `Date.parse`）。

## 0.6.11 (2026-11-06)
**Compatible**：`format.json` onlyatSuccessfromOldversion store migratetimemultipleoneOptionalOf `migratedFrom: 'Legacy'` markrecord（OldVersionreadwillIgnore）；no new config keys，nobreakbadproperty store change。

### Fix

- **Oldversion store migratenot thendeleteLibrary**：`entries.json` havecountevidence、`index.json` missing/no `files` when，`load()` keepprotectpropertyskippassafter `save()` no longerpatchwrite `format.json`；SuccessmigrateOfmarkrecordwith `migratedFrom: 'Legacy'`，nomarkrecordOfOld `format.json` neitherwillTriggerclean。
- **lockrecyclefailsnot againsyncbusywait**：stale branchpatch deadline and 10ms waitwait；onlyreaddirectory / Windows holdcontinueoccupyusenext `acquireDirLock()` by `timeoutMs` returns `null`，no longerhangdead `save()` / exit flush。
- **lazyindexOf L2 enhanceno longercover**：`onFileObserved()` moveto `commitFileUpdates()` afterwards（and `index_repo` / watch withseq）；SinglefileReadafter `enhanced: true` andtypesymbolallcanpersistence。
- **`global.json` missing/not canreadno longerclearemptywholeLibrary**：readnot reachdiskdocumentwhenkeepkeepmemorydeputythisrewrite，no longerput“empty doc”whenbecometoenddeletelight。
- **experience migratekeepkeepconcurrencyWrite**：lockinnerrepeatreadOf `insights.json` asmergedbaseline，not againusewaitlockbeforeOfsnapshotwholecopyoverwrite。
- **`reinjectItemsAfter` restoregenerateeffect**：entrylevelcoldhowevertophasewhenbypasspassblocklevelfingerprintdedup，historybyexternalparttrimaftercanbyConfigrepeatsend。
- **actionrecognizeotheroverwritePackageinstalldeviceand npm beforeset flag**：`sudo -E rm`、`nice -n 10 npm publish`、`time -p`、`stdbuf -oL`、`npm --registry/--access/--otp … publish`、`(rm …)` / `{ …; }` / `if …; then …` allnormalizebecomecorrectly op。
- **flowstyleretrievebywordedgeboundarycalculate TF**：`cat` no longerhit `concatenate`，and token transform IDF withsource。
- **paneldeleteSyncclear `vectors.json`**（and `forget` consistent）；`watch_repo` reportedOf interval andrealfixwhendeviceconsistent（0/negativecount clamp become 1s）。
- **git andnon git scanportpathunified**：deepdegreeedgeboundaryand `DEFAULT_IGNORE` onlyworkuseatdirectorysegment，`git init` beforeaftercorpusconsistent。
- **enhanceQueueby store identitydedup**：multipleitemsitemwithnamefilenot thenmutualmutualtopdrop。
- **deformed `task.steps` / `fileMeta` normalize**：not willmakebindsessionOfwholeItemsInjectionandTasklistonestartthrow error。
- **panelMemoryColumnTableat `root` / bindingTaskchangetransformafterrepeattake**；edit procedure no longerputcombinebecomesummarywriteinto `body`。
- **emptycommitnot thenCreateempty store**；`save_lesson` change `kind` whencleardropOld kind specialattrfield；`truncate()` Ofmissingsavepreviouslimitand `timeAgo()` Ofillegaltimenot thenioout `undefined` / `NaNdaybefore`。

**Toolsdescriptionunifiedforenglishtext**：12 itemsToolsOfdescriptionandrefcountdescriptionPreviouslyzh-enmixqueue，presentfullpartenglishtext，andwriteclearMemorypasswhen/recorderrorwhenwith `id` in placeupdate。

### adaptconfig dsh 0.2.2-rc.1

**Dev dependenciesalignednewhost**：`dsh-tools` / `dsh-llm` / four client Packagefrom `0.2.1-rc.2` upgraded to `0.2.2-rc.1`，`@deepseek-ai/cordis` from `^4.0.4`（realboundaryinstall 4.0.5）upgraded to `^4.1.0` —— 0.2.2 Of client package peer alreadyis `~4.1.0`，OldDependenciesdownOffullgreenonlyprovecleardone 0.2.1 Compatible。`package-lock.json` syncrepeatnewgeneratebecome。

**completes `apply_patch` Offiletracetrace**：thatToolsonlyreceivewholesegmentaddsdingtext，pathwriteat `*** Add/Update/Delete File:` and `*** Move to:` Rowin；TaskBridge andActionplanepresentatallfrombodymentiontakepath，crossfilepatchno longerleakrecordtaskhotpoint。

## 0.6.10 (2026-11-04)

**Compatible**：no new config keys，no store format changes。oneplacecriteriachanges：`memoryDir` onlyacceptitemsitemrootinnerOfmutualtopath，out of boundsValue（`.`、`..`、contains `..` segment、absolutetopath）returnfalltoDefaultdirectoryandalertsingle（Previouslywillsilentlyput store puttorootuporrootexternal）。

### performance

- **CJK tokenizefrom「perCharsjudge」changebecome「wholesegmentMatch」**：`tokenizeRaw` Previouslypairwholearticletextpercodepointtuneuse `CJK_RANGE.test()` andaccumulateCharsstring，pureenglishtextdocsalsoneedrunfullwholearticle。presentatuseoneItemsfrom `CJK_RANGE` deriveOfpositivethenonetimetakeoutallconnectcontinuesegment，againbyoriginalhaverulethenendcalculate（segmentlong 1 produceSinglechar、≥2 producefullpartmutualneighbortwoelementGroup）。**iooutperbyteconsistent**，so `TOKENIZER_VERSION` not move、Old store not needneedreturnfill；equivalentpropertyby `test/tokenizer-equivalence.test.mjs` diffdivideguardhold（freezeOldimplementwhenmarksize + fixediooutContract + 18 itemsedgeboundarystring + 5 itemsgenuinelyrealfile + 2000 Groupfixedseedwithmachineconcat + `stem` twostate）。
- **withSession A/B**：firsttimesqueryOf IDF rebuildfastagree 35%，extractandcoldindexfastagree 6%；query p50 atnoiseinner。extremeendconstructioenter（CJK Singlecharandlatincharmotherpercharhand overreplace）agree 0.97×，genuinelyrealcorpusnot outpresentthedensedegree。

### Fix

- **`save_lesson` with `id` updatetimesilentlychange `kind`**：`kind` Of `'lesson'` DefaultValuePreviouslyalsoworkuseatin placeupdate，changeoneitems Decision/procedure Of `fix`/`reason` woulditdowngradebecome lesson；presentatonlyatnewbuildwhenpatchDefaultvalue，updateonlyoverwritetuneusesideexplicitpass inOffield。
- **watch / lazy pairexceeds `maxFileSizeMb` Offileonlyskippass、not abstractOldItemsitem**：filerisepassthresholdvalueafterOld entries willpermanentlycanretrieve（watch stillput `mtime:size` writeintosnapshot，foreverno longerRetry）。two placespresentatand `index_repo` onesampleuses `drop`；watch polldetectsrootalreadybydeletetimealsono longervia `save()` putrootrepeatnewCreateoutcome。
- **`archive_task` archiveafternot unbind**：bindingSessionnextoneStepsstillwillInjectionarchivetaskcardandTasklevel insights，tasklevelMemoryalsocontinuebyrecall；presentatToolsand `/tasks archive` onesamplecleardropallbinding，Injection/recallsidesamewhenblock `task.archived`。
- **`autoContext.maxTokens: 0` stillInjection root notice**：`buildInjection` alreadyzerobudget，but `injectForStep` atbudgetexternaladded“MemoryrootispushfixOf”hint；presentat 0 budgetwhenconnectstatedeclarealsonot send，genuinelypositivezeroInjection。
- **`watch_repo({watch:false})` toalreadynot storeatOf root repeatnewcreatecreates directory**：stop pathno longer load/commit missingroot；avoids `save()` Of `mkdirSync` putuseuserjuststopdropOfpathrevive。
- **hostOf `str_replace_editor` not byrecognizeother**：`ops` presentatby `path` + `command` put create/str_replace/insert normalizebecome `file-write`，`view` not calculatewrite；TaskBridge alsoitOfwrite/readrespectivelyrecordentertaskhotpointfile。
- **panel promote/demote discardmakeusetraces**：manualworkpromote/DowngradePreviouslydirectlyuses `normalizeInsight`，discarddrop `triggerDerived`/`prev`/`lastHitAt`，neitherExecute `maxProject`/`maxGlobalProcedures`；presentatandselfmovepromotecommonuse `carryUsageFields` andreceiveportcontainamount。
- **emptytaskColumnTableOf `/tasks` payload missing `root`**：crossTagpagesyncbyitemsitemrootFilter，emptyColumnTablewhen root for null willmakethispagelosegoitemsitemworkusedomain；presentatempty/nonemptytwoItemspathallwith root。
- **`memoryDir` forempty / `.` / `..` / absolutetopathwhen store fallerrorposition**：emptystringand `.` make `path.join(root, …)` waitatitemsitemrootthisbody，`save()` OfselfmeIgnorewillatthatInwriteinnercontainfor `*` Of `.gitIgnore`（wholeitemsrepoLibraryfrom git viewcornerdisappear），`format.json` / `shards/` alsowillpollutionsource codetree；`..` thenput store writetorootexternal。presentat `safeMemoryDirName()` isread/writetwosideuniqueOfnormalizeentry：empty/emptywhite、`.`、`..`、contains `..` segment、absolutetopath（POSIX `/x`、Windows `C:\x`）onerulereturnfalltoDefaultdirectoryandalertsingle；rootinnerOfembedsetdirectory（`a/b`）stillallow。
- **POSIX previousput Windows disksymbolpathwhenitemsiteminnermutualtopath**：`normalizeCitationFiles()` presentatdiscard `C:\...` thisclassatthisplatformnot isabsolutetopathOfdisksymbolpath，avoidsgeneratebecome `C:/...` Offakerefuse。
- **`GlobalStore` cacheKeycasenotnormalize**：Windows/macOS previoussame `global.json` Oftwokindwritemethodwillbuildtworealexample；presentatanditemsitem store onesampleuses `storeKey()`。
- `save_lesson` Of `scope` descriptionchangeforandimplementconsistent：bindingTaskwhenDefault `task`，nothen `project`。
- **bodycheckScriptreadnot toselfdefine `memoryDir`**：`skills/project-memory/scripts/pm-digest.mjs` put store directoryhardcodedbecome `<root>/.dsh-project-memory`，configdoneselfdefine `memoryDir` Ofitemsitemonlywillgetto「no memory store」。presentatrelytimesby `--memory-dir <name>` / `DSH_PROJECT_MEMORY_DIR` / Defaultnameresolved；allno hittimeatitemsitemrootnextonelayerby `format.json` markrecordfinduniquecandidateandmarknote `auto-detected`，multiplecandidatenot guess、errorpointnamehowwhatpassref。

## 0.6.9 (2026-11-02)

**Compatible**：no new config keys，no store format changes（loadtimemerged `watch.json` IncaserepeatrepeatOfrootentry）。threealreadyhaveKey `watchInterval` / `autoIndexOnFirstUse` / `llmQueryExpansion` markfor `.volatile()`，canatPluginsettingspageoriginalgroundfixchange；upgradeafterneedRestartsingle dsh。two placesRowforchanges：① Scanandlazyindexskippasshidepath（explicit `index_doc` stillcanindex）；② `autoContext.maxTokens: 0` presentattrueOfzeroInjection。

### Added：PluginpagepreviousOfcanviewtransformsettings（web）

- seatposis `plugins.bundle.config`（key = Packagename）：**Plugin → itemsitemMemory → detail page**，atdescriptionandRowlistofintervaloutpresent「constantusesetting」cardslice。
- threemanualtuneKnob：starttimetotalIndex（`autoIndexOnFirstUse`，nexttimesstarteffective）、brushnewintervalseparate（`watchInterval`，second）、retrievewhenextendquery（`llmQueryExpansion`）。afterplatformmonitorview**deliberatenot giveswitch**：closedroponlywillletMemorymorecomemoreOld，not isone"preference"；`lazyIndexing` / `enableTypeScript` belong toInternaltakegive up，alsokeepat profile。
- cardsliceDefaultcollapse（andhostmainOfPlugincardslicewithbuild：title + explains + arrowhead），expandafterthreeRow、bottom rightalignedsave；notsavewhentitlesidehaveone"notsave"markrecord。savegohost `settings` interface（Config validates + revision fence），not otherwriteConfigfile——cardslicebeginendishostthatcopyconfigOfproject。
- immediatelygenerateeffect：`watchInterval` by `applyWatchSettings()` bynewValuereshufflefixwhendevice；`llmQueryExpansion` everytimesquerytimeRead。`autoIndexOnFirstUse` issinglepropertystartaction，cardslicepreviouswriteclear"nexttimesstarteffective"。
- gateis**twolayer**andallissoftDependencies：Clientonlyathostmainsamewhenmentionprovide `slots` / `configForms` / `locale`、and `project-memory` lifenamespacealreadybymentionprovidewhenonlyRegister；Old host（ui-primitives nonetoshouldcontrol）previouszeroRegister，andhitoneitemspointnamereasonOfalertwhilenot issilentdisappear。Componentstoreatpropertyjudgemustaccept `forwardRef` returnsOf**toimage**（hostOf `Button` thenistoimage）——use `typeof x === 'function'` wouldrealComponentwhenbecomenot storeat，cardslicewholeblockdisappear。
- itsremainderKnob（`memoryDir`、`roots.*`、scanuplimit、insight / reflection / selfmoveInjection）**not intocardslice**：itpluralneedwhatonechangethenreplacecountevidenceposition，needwhatneedneedreasonsolveupnexttext，stillwrite profile。

### Fix

- **watch settingssave / returncombineEndno longerstopswingorerrorreturnavoid**：`start()` firstrepeatpos `_stopped` thenjudgeIn ProgressOfpoll（settingspageuses `stop() → start()`，nothenthatoneroundEndafterpermanentno longerqueuenextoneround）；returncombineEndonlyatnoneatfly poll whenpatchscan，avoidsput"thisroundnochangetransform"errorrecordbecomereturnavoid。
- **deletedivideslicefailsnot thenbywhenbecome"alreadyviano done"**：`unlink` to Windows Of EPERM/EBUSY retry，stillfailsrulekeepkeepdeleteintent、nexttimes save continuedelete（Otherwisenextonetime load willputOlddivideslicerevive）。lockreleaseputfailstimeputlockinnercontainchangebecomedeadProcess，avoidsselfblockown 10 divideclock。
- **`explicit` markrecordatreindextimekeepkeep**：`applyFileUpdate()` fromOldrecordinherit `explicit`，Otherwiseexplicit `index_doc` Of .gitIgnored fileactivenot passnextoneroundscanCleanup。
- **`experience.json` migrateputintocross-processdirectorylock**：lockinnerrepeatreaddiskagaindecideisnoImport，two dsh withtimeupgradesameoneOld store whennot thenmutualmutualoverwrite。
- **deformed store containerror**：`insights.items` / `tasks` / `watchlist` in null andnoncountGroupshapenot againmakeGlobalcallreturnorcontainamountpruningwholesegmentthrow error；taskmissing `files` / `fileMeta` at `load()` whenreturnone（PreviouslyeverytimesFilesToolstuneuseallwillat `touchTaskFile()` throw error，hottracetracesilentlyinvalid）。
- **enhanceQueueOforphansymbol**：Filesatqueuequeueenhanceduringbydeletetime，no longerwriteoneItemsno `files` recordOforphansymbol（`unseen` cleanlooknot toit，querybutwillonestraighthit）。
- **mutualto `root` bySessionworkdirectoryresolved**：`resolveIndexRoot()` / `resolveSafeIndexRoot()` And `index_repo` / `watch_repo` / `index_doc` Ofexplicit root not againusehostmain `process.cwd()` resolvedmutualtopath——web profile nextoneProcessServicemultiplesession，cd afterwardstwopersonnot isonereturnthing。
- **scanskippasshidepathOfportpathunified**：git clearSingleBranchand `walkDir` fallbackallskippasstaskonesegmentwith `.` openheadOfpath（`.env`、`.github/**`、`.claude/**`），withonetreetree `git init` beforeaftercorpusconsistent；explicit `index_doc` stillcanindexhidefile。
- **`autoContext.maxTokens: 0` genuinelypositivezeroInjection**：no longer `cfg.maxTokens || 400` topreturnDefaultvalue（taskcardandItemsitemallsilently）。
- **`GlobalStore.markDirty()` registrationexit flush**：`query_memory` onlychangememoryOf global hitrecordaccount/derive trigger returnfillnot willatProcessexitwhendiscardlose（project store havenextonetime save fallback，global noweekphaseproperty save point）。
- **afterplatformIndexfailsnot againsilently**：watch OffailspastonlywriteoneRowlog、lazyindexOfSingleFilesfailsby `catch {}` swallow，useuserlooknot to"havefileonestraightno intocorpus"。presentatfailsbyrootrecordintoProcessinternal ledger（mostmultiple 50 items，successimmediatelyclear），andwith `index_repo` / `memory_stats` Ofiooutonestart reportout。
- **Electron hostIn PDF indexfullextinguish（issue #10）**：pdf.js onlyat `isNodeJS` fortruewhenfallback `workerSrc`，whilehostmainProcessis Electron and `process.type !== 'browser'` → Defaultvaluewholeblockskippass，everytimesresolvedallthrow `No "GlobalWorkerOptions.workerSrc" specified`。presentat `loadPdfjs()` at worker notConfigwhenuse `import.meta.resolve`（old Node fall back `createRequire`）resolved `pdf.worker.mjs` Of `file://` URL fallback；explicit `configurePdfjsWorker()` and pdf.js ownOfDefaultvaluestilltakes priority。originalimplementin `configuredWorkerSrc` branchcausenopersontuneuseconstforfake，pure Node TestIn `isNodeJS` alsojustgoodforgenuinely，sothisholefromfirstversionstartonestraightno persondetects（0.6.3 and 0.6.8 previousallcanrepeatpresent），andfailsonlywriteoneitems W levellog。
- **casenot withOfwithonedirectoryno longerlogrecordtwotime**：`watch_repo` firstwith `D:\proj`、afterwith `d:\PROJ` logrecordwhen，`watch.json` willkeeptwoitems、watch everyroundscantwotimes，while `watch_repo({watch:false})` onlydeletegetdropitsmidoneitems（otheroneItemsnexttimesstartrevive）。`WatchManager` and watchlist presentatby `storeKey()` normalize（keepkeepnthsingleoutpresentOfwritemethod；Loadwhensmoothmanualputold store inrepeatrepeatitemsitemmerged）。

## 0.6.8 (2026-10-30)

**Compatible**：itemsitempreviousmultipleoneOptionalOf `mtimeMs`（OldItemsitemmissingsavewhenbyoldRowforwholeread + hash）。no new config keys，nobreakbadproperty store change。lazyindexnot againtoalreadyhaverecordOffileask gitIgnore，newFilesstillask。

### performance：lazyindexgodropeveryFilesOffixedopeneliminate

- `planFileIndex`：mtime + size unchangeddirectlyreturns，not readdisk、not hash。
- Added `refreshMtime()`：innercontainnotchangebut mtime changedone（touch / checkout stilloriginal）whenrecordreturnnew mtime。
- `indexFile` splitbecomeplanandwrite disktwosegment，Added `indexObservedBatch()`：single flush everyitems store only commit single。
- itemsitemrootbydirectorycache 5s，butonlycache**bymarkrecordpushout**Ofroot：session rootfallbackis"thiswithstillnomarkrecord"Ofpushbreak，not entercache——`git init` / `npm init` atitemdirectoryInbuildoutitemsitemwhen，cachewillmakeFilesfirstfallintosession rootOf store（genuinelyrootoutpresentafterthenmultipleonecopyrepeatrepeatentry）。nomarkrecorddirectorycausethisstillbytimesusesonetimesancestorfirst（andaddcachebeforeconsistent）。
- Added `isGitIgnoredBatch()`：oneitems `git check-Ignore --stdin -z` judgeonebatch；gitIgnore judgemovetosurerecognizehavechangetransformafterwards。
- `watch` / `index_repo` / `index_doc` alsorecord `mtimeMs`。
- Added `test/lazy-batch.test.mjs`。

### Fix

- Build：artifactschangeforcrossplatformsurefix。lightningcss Of `[hash]` would `filename` calculateintoclassname，PreviouslypassOfisabsolutetopath，replaceplatformmachinedeviceBuildthenwholesetreplaceclassname；presentswitch to usingmutualto POSIX path。`.gitattributes` unified LF（sourcemap Of `sourcesContent` willas-isembedentersourcefileRowtail），CI addsartifactconsistentpropertyvalidates。
- `test/lazy-batch.test.mjs`：not againuse `utimes()` stilloriginal mtime（Windows upnomethodperposstilloriginal），todirectlychangewriterecordin mtime。
- `index_doc`：first stat thenreadbody，recordin mtime not willcompareinnercontainnew。
- lazyindexOfrootcache：session rootfallbackno longerentercache（criteriais `findProjectRootWithSource()` Of `source`，not rely `root === sessionRoot` guess）——itemdirectoryIn 5s innernewbuildOf `.git` / `package.json` immediatelyeffective。

## 0.6.7 (2026-10-28)

**Compatible**：no new config keys，alsonobreakbadpropertyOf store change——itemsitempreviousonlymultipleoneOptionalOf `explicit` markrecord（OldItemsitemmissingsaveimmediatelybynonexplicitHandle）。oneplacecriteriasemanticchanges：native Windows shellpresentatsign `windows` whilenot is `wsl`，writedone `guard.hosts: ['wsl']` alsothinkoverwritenative Windows commandOfentryneedchangebecome `windows`。old profile andOld store directlyupgrade。

### Fix：Windows previousRestartafterOfremnantkeepwritelockputwriteenterpermanentlyblockdead（andDefaultsilently）

Windows previouscrashcollapse/breakelectrickeepnextOf `.write.lock`，atOld pid bysystemServicerepeatuseafterwillpermanentlybywhenbecome“activelock”，`save()` silentfails。lockinnercontainpresentatmultipleone `boot`，`at`/`boot` earlyatthistimeopenmachineimmediatelyjudgeremnantkeep（onlypairwithmachinelockgenerateeffect，crossmachinelockstillby mtime judge）；otheradd `acquireDirLock({ maxHoldMs })` allowwithonetimestartinnerOf pid repeatuse，`save()` pass 10 divideclock。

### Fix：`when.writes` / `guard.paths` at Windows pathpreviousforevernot hit

writephase `normalizeCitationFiles()` put `writes` returnbecomeitemsitemmutualto、`/` divideseparate；Matchsidehoweveronlycompare"wholestringmutualwait"and"basename"，thuscandidateis `D:\proj\src\a.ts`（Toolsrefcount）or `src\util\fs.js`（modelOfconstantSeewritemethod）when，withdirectoryOfcriteriaoneallnot hit——canhitOfonlybarefilename。presentattwosideallfirstput `\` normalizebecome `/`，criteriaexceptwholestringmutualwaitexternalagainby**pathdividesegmentedgeboundary**Matchaftersuffix（`(?:^|/)…$`）；`notlib/a.ts` stillnot willby `lib/a.ts` hit，`src/*.ts` such glob toabsolutetocandidatealsobecomestand。path token extract（`util/path-token`）withsamplerecognizetwokindseparatorandunifiedioout `/`，`intentText()` striprefusewhenalsono longermissreverseslashwritemethod。

### Fix：actionsurfacerecognizenot out Windows commandform

`npm.cmd run bench`、`node scripts\bench.mjs`、`del`/`copy`/`move`/`Set-Content`、`pwsh -Command "git push"`、`cmd /c npm publish`、`"C:\Program Files\nodejs\npm.cmd" publish` fullpartreturntransformbecomefallback op `shell-run`：`trigger.when.ops` in `run-bench` / `file-delete` / `git-push` / `npm-publish` causethisforevernot Trigger，reversewhilefallinto `shell-run` Oferrorcallsurface。presentatCommandheadstriptwokinddivideseparatesymboland `.exe/.cmd/.bat/.com/.ps1`，`pwsh|powershell|cmd` intoexternalshellrecursivereturn（recognize `-c` / `-command` / `/c`），addsoneGroup Windows writediskcommand，`bench`/`render` Ofpathclasspositivethenalsorecognize `\`，`2>nul` not againwhenbecomewritefile。

### Fix：native Windows shellbymarkbecome `hosts: ['wsl']`

`pwsh.exe` / `cmd.exe` Ofcommandtextthisbywhenbecome WSL signname，atis `guard.hosts: ['wsl']` Ofitemsitematnative Windows previouswillbyallow（itthistheonlyat WSL Ineffective）。presentatnativeshellsign `windows`，only `/mnt/c/…` thisclasspathonlysign `wsl`。**alreadystoreentry**ifwritedone `hosts: ['wsl']` howeverthinkoverwritenative Windows command，needneedchangebecome `windows`；WSL signnameOfcontainsmeaningno change。

### Fix：withone store causecasenot withbuildouttwocopyrealexample

`storeCache` use `path.resolve(dir)` whenKey：`D:\proj\.dsh-project-memory` and `d:\PROJ\.DSH-PROJECT-MEMORY` at Windows/macOS previousiswithonedirectory、Charsstringhowevernot with，atisandstoretworealexample——double copymemory，andoneedgenot persistedOfentryotheroneedgelooknot See（`load()` fromdiskpreviousread）。presentatmultipleonelayer `storeKey()` aliasTabledohit，cacheKeythisbodystillisgenuinelyrealParsepath（alertanddiagnoseiooutinOfpathunchangedshape），peroutwhenothernameonestartdelete。

### Fix：`git` itemProcessat Windows GUI hostInflashcontrolplatformwindow

`execFileSync('git', …)` no pass `windowsHide: true`。Electron packagingOf dsh nocontrolplatformwhen，everytimes `index_repo`（`git ls-files`）and `isGitIgnored()`（`git check-Ignore`）allmayflashonewindowport。

### Fix：with UTF-8 BOM Of SKILL.md resolvednot out frontmatter

recordthingthissaveOf `SKILL.md` with `\uFEFF` openhead，`^---` Matchnot previous，frontmatter wholesegmentbyIgnore，skill Of name / description silentlyreturnfallDefaultvalue。presentatParsebeforefirststripdrop BOM。

### Fix：`when.writes` in `?` makewholeitems pre-step Injectionsilentinvalidate

glob onlysupports `*`，but `?` no turnmeaning；modelstylewith `?` openhead（`?.md`）when `new RegExp('^?…')` throw `SyntaxError`，whileitateveryStepsOf `collectTriggered` in，differentconstantby pre-step allowholdafter trigger + hint + taskcardfullpartnot Injection。presentat `?` bycharsurfaceamountturnmeaning。

### Fix：longChineseinfoinfoat `intentText` inreturntrace explosionexplode

non ASCII filenameOfregexusetwoitems `\S*` clipCharsclass；nospace、no ASCII pointOflongChinesestring（4000 charmeasured 12s）wouldoneSteps pre-step cardhold。changebecomeby token judge，lineproperty。

### Fix：`guard.paths` / `not_paths` not recognizepersonclassmessageInOfwriteintent

`when.writes` use「alreadyobservewritetuneuse ∪ personclassmessagepath」，guard onlylookbeforeperson：personclasssay"change `src/x.js`"when，with `guard.paths: ['src/x.js']` Ofentryforevernot allow，`not_paths` alsoblocknot hold。two placespresentatsharedwithonecopywritetarget。

### Fix：exceedlargedocsfirstfullreadenteragainrejects

`planFileIndex` Ofbodyaccumulategateonlytogenerationcodefilegenerateeffect，docsOfCheckat `extractTextFromFile` in——thatwhen `readFileForIndex` alreadyviaputwholecopyfilereadintomemory（300 MB measured +300 MB RSS），watch everyroundrepeatpaysingle。presentatby size atreaddiskbeforestatisticsonejudge `OVERSIZE`。

### Fix：explicit `index_doc` Of .gitIgnored filebynextoneroundscandeletedrop

scanclearSinglefrom `git ls-files`（not IncludingIgnoreOffile），cleanput"no scanto"whenbecome"alreadydelete"，thusexplicitIndexOfdocsactivenot passnextoneround watch / index_repo。presentat `index_doc` atrecordprevioushit `explicit`；clearreasonwhen，explicitIndexandFilesstillatdiskpreviousOfentryskippass，filetruebydeletedonestillwillclear。

### Fix：nonlockreasonOfwritediskfailsno reversemaptoStateandexit flush

`save()` / `GlobalStore.commit()` Ofwritetransactiononly `finally`：EISDIR / ENOSPC waitdifferentconstantdirectlyThrow，`lastSaveOk` stillfor true，dirty store neitheratexit flush OfregistrationTablein。presentatdifferentconstantpathsetfailsmarklogandregistration，thereforeobstacleinfoloseaftersamedirtycountevidencewilladdswrite。

### Fix：lockFilesnot canreadwhen `acquireDirLock` busywait

lockFilesstoreatbutunreadablecome（EACCES、orthatpathisitemsdirectory）when，grablockloopalreadynot  sleep neitherlook deadline，willputevent loopbyholduntilitchangegetcanread。presentatby 10ms intervalseparateretry，to deadline returns `null`（tuneusesideby"thistimeno getlock"Handle）。

### Fix：watch Of mtime snapshotnot cleanalreadydeleteOffile

`pollRoot` onlytowards `state.snapshot` Inwrite、fromnot delete，deletedroporchangenameOffilewillonestraightkeepatInsurface；fileifwithwithsampleOf `mtime:size` returncome，thenwillbywhenbecome"unchanged"whileforevernot rebuild。presentatscanfullOfroundtimeInsynccutdropthis roundno SeetoOfKey（truncatedroundnot cut，and store Of `unseen` withoneportpath）。

### Fix：`npm run bench` not calculate `run-bench`；global flag afterwardsOfitemcommandnot recognizeother

only recognizes `scripts/bench.mjs` suchwithpathOfrefcount，README in `npm run bench` / `npm run bench:peak` fullpartleakcall（`when.ops: ['run-bench']` Ofentryforevernot Trigger）。presentat npm script namethisbodyalsocalculate；`pnpm -C x run bench` / `npm --prefix . publish` such"global flag atitemCommandbefore"Ofwritemethodalsoonesamplerecognizeother。smoothwith：`bash -lc` / `sh -ec` Ofmergedshortchooseitemsalsowillrecursivereturnresolved。

### Fix：non Node itemsitemOf projectTags cacheforevernot hit

cacheuse `package.json` Of mtime doKey，nothisFileswhen `stat` throw error，thuseverytimestuneuseallrepeatread go.mod / Cargo.toml。presentatKeyisthreecopyclearSingleOf mtime（missingrecord `-`），Go / Rust itemsitemcan alsohitcache，clearSinglechangesstillwillinvalidate。

### Fix：Russianqueryaskat insight / experience layerbyrepeatrepeatworddry

Snowball worddrynot idempotent（`память → памя → пам`）。`recallItems()` firstputquery tokenize becomeworddry、hitdividedevicealso tokenize single，causeRussian lesson / Decision / experience OfSinglechar/multiplecharquerylargeamountquerynot to（doc layerunaffected byaffect）。presentat `gatedQueryText()` use `tokenizeRaw(..., { stem: false })` onlydoFilter，genuinelypositiveOfhitdividedeviceworddrysingle。returnreturndirectlygo `recallItems()` Of insight and experience twobucket。

### Fix：store directory / `.gitIgnore` byexternalpartdeleteafternot selfheal

`_storeDirReady` cacheput“previoustimeswritepass”whenbecome“thistimestillat”，directoryby `git clean -fdx` / useuserclearreasonafterlockpermanentlytakenot to，writeonestraightfails；`_selfIgnoreReady` withreasonwould store keepat git cancommitState。presentat dirty save hitcachetimepatchsingledirectory stat，loseconfigthenrebuildandmake shards / format / Ignore threeplacestateinvalid；`acquireDirLock(ensureDir:false)` alsoat `ENOENT` previouspatchbuildsingle。selfmeIgnorenot againcache“alreadystoreat”。

### Fix：towardamountRuntimeconcurrencyLoad / directoryswitchmutualmutual close

Added `runtimeLoading` Singlefly：withone `(dir, fingerprint)` Ofcoldstartonly `loadLeanvec()` single。replaceRunwhenbeforefirstcleardroprefuseOld `lv` Of indexCache，then close Old fd；Indexcache key withpreviousRunwhendirectory，avoidsuseOldclosePackageServicenewdirectory。concurrency injection + writededup、orsamemodelinnercontainfromTwopathLoad，allnot willagainsilentlyreturntransformbecomeemptytowardamount。

### Fix：multiplerealexamplenextTasklevelItemsitemmergeddiscardupdate

tasklevel insight Ofadd delete/editnot  bump `task.updatedAt`，bywholeitemsTasktimepokechooseonesidewilldiscardotheroneedgeOfAdded。presentatuseprevioustimessuccesswrite diskwhenOf insight id baselinedothreesidemerged：Addedpatchwrite、thisgrounddeletenot revive、with id take `updatedAt` newperson。whole recordTaskdeleteOftombstonelogicunchanged。

### Fix：watch asyncpollOffixwhendevicerepeatrepeat / stop afterscan

async `poll()` during `setSessionActive()` willfirstqueueonefixwhendevice，`_tick()` Endalsoqueueoneandoverwritesentencehandle，causewaitTriggerfixwhendevicefliptimes、`stop()` onlycancleardropone。presentat `_tick()` onlyatnonewaitTriggerfixwhendevicewhencontinuequeue，entryandEndallcheck `_stopped`；`start()` atpollmidnot repeatrepeatqueue。

### Fix：Old source shapeOfselfInjectionbywhenbecomepersonclassmessage

`isOwnInjection()` recognizemigratebefore `{ plugin: 'dsh-project-memory' }` shape，but `installCallObserver()` onlyjudge `source.kind`，thusownOfInjectionblockenters `humanText`，nextoneStepstakeitwhen query（self-trigger）。presentat observer and `lastUserText()` sharedwithoneselfInjectioncriteria。

### Fix：Russianintentwordnotnormalize ё / wordshape

`isIntentWord()` willnormalize，`matchIntent()` howevertakeoriginaltextdocharsurfaceMatch：`ёлка`/`елка`、`миграция`/`миграции` allnot hit。presentattwosidefirst `normalizeRuWord()` dowordedgeboundaryprecisesureMatch，nothitagainby Snowball worddrycomparetowordshape；`город` stillnot hit `городской`（worddrynot with）。

### Fix：global store exit flush calculatecount

`GlobalStore.flushPending()` returns `commit()` Of `fn` returnsValue（throughconstant undefined），`flushDirtyStores()` putalreadySuccesspersistenceOf global store calculatebecome 0。presentatexplicitReturn `lastCommitOk`。

## 0.6.6 (2026-10-27)

**upgradenoteintent**：This issingle**Rowforchange**——Injectionwillchangefew。noneAddedConfigKey、no store formatchangemore，old profile directlyupgrade。changesonlyat"whatwhenwaitallowfulltextInjection"：itemproxyhintword、itsitToolsOfrefcount、afterplatformtask / itemproxyNotify，AndpersonclassmessageInOfdelete / clean / rendering / basestandardclassword，no longerTriggerfulltextInjection。

### Fix：InjectionOf"thisStepsatdowhat"takeerrordoneSource

**evidence**（usePluginownOflogrepeatdisksinglerealsession）：17 timesInjection / 8,654 Chars，canjudgeandthisStepsTasknoclose **6.2k（72%）**。itsmid：

- `find src client test scripts bench docs -type f` → `run-bench`（onlyisdirectoryname `bench`），4 itemsbasestandard procedure、1,777 Chars；
- itemproxyhintwordin"deleteafterOfhoveremptystate""Versionmigrate" → parentsession `file-delete` / `migrate` connectcontinue 8 Steps；
- itemproxyreportin"release / rendering" → `intent:release`（1,050 Chars）/ `intent:rendering`（1,200 Chars）；
- OldOne generation shadow log 386 RowInonly **31 Steps（8%）**havenonempty query：sessionmidsegmentrootthisnotruepersonmessage。

**rootcauseandchangemethod**：

1. `agent/pre-step` Of `messages` ishostOf claimed **delta**，not iscompletewholehistory。Oldimplementput delta inmostafteroneitems user infoinfowhen"personOfwords"，atis `agent-message`（itemproxyreport）/ `subagent-settled` / `tool-jobs` / `time-context` allbecomedonequery。presentat `lastUserText` only recognizes `source.kind === 'user'` Orno source Ofoldhost；everySessioncachemostafteroneitemstruepersonmessage（`session/event` + `user/message`），delta Innothenfallbacktoit。shadow Added `querySource: delta|session|none`。
2. actionsurfaceonlyfrom**structuretransformToolstuneuse**normalize（`activityFromCalls`）；`injectForStep` no longerputfullpart observed tuneuseconcatbecome `actionText`。`subagent` / `remember` / `save_lesson` OfParameterno longer becomeparentsessionOfaction。
3. `classifyShellCommand` changebecome**dividesegment + commandheadMatch**：strip heredoc、skippass `sudo` / `env` packageinstall、refnumberinnerOf `>` not calculaterepeatfixtoward、`bash -c` recursivenormalizelayer。directoryname、grep pattern、`node -e` bodyInOfwordno longerisaction。
4. personclassmessageInOfactionworddividelevel：onlynot canreverseexternalpartaction（`git-commit` / `git-push` / `npm-publish` / `release` / `deploy` / `go-public`）allowfirstsend；`delete / clean / rendering / basestandard / takenetpage` onlyrecordinto `opsIntent`（shadow visible），not Triggerfulltext。observetoOf `rm` stillthenTrigger。
5. `buildReadinessContext` no longertwotimesnormalize：`buildInjection` receivetoalreadyBuildOfupnexttextwhenonlyadds tags，avoidsnthonetimesOf `actions` iooutatnthtwotimesbywhenbecome"tuneusesidedeclareOfaction"repeatnewtrusttask（nothenscattertextin `file-delete` willbypasspassFilter）。

**alreadyknowremnantkeep**（nextoneversion，Singleuniquecommit）：Legacy trigger Of `keywords` bynormalizebecome `when.intents` afterstillwillMatchscattertext（"cleanonenext README Ofwording"cancanhitoneitems `keywords:['clean']` Ofentry）。put"Legacy deriveword → hint-only"needneedrepeatmark `readiness-eval` and `eval:injection` baseline。

### Fix：cross-processwriteOfthreeItemscountevidenceSecurityissue（multipleopen dsh）

**background**：threeitemscanrepeatpresentmissingtrap，fullpartsendgenerateat"two dsh realexamplecommonuseone store"thisPluginclearsuresupportsOffieldscenein。

1. **lockcanbygrab，release noallweightvalidates**。Oldlockonly mtime：holdlockexceeds 10s thenbynthtwoitemsProcesswhenbecomedeadlockgrabuses；originalholdhavepersontopoint release alsonoCondition unlink，puttosideOflockdeletedrop，nththreeProcesswithimmediatelyenters——measuredthreepersonsamewhen"holdlock"。
   presentatlockinnercontainwith `{pid, host, token, at}`：withmachine pid activewearingthenabsolutenot cleanup（Linux previousagainuse `/proc/<pid>` Ofstartwhencarverecognizeother pid repeatuse）；release validates token，not deleteotherpersonOflock。
2. **crashremnantkeeplock + retrybudget < staleMs → save silentlyskippass，Toolsstillreportsuccess**。Oldlogic 3 timesretry ≈ 8.3s，permanentlyenoughnot to staleMs=10s；failsonly `console.error`，Toolsaccording tosamplereturns "Saved …"（measured `insights.json` rootthisno generated）。
   presentatsamemachinedead pid Oflock**immediatelyrecycle**；`save()` / `GlobalStore.commit()` Returnfailsandset `lastSaveOk` / `lastCommitOk`，but**Defaultsilently**——MemoryWriteisidempotentOf、failsbecomethislow，endendandreturnrepeatinhintalreadyviaenoughmultiple。**correctlypropertynot relyretry**：writepathDefaultsyncwaitlockmostmultiple **15s**（otheroneProcessOfwritethroughconstantonlymssecondlevel）；stillfailsonlyintoenterafterplatformretry，andandProcessexit / PluginUnloadwhenstillhaveOncesync flush（`src/util/flush.js`）——useuserEndtowordsthenwillclose dsh，not willwait 20s Ofretry。needneedqueuequerywhenset `DSH_PROJECT_MEMORY_DEBUG=1` onlyhitprintoneRow（everyitems store everyProcesssingle）。
3. **crossProcessdeletebyrevive**。A LoadafterholdhaveOldsnapshot，B `forget` persistence，A nextonetime save put"disknonebutmemoryhave"whenbecome"thisgroundAdded"writereturn——"genuinelydelete、noundo"Ofpromiseinvalidate（Tasksame shape；global layersame shape）。
   presentatmergedrulethenis：diskmissingOfentryonly**thisProcessnewbuild**Ofonlyaddswrite，nothenviewfortosidedeleted、fromMemoryindiscarddrop。smoothwithfixdroponemoredirectlyOfchangebody：`tasks` mergedfromnot clean `_deletedTaskIds`，deletetaskwillat**withonetime save in**byownjustreadOfdiskdeputythiswritereturncome。

### Added：putusemethoddobecomehost skill

`skills/project-memory/`：`SKILL.md`（uniquefactsource，frontmatter mentionprovide name / description，Registerwhenstripdrop）+ `scripts/pm-digest.mjs`（zeroDependenciesbodycheck：store largesmall、insight / taskcalculatecount、trigger overwrite、bindingnumber）。`apply()` use `ctx.inject(['skills'], …)` Register，`resourceBase` pointtowardpackageinnerdirectory；no `skills` ServiceOfHostsilentlyskippass。`package.json files` add `skills`。

### performance：Windows / NTFS previouslargeamountsmallfile（not  OOM，butwillby"everytimes save Offileoperateworkcount"dragslow）

**measured**：withonecopy 400 itemssmallfile，`WSL hang /mnt/c`（9p，NTFS Of**sadview**proxy）and ext4 toaccording to：

| pointmark | Fixbefore | Fixafter |
|---|---|---|
| firsttimesindex 400 file | 11.4 s（28.4 ms/file） | 8.2–9.5 s（20–24 ms/file） |
| Singlefile"change → lazyindex" p50 | 178 ms | 46 ms（−74%） |
| sameprevious，ext4 | 1 ms | 1 ms |
| `findProjectRoot`（everytimeslazyindexalluses） | 119 ms | 14 ms |
| watch to 400 filedo stat | 843 ms，event loopbybyhold 834 ms | 74 ms，mostlargecardpause 1 ms |
| 3k / 10k smallFilesindexpeakvalue RSS | — | 83–85 MB / 112 MB |

**changedwhat**：

- `findProjectRoot`：everylayerancestorfirstfrom"11 items marker × 2 Groupmarkrecordeachdoes a `existsSync`"changebecome**single readdir + onetriptowardprevioustimeshistory**（VCS stilltakes priorityat PROJECT；`a marker above the cwd still wins` OfContractby root-guards 87 itemsguardhold）。
- everytimes save Inno needneedOffileoperatework：`shards/` Of `.tmp` clearscan 60 s single（store rootdirectorystilleverytimesscan，crashremnantkeepimmediatelyreceive）；`.gitIgnore` storeatpropertyonlyquerysingle；store / shards directory mkdir onlyatfirsttimeExecute；shard/assistfileOforiginalitemwritenot againeverytimes mkdir（directorybyexternalpartdeletedropwhenby ENOENT addsbuildretry）。
- `writeJsonAtomic`：`EPERM` / `EBUSY` / `EACCES` retry 3 time（Windows previousantivirussoftpieceandSearchindexdevicewillinstantwhenoccupyuse rename target）。
- watch poll：sync `statSync` loopchangebecome `fs/promises.stat` + 16 concurrency。**thisis"card"Ofmaincause**——syncloopwouldwholeitems dsh event loopbyhold（400 file 843 ms；12k Filesbycompareexampleisfewtensecond），asyncaftermainThreadonlywait I/O。
- Added `npm run bench:edits`（`scripts/bench-edits.mjs`）：arbitrarydirectoryrunfirsttimesindex + M timeSingleFilesupdate，report p50/p90/peakvalue RSS。Windows nativeplease `--dir C:\Temp\xxx` amountrealcountchar；previoussurfaceOf 9p countcharispreviousboundary。

**OOM**：largeamountsmallfilenot is OOM surface（3k filepeakvalue ~85 MB、10k ~112 MB，lineproperty ~3 MB/1k file）。OOM surfacestillis**Singleitemslargefile**（`maxFileSizeMb: 10` → mostbad +300 MB RSS）and PDF firsttimesresolvedOf ~175 MB bottomseat，See README「SingleFilesmemorybudget」。

**no do**：shardhitpackage（stillisonefileone shard：12k Filesat NTFS previousthenis 12k items 4 KB block + 12k time write+rename，This isnextonearchivestructurepropertyoptimize）；watch everyroundstillusesync `git ls-files` itemProcess。

### Fix：nonlatintextchar（Russian / westiner）retrievefullyinvalidate（issue #9）

**symptomstate**：wholesentencerussiantextquerycutnot outany token → candidatecollectconstfor 0，hintchanneland `query_memory` forevernot hit；russiantextentryimmediatelymakeintodone store neithercanretrieve、not refanddedup。thresholdvaluehowwhattuneallno use，becausegatebeforesurfacenoioenter。

**rootcause**：`tokenizeRaw` only recognizes `[a-z0-9_]+` and CJK，westineratloopinnot producegenerate token——"isnot isword"bybinddeadbecomedone"isnot isthistwokindbookwritesystem"。

**changemethod**：

- `src/util/ru.js`（new）：cutword + RussianvirtualwordTable + **Snowball Russian worddry**。worddryispersentenceportreftestimplement，anduse snowballstemmer 3.1.1 dodone 8,354 itemswordshape（contains 6,000 itemswithmachineword）Ofperwordconsistentpropertytoaccording to。≤3 Charsnot worddry（nothen `ИИ → и`）。
- `tokenizeRaw` connectenterwestinerbranch；**latinand CJK Ofiooutperbyteunchanged**（oldthresholdvaluenot atthistimerepeatmarkfix）。
- gatebytextcharsystemdividedispatch：`gatedQueryText` no longerput 2 charmotherrussiantextwhen"shortlatinnoise"；`isIntentWord` / `matchIntent` switch to using Unicode wordedgeboundary（`город` no longerhit `городской`），longdegreethreshold ≥3。
- Indexmigrate：`TOKENIZER_VERSION = 2` + doc entry `termsVersion`。Old store Of doc `terms` will**singlepropertyreturnfill**（innercontainhashnotchangealsorepeatextract），OtherwiseOldIndexinrussiantextpermanentlypatchnot previous。
- leanvec `0.2.0`（optionalDependency syncto `^0.2.0`）：wordTable**puretraceadd** 8,000 itemswestinerRow（77.0 → 84.8 MiB），andfixdone"onlyremainingwordedgeboundary `▁` whenstillreturnstowardamount"Ofmissingtrap——notoverwritetextcharpresentatReturn `null`，no longeroutpresent"arbitrarytwoItemswithScripttextcharcosineconstfor 1.0"intowhilebytowardamountdeduperroroverwrite。withVersionputembedenterTablechangebecome**byRowlazyload**：towardamountlayerresidentMemoryfromagree 126 MB reduced toagree 41 MB，loadconsumewhen 119 → 46 ms（`src/vector-index.js` pass 8 MB RowcacheandatreplaceModelwhen `close()` Old fd）。

**upgradenoteintent**：

- upgradeafterfirsttimesindex/patrolcheckwillpairOld doc itemsitemdoes a `terms` repeatextract（singleproperty CPU sharppeak，fileinnercontainunchanged）；Chinese / englishtextOfretrievedividenumberandRowforunchanged。
- russiantextitemsitemfromthisrefanddedup（`dedupOverlap` iswithoneputsizeitem）。ifold store inaccumulatedonemultipleItemswithmeaningrussiantextstrokerecord，upgradeaftermaybymerged/hint——thisisfixgoodOfTablepresent，notnew bug。
- notoverwriteOftextchar（greek / hebrewcome / apullb / thaitext）stillispurewordmethod，towardamountlayertoitpluralreturns `null`（clearsuredowngrade，not guess）。
- **releaseorder**：leanvec `0.2.0` mustfirstatthisversionrelease。thisversionput optionalDependency mentionto `^0.2.0`，ifEnvironmentinstillis `0.1.0`，russiantexttitlewillbyEncodebecomewithoneconstantamounttowardamount，towardamountdedupmayerroroverwrite（positiveis 0.2.0 fixdropOfmissingtrap）；wordmethodretrieveunaffected byaffect。

## 0.6.5 (2026-10-24)

**upgradenoteintent**：`allowUnsafeRoots: true` Ofworkusesurfacecompare 0.6.4 large。Previouslyitonlyputopen**explicit**Toolscalland `autoIndexOnFirstUse`，lazyindex、sessionlogand TaskBridge immediatelymakeopenwearingalsobeginendnot move；presentatitputopeninnersetlistOf**all**rootjudgeentry point，thisthreeitemschainpathwillatputRowOfdirectoryInbuild store、writelog。onlythinkputopencertainitemsdirectorywhenuse `roots.allow`（precisesureMatch，not affect `deny` / `exclude`）；homedirectory、systemdirectorysuch asnonmustneedstillbuilddiscusskeephold `false`。

### Added：canconfigOfitemsitemrootlist（issue #8）

**background**：whichsomedirectorycanwhenitemsitemrootPreviouslyishardEncodeOf——filesystemroot、homedirectory、temporarywhendirectoryandsystem/packagemanagereasondevicebeforesuffix。uniqueOfKnob `allowUnsafeRoots: true` iswholebodyswitch：alreadycannotonlyputopenonedirectory，alsocannotonlymultipleexcludeonedirectory。

**changemethod**：`Config` Added `roots`，threeGroupallsupports `~` / `~/...`；nonabsolutetopathIgnoreandat stderr alertsingle（mutualtopathwillbyhostmain cwd solverelease，not canpretest）；Windows nextlargesmallwritenot sensitive。

- `roots.allow`：immediatelymakehitinnersetlistalsoallowworkroot，**precisesureMatch**；filesystemrootnot atthisColumn。
- `roots.deny`：thisdirectorycannotwhenroot，**precisesureMatch**；itemdirectorystillcaneachbecomeroot。
- `roots.exclude`：thistreeitemtreeinOffileonerulenot intoindex，**pathedgeboundarybeforesuffixMatch**（containsitemdirectory）；neitherwillatitemtreeinpushoutnewroot。

takes prioritylevel `exclude` > `deny` > `allow` > innersetlist。`allowUnsafeRoots: true` keepkeepforCompatibleswitch，onlyworkuseatinnersetlist、`deny` / `exclude` stillthentakes priority——itOfworkusesurfacechangesSeeprevioussurfaceOfupgradenoteintent。

**effectivesurface**：judgeconsolidated to `util/fs.js` Of `compileRootPolicy()` / `rootRejection()`，withnextentrysharedwithoneconclusion——explicitToolstuneuse（`index_repo` / `index_doc` / `remember` / `query_memory` / `stats` / TaskTools）、lazyindex、watch poll、Sessionlog、TaskBridge。`listProjectFiles()` Of walk and git twoItemsbranchallshoulduse `roots.exclude`；parentrootOfcompletewholescanwillskippassbyexcludeitemtree，andcleardropbeforeIndexpassOfentry。

**selfheal**：Added `deny` / `exclude` after，alreadyvialogrecordat `watch.json` inrootwillatdowntimestartwhenselfmoveremove，not needneedmanualdelete。rejectstextcasewilldescriptionhitOfrulethen，andpointoutneedchangeOffield（`- id: project-memory` Of `config:` next）。

## 0.6.4 (2026-10-23)

**0.6.3 afterwardsOfreceiveport**：11 itemscommitfullpartisFixandInternalwholereason，noneAddedTools、nonedeleteConfigitems。useusercanfeelingtoOfchangescentralizeatthreeplace——corpusStartfollow `.gitIgnore`、fewitems"setbecome 0 thistheClose"OfKnobgenuinelyOfclosedone、panelInchangeoneStepsno longerwholecopyreturnwrite。**upgradebeforepleasereadnthoneItemsand「towardamountlayer」that**。

### fixchange：indexcorpuschangeuses git clearSingle，`.gitIgnore` andembedsetrulethengenerateeffect

**issue**：`walkDir` ispurefilesystemtimeshistory，`.gitIgnore` InwritewearingOfBuildartifact、Internaldocument、privatestrokerecordoneruleintocorpus——useuser `index_repo` afterwardsonlydetects"thiseastwestnot thebyrecordhold"。

**changemethod**：

- Added `listProjectFiles()`：git worktreeuses `git ls-files -z --cached --others --exclude-standard`（alreadytraceFiles + notbyIgnoreOfnottraceFiles），embedset `.gitIgnore` alsogenerateeffect；non git directoryfallback `walkDir`（Ignorerulethennot effective，andOldversionconsistent）；afterwardsagainstack `DEFAULT_IGNORE` segmentnameand `maxScanFiles` / `maxScanDepth` previouslimit。
- itemModuleonlywith gitlink outpresent，`statSync().isFile()` forfakedirectlydiscarded；alreadydeletebutnottempstoreOfpathneitherwillcausethisrepeatactive。
- 「readimmediatelyindex」toSingleitemsFilesuse `git check-Ignore -q` judgesingle；explicit `index_doc` unaffected bythislimit。
- scanbytruncated（`capped`）whenaccording toOld**not clean**notSeefile：no scanto ≠ bydeletedone。

**upgradenoteintent**：old store inBeforefrombyIgnorepathindexintocomeOffile、AnditemModuleininnercontain，willatupgradelevelafternthsingle**completewhole**indextimeincludes `removed` anddeletedrop——thatisderiveindex，putfilerepeatnewacceptentertraceOrexplicit `index_doc` immediatelycanrebuild。`index_repo` Ofreportwordingalsofrom `code symbols updated` to `code files updated`。

### Fix：twoProcesssamewhenwritewithonecopy store willmutualmutualoverwrite

**issue**：`save()` Of"read—change—write"nonecross-processkeepprotect，afterwriteOfonesidewholesegmentoverwritefirstwriteOfoneside：`insights.json` / `tasks.json` / `binding.json` Ofchangedirectlydiscard。shardcollisioncartimeOldimplementstillwill"skippasswritebutmemorywithforwritedone"，ProcessinnerandDisklongphasedividecross。

**changemethod**：

- `acquireDirLock()`：at store directorynextuse `openSync('wx')` originalitembuild `.write.lock` andwrite pid；2 secondinnerevery 10 ms Retrysingle，lockFiles mtime exceeds 10 secondjudgefor stale directlydelete；takenot reachlockthen**keepkeepdirtystate**、100 ms intervalmostmultiplethentry 3 time，onlywarnonetime，whilenot isletToolscallfails。
- lockinnerfirst `_mergeAuxFromDisk()`：`insights` / `tasks` / `binding` / watchlist by `updatedAt`（Taskuse `updatedAt || lastActiveAt`）takecomparenewOfoneside，flatbureautakelocal；thisgrounddeleteusetombstonecollectcombinepreventrevive；watchlist takeandcollectreducetombstone。
- shardrushbreakthroughwith"Loadwhen sha"forbaseline：disk sha alreadynot isbaselineneitheristhistimeswrite → by `indexedAt` receivecollect（thisgroundupdateruleoverwrite，Diskupdaterulereadreturnmemory），andonlyhintsingle。
- cacheperoutbeforefirst `hasDirty()` then `save()`：delayedwrite diskafterwards，LRU peroutcannotputstillno  flush Oftaskhotpointdirectlythrowdrop。

**cost**：retryconsumeexhaust、orProcessat flush beforeexit，stillmaydiscarddropthisreturncombinestillnot persistedOfhotcalculatecount（bodyWritewithsampleDependenciesthistime flush）。

### Fix：experiencelayerandinsight layereachuseonesethitdividedevice，`save_lesson` writeoutOfentryconst 0 divide

**issue**：`save_lesson` writeoutOf experience entrynone `problem` / `solution`，andOld `rankExperienceScored` concatgive BM25 Ofdocsisthreecharsurfaceamount `undefined` → theItemsitem**const 0 divide**；insightbucketalsoby kind excludedone experience，atistwoitemscallreturnpathsamewhenbreakdrop：itemsitematLibraryin，querynot to，`query_memory` stillwillprintout `Problem: undefined`。withoneplacestillhavetwoconnectwithissue：onlygive `pattern` Of lesson，`vectorText` only recognizes title/problem/body，emptystringmake `vectorNear` returns null，0.9 automaticallycoverand 0.7 Near-neighbor hintwholebodyinvalidate；onlygive `choice` Of Decision，titlefallbecome `(untitled)`。shadowitemlogIn `rel` Ofdivideitemis BM25 divide、dividemotherhoweverismergecombine top，measuredcanto 5.925。

**changemethod**：experiencelayerswitch to usinginsight layerwithone `insightToEntry` + `rankEntriesMergedScored`，hitafteruse `byId` replacereturnoriginalentry，`rankExperience(Scored)` delete；`normalizeInsight` Oftitlechainadds `choice`；`vectorText` usewithoneitemschain（title → pattern → problem → choice → topic → body）andscreenshot 200 Chars；shadowitemrecordAdded `lexTop`，`rel = wordmethoddivide / lexTop`，genuinelyrealsortedcriteriastillusemergecombinedivide；renderingside problem→title、solution→fix→choice→body fallback。

**affect**：experience restorecanrecall（shortlanguageadddivide、withmeaningwordexpandalleffective），no longerioout `undefined`。shadowitem `rel` from"canwithlargeat 1"changebecome"≤ 1"——byOldcarvedegreedopassOfofflinereplayneedneedrepeatmarkfix。

### Fix：mutualclosepropertygatebywhole recordclosedrop；missingtowardamountdivideOfitemsitembythisroundequalValueadds

**issue**：`matchedFloor` OfOldsignnamewith `hasVector`，onlyneed `Boolean(rerank)` forgenuinelythenwhole recordchannelno longerfilter。atis"installdone `leanvec` butthisroundgivenot outcosine"（queryEncodefails、`embed` throwdifferentconstant、returnsempty Map）when，Singleslicesegmentthen 3.13 divideOfthatkindweakhitfullleakintocome——commentpromiseOf"perfieldfall backpurewordmethod"fromcomeno becomestandpass。otheronehead，missingtowardamountdivideOfitemsitemby `score = rel` sorted，equivalentathidestyleaddedone `α·0.5`；genuinelyreal store in 7381 tocosineOfMediannumberonly 0.28，query→titleOf top-1 multipleat 0.51–0.63，atis"lowcosine"entryreversewhileby"fullynotowardamount"Ofcompresshold。

**changemethod**：`matchedFloor(scored, queries)` godrop `hasVector`，changejudge `typeof r.vector === 'number' || (r.matched ?? 0) >= need`（`need = min(2, querywordcount)`）；orderto mergecombine → perItemsgate → truncated `limit`，experiencelayerandinsight layerwithseq；oneitemscosineallnonewhen `fuseVectorHits` originalsamplereturnsnotnormalizetransformOf `scored`，gatetofullbodyeffective；missingdivideby `neutral = this roundalreadyhavecosineOfequalvalue` adds：`score = (1-α)·rel + α·(v ?? neutral)`。

**affect**：towardamountlayeropenwearingbutpartdivideitemsitemnodividewhen，thistwolayerSingleroundmay**fewat** `limit` items（OldRowforiswhole recordchannelnot filter）；totalEncodefailstimeandpurewordmethodperfieldConsistent；lowcosineentrynot thenbynodivideentryreverseexceed。

### Fix：`vectorAlpha: 0` connectwithclosedropwritededup，`autoMergeCos` / `hintCos: 0` Ofsemanticreversedone

**issue**（fourallis"withforownclosedone、itsrealfullopenorfullclose"）：

- `forget` onlydeleteentry，`vectors.json` inthatRow 256 maintainequalvaluepooltransformstillat——"genuinelydelete"namenot deputyreal，nextitemsProcessstillwoulditrepeatusereturncome。
- writesideOfdeduprepeatusedonerecallsideOfreshuffledevice，andafterperson `alpha === 0` directlyreturns null：`vectorAlpha: 0`（onlythinkclosereshuffle）willsilentlystopdrop 0.9 automaticallycoverand 0.7 Near-neighbor hint。
- `autoMergeCos: 0` / `hintCos: 0` atOldgenerationcodeinis `top1 >= 0` constgenuinely：set 0 waitat"everyItemswritealloverwriterecentoneitems / everytimesallgivehint"，whileset 0 exactlyiscloseitmostselfthenOfwritemethod。
- `vectorDir` typoand"not installed `leanvec`"atiooutpreviousmsnozoneother。

**changemethod**：

- Added `autoContext.vectorDedup`（Default `true`），writesidededupand `vectorAlpha` solvecouple；`createVectorCosine` independentat alpha。
- `autoMergeCos` / `hintCos` set 0 presentatis**close**（`!(cos > 0) → null`）。
- `forget` synccleartowardamountRow：memoryIndexsamewhendelete `usable` snapshotand `entryMap`（onlydeleteafterpersonwillbynexttimeshitdividerevive），disk `vectors.json` by stride rewrite；not Loadmodel，differentconstantswallow。
- `memory_stats` multipletwoRow：towardamountlayerstate（`off` / `re-rank alpha` / `write-dedup`）andIndexstatisticscalculate（rows / live / stale / KB / model / updated），`vectorDir` configerrorno longersilent。
- AddedExperimental `vectorItemMin` / `vectorSpeakMin`（absolutetocosinegate，not setimmediatelyclose，notmarkfix）。

**affect**：`vectorAlpha: 0` onlyclosereshuffle，writededupDefaultstillopen（willLoadmodel）；`forget` afterwards `vectors.json` willshrinkRow、entrynot againrevive。`vectors.json` formatnotchange（version 1 + ids / hashes / blob）。

### Fix：selfmoveoverwriteOfabsolutetothresholdValueatdensecorpusinwillchangeerrorentry

**issue**：0.9 onlyto"whenbeforecorpus + whenbeforeModel"becomestand。corpusonemodelboardtransform（largeamountwithsentencestyleentry），poolinnerrecentneighborcosinewholebodyliftto 0.9 attachnear，0.9 thenwillgooverwrite**not with**Ofknowrecognize；replacemodel、replacetowardamountTablealsowillwholebodyflatmovesizedegree。whileselfmoveoverwriteisbreakbadpropertywrite——directlychangewritealreadyhaveentrybody，errormergedwaitatsilentlydiscardcountevidence。

**changemethod**：`vectorNear` smoothpathtiredcalculatelimitedcosineOf n / Σv / Σv²，returns `mu` / `sigma` / `n`；μ and σ **excludecandidateown**（`restN = n - 1`、`restSum = sum - top1`、`restSumSq = sumSq - top1²`，`restN > 1` onlycalculatetotalbodymarkstandarddiff）；`autoMergeTarget` Ofthresholdchangebecome `floor = max(autoMergeCos, mu + 3σ)`，stillrequesting `top1 - top2 >= autoMergeMargin`。`AUTO_MERGE_SIGMA = 3`：pool ≤300 whenwithmachinecollisionpreviousOfmostlargecosineagreeat μ+2.9σ。onlyreceivetightnot putwide——genuinelyreal store（122 items / 7381 to）mean 0.281、sd 0.104 → μ+3σ ≈ 0.59 < 0.9，Rowforunchanged。

**affect**：densecorpusin 0.92 no longerselfmoveoverwrite（rathercanmultiplestoreoneitems，not changeerroroneitems）；sparsesparseandmidwaitdensedegreepoolperfieldunchanged，`hintCos` Of 0.7 hintwithunaffected byaffect。

### Fix：`query_memory` Ofdividesectionbyfixedorder，mostmutualcloseOfconstantconstantfallatmostafter

**issue**：resultbyhardcodedOfdividesectionorderconcat（Memory → Insights → Experience），dividesectionInternalhavesorted、dividesectionofintervalno。mostmutualcloseOfthatfallatnththreesectionwhen，bybeforesurfacefewsectionOfweakresultsqueezeto 4k Charsafterwards——dividecountclearclearisitmosthigh。

**changemethod**：everyitemsdividesectiontakeone `bestHint`（mostgoodentryOf `rel × layerfirstverify`：insight 1.15、doc/symbol 1.0、experience 0.9，and `recallItems` Of `flat.hint` withportpath），byitlowerseqqueuesegmentafteragainconcatioout；stablesorted，withdividekeeporiginalseq。onlydecidesegmentfallfirstafter，not refandhitdivide、not changeanyItemsitemownOf `score`。

**affect**：withonequeryOfiooutdividesectionorderwillchange（doc-only querystill Memory atbefore）；entrydividecount、countamountand token totalamountunchanged。

### Fix：symbolOfoneRowdeclarepersistencedonehowevernot refandretrieve

**issue**：symbolentrystoredone `text`（signname / reload / typebody），but `weightedFieldText` onlyconcat title、keywords、summary、terms——atis"whichsomefunccountreceive union type""whoreturns `Promise<void>`"suchonlycanfromsignnameanswerOfissue，retrievesidefullylooknot to。smoothwithfixdrop `query_memory` InsymboltitlemissinglosewheniooutOf `- undefined`。

**changemethod**：`weightedFieldText` andenter `entry.text`（onlypersistencenot retrievewaitatwhitestore）；renderingsideuse `text || title` fallback。symbolstilliseveryitemsoneRow、not Addedfield，persistencebodyaccumulateunchanged；titlestillkeepkeep 5 timesweight，namecharhitnot willbysignnamecoverpass。

**affect**：withrefcount、returnstypeortypebodyOfquerycanhitsymbol；`query_memory` OfsymbolsegmentwilldisplayoneRowdeclare。

### fixchange：Tools schema compresstoagree 5.4k Chars，andadddonebudgetguard

**issue**：Toolsdescriptionandrefcount schema everytimesrequestall mustwithupnexttextwithprevious，isfixedbecomethis；0.6.x duringitperItemsbloattoagree 9100 Chars。

**changemethod**：12 itemsToolsOfdescriptionreceivecollectbecomeonesentence、Parameterexplainsgodroprepeatrepeatsemantic（`enum` / `required` keepkeep），`index_repo` / `query_memory` / `save_lesson` waitperitemsrewrite；Added `test/tool-schema-size.test.mjs`，put"description + refcount schema"Oftotallongpinat 5600 Charswithinner（whenbefore **5367** Chars / 12 itemsTools，containsToolsnameagree 5493）。

**affect**：everyroundfixedopeneliminateloweragree 43%；ToolsRowforandrefcountContractunchanged。

### wholereason：logWritedevicenormalize、global store singleton、`steps` acceptenterKeychecktest

- shadowitemlogandMain logcommonuseonecopyConfignormalize（`cfgSideLog()`：Default on、only recognizesexplicit `false`、illegalpreviouslimitfall backDefaultvalue）andonewritedevice；twopersononlyremainingfilenameandDefaultpreviouslimitnot with（Main log 256 KB、shadowitem 512 KB，eachkeepOne generation `.1`）。logname、field、roundturnRowforfullunchanged。
- `GlobalStore` byFilespathrepeatuserealexample（and project store Of `storeCache` withsemantic）：TwoTools / sessionhand overerrorreadwritewithonecopy `global.json`，not againafterwriteoverwritefirstwrite。
- vectorcacheOfKeyaddpreviousModelfingerprint；taskbridge Ofsession Map changebecomeBoundedandat `disposed` whenCleanup。
- `remember` Of `source_file` uses `normalizeCitationFiles()`：itemsitemexternalOfpathdiscardedandreported，no longerputarbitraryabsolutetopathwriteintoMemory。
- `containsSecretFields` OfDefaultfieldaddprevious `steps`：flowprocessclassitemsitemPreviouslyonlyquerybeforeeightitemsfield，`steps` countGroupinKey / token formescapepasschecktest。
- `index_repo` transparentpass `allowUnsafe`，anditsitToolspairexcludelistOfHandlekeepholdconsistent。

### Fix：panelchangeoneStepsneedreturnwritefull steps；draftwillpollution project/global；cutpageputcommandwriteintosession

**issue**（thisbatchOfsymptomstateallat"looknot SeeOfwriteputlarge"previous）：

- changeoneStepsstatethen `todos` returnwritefull `steps`：twoActionconcurrencytimemutualmutualoverwrite，StepscountonemultiplestillwithpreviouswholeitemscountGroup。
- reflectiondraft（`draft` / `source: reflect`）refand project/global Ofselfmovemergedandselfmovepromote——LLM draftcanchangewritemanualwriteknowrecognize。
- everycutOnceMemorypagethensend `/tasks insight list`，sessionInHeaponestringcommandnode，historybythissomenoiseoccupyfull。
- FilesToolseverytimestuneusewritesingle `tasks.json`；dragevery `mousemove` writesingle localStorage，smallwindowportnextcardstillcanbydragoutviewport；"editmid"OfRownot intodedupfingerprint，writeFilesafterModelonestraightseeOldOffileColumnTable。
- archiveafter `binding.json` stillpointwearingthatitemstask；`_pruneBindings` encountertodeformed JSON directlythrow error。

**changemethod**：

- Addedthreeoriginalitemitemcommand `/tasks step <i> <status>`、`/tasks step-text <i> <json>`、`/tasks step-move <from> <to>`（fallpointbyServiceendbydragsemanticcalculate），RPC receiveinto `src/client/commands.ts`（15 second AbortController、envelopeandErrornormalize）；dragonlyintolocal state，`mouseup` onlywrite UI store，position clamp atviewportinner；cardsliceheadfrom `button` changebecome `div[role=button]` andaddsKeydiskHandle。
- draftor `source: reflect` Ofentryskippass project/global mergedandcrosstaskpromote；crosstaskpoolFilter draft；expliciteditimmediatelyturnpositive（nochangetransformalsocalculatesurerecognize）。
- cutpagehit 30 secondcache（Key `session|root|scope|boundTaskId`，replaceitemsitem、replacebindallwillinvalidate），listtypecommandnodeno longerrender；panelonlyatOpen / cutreturntaskpagewhenpatchcountevidence。
- filehotpointdelaypersistence（`commit(..., { save: false })`），`turn/end` and `session/disposed` unified flush；cacheperoutbeforefirstpersistence。
- archiveand `load()` whenCleanupbinding；`_pruneBindings` addshapedefense。

**affect**：cutpagenot againatpairwordsinkeepRow；replaceitemsitem / replacebindtasknot stringlist；`tasks.json` writefreqtimeclearshownextlower。**alreadyhavedraftno longerselfmovepromote**，needneedexplicitsurerecognizeonlyenters project/global。

### wholereason：showexampleanddocumentinspecialnamemidpropertytransform

README duallanguageand CHANGELOG intoolbodyFrameworkname、hardpieceandmachinedeviceinfo、InternalFilesnamereplacebecomemidpropertywritemethod；TestcliptoolinOfInternalFilesnamechangebecome `notes.md` suchoccupypos。zeroRunwhenRowforchanges。

## 0.6.3 (2026-10-20)

### Added：deleteleave trace——`forget` stilltruedelete，butrecent 5 itemscanfrom `deleted.json` findreturn

**issue**：deleteis**not canreverse**Of，while `forget` OfcloseKeywordchannelismodelblurMatch——criteriathisbodyno error（querysideoverwriterateisOldexperiencelayerOfalreadyfixportpath），butonetimepassed wrongwordthenissinglenonetracesOfpermanentdelete：measured `forget 'x'` singledeletedrop 9 items global Memory（genuinelyrealthingtherefore，9 itemsalreadybyoriginal id + originalbegin `save_lesson` ParameterfromSessionlogRestore）。

**changemethod**（keephold"genuinelydelete、noundo"semanticunchanged，onlycanrestoreproperty）：

- `removeMemory` attruepositiveremovebefore，put**immediatelywillbydeleteOfcompletewhole recorditem**（body、field、`home`，task levelwith `taskId`）traceaddintothelayer store withdirectoryOf `deleted.json`：itemsitem / tasklevelfall `<root>/.dsh-project-memory/`，global levelfall global Fileswithdirectory。rollmovekeepkeeprecent **5** items（`DELETED_KEEP`），mostnewatbefore。
- leave traceis**bypass**：writefailsonlydiscardleave trace，absolutenot letdeletethisbodyfails；`recordDeleted()` withsampleprovidepanelOf `/tasks insight delete` threebranchrepeatuse（paneldeleteOfcan alsofindreturn）。
- `forget` OfDeletereportedendtaildirectlygiveoutleave tracefileOf**genuinelyrealpath**（descriptioninstaticsaynot clearitemsitemdirectoryatwhich，pathwith `memoryDir`/session rootchangetransform），andexplains"readit、repeatnewstoresingleimmediatelycanrestore"。**not AddedCommand**：model/personowngoreadthatitemsfile。
- cost：diskpreviousmultipleonecopymostmultiple 5 ItemsbodyOfdeputythis。not needneedrestoreabilityOfcanwithdeletefile，deletedonenextOncedeletewillrepeatnewbuild。

### Fix：readpathpassed wrong `root` willatotherplacecreatedirectoryandEmpty store

`query_memory` / `memory_stats` PreviouslyonlydoSecurityvalidates、not verifyrootstoreat。OptionalOftowardamountlayer（`leanvec`）atEmpty store previouswill fall `vectors.json`，atis**concatwriteerrorOf root willatarbitrarycanwritepositionbuildout `<root>/.dsh-project-memory`**，reportedbutis "No memory matches"——looks like"thisitemsitemnoneMemory"。two placesadds `assertIndexRoot`（and `index_repo` / `watch_repo` / `forget` / `save_lesson` / TaskToolssameguardrail），andaddcrossToolsreturnreturn：not storeatrootonerulerejectand**not producegenerateanydirectory**。

### Fix：containamountpruningwillarchive"stillbysessionbind"Oftask，putsingleSessionsplitbecometwoitemsrecord

`pruneTasks()` by `lastActiveAt` oneknifecut，onelongphasehangwearingOfbindingTaskwillbyupdateOftasksqueezebecomemostOldandsilentarchive；sessionreturncomewrite todo when taskbridge by"archive＝Stopsync"Handle，atis**otherbuildoneItemsnewTask**——withonesessionOfhistorybysilentlysplit open，originalentrybecomearchiveorphan。pruningpresentatskippassstillbyanySessionbindingOftask（addstartcomeOfhistorymorevaluemoney：previouslimitonlyisstartsendstyle，while"otherputpositiveatdoOfTaskfromfootbottomnextextractuses"iscorrectlyproperty）。thinkgenuinelypositivestopdroponetask，firstunbindOrexplicitarchive。

### Fix：cross-tabTaskbroadcastnot distinguishitemsitem

`BroadcastChannel` nameisfixedOf（withsourceall dsh pagesurfacecommonuse），messagebodyonlywithtasknumberGroup：at A itemsitempointonenextbrushnew，B itemsitemOfpanelthenbystickprevious A OftaskColumnTable（whileitkeepkeepownOf `boundTaskId`，Tablepresentfor"bindingdo notnamediscarddone"）。`/tasks` payloadAdded `root`，broadcastbyitemsitemrootworkusedomainFilter（norootorthispageunknownrootonerulenot accept），judgereceiveintozeroDependenciespurefunccountModule `src/client/task-scope.js` withconvenientSingletest。

### Fix：open/switchpanelwilltowardssessionhistoryInwrite `todo/write`

panel `refresh()` at"new boundId andMemoryinnot with"whenwillpatchsingle `/tasks switch`。thatismultipleremainderOf：host todo clearSingleis `sessionProjections` Of `todos` Singleelement（by `todo/write` fold），Restart/replaceTagpageallwillfromlogrebuild；while switch will `session.append('todo/write')`，waitat"lookoneeyepanel"thenwritesingleSessionhistory、smoothwithbrushnewTaskOf `lastActiveAt`。bindingActionallhaveclearsureentry point（`select_task` / `/tasks switch` / panelbybutton），eachby `adoptStepsToSession` pushclearSingle，not needneedpatrolcheckstyleaddswrite。

### Added：Testkeeptruegate——Testmustrunat lockfile declareOfhostVersionprevious

0.6.2 declare devDependencies upgraded to `0.2.1-rc.2`，but `node_modules` instillis `0.2.0-rc.2`（and `cordis` 4.0.4 not fullsufficientfour client packageOf `~4.0.5` peer）——whenwhenOf"fullgreen"and"alreadyadaptconfignewhostmain"allbuildstandatnot MatchOfDependenciesup。`host-contract` Addedcanjudgecheck：everyitems `@deepseek-ai/*` devDependency Of**realboundaryInstallVersionmustwaitat lockfile Version**（not waitthenreport"firstrun npm ci"andColumnoutdiffdifferent），andvalidates client Packageto `cordis` Of peer zoneintervalbyrealboundaryInstallVersionfullsufficient。

### Fix：`2>/dev/null`、`2>&1` bywhenbecome"writetarget"，makereadcommanderrorTrigger `when.writes`

`ops.js` Ofwritecriteriain，repeatfixtowardonesupportis `>>?\s*\S`——itput**discardedioout**alsocalculatebecomewritefile。measured `ls .agents 2>/dev/null | head` extractout `targets=['.agents']`、`cat package.json 2>&1` extractout `['package.json']`，while `ops.targets` positiveis `when.writes` OfMatchsurface：Columndirectory / lookfilewillerrorTriggeroneitems `writes:['package.json']` Oflesson。presentat `>` / `>>` / `2>` afterwardsis `&`（merged fd）or `/dev/null`（discarded）whennot calculatewrite，`> file`、`2> file`、`1>> file` according toOldcalculate。

## 0.6.2 (2026-10-17)

### Compatible：dsh 0.2.1-rc.2

- **Dev dependenciesalignednewhost**：`@deepseek-ai/dsh-tools` / `dsh-llm` / four client Packagefrom `0.2.0-rc.2` upgraded to `0.2.1-rc.2`，`package-lock.json` repeatnewgeneratebecome；`client/client.js` by 0.2.1 Of seed Modulerebuild。
- **adds `dsh.engines.dsh` declare**：0.2.1 startPluginCompatiblepropertycheckfirstread `engines.dsh`，onlymissingsavewhenonlyreturnfallto `peerDependencies` in `@deepseek-ai/dsh-*` range。thisInwriteOfisPluginthiscomesupportsOfzoneinterval（0.0.1-rc.1 start、0.3.0-0 before），and peer rangekeepholdconsistent。
- **0.2.1 Ofbreakbadpropertychangeperitemscoreto**：client primitives delete `projectUserText` / `UserTextReferences`（this pluginnotmakeuse）；`tool-presentation` Of `both` modelstylebydelete（this pluginnotdeclare）；slots onlyAdded `inline` / `keyed` Optionalfield（increaseamountCompatible）；`session.header.cwd` no longeriswhenbeforeExecutedirectory，takevaluealreadyreceiveportto `workingDirectory` Service（0.6.1 start）。
- **verify**：atdrynetOf 0.2.1 profile Inuse `dsh plugin add <tarball>` InstallhitPackageartifacts，configcanGroupinstall、Plugincanstimulateactive，no `ERR_MODULE_NOT_FOUND`；thisrepoLibrary `npm run typecheck`、`npm test` fullgreen。

> noteintent：0.2.1 rejects `webserver.host` throughconfiggroundaddress（`0.0.0.0` / `::`），Old profile needchangebecometoolbodygroundaddress（such as `127.0.0.1`），nothendesksurfaceendstartfailsafterwillrepeatset profile Of bundle list。

### Fix：0.6.1 newgenerationcoderefenterOfthreeplacereturnreturn（emptyrootdeputyworkuse / replayexceedpreviouslimit / Schema leakdeclare）

- **`store.load()` repeatnewchangebecome"emptyrootzerodeputyworkuse"**：statisticsoneStorageput `experience.json` ImportOfearlyreturndeletedropdone（`_migrateExperienceToInsights` onlyjudge `migratedAt`），atis**no `insights.json`、alsononeOldexperience**Offullnewroot，only `load()` singlethenwill `mkdirSync` andwriteonecopyempty `insights.json`。`audit.js` Of `auditDirReady` rely"directoryalreadystoreat"allow、`auto-inject` rely `store.hasContent` decideneednot need `save()`——two placesgatesamewheninvalidafter，containdevicedirectorywillby `resolveProjectMemoryRoot()` whenbecomeitemsitemroot（issue #5 withclass）。changemethod：Importpersistencethatsupportrequesting `LegacyOnDisk || Legacy.length > 0`；OldFilesarchiveis**otheronesupport**、Singleuniquejudge `LegacyOnDisk`，threekindgenuinelyrealupgradeformallunaffected byaffect。
- **ActionafterOfreplaynot againexceedshostmainSinglepagepreviouslimit**：`reloadWindowRequest()` returns `limit = alreadyloadItemscount`（Clientcommentstillwritewearing"normalpermanentlygo PAGE_SIZE=30"），whilehostmain `INSIGHT_PAGE_MAX=200` is**silently**truncated；replayalsoisReplacestyle `setRows`，atisrollto 500 itemsagainpointarbitraryaction，listbyhitreturn 200 items。changemethod：Clientuse `HOST_PAGE_MAX=200` cliphold `limit`，payloadreportedOf `nextOffset` makesentinelcontinueput 200..N traceaddreturncome。`client/client.js` alreadysyncrebuild。`test/insight-paging.test.mjs` addoneitemshand overcrossassert，putClientconstantamountandhostmain `INSIGHT_PAGE_MAX` pinatonestart（browser bundle intonot doneServiceendModule，onlycanrelyTestpreventdrift）。
- **`insight.*` fourKnobaddsinto Schema**：`autoMergeCos` / `autoMergeMargin` / `hintCos` / `maxForgetMatches` at `cfgInsight` inRead、README and `types.js` alsowritedone，howeverno at `src/index.js` Of `Config` indeclare——and 0.5.8 give `autoContext` addsdeclareiswithoneclassissue：uses `cordis.patch.yml` configitplural，cancannotactivetogenerationcodetakedecideathostisnoby `additionalProperties: false` validates，butnodiscusswhichkind，documentand Schema alreadyviadiffer。Added `test/config-schema.test.mjs`：ordinary `cfgInsight()` willcalculateoutOfcountValueKeyallmustat `Config.insight` declare，and Schema DefaultvaluewaitatRunwhenfallbackvalue。

### fixchange：statisticsoneStorage——`experience.json` returnrest，experiencestrokerecordbecomefor `kind:'experience'` Of insight

**issue**：withonesummarythoughthavetwotruemutualsource——`experience.json` Service `remember`/`forget`/`query_memory`，`insights.json` inalsoliewearingonecopy `source:'migrate'` Of**shadowitemdeputythis**，rely `visibleInsights` inonespecialjudge（exclude `kind:'experience' && source:'migrate'`）onlynot toatat `## Insights` and `## Experience` ineachoutpresentsingle。write、delete、containamount、vectorindexeachmaintainoneset，positiveis"structurehavepointchaos"OfSource。previousoneversionput `forget` dobecomedonefulllayeroneset，butbottomnextstillthenistwosetStorage。

**changemethod**（insight isuniqueentity，`kind` onlyissemantic）：

- **`experience.json` lowerforsinglepropertyImportsource**：LoadwhenImport `insights.json`，Importsuccessimmediatelychangename `experience.json.migrated` onlyreadarchive（not delete，upgradeafterthinkpersonworkcomparetostillhaveoriginaltext）。archivethatoneStepsand"Import"**divideopenjudge**：0.5.x/0.6.x useuserOf `migratedAt` long agowritepreviousdone、Fileshoweverstillat，onlylook `migratedAt` OfwordsOldFilespermanentlyreceivenot uses。writediskfailsrulenot receivefile（rathercankeepwearing，neitherdiscardcountevidence）。
- **deletedropOldlayer API**：`addExperience` / `findSupersede` / `pruneExperience` / `removeExperience` and `store.experience` Ofread/writefullpartremove；containamountreturn insight layerOf `maxProject`（archivetakes priority、exceedlimitonlyobjectreasondelete），deletereturn `forget` / `removeMemory`。
- **`remember` changeuses `saveInsight`**（`kind:'experience'`、project level），atisitand `save_lesson` commonsharewithonesetdedup / selfmoveoverwrite / Near-neighbor hint / in placeupdate。Toolsdescriptionindeletedrop "never auto-Injected"：thatpromiseearlyalreadynamenot deputyreal——`auto-inject` Ofcandidatepool（`insightCandidates`）onestraightisfrom `insightItems()` totaltakeOf，shadowitementrythiscomethenatpoolitemin。
- **callreturnby kind dividework**：`experience` bucketchangeby `kind:'experience'` Ofentryprovidegive，`insight` bucketexcludeit（withonecopypoolitem、twoedgemutualrebuke，OtherwisewithoneinnercontainwillsamewhenoutpresentatTwodividesection）；`visibleInsights` inshadowitemspecialjudgedelete。`query_memory` Ofexperiencebucketpresentatalsorecord `hitCount`（withsourcedone），`source` displayCompatibleImportwhenfallat `files[0]` Ofpath。
- **`insights.json` version → 3**：shapeand v2 mutualwith（puresemanticupgrade，v1/v2/v3 allcandirectlyread），onlyismarkrecord `kind:'experience'` fromshadowitemchangebecomeonewaitentity。

**upgradepath**（tofewoverwrite 0.5.0，threekindgenuinelyrealformallhaveTest）：only `experience.json`、no `insights.json` Of 0.4/0.5.0 store；`migratedAt` alreadystoreatbutOldFilesstillatOf 0.5.x/0.6.x store；v1/v2 `insights.json`。allcandirectlyload，Importidempotent、not repeatrepeat。
**downgradenoteintent**：returns to ≤0.6.x OfoldVersionafter，thatsomestrokerecordatOldversioninquerynot to——oldVersionfromemptyOf `store.experience` outsend、alsousespecialjudgeexclude `source:'migrate'` Ofshadowitem。**countevidenceno discard**（stillat `insights.json`），onlyisOldVersionno longerdisplay。

### fixchange：`forget` througheatfulllayer（lesson / decidestrategy / flowprocess / experiencestrokerecord，task / project / global）

**issue**：`forget` onlydeleteOldOf `experience.json`（`store.removeExperience`），insight layer**nonedeleteentry**——Modeldetectscertainitemsrecorderrordone、passwhendone，onlycannewwriteoneitems"thisItemscorrected ins_xxx"，atiscontradictionOftwoitemslongphasecommonstore、alsoallatInjectioncandidatein（genuinelyrealmakeuseInappearedgoodfewtothiskind"newItemsitemdeclarefixpositiveOldItemsitem"Ofrecord，bycorrectedOfthatonestraightatInjection）。writesidepreviousoneversionalreadyviacanin placechange，deletesideonestraightmissingwearing。

**changemethod**：Added `removeMemory({ store, globalStore, idOrQuery, maxMatches })`，putfour home（task embedded / project / global / Oldexperiencelayer）whenbecomeoneMemoryspacecomequery：

- **precisesure id takes priority**：hitimmediatelydeletethatoneitems，not bywhenbecomecloseKeyword。
- **closeKeyword**alonguseOldexperiencelayer**onestraightwithcomeOfcriteria**——querysideoverwriterate（hitword / querywordcount）≥ 0.5，whilenotsorted/dedupuseOftwosidetakelarge：deletequeryaskthroughconstantonlyoneword，usetwosidetakelargewillbylongbodysparsereleasetoconnectnear 0，"deletedrop pnpm that"thenpermanentlydeletenot drop。replacelayer notsmoothwithchangecriteria。
- **previouslimitkeepprotect**：closeKeywordhitexceeds `insight.maxForgetMatches`（Default 10）when**oneitemsallnot delete**，onlyColumnoutcandidate（id + title + placeatlayer）makepersongivemoretoolbodyOfwordorperitems id。deleteisgenuinelydeleteandnoundo，single `forget 'pnpm'` scandroptenfewitemsprecisechooseMemorynot canaccept。
- **reportedsaycleardeleteWhat happened**：`Removed N memory entries:` + everyItemsOf `id《title》(layer)`。Oldimplementonlyreturnonecalculatecount，thingafternomethodcoreto。

`save_lesson` OfNear-neighbor hintsyncpatchprevious"surerecognizepasswhenOfuse forget deletedropit"，writeenterandDeletetwoitemspathcloseloop。`test/insight-store.test.mjs` Added 2 items（+2）：precisesure id delete project / global / task（global needverifypersistence）、closeKeyworddeleteOldexperiencelayer、previouslimitkeepprotectexceedlimitnot delete、noMatchnot explode，And `forget` ToolsendtoendOfreportedinnercontain。

### Added：writephasetowardamountwith（mutualsimilardegree ≥0.9 selfmoveoverwrite、≥0.7 hintnearneighbor）+ `save_lesson` with `id` in placeupdate

**issue**：writephaseOfautomaticallymanagereasonrealboundarypreviousno atwork。genuinelyreal store（47 items live / 1081 to）measured：`insightMatchText` Ofwordmethodrepeatstack **max 0.256**，while `cfgInsight` Ofmergedwithis **0.70**——thatchannelonlyat"percharrewrite"whenonlymayTrigger。samewhen `mergeInto` Of `if (b && !existing[f])` is**havevaluethendiscarddropnewtextthis**，atis"merecorderrordone、changebecomecorrectlyOf"permanentlyfallnot intogo（onlyadd hitCount），whileModelmanualinalsonofixchangealreadyhaveentryOfTools。

**criteria**：writeenterwhenputItemstargetproblemfeedgiveOptionaltowardamountlayer（`leanvec`），takepoolinnercosinerecentOfoneitems：

- **≥0.90 andcollarfirstnthtwoname ≥0.05 → selfmoveoverwrite**theItemsitemOfbodyfield（onlyoverwritethistimesexplicitgiveOffield），bysqueezedropOfOldValueinto `prev`；
- **≥0.70 → not merged，onlyatReturninhintnearneighbor id**，bymodeldecideneednot needwith id rewrite；
- 0.90 Ofremainderamount：genuinelyrealpoolinnercosine max 0.655，andmakeonelocalsmallmodelputwithoneitemsknowrecognizechangewriteonetimesafterandoriginaltextOfcosine min 0.688 / p50 0.809，so 0.90 fallat"onlywillhitpercharlevelagainrecord"Ofposition；0.70 atfullpart 1081 torealitemsitempreviouszeronoise（0.65 willStarterrorinjury 1/1081）。
- becomethis：everytimeswrite **≈0.2ms**（Encode 0.09ms + poolinnerpointaccumulate 0.089ms）；modelLoad ~118ms/~120MB issinglepropertyOf，Injectionpaththiscomethenalreadyviapaypass。`leanvec` not attime `cosine` for null，perfieldfall backoriginalcomeOfpurewordmethodwith（Rowforunchanged）。

**overwritesemanticcorrected**：`mergeInto` from"havevaluethennot move"changebecome"newValuefallground + OldValueinto `prev` Singleslot"。`prev` not ishistory——everyitemsfieldonlykeeppreviousoneversion，O(1)、not fold、not compressreal，justgoodenough"errorcoverafterwritereturn"；itfollowwearingentrycrosslayermove（`carryUsageFields`），so promote/demote not woulditdiscarddrop。promotepathonlypassbecomemember/file/symbol/settrust，not passbodyfield，semanticonecharunchanged。

**`save_lesson` Added `id`**：givedone id thenisin placeupdate，onlyoverwritethistimesexplicitpassOffield，Ignore `scope`——entrykeepatoriginalcomeOflayer（global → project → eachtask，`findInsightAnywhere` Responsiblefixpos）。unknown id **explicitfails**，absolutenot silentnewbuild。with id whenskippassvectorload（not needneedcompareto）。

### Fix：dsh 0.2.1 start `session.header.cwd` no longeris「whenbeforeworkdirectory」

0.2.1 refenter `@deepseek-ai/dsh-working-directory`：`header.cwd` changebecome**originalbeginitemsitemidentity / Permissionroot**，while `working_directory({cd})` changeOfissessionprojectinwhenbeforeExecutedirectory，**not writereturn header**。this pluginOfrootresolved（index / retrieve / lazyindex / Injection / taskbridge）Previouslyoneruleread `header.cwd`，thususeuser cd tootheroneitemsitemafter，Memorystillthenread/write**originalitemsitem**Of store——not error，onlyissilentlyerrorroot。

takevaluepresentatconsolidated to `src/util/session-dir.js` Of `sessionWorkingDir()`：`ctx.get('workingDirectory').get(session)` → `session.header.cwd` → `agent.session.header.cwd`。newServiceuse `ctx.get()` **soft probe**（cannotintotop level `inject`，thatisassembly-time gate，oldHostpreviouswillmakePluginwholeitemsnot Mount），Servicemissingorthrow errorallfallback `header.cwd`。no  cd passwhenthatprojectOf `init` thenis `header.cwd`，twopersonconstwait，thereforetoalreadyhaveRowforis **no-op**。`test/session-dir.test.mjs` 9 itemspineveryItemstakeValuepath。

### Added：MemoryColumnTablenew→Oldsort + increaseamountload

**sorted**：task / itemsitem / globalthree scope Previouslyisinsertseq（Old→new），first screenlooktoOfis**mostOld**Ofentry。presentatby `updatedAt↓ → createdAt↓ → id↑` queueout**deterministicfullseq**（panelfirstlooktojuststudytoOf），andColumnentryalsohavestabletimeseq；sortednot in placefixchange store ownOfcountGroup。

**pagination**：`/tasks insight list <scope> [offset] [limit]`，omitrefcount = OldOf"returnsfullpart"，oldClient bundle unaffected byaffect。payloadAdded `total` / `offset` / `nextOffset`，`count` keepkeepfortotalcount；single pagecap 200，deformedrefcount**expliciterror**whilenot issilentdowngradebecome 0 orfullpart。

**Client**：first screenonlytake 30 items，rolltobottombefore 600px by `IntersectionObserver` pretakenextonepageandtraceadd（by id dedup）。Actionafterreplay `0..alreadyloadItemscount` Of**beforesuffix**，whilenot isrepeatsetreturnfirst page——nothenpositiveatlooknth 5 pageOfuseuserwillbybouncereturntoppart。pagefootresident「alreadydisplay N / totalcount」，loadpointshowdelayed 150ms onlyoutpresentwithexemptlocalfastrequestflashonenext，failsgivecanpointretry；Environmentno `IntersectionObserver` whenreturntransformbecomemanualmove「loadmoremultiple」。awayscreenRowuse `Content-visibility: auto` skippass layout/paint（DOM stillat，keepkeep find-in-page andnoobstacleobstacle，avoidsmanualwritecanchangeRowhighvirtuallist）。

paginationdecidestrategyextractto `src/client/paging.js`（purefunccount，Client React Testreplacebodyverifynot donerollmoveRowfor）：`test/client-paging.test.mjs` 8 items + `test/insight-paging.test.mjs` 10 itemscoveredgeboundary——perpageconcatmustwaitattotal（not repeatstacknot leakitems）、out of boundsnot liereport"stillhavenextonepage"、oldhostformdowngrade。

concurrencycoordinateotherextractbecome `createRequestGate()` andSingleuniquepinoneitems**Developmentmidgenuinelystep ontoOf bug**：earlyphaseuse"haveatpathrequestthen return"Oflayouterguard，thuspreviousonepagestillatflyOfwhenwaitcut scope，newRequestbydirectlydiscarddrop、passphaseresponsealsodiscarded → newColumnTablepermanentlyemptywhite，onlycanmanualmovebrushnew。presentatsemanticsplitbecometwopiecething：passphaseResponseby"seqnumber + workusedomain"discarded，newRequestaccording tosend（onlywithone `scope|offset|limit|append` atflywhenonlydedup）。

## 0.6.1 (2026-10-15)

### Fix：materializeafterOf `searchText` not at storeCache Ofpreviousboundaryin

`residentBoundBytes` onlycount `_textChars`，while `allEntries()` materialize `searchText` whenonly bump materializeVersion、not addsthisstroketextamount。thuspreviousboundarystopatmaterializebeforeOfwaterpos，doorbanevidencethisskippassprecisesurecalculateamountandperout——measuredmostmultipletobudgetOf **2.06 times**（genuinelyrealcorpus 1.07~1.15 times）。presentatmaterializebyFilesrecordinto `_textChars`，andwritepathwithonesetReplacesemantic。

### Fix：`load()` afterwardswriteintocomeOfassistcollectcombinenot atupper bound，neitheratinvalidKeyin

`experience` / `insights` / `tasks` / `binding` / `watch` Ofincreaselongalreadynot into `_textChars`，neitherintoVersionpoke（originallyonly `_entriesVersion` and `_materializeVersion` twomaintain），soprecisesureestimatecalculatestopatOldwaterpos、previousboundarystillisskeletonconstantcount——Single store measuredupper bound **1024 B**、realboundary **19.08 MB**。presentatVersionpokeaddonemaintaininnercontainVersion（everyitemswriteport bump，contains `markTasksDirty`），previousboundaryaddsoneitemsassistcollectcombineOfleg（byinnercontainVersionMemorytransform；thisfewitemscollectcombineentrynumbersmall，pernoderequestandnot intocoldloadhotpath）。

### Fix：directlychange task innercontainafterno markdirty，changenot persistence、resident keepaccountneitherinvalidate

`/tasks rename|todos|switch|archive`、`select_task`、`archive_task` and TaskBridge OfthreeEventwriteportallisdirectlychange task toimage：haveOfonlyset `_dirtyTasks`（missthistimesAddedOfinnercontainVersion，previousboundarycontinuestopatOldwaterpos），haveOfconnectdirtymarkrecordallnot set——`save()` atisearlyreturn，changename / archiveonlyactiveatMemoryin。presentatstatisticsoneuses `markTasksDirty()`（markdirty + innercontainVersion），`test/taskbridge.test.mjs` 16 → **19** itemspinthisthreeitemswritepathOfwrite diskandinvalid。

## 0.6.0 (2026-10-13)

### Added：Optionalsemanticlayer（onlyreshuffleexperience / insighttwolayer）

OptionalDependencies `leanvec` withInstallDefaultcanuseandautomaticallystartuse（agree 79 MB、agree +130 MB RSS）；notInstallor `vectorDir: 'off'` whenperfieldfall backpurewordmethod。onlychangethistwolayersorted，returnsItemsnumberanddocument/symbollayer notchange；`vectorAlpha` Default `0.5`。

measured（36 items**deliberatechangewritebecomeDoes not containoriginalword**Ofquery / 115 itemspool）：

| strategy | hit@1 | hit@3 | hit@5 | hit@10 |
|---|---|---|---|---|
| BM25 Singlepath | 39% | 50% | 58% | **69%** |
| puretowardamountReplace | 22% | 36% | 42% | 53% |
| mergecombine α=0.5 | **42%** | **53%** | **64%** | **72%** |

**puretowardamountReplaceclearshowmorediff**，addweightmergecombineeveryitems k allmoregood（Mediannametimes 2 → 1）；withbatchcountevidencestilltestout"usecosinewhenabsolutetothresholdvalue"not canRow（replacetextchangebodythencutdrop 100% Ofentry）。sotowardamountonlydosorted、not dothreshold。

- IndexPersistenceat `vectors.json`（measured 151 KB），twolevelinvalidate（modelfingerprint / perItemstexthash）：coldstart 183 ms、hotstart 91 ms。fingerprintchangedoneorFileslossbadallwhen"no"rebuild，not throw。

### Added：retrievepathOfmostsmallmutualclosepropertygate

`query_memory` andexperience/insight layerrequesting**hitOfDifferentquerywordcount ≥ min(2, querywordcount)**（Singlewordqueryunaffected byaffect）。fixOfis `zzz-no-such-topic-xyz` rely `-` cutoutOfslicesegment `no` hitoneItemsnocloseexperience（3.13 divide）Ofgenuinelythingtherefore。

⚠ **onlyatnonetowardamountlayerwhengenerateeffect**：A/B measuredpairpure BM25 noaffect（hit@10 69% → 69%），howevercutdroptowardamountOf 3 itemsrescue（72% → 64%）。semanticlayeroutfactoryDefaultimmediatelystartuse，causethisDefaultinstallmethodnextthisItemsgatenot effective。

otheroneItemsandtowardamountlayernoclose、twokindmodelstyleconsistentOfrulethen：experience/insighttwolayerOfquerywordin，**latinslicesegmentshortat 3 itemsCharsOfdirectlydiscarded**（tokenizer from `no-op` / `--no-edit` cutoutcomeOf `no`、`op` noindependentsemantic，butbecausesparsemissingtaketonot lowOf BM25）。doc/symbol layer notadaptuse——`js` / `id` suchshortmarkrecognizesymbolthiscomethenthehit。

### performance：coldLoadno longerfor storeCache accountingscanfullLibrary

0.5.13 put storeCache Ofresident keepestimatecalculatefrom"readdisktextamountreplacecalculate"changebecomepairmemorypairimagechartprecisesurecalculatecount——accountstandarddone，costhoweverrecordateverytimes `load()` previous：**perstring `Buffer.byteLength` scanonetimesfullLibrary**。whenwhenrecordOfis"coldload +8~11%"，thistimesatsametreetree（12,634 file / 80,231 entry）previoususewithone**emptyProcess**portpathhand overreplacemeasuredis **+18%**（0.5.11 255 ms → 0.6.0 301 ms）。

presentatprecisesurecalculateamountonlyat**genuinelyhavemayperout**whenonlydo：Itemscountexceedpreviouslimit，orkeepguardpreviousboundary（memorytextthisCharscount × 4 + skeletonconstantcount）thenalreadyexceedbytebudget。textCharsnumberbyFiles**Replacestyle**tiredcalculate（readdiskshard / writeentry / nonshard JSON threeItemspath），rewritesameonefilenot willcalculatetwotimes；atrealcorpuspreviousmarkfixOfpreviousboundary / precisesurevaluecompareis 1.16~1.74 times。budgetwidesurpluswhen（Singleitemsitemconstantstate）singletimeshistoryallnot do。

| emptyProcesscoldload（80,231 entry） | 0.5.11 | 0.6.0 fixbefore | thistime |
|---|---|---|---|
| measured（hand overreplacethreeround） | 255 / 258 / 255 ms | 301 / 300 / 301 ms | **251 / 246 / 256 ms** |

- withoneProcessinagain load nthtwoitemslarge root whenstillwillendcalculatesingle——thatpositiveisbudgetcancanbycollisionpreviousOffeelingshape。`bench --json` presentatputtwoportpathdivideopen：`coldLoadMs` onlyrecordemptyProcesscoldstart，`secondStoreLoadMs` recordwithProcessnthtwoitems store；combinebecomebasestandardOfcoldloadalsochangebecomeindependentProcessamount（withProcessconnect load 5 copydeputythiswillAccumulatenext 5 items store，alreadybypassnot openendcalculateneitheris"coldstart"）。
- `test/store-cache.test.mjs` 34 → **43** items：Added"budgetwidesurpluswhennot precisesurecalculateamount（noVersionpoke）""previousboundary ≥ precisesureValueandnot exceed 8 times""writeintocomeOfentrycalculateenterpreviousboundary""withoneFilesrewriteisReplacewhilenontiredadd"。
- README duallanguageOfperformanceTablebynewportpathrepeattest（coldload：beforeendcorpus 8 ms、docsworkzone 10 ms、3k cutslice 70 ms、whole tree 278 ms）。

### TestandFix

- Added **5 itemsselfthenlanguagetoaccording to**and **3 items hint-only fieldscene**（hintchannelrecall 0/3、precisedegree 1.00，onlyreportnot setdoor）；itsmid 1 Itemstoaccording toatbaselinepreviousthenInjectiononeItemsnocloseexperience，attr**alreadyknowmissingtrapandpinpreviousboundary**。
- Added `test/recall-vector-fusion.test.mjs`（13 items）and `test/vector-index.test.mjs`（10 items），allnot needneed leanvec。
- `test/run-test.mjs` readgenuinelyrealOfglobal insight store，cause `no-hit query shows store overview` withexperienceItemscountchangered（chaoscodequeryby `no` slicesegmenthit）。presentat globalFile pointtowardtemporarywhenFiles，Test**denseclose**。

## 0.5.16 (2026-10-11)

### performance：`chunkText` not againtowholecopybodymaterialize（onlytohave section structureOfdocshaveeffect）

originalimplementfirstputfullbody `split(/\r?\n/)`，thenputall section OfbodysamewhenkeepatMemoryin。presentatperRowscan，
one section Handlecompletethenputdrop，Accumulateenough `maxChunks` thenstop。

savememoryrelyOfis**mentionbeforestop**：chunk bydocumentorderproduceout，enough 40 itemsafterwardsremainingnextOfioenterpermanentlynot willbykeepkeep，so
**onlyatdocumenthave section structure（`#` title，or PDF everypageOf `## Page N`）when**onlysave。

107 MB corpusmeasured（independentitemProcess + `--expose-gc`，amount `chunkText` ownquotaexternaloccupyuseOfincreaseamount RSS）：

| corpus | Old | new |
|---|---|---|
| 12000 items `#` smallsection | 45.8 MB | **0.6 MB** |
| wholearticlenotitle | 116.1 MB | 111.3 MB（norealqualitychangegood） |

notitleOflongtext（single pagelarge PDF、pure txt）stillwillputfullinnercontainAccumulateat section slowrushin；needoverwritethatkindfeelingshapegetput
cutdividedoto section Internal，thistimeno do。

thistimeschangenot changeioout，socriteriaisandOldimplementperbyteconsistent：`test/chunker.test.mjs` putOldimplementwhenreftestimplementinnerlink，
edgeboundaryioenter（14 kind × 6 Grouprefcount）andwithmachinecorpus（1200 example，fixseed）fullpartconsistent；othercorepassrepoLibrary 151 itemsgenuinelyrealfile /
604 example，zerodiffer。`eval:injection` peritemsunchanged。

- `parsePdf` thatsideOfnthtwocopyfulltextnotmove（`buildMarkdown` stillputallpageconcatbecomeonecopyCharsstring）。

### Fix：Legacy `trigger.scope` no longerbywhenworkFilteritemspiece

`readiness.js` OfcommentwriteOfis"`scope` → DefaultIgnore"，but `src/index.js` Of schema Defaultvalueis `filter`，
two placesdiffer。resultisuniquewith `scope` Ofentry（「sendversionflowprocess」）forevernomethodhit：itOf
`scope=['release','npm','dsh-project-memory']` anditemsitemprofile tag nohand overcollect，guard directlyjudgedead。

- Defaultto `Ignore`（`src/index.js` Of schema and `cfgEngine` two placessamewhenchange）。explicitconfig
  `LegacyScope: 'filter'` cankeepkeepOldsemantic。
- verifyreceive：`cfgEngine({}).LegacyScope === 'Ignore'`，otheraddoneitemsfixtowardassert——fieldscene A mustInjection `p_npmpub`
  （onlydropthisitemsis 14/15 = 0.93，stillat 0.9 groundboardofprevious，groundboardgrabnot hold）。
- twoitemsassertOldRowforOfTestbynewContractchangewrite：`test/auto-inject.test.mjs`、`test/readiness-eval.test.mjs`。
- `npm run eval:injection`：hit 14 → 15、857 → 907 Chars，False positivesandleakcallstillfor 0。

### change：combinebecomeevaluatetestcollectfrom「perposthornyround」changebecome「smoke + groundboard」

originalcomerequesting `precision/recall ≥ 1.00`，pinOfiswhenbeforeimplementOfRowfor；combinebecomefieldscenebywrite trigger Ofwithoneworkpersonconstruct，
testnot outleakcall，whilerealimprove（comparesuch asprevioussurfacethat scope Fix）willbywhenbecomereturnreturnblocknext。presentatKeep onlytwoitemsharddoor：
toaccording toGroupzeroInjection（`--store` modelstyleloseguardimmediatelyexitcode 1）and P/R groundboard 0.9。historybaselinekeepatcommentin
（v1 P0.48/R0.72；v2 P/R 1.00/1.00）。

### Fix：Clienthalfedgeno longer「silentdisappear」——top level inject gogate，missingServicechangefordowngradeMount

useusersideOfpresentimageis：panelno done、`/` menuSinglein「workflow」Groupalsono done，**browsedevicecontrolplatformoneRowerrorallno**。
diseasecauseat cordis Of**top level `inject` isassembly-time gate**：declareOfoneitemsatcurrentClientassemblyinnot canuse，
`apply()` rootthisnot willbytuneuse —— Pluginalreadynot Mountneithererror。PluginOffiveitemsRequiredService（`slots` / `sessions` /
`remote` / `remote.commands` / `locale`）inonlyneedhaveonetonot previous（hostreplaceassembly、Servicechangename、loadorder），
thenisthiskindform；0.1.7 sessionsnapshotchange、0.2.0 assemblydiffdifferentallstep onpass。

- **top level `inject` setempty**（`src/client/client.ts`），RequiredServiceOfcheckmovetoRunwhen：Added
  `src/client/services.ts` Of `service()` / `missingServices()` —— first `ctx.get(name)`（cordis in
  **not needneed inject**），oldHostfallbackattrpropertyvisitask，twoitemspathall**forevernot Throw**。`slots` changeusesembedset
  `ctx.inject(['slots'], …)`：presentbecomeOfdirectlyuse，nothenwaitit，waitnot toneitheraffectPluginMount。
- **missingwhatthensayclearclear**：`apply()` stillnormallyruncomplete，paneltoppartdisplay
  `Plugindowngrade：missingfewClientService <names>`（`panel.degraded`，zh-enduallanguage），widelimitphase（3s，assemblyisasyncOf，
  apply timeServiceno toposnot calculatemissing）afterwardsstillmissingthenhit**oneitems** `console.warn` names specificallymissingitems —— thisRowlogpositiveis
  「silently」Ofreversesurface。ServicealignedfullwhenRowforandofbeforefullyconsistent，not Addedanyioout（not errorreport）。
- **countevidencechannelmissingloseno longerthrow**：cordis in `ctx.<service>` at"no inject alsonoimplement"when**throw error**whilenot is
  returns undefined，so `TaskPanel` / `MemoryView` / `slash` inall `ctx.remote` / `ctx.sessions` /
  `ctx.locale` takevalueonerulechangeuses `service()`；panelOf「stillnonesession」at `sessions` Servicethisbodymissinglosewhennot thendisplay
  （that timeerrorguidebecome"nonesession"，genuinelypositivereasonbydowngradeRowgiveout）。
- **deliberatenot do「Servicelatetowakeawake」**：godroptop level inject after `apply()` willmoreearlyrun，selfthenthinkhangone"Servicetoalignedthen
  callawakepanel"OfNotify。butthatitemspathOfcriteriaand cordis OfInjectiongate**not fullyequivalent** —— gatelook"implementstoreatand provider
  active"，while `ctx.get()` returnsOfisimplementOf **value**；Service"already provide、valuestillis undefined"whentwoedgeconclusionmutualreverse
  （gatefullsufficient → immediatelycallback → repeatrendering → probestillsaymissing → thenRegister → alsoimmediatelycallback），thenis**forevernot StopOfrepeatrendering
  loop**（Tablepresent：SingleitemsTagpagepermanentlynotresponse、windfanfullload，newopenTagpagehowevernormal）。Clienthalfedgecausethisstandoneitemsrulesquare：
  **not refenteranywillownTriggerrenderingOfmachinesystem**；missingServiceOfhintonlyatrenderwhenpresentcalculate（panelthiscomethenwillwith store / sessionchangetransform
  repeatrendering，downgradeRowwillselfthendisappear）。
- **Test**：Added `test/client-degraded.test.mjs`（5 → 7 items）——top level inject mustforempty、poorServiceHostprevious
  `apply()` runcompleteandnot throw、widelimitphasebeforenot report/widelimitafterjustgoodoneItemsandpointnameeveryitemsmissingloseitems、Servicealignedfullwhennot errorreport、
  **paneltrueOfrenderingoutDowngradereason**（not onlyishitlog），externaladdoneitemsstaticguardprohibited `src/client` inagainoutpresent
  `ctx.<RequiredService>` straighttake。`test/client-slash.test.mjs` Of inject assertsyncchangebecome"top levelforempty + embedsetInjection"。
- **range**：thisisPluginsidefallback。hostlayer（ClientPluginload/assembly）ifnot change，OtherPluginstillwilliswithsampleOfsilentlyform；
  `client/client.js` alreadybynewsourcecoderebuildenterLibrary。

### Fix：Clientput `remote.commands` readerrordonedoor —— panelconstantresident「missingfewClientService remote.commands」

previousonesectiongodroptop level `inject` afterwards，Servicechangeby `service()` presentread；but `service()` putpathby `.` split open、smoothwearingparentService
takeattrproperty（`ctx.get('remote')` thentake `.commands`），while**attrpropertypathwithsampleis inject gateOf**。cordis initemlifenamespace
is**independentRegisterOfflatService**（namecharthencall `remote.commands`，by gateway Of `RemoteNamespaceService` atembedset
fiber in `provide`）：readitnot needneed inject Of**unique**pathis `ctx.get('remote.commands')`；smoothwearingparentServicetakeattrproperty
willuses ctx proxy，throw `cannot get property "remote.commands" without inject`，bysoft probeswallow → judgebecome"missing"。
atis**hostclearclearmentionprovidedoneit，panelhoweverconstantyearhangwearingdowngradeRow**，countevidencechannel（`/tasks`、`/insight` Of `execute`）alsoalsonot canuse。
HostownreaditemlifenamespaceuseOfpositiveiswholenamewritemethod（`ctx.get('remote.probe')` / `ctx.get('remote.credentials')`）。

- `service()` changebecome**wholenametakes priority**（`ctx.get('remote.commands')`），readnot toagainfallbackattrpropertypath（oldhost / putitem
  lifenamespacehangatServicepairimagepreviousOfshape）；`TaskPanel` / `MemoryView` Oftakevaluepointfrom `service(ctx, 'remote')?.commands`
  changebecome `service(ctx, 'remote.commands')`。
- **hostreplacebodyOfshapecorrected**：`test/client-degraded.test.mjs` originalcomeOffakehostis `ctx.remote = { commands }`
  （no `ctx.get`、alsono inject gate）—— itverifyOfisownOffakeset，solinepreviousbad、Testfullgreen。presentatbygenuinelyrealassembly
  buildmodel：flatServiceTable + `ctx.get(name)` + attrpropertyreadby inject gatethrow error，`remote` Servicepairimageprevious**no** `commands`。
- **returnreturngate（+2 items）**：genuinelyrealhostshapenextmustnot errorreport、panelnot renderdowngradeRow，andDatachannel**genuinelyOf `execute` single**
  （onlyassert"no displaydowngrade"willmiss"channelstillthennot through"）；oldhostshape（attrpropertyfallback）alsomustthrough —— twoitemspathalllockhold。
  staticguardaddoneitems：prohibited `service(ctx, 'remote')?.…` suchsmoothparentServicetakeitemlifenamespace。
- smoothwith：slash Ofembedset `ctx.inject` from `['inputTriggers', 'sessions', 'remote.commands']` receivebecome
  `['inputTriggers', 'sessions']` —— thatthreeRowmenuSingleonlyopenpanelpage、**not sendHostcommand**，multiplewriteoneDependenciesthenismultipleonekind
  "menuSingleGroupforevernot outpresent"Ofsilentlyform。
- **verify**：`npm test` **610 items / 33 itemsfile**、`npm run typecheck` throughpass；`client/client.js` rebuiltenterLibrary。

### Fix：refusepathOfwritephaseconstraint + deletedrop `blindSpots` deadfield

twopiecealliswithonekindshapeOfdebt：**schema / docspromisedone，implementinno personmanage**。

- **`insight.files` onlyreceiveitemsiteminnermutualtopath**（Previouslyzerovalidates）：`save_lesson` Ofrefcountdescriptiononestraightwritewearing「itemsitemmutualto
  path」，butitemsitemexternalOfabsolutetopathwilloriginalsamplepersistence —— measuredthisrepoLibrary 144 placerefuseIn **3 placeitemsitemexternal、6 placegenuinelyhoverempty**，
  thingafteronlycanrelylogsendpresent"querynot to"。presentatWritephasereceivecollect：reverseslashnormalize、`./` beforesuffixgodrop、repeatrepeatmerged、
  **itemsiteminnerabsolutetopath → itemsitemmutualtopath**，itsremainder（itemsitemexternalabsoluteto / `..` escape root / noroottimenomethodjudgeOfabsolutetopath）
  **discardedandputcountamountwriteintoReturntext**（not silentlyfewfewRow）。twoItemswriteenterpathsharedwithonepurefunccount
  `normalizeCitationFiles`（`src/util/fs.js`）：Tools `save_lesson` andpaneledit（`/tasks insight edit`）。
  **deliberatenot do**generatedobjectrecognizeother（`lib/`、`dist/` alreadymayisartifactsalsomayissource code，errorrejectOfcostlargeatreceivebenefit）。
- **deletedrop `blindSpots`**：writeside（`src/doc-pipeline.js`）constwrite `''`，readside（`src/tools/query-memory.js`）
  Ofbranchcausethisforevernot Trigger —— 133 itemsshardInnonempty **0**。declaredonehowevernoneanyWritesideOffieldthenislie，deletefieldandthatsegment
  deadbranch（`test/doc-index.test.mjs` Ofassertfrom `blindSpots === ''` changebecome"fieldnot storeat"）。
- **Test**：Added `test/citation-paths.test.mjs`（6 items）——purefunccountthreelayer（mutualtokeepgenuinely / itemsiteminnerabsolutetoturnmutualto /
  itemsitemexternalandescape rootdiscardedandreported / norootwhennot guess）、**trueTools `save_lesson` persistencealreadyreturnoneandReturntextthisnames specificallydiscardcount**、
  externaladdstaticguardprohibited `blindSpots` returns to `src/`。602 → **608 items / 33 itemsfile**。

### change：pollonlyatno personuseOfwhenwaitsendgenerate（Sessionduringsilent，returncombineEndimmediatelyaddsscansingle）

pollisPlugininunique"useuserno atwait、howeverstillatflowermachinedevice"Ofplaces：Oldimplementonlyby"havenonechange"returnavoid（30s start、nochangetransform
fliptimes、cap 2 divideclock），**havepersonatrunreturncombinewhenaccording tosamplebysectionbeatscan**，scantimemachinepositivegoodcollisionpreviousUserhitchar / modelrunToolsOfthatonecarve。
presentatput"havenopersonatuse"alsochangebecometunedegreetrustnumber（trustnumbertakeselfhostalreadyhaveOf `session/event`，zeroAddedConfigKey）：

- sessionIn Progress（`turn/start` / `step/start` → `turn/end`）：sectionbeatcompressto `max(watchInterval×10, 5 divideclock)`
  workfallback —— active ≠ stopswing，externalparteditdevicechangefile、orreturncombinebeginendnot End（crash / longtask）timeindexstillwillselfheal。
- mostafteronesessionEnd：cancelwaitrunOfpoll，**immediatelymergedscansingle**thisroundAccumulatenextOfchange，thenafterreturntoconstantrulesectionbeat
  （havechangereturn base，no changecontinuereturnavoid）。multipleSessionuse Set record：taskoneatrunimmediatelyactive；`session/disposed` fallbackabstractmarkrecord。
- failssidetowardis"moreslow"whilenot is"bad"：Eventnamein futurechangedone → permanentlynot active = andOldversionconsistent；`turn/end` discarddone → stopat
  5 divideclockfallback，not willcarddead。**cost**（clearsureaccounting）：longreturncombineInindexmostmultipleoldOld 5 divideclock（multiplesessionsameitemsitemwhenonlyclearshow）。
- becomethisportpath（exemptgetnexttimesthennoisy）：oneround poll atthisrepoLibraryis `walkDir` **7ms**（178 file，contains stat Ofmeasured
  58–87ms），emptyidle 60 secondmeasuredwholeProcess **0.32 second CPU ≈ 0.5% Singlecore**、store **zerowrite** —— thisversionbuytoOfis
  "interactionphaseoneRow I/O allnot do + becomethiscansolverelease"，not isPerformanceFix。
- **Test**：Added `test/watch-idle.test.mjs`（5 items，not hitgenuinelyrealfixwhendevice）——intervalportpath、activephasenot scan、
  multiplesessiontaskoneatrunimmediatelyactive、returncombineEndOfsectionbeatrestore（havechangereturn base / nochangemovecontinuereturnavoid）、`watch: false` and
  `stop()` afterwardsactivetrustnumbernot throw errorneitherrevivefixwhendevice。

### Fix：`budget` dropfallOftwomaintaincountcharatlogbywipedrop

`57b464c` give `dropped` adddone `remaining` / `need`（reasonbywriteatgenerationcodein："stillremaining 38 Chars、thisitemsmostfewneed 120"
and"rootthisno budget"atloginlonggetonesample，configquotaforcenearpreviouslimitwhenthatitems**permanentlysilentOffineseam**causethisnot candiagnose）。
but `auditRecordFrom` putitpluralprojectdropdone，persistenceOfonly `{id, channel, reason}` —— **source codeInhave、logInpermanentlynone**。
thisrepoLibrarymeasured **186 time** budget dropfall（hint 153 / trigger 33）fullpartnooutline；while
`test/injection-budget.test.mjs` assertOfis `buildInjection` Of**Memoryartifacts**：
two placeseachhaveTest，connectseamno persontest。

- logprojectas-iskeepkeepthistwomaintain。onlytowithcountcharOfentryfallKey —— Coverage waitnoamountoutlineOfdropfalloccupyabsolutelargemultiplecount，
  not theforthismultipleouttwo `null`。
- **returnreturn**：`buildInjection` → `auditRecordFrom` → `appendInjectionAudit` → readreturnmostafteroneRow，
  assert `remaining: 30` / `need: 120` genuinelyOffalltodiskprevious（returnreturnFiximmediatelyfails）。
- **verify**：`npm test` **610 → 611 items / 33 itemsfile**、`npm run typecheck` throughpass。

## 0.5.15 (2026-10-06)

（hit 14 / False positives 0 / leakcall 0，P/R 1.00/1.00，7 timesInjection 857 Chars）。

### change：Tools schema budgetthinbody —— everytimesrequestfixedopeneliminate -356 token（coarseestimate）

Toolsdefineis**everytimesrequestallpay**Offixedopeneliminate（12 itemsToolsoneten thousandmultipleChars），thisversiondeletedroprepeatrepeatandpasswhentextthis，
andgivethispiecethingconfigdoneonecanreturnreturnOfmeasuredScript —— startcausethenisrealboundarymakeusewhenModelcomplaintToolsdescriptiontoolong。

- `save_lesson` put `kind` / `scope` semanticat**Toolsdescription**and**refcountdescription**ineachwritedoneonetimes —— waitatpaytwotimesmoney。
  presentatonlyatParameterpreviouswritesingle，semanticoneitemsno few。
- `trigger` Offour**Oldfield**（`keywords` / `actions` / `paths` / `scope`）no longeroccupydescriptionbudget：schema shape
  keepkeep（historyitemsitemandOldtuneuseaccording toconstantresolved），semanticSee README andrefcountdescription。
- 8 itemsToolseachrepeatrepeatOf `root` descriptionunifiedbecomeonesentence「itemsitemrootdirectory，Defaultwhenbeforeworkdirectory。」
- Added `scripts/tool-schema-size.mjs`（`npm run schema:size`）：userealOf `defineTool` projectcalculateouteveryitemsTools
  realboundarysendoutOfCharscount。**portpath**：Charsand token divideopenreport，and token bylanguagekindaddweight（CJK 1 token/Chars、itsremainder 4 Chars/token）——
  takeonefixedOf「Chars/token」systemcountgomultiplyzh-enmixcombinetext，would「englishtextchangeChinese」dropnextcomeOfCharscounterrorwhenbecome token savenextcomedone。
- measured（withmachine A/B，pairpreviousonecommitbuild worktree runwithoneScript）：**10,341 → 8,388 Chars（-18.9%）**、
  **3,040 → 2,684 token coarseestimate（-356，-11.7%）**。Charsloweramplitudeclearshowlargeat token loweramplitude，positiveisbecauseitsmidonepartially
  textbyenglishtextchangebecomedoneChinese；**genuinelypositiveOf token sectionsavefromdeletedropOfrepeatrepeatdescriptionandOldfieldexplains**，not isreplacedonelanguagekind。

### Fix：readnot toOfdirectorybywhenbecome「alreadydelete」，silentlycleardropderiveindex

`walkDir` to `readdirSync` failsdirectly `catch { continue }`：thattreeitemtreealreadynot into `seen`，alsonot set
`truncated`，while `index_repo` onlyat `truncated` whenskippass unseen clean —— thusRead failureOfdirectorynextOfalreadyhave
entrybywhen「this roundno Seeto = alreadydelete」cleardrop，nextOnceindexagainputitpluralbuildreturncome。

- `walkDir` Added `unreadable`（failsOfdirectory）and `capped`（collision `maxFiles`/`maxDepth`），
  `truncated = capped || unreadable.length > 0`。**readnot to ≠ not storeat**，twopersonallby"scannot completewhole"Handle。
- `index_repo` Ofreportdistinguishestwokindtruncated：`could not read N director(y|ies) (permissions?): …` and
  `scan truncated at the safety limit (maxFiles=…, maxDepth=…)` —— OldtextcasewouldPermissionissueliereportbecomecollisionpreviouslimit。
- watcher withsampledivideclassalert（everyitemsrootsingle），andaccording toOldnot pass `unseen`。
- afterresultthiscomethenBounded：`removeFile()` onlydelete `files`/`entries`（deriveindex），insights / tasks /
  experience andsourcefileallnot move → reindeximmediatelyrestore。butfailsissilentlyOf，soaccording tofix。
- Test：`walkDir` report `unreadable` and `truncated`（`capped=false`）；EACCES directorynextOfalreadyhaveentry
  atrepeatrun `index_repo` after**stillat**，reportnames specifically"readnot to"。Windows / root next chmod blocknot hold `readdir`，
  thatuseexampleexplicitskippassandhitprintreason。

### Fix：`a b.md` and `a_b.md` collisionwithone entry id，retrievesilentlyfewresult

id beforesuffixrulethen `replace(/[\\/:\s]/g, '_')` onceat**threeplaceeachwriteonecopy**（`doc-pipeline.js` Of `relativeId`、
`symbols.js` Of `buildSymbol`、`enhancer.js` Of `applyEnhancedSymbols`），andput `/ \ : emptywhite` fullpart
mappingbecomewithone `_`。atis `a b.md`、`a_b.md`、`a/b.md`、`a:b.md` generatebecomewithone `${prefix}#0`。

collision id Ofcostnot is"not good looking"：`rankEntriesStreaming` by id mergedmultiplequeryhit，twoitemsnot withFilesOfentrywillby
combinebecomeoneitems、lowdivideOfthat**silentdisappear**。

- Added `src/util/entry-id.js`：`entryIdPrefix(relPath)` SingleemitEncode —— `/` → `_`（keephold
  `src/foo.js` canread），itsremainderwindriskChars（`\` `:` eachemptywhite `_` `%` `#`）→ `%` + codepointtensixintosystem。
  threeplacedeputythisfullparttotuneuseit。
- Singleemitreasonby：iooutin `%` onlymayfromturnmeaning（sourcein `%` onefixis `%25`），everyitemswindriskCharsOfturnmeaningstringmutualnot 
  mutualwithandallnot is `_`；itsremainderCharsas-isioout。CJK unaffected byaffect（not like `encodeURIComponent` willputeveryitemscharchangebecome
  9 byte，that timemake id changelong、put store supportlarge）。
- storeamount store not needneedmigrate：id notStorageKey（Keyis `relPath`），Old id normallycancompareto；filechangetransformwhenselfthenreplacenew。
- Test：15 itemsmutualmutual"danger"Ofpath → 15 itemsDifferentbeforesuffix；symbolTablepathwithmodelSingleemit；endtoend —— index
  `a b.md` + `a_b.md` afterTwo doc id not with，and**twoitemsallkeepatretrieveresultIn**（OldRulenextmustfor 1 items）。

### memory：stripawayderivefieldnot againuse `delete`（1196 B/items → 406 B/items）

`stripPersistedDerived` / `withoutPersistedDerived` originalthis `{...entry}` / originalground `delete` drop
`linkedSymbols` / `searchText` / `typeSig`。`delete` would entry advances V8 charclassicmodelstyle，aftereveryitemsattrproperty
allchangebecomehashTableitems —— loadpathpreviousthisisconstantresidentmemory（`storeCache` inall store allcalculate），writepathwithmodelwavecost。

- to**bynonderiveKeyrebuild**：noderivefieldwhenoriginaltoimagereturns（zerodivideconfighotpath），havethenrebuild；
  valuefor `undefined` OfKey（`typeSig: undefined` is enhancer Ofimplementfinesection）alsono longeroccupyslotpos。
  `__proto__` use `Object.defineProperty` write，avoids `out[key] = value` usesgochangeprototype。
- measured（20k itemsrealentryshape，`--expose-gc`）：charclassicmodelstyle **1196 B/items** → rebuild **406 B/items**；
  bythisrepoLibraryamountlevel（10^5 entry）foldcalculate，Loadafterresident keepsave 10^1 MB amountlevel。
- Test：Rowforsurface（Keycollect、originaltoimagenot bychange、zerodivideconfigpath、storeamount store loadimmediatelystripaway + nextonetime `save()` compressreal
  disk）＋ shapesurface（itemProcess `--expose-gc` toaccording toOld `delete` Version，asserttofewsave 25%）。

### addsolid：TS enhanceQueuehavepreviousboundary，andbody/resolvedpushlatetooutqueuewhen

`enqueueEnhance` originalthisatenterqueuewhenthensyncreadbody + `deepParseWithTS`（syncruntonthone `await`），
atis `index_repo` towholetree TS treesingleproperty enqueue = samewhenholdhave**all**fileOfbodyandsymbolcountGroup；Queuethisbodyalsono
any cap。longresident `dsh web` Of RSS Singletunecrawlupgradethenisthisshape。

- taskbodypushlatetooutqueue：enterqueueonlyreadsingleFilescalculate `cacheKey`（16 byte），bodyandParseresultnot keepatQueuein，
  genuinelypositivereadbody/resolved/commitsendgenerateat `runEnhance()`。QueueeveryItemsonlyremainingcountevidence。
- QueueBounded：`ENHANCE_QUEUE_MAX = 20000`（and `maxScanFiles` Defaultwithamountlevel，normalrepoLibraryenoughnot to，isfallback valve）。
  fulldonefirstsqueezequeuetail（mostnot urgentOf），squeezenot movethendiscardnewcomeOfthat；bydiscard/bysqueezedropOftask promise **immediately resolve**
  （tuneusesideallis fire-and-forget，cannotmakewhohoverwearing），discardedcalculatenumberandOncealertnot silently，
  `index_repo` putitwriteintoreport（`N file(s) skipped TS enhancement …`）。
- dedupsemanticunchanged（with relPath withinnercontainrepeatuse，innercontainchangedonereplacedrop —— byreplacedropOfthat promise withsample resolve）。
- Test：enterqueuepreviouslimitnarrowto 3 afterassertQueuenot exceedpreviouslimit、**syncstagesegmentonlyresolved 1 itemsfile**、exceedlimitcalculatecount +1、
  all promise all settle、Queuemostendqueueemptyandenhanceresultstillfallinto store。

### addsolid：`maxFileSizeMb` reduced tomeasuredSecurityzone（50 → 10 MB），andpatchpreviouspeakvaluesystemcount

`maxFileSizeMb` is**SingleFilesmemorygate**，butitOfDefaultvalue 50 from v0.1 startthenno amountpass。thisreturnpatchpreviousstageladdermeasured
（Added `scripts/file-peak.mjs` / `npm run bench:peak`：1 / 2 / 4 / 8 / 16 / 32 / 50 MB，everyarchiveoneindependent
itemProcess + `--expose-gc`，to「peakvalue RSS = a + b × disk MB」domostsmalltwomultiply）：

| corpus（50 MB Singleitemsfile） | marginal systemcount b（peakvalue RSS / disk） | measuredpeakvalue RSS |
|---|---|---|
| classictypesource code（≈1 itemsdeclare / 1.2 KB） | **9.6×** | 590 MB |
| symboldensegenerationcode（≈1 items / 240 B） | **20.6×** | 1 189 MB |
| texttype PDF（notcompressionflow，≈0.9 Chars/diskbyte） | **19.0×** | 1 194 MB |

- conclusion：**OldOf 50 MB allowSingleitemsfileputhostProcesspushto ~1.2 GB RSS**（stillhavesinglemostlong 12.5 s OfsyncParse），
  thispositiveis issue #5 thatclass OOM Ofshape。previouslydocumentandcalculateplanInwriteOf「peakvalueisitOf 2–4 times」**lowdone 5 times**。
- DefaultValueto **10 MB**：mostbadsituationSinglefileincreaseamount ≈ **+300 MB RSS**（20.6 × 10）。errorinjurysurfacemeasuredverysmall ——
  measuredmultiplegenuinelyrealitemsitemInonly 1 itemsFilesexceeds 10 MB（one 28.7 MB Ofgeneratedobject，
  alsopositiveismosttheskippassOfthatclass：generatedOf、symboldense、indexreceivebenefitlowandmemorymostexpensive）。Knobstillcantunehigh，
  duallanguage README OfconfigTableand「SingleFilesmemorybudget」onesectionallwritecleardoneeachsystemcount。
- portpathmentionawake：heap peakvaluereceive GC whenseqaffectwill**nonSingletune**（withonearchivesymboldensecorpus，32 MB amountout 625 MB、
  50 MB reversewhile 328 MB），soScriptwith **RSS formainportpath**，heap onlyworkreftest。
- smoothmanualclearaccount：`parsePdfInfo()` zerotuneuseside（andselfwillfullreaddisk）→ delete。

### docs：README Testnumberassert

README（english/mid）OfTestnumberPreviouslystopat 561，while `npm test` measuredalreadyis 563（`readiness` 15→16、
`ops` 6→7 two placesleakmore）。thistimesandAddeduseexampleonestartaligned to **592**，peritemsmutualaddandmeasuredConsistent。

## 0.5.14 (2026-10-02)

（hit 14 / False positives 0 / leakcall 0，P/R 1.00/1.00，7 timesInjection 857 Chars）。

### Fix：`/` menuSinglein「workflow」threeRowpointdoneno reverseshould

withonediseaseroot：**UI actionbywritebecomedoneHostcommand**。thatthreeRowOfimplementis
`remote.commands.execute(sessionId, '/tasks insight list project')` —— CommandathostmainsidesurerealExecutedone，
butClientrendercommandnodeOfisby**commandname**dividesendOf `TaskCommandNode`（`key: 'tasks'`）：ittaketo
`name === 'tasks'` thenuse**task**resolveddevicegosolve**Memory**payload，`parseTaskPayloadText` mustthenreturns null，
thustopanelzeroaffect，onlyatpairwordsinkeepnextone `/tasks alreadyExecute` node。useuserlooktoOfthenis「pointdoneno reverseshould」。

rootcauseispanelOfViewpageis `TaskPanel` Component**Internal**Of `useState('task')` —— Componentexternalsurfacenoneanycanaddressing
Offallpoint，somenusingle lineonlycanbypassHostcommand，whilethatitemspathalsoenoughnot reachpanel。

- `view` moved into UI store（`task-ui-store.ts`）：Added `PANEL_VIEWS` / `normalizeView()` and
  `setView()` / `openView()`，PersistenceandcanfromComponentexternaladdressing；panelOfcutpagebybuttontoreadit（not againeach had their own copy）。
- `/` menuSinglethreeRowto**pureClient**：`consumeSpan()` afterwardsdirectly `openView(view)`，no longersendHostcommand
  （`SlashSourceDeps.run` withofdelete，`client.ts` in `runCommand` changebecomedeadgenerationcodealsodeletedrop）。
- candidateno longercarrywith `line` field。
- Test：`test/client-slash.test.mjs` Ofpointhitsemantictoassert **localStorage in `view` / `closed`**
  （Oldassertis"commandRowMapcorrectly"，positiveisitput bug putdonepast），andaddoneitems"Viewentry pointnot getcarrywithcommandRow"。

### Fix：`show_task_panel` fromcomenoneopenpasspanel

thisToolsread `exec.ctx` then `emit('dsh:task-panel:show')`，whilehostmainContractin**no `ctx`**：
`ToolRunContext` onlyexpanddone `deferContext()` / `concludeTurn()` twoselfhavebecomemember
（`packages/core/tools/src/index.ts:418`）。atisiteverytimesallonlyreturns「nomethodgetupnexttext」，
thatitemsEventnamealsoiscompileoutcomeOf —— panelfromnotbyitopenpass。

panelOf `closed` / `minimized` is**browseside** UI store Ofstate，hostProcesstouchnot to，sopositivesureOf
positionisHostgiveoutOfextendpoint：`ui-tool` at `conversation.chat.node`（key `tool-call`）nextdeclaredoneby
**Toolsname**dividesendOfitemslot `tool.call.toolview`（Contractoriginaltext：*"Any name is allowed, including tools
registered by your package. Register with `key: '<tool name>'`"*）。

- Added `src/client/ShowTaskPanelNode.tsx`：recognizecollar `show_task_panel` this key，Toolsresultonerendering
  thentune `taskUIStore.open()`。**onlyatpresentfieldExecutewhenOpen** —— historynode（brushnew / cutSessionafter）willdirectlywith
  `result` stagesegmentMount，thatwhenonlydisplaynot openpanel，OtherwiseeverytimesOpensessionallbouncesingle（and `/tasks` commandnodeOf
  `live` criteriawithmodel）。
- host sidedeletedropthatsegmenttouchtouchnot to `ctx` Ofgenerationcode，toonlymaketuneuserealsendgenerateandreturnscanreadresult。
- Test：Added `test/client-toolview.test.mjs`（5 items：Register key、historyreturnputnot bounce、presentfieldExecutebounce、
  slotmissingtimedowngrade、deformed ctx not throw）+ `test/task-view.test.mjs` addsoneitems（not Dependencies `exec`）。

### performance：shadowitemlogthinbody 2×，Singleitemsitemloguplimit 4.5 MB → 1.5 MB

`admission-shadow.jsonl` Ofbodyaccumulate **90.6% is `candidates`**（measured 210 Row / 965 KB，candidateoccupy
875 KB），whileReal store per stepthen canproducegenerate 40~60 items（Median 42）。threeplaceallispureredundantremainder：

- `support` / `terms` is**querylevel**amount，withone pre-step innerperitemsconstfix（measured 139/139 Steps）→ mentiontoRowlevel；
- candidateonlymayfromhintchannel（trigger at `Injected` / `dropped` in）→ no longerperitemsrecord `channel`；
- candidatebydividecountlowerseq、`Decision === 'cand'` mustthenatmostbefore → **fullpart cand + byqueuenameaddssufficientto 16 items**，
  truncatebeforeOftotalcountrecordat `candidatesTotal`，not silently。

measuredSingleRow **6071 B → 2935 B（48%）**。samewhenput `shadowMaxBytes` Default 2 MB reduced to 512 KB：
roundturnkeeps onlyOne generation `.1`，soSingleitemsitemloghardpreviouslimitfrom `2×2MB + 2×256KB ≈ 4.5MB` reduced to **≈1.5MB**
（byeveryRow ~1.5KB calculatestillhave ~680 Stepshistorywindowport，farexceed"offlinereplayrecenthistory"placeneed）。
log**thiscomethenishavepreviouslimitOf**（`rotateIfOversized` coverOldOf `.1`，notnolimittraceadd）；
needthoroughnot needlog，`autoContext.shadowLog: false` can。

### Fix：sessionconfigquotaputlongsessionOfaftersegmentpermanentlycauseblind

`maxItemsPerSession` / `maxItemCharsPerSession` from 12 / 4000 liftto **60 / 24000**。itpluralis**Fuse**，
not issectionflowvalve——sectionflowonestraightbySingleround `maxTokens` and `gateCooldownSteps` Responsible，butDefaultvaluetoosmall、genuinelyrealuseamount
surerealtogetdone：measured 5 items root Of 2781 items pre-step（containsroundturnhistory）in **11/81 itemssessionhitfull**，hitfullafterwards
againnoItemsitemInjection（`session-chars` 1115 Steps + `session-items` 119 Steps），and**fullparttailblindStepsOf 72% from
this 11 itemssession**（mostbadOfone 223 Stepsin 168 Stepssilently，endtimesInjectionstopat step 54）。machinesystemoneRownotchange，explicitconfigsmallvalue
canrepeatpresentOldRowfor。

### Fix：configquotaneighbornearpreviouslimitwhenOf「fineseam」silentlynot candiagnose

configquotaforcenearpreviouslimithowevernottouchtopwhen（measured `4000 − 3962 = 38` Chars），everyItemscandidateallpassgetdonefullpartthreshold，howeverforeverfillnot next
mostsmallbody（hint 120 / Trigger 48），atis**permanently**silently——andlogInonlyoneItemsnoamountoutlineOf `budget`。
presentatdiscardwillwithout `remaining` / `need` twonumberchar。

### Fix：InjectioncriteriaOfviewtestmissingport（threeplace）

- sessionlimitflowhitwhen `hintCands` bywholeitemssetempty，silentlySteps**onecandidateallnot persistence**（measured 1420 Stepsfullempty）→
  toaccording toOldevaluatedivide、onlynot Injection，shadowitemrecordonlyanswergetout「not limitflowthisStepswillInjectionwhat」。
- `buildInjection` Ofempty blockearlyreturnbranchmissdone `candidates`，putcandidatealsodiscarddone。
- candidateonlythresholdconclusion、nonebudgetconclusion → everyitemscandidateAdded `Outcome`
  （`Injected` / `budget` / `quota` / `idle` / `gate` / `unscheduled`），and `Decision` positivehand over；
  shadowitemRowotherrecord `scoreQuery`（**realboundary**useatevaluatedivideOf intent + writetargetconcatcombine，andpersonclassmessage `query` not isonereturnthing）
  and `dropped`。

### performance：everyStepsevaluatedividefrom O(C²) reduced to O(C)

`idfCoverage` to**everyitemscandidate**allrebuildonetimeswholeitemscorpusOfwordcollectcombine。genuinelyreal store（72 items）measuredSingleSteps
`buildInjection` **113 ms → 9 ms**；onlylookoverwriteratethatsegmentis 147.5 → 1.3 ms（109×），andperfieldConsistent
（alreadysolidtransformforreturnreturnuseexample）。evaluatedivideateveryitems pre-step allrun，sothisis「everyItemsModelmessage」levelotheropeneliminate。

### Fix：IDF corpusandretrievecorpusnot withsource

`store.js` Of `_rebuildIdf` manualcopydoneonecopy `title×5 + keywords + summary`，whileretrievesideOf
`weightedFieldText` is `title×5 + keywords + summary + **terms** + sourcePath`。atisonlyoutpresentat
`terms` inword `df=0` → bywhenbecomeextremesparsehavewordtakevirtualhigh IDF（`terms` positiveisforfix「onlybefore 300 Charscanretrieve」
addOfmainretrievesurface）。todirectlytune `makeSearchText`，weightselfmovealigned。

### observe：InjectionblockliftheadmarknoteProductionperson

`[Memory Inject] auto-context` → `[Memory Inject] dsh-project-memory · auto-context`。
`source.kind` onlyhostlookgetto（requestSerializeonlytake `role` / `Content`，provider to `.source` zerorefuse），
liftheadisModeland GUI useuseruniquecanlooktoProductionpersonOfplaces。

### Toolsdescriptionfixfix

- `remember` pointtowarddoneone**not storeat**OfTools（`search_experience`）→ to `query_memory`。
- `remember` and `save_lesson` responsibilitymutualneighborhoweverallno sayclearhowwhatchoose → two placesmutualmutualnames specifically（`remember` writeindependentOf
  experiencefile；newbuildinnercontaintakes priority `save_lesson`，itwith scope / merged / promoteupgrade）；`forget` Ofrefcountdescriptionsync。
- `watch_repo` no longerbuilddiscuss「reloadPlugin」（modeldonot tothispiecething）。

### Fix：`writeJsonAtomic` Oftwocopydeputythisalreadydrift

withonefuncnumberat `store.js` and `insight-store.js` eachhaveonecopy。`f9a1389` givebeforeonecopyadded「failsimmediatelydeleteownOf
`.tmp`」，v0.5.0 afteraddOfthatcopyno，writebecomedone「failsafterRetrywithone rename」—— instanttimefailsdownmayRetrysuccess，
thenafteraccording tosamplethrow error。twocopyOfparentdirectoryContractneitherwith（onecopyrequestingalreadystoreat，onecopyself-built）。

afterresultfallat global insight Filesprevious：itwritefailswillpermanentlykeepnext `<file>.<pid>.tmp`，because
`cleanStaleTmp()` onlyscanitemsitem store directory，enoughnot wearing `~/.config/dsh-project-memory/`。

- extractbecome `src/util/fs.js` OfSingleoneimplement：firstbuildparentdirectory，failstimedeletedropownOf `.tmp` andas-isThrow。
- twocopydeputythisdelete；`insight-store.js` cleardropwithofnouseOf import。
- `store.js` two places `mkdirSync(shards)` alreadyredundantremainder，oneanddelete。shardwriteOf mkdir timescountunchanged（1 time，
  onlyismoveintofunccountinner）。
- Test：Added `test/atomic-write.test.mjs`（6 items），contains「`shards/` bydeleteafter store stillwritegetintogo」。

## 0.5.13 (2026-09-28)

adaptconfig DSH 0.2.x。`npm test` **539 → 540 items / 28 itemsfile**。

### Fix：0.2.x previousPluginbywholeitemsstopuse

DSH at profile compositestagesegmentuseRunVersioncoretoPluginOf `@deepseek-ai/dsh*` peer range，tonot previousthenputtheRow
`disabled = true`。this pluginthreesegmentrangeOfpreviouslimitallis `<0.2.0-0`，`0.2.0-rc.1` fallatrangeexternal。afterresultnot is
"certainitemsfunctioncaninvalidate"：`cordis.patch.yml` insertlayerfromnotintoentercompositetree，Tools / command / panel / selfmoveInjectionfullpart
disappear，PluginmanagereasondevicealsorejectsInstallorstartuse。

- `@deepseek-ai/dsh-llm` / `@deepseek-ai/dsh-tools` Of peer rangetraceadd `|| >=0.2.0-rc.1 <0.3.0-0`。
- devDependencies from `0.1.5-rc.1` upgraded to `0.2.0-rc.1`（`@deepseek-ai/cordis` → `^4.0.4`），
  typeCheckandTestalignedRunVersion。
- verify：DSH selfOf `evaluatePluginCompatibility()` judgeforCompatible；separateaway `DSH_HOME` nextrealMount，
  12/12 itemsToolsRegisterintogenuinelyreal ToolRuntime。

### Fix：`BlockAssembler.message(source)` at 0.2.0 changeforrequired

signnameby `message(source?)` receivetightfor `message(source)`。`chatText()` originallynoreftuneuse：Runwhen**not throw error**
（expand `undefined` combinemethod），placewithTestfullgreen、thereforeobstaclesilently，butGroupinstalloutOf assistant messagediscarddropdone
`provider`/`model` returnattr。topass inalreadyresolvedoutOfpathby，andat `test/llm-route.test.mjs` addsoneitemsassert
（onceusenoreftuneuserepeatpresentforredlight）。

### Build：client artifactsnot againeverytimesBuildallchange

`tsdown.config.ts` in CSS ModuleOfclassnamemappingdirectlytimeshistory lightningcss Of `exports`，whileitby Rust
`HashMap` supportsupport，hasher everyProcesswithmachinebroadcastkind —— withonecopy CSS everytimesBuildOfKeyseqallnot with。classnameandhashthisbodystable，
KeyseqatRunwhenalsoonlybyKeytakevalue、not canviewtest，but `client/client.js` iscommitintorepoLibraryOfartifacts，afterresultiseverytimes
`npm run build:client` allproducegeneratepureKeyseq diff，genuinelyrealchangedrownno atnoisein。tobyKeysortediooutafter，connectcontinuethreetime
Buildartifactperbyteconsistent（thisversion `client/client.js` causethishavesinglepropertyOfKeyseqreshuffle，nosemanticchanges）。

### itsremainderhostContract

perpackagecompareto 0.1.5 / 0.1.7 → 0.2.0 Ofpubliccommon API，PluginusetoOfpartially（`defineTool`、`ToolRunContext`、
`agent/pre-step`、`session/event`、`fs/observed`、`commands.register`、client slotposand
`inputTriggers`、`sessions.list` snapshotshapewait）equalforpureincreaseamount，noneedchangegenerationcode。thisversionuniqueneedneedchangesource codeOf
breakbadpointthenisprevioussurfacethat `BlockAssembler.message`。

## 0.5.12 (2026-09-26)

thisversionfiveitemsFix + oneAdded，mainproblemisMemoryOfresident keep、indexreturnattr，Andtwo placesmake TS enhancelayerinvalidate / losegenuinelyOfmissingtrap。`npm test` **476 → 539 items / 26 → 28 itemsfile**。

### Fix：TS enhanceQueueOf TDZ willhitdeadhost（`dsh: fatal load failure`）

```
dsh: fatal load failure: ReferenceError: Cannot access 'p' before initialization
    at enqueueEnhance (enhancer.js)  →  onFileChanged  →  WatchManager.pollRoot
```

`enqueueEnhance()` firststarttask、afterlogrecordQueueentry，andat `finally` Inuse
`enhanceQueue.findIndex(q => q.promise === p)` reversequeryown。`deepParseWithTS()` issyncOf，file
producenot outenhancesymbolwhenTaskbodyusesnot to `await`，`finally` thenatSyncstagesegmentExecute——thiswhen `const p` stillnotcompletion
Initialize。Queueforemptywhen `findIndex` callbacknot bytuneuse，issuenot showshape；Queuenonemptywhenreadto TDZ Of `p`，throw
ReferenceError。watch pollpaireveryitemschangeOf `.js` allatsameonesyncloopintune `onFileChanged`，anddiscarddone
returnsOf promise，notHandleOf rejection byHostwhenbecomecauselifeerror。

- Queueitemsitemtofirstenterqueue，`finally` bytoimageidentityabstractexceptown。
- three fire-and-forget entry pointeachhang catch。
- smoothwithfixdropsyncCompleteOftaskputoneitemsalready resolve OfzombieentrypermanentkeepatQueueinOfissue：withonepathwithinnercontainOf
  aftercontinuetuneusewillhitit，causethenneitherenhance。
- Test：Added `test/enhancer.test.mjs`（6 items），`src/enhancer.js` PreviouslynoTestcover。

### Fix：TS enhancelayerto `.js` Filesfromnoteffective（not divideplatform）

`deepParseWithTS()` tune `ts.createProgram([filePath], {}, host)`，`options` isemptyOf。
TypeScript at**tuneuse host before**thenhaveonewayextendnamegate：`getSourceFileFromReferenceWorker` firstcompareto
`getSupportedExtensions(options)`，`.js/.jsx/.mjs/.cjs` not atitsmidthendirectlyreturns——host rootthisnot willbyask。

whilePluginOf `isTypeScriptFile()` clearsureputthisfourkindextendnameColumnforcanenhancetoimage，watch / lazyindex / `index_repo`
threeItemsentry pointalsonormallyfeedintogo。**resultis TS enhancelayer（README promiseOf"pushguidereturnstype、resolvedwildcardtype、extractconnectport"）
toabsolutelargemultiplecountrealfileonestraightnoproduceout，andnoneanylog。**

- `createProgram` switch to using `{ allowJs: true, noLib: true }`。`.js` / `.jsx` / `.mjs` / `.cjs` from 0 itemssymbol
  restoretonormalproduceout（`isTypeScriptFile()` recognizeOf 8 kindextendnameperoneassert），`.ts` Rowforunchanged。
- **smoothwithfixdrop L2 pairnonotesolve JS Oftextlossinjury。** `applyEnhancedSymbols()` is**in placerewrite** L1 entryOf
  `text`，andOldimplementputrefcountonerulerenderingbecome `${name}: ${type}`：thisrepoLibrary 51 items `.js/.mjs` measured 334 Itemsentryby
  rewrite，86% Ofrefcountbecomedone `: any`，52 itemswithDefaultvalueOfentryIn 36 itemsputDefaultvaluediscarddone——

  ```
  chunkText(text, chunkChars = 3000, maxChunks = 40) — src/chunker.js:1          ← L1
  chunkText(text: any, chunkChars: any, maxChunks: any): any -- src/chunker.js:1  ← Old L2
  ```

  presentatParameteruse**source codetextthis**（`= Defaultvalue` / `?` / `...rest` / solvebuildmodelstyleallkeephold），pushExportOfreturnstypeonlyat
  haveinfoamountwhenonlytraceadd（`any` / `unknown` / `{}` not write）。changeaftersamecorpus：Defaultvalue 0 discardlose，byrewriteOfentry
  in 51% Oftextthisand L1 percharmutualwith（upgradenot againislossinjury），itsremainder 49% multipleoutonegenuinelyrealreturnstype（`: boolean` /
  `: void` / `: () => void` / toimageshape）。
- `.cjs` Ofhabitusewritemethod `module.exports.foo = function () {}` Previouslyproducenot outsymbol：itOfparentnodeis
  `BinaryExpression`，not atfunccountTablereachstyleOfnamecharwhitelistIn——while `isTypeScriptFile()` clearsureput `.cjs` Columnfor
  canenhancetoimage。presentatby `module.exports.foo` / `exports.foo` / Charsstringnextmarktakenamechar。
- enhanceentryOfoneRowdeclareswitch to usingand L1 `buildSymbol()` mutualwithOf ` — ` divideseparate（Oldfor ` -- `）：L2 rewriteOfpositiveis
  L1 Oftext，twokindseparatorwillletwithonefileInOfentrymixqueuetwokindformat。
- **TestSyncaddsolid**：`test/enhancer.test.mjs` previouslyOfassertis `existsSync(store.dir)`——store directory
  onlyneedhaveanyonetime commit thenwillstoreat，beforesurfacefewitemsuseexamplealreadyviaputitbuildgood，thisitemscausethisforeverforgenuinely；itverifyOfis
  "runpassdone"whilenot is"Handledone"。replacebecome `store.entries[rel].some(e => e.enhanced)`，andadds `.js` and
  `.mjs` Ofdirectlyassert。fixed `setTimeout` alsochangebecomepolltoitemspiecebecomestand，slow CI previousnot thenrelyluck。Addedextendname
  overwritesurface、textkeepgenuinely、CJS assertandsilentContractfourGroup（common 13 items；beforethreeGroupOf 11 itemsatOldgenerationcodepreviousforred，silentlyContract
  that 2 itemslockOfis"not addlog"thisdecide，newOldallgreen——itpreventOfisin futurehavepersonputalertaddreturncome）。

### Fix：TS enhanceat Windows previouscausepathwritemethodnot withandwholelayerinvalidate

compiler host use `fileName === filePath` strictmutualwaitcomerecognizeownOffile。TypeScript Internaloneruleuses
`normalizePath`（reverseslashturnpositiveslash、infosolve `.`/`..`、absolutetotransform），while `path.join` giveoutOfisplatformnativeform。
Windows previoustwoedgeCharsstringnot with → `getSourceFile` returns undefined → `deepParseWithTS` returns `[]`。
POSIX previouspaththisthenispositiveslash，thereforefromnot presentshape。

2026-09-26 Of Windows CI thenisthissampleexposeOf（uniquefailsassertis enhancer Of「enhanceresultfallinto store」）。

- pathcomparecompareswitch to using `ts.normalizePath`（with `typeof` fallback：itatRunwhenExportbut `typescript.d.ts` in
  nodeclare，while peer rangeoverwrite TS 5/6/7）。
- `useCaseSensitiveFileNames` no longerhardEncode `true`，tofollowwith `ts.sys`——TS at macOS previousisprobegenuinelyreal
  filesystemwhilenonhardcoded `false`，followitonlyiscorrectlysemantic。
- prebuilduniqueOf `SourceFile` andby**toimageidentity**surerecognize TS receivenextdoneit，not againuse `program.getSourceFile(filePath)`
  returnquery（thatoneStepsInternalwillputmutualtopathconcatprevious cwd，withsampleisfragilepoint）。
- returnreturnassertchangebecome**Charsstringform**：reverseslash（Windows form）、bare `./` segment、bare `..` segment。previouslythatItemsuseOfis
  `path.join(dir, '.', 'shape.ts')`，while `path.join` ownthenwillinfosolve `.`——itand `path.join(dir, 'shape.ts')`
  iswithoneCharsstring，assertatOldgenerationcodepreviousalsoisgreenOf，waitatno test。TS Of `normalizePath` at**anyplatform**allput `\`
  normalizebecome `/`，sothisthreeItemsat Linux previousthen canjudge，no needwait Windows CI。
- twoitems"thisthehaveresultbutno"Ofpath**keepholdsilently**（host no recognizeout root path、`readFileSync` fails），
  butnot thenisnofromdividedistinguishOfblack box：tuneusesideContract（enterqueue resolve、returns `[]`）byassertpositivesurfacelockhold，reasonbywriteatgenerationcodein。
  not dologiscostandreceivebenefitOftradeoff——watch every 15s oneround、everyitemsunaffected bysupportsOf root allwillcollisionpreviousit，byFilesdedup
  also onlyisput"everyroundoneitems"replacebecome"everyitemsfileoneitems"，while"thisroundno enhance"not willproduceoutanyErrorresult。2026-09-26 Of
  lessonis"silently"hideholddonewholelayerinvalidate，butsolvemethodispatchTest（SeepreviousoneGroupassert），not istowardsendendhitchar。

### alreadyknowlimitsystem（thisversionnotdo）：L2 not load TypeScript OfDefault lib

compiler host in `getDefaultLibLocation: () => ts.getDefaultLibFilePath({})` returnsOfis**file**
pathwhilenotdirectory，atisDefault lib fromcomenobyloadpass——explicitmarknoteOftypenormal，DependenciesGlobaltype（`Promise` /
`Array` / DOM）Ofonerulecollapsebecome `any` / `unknown`：

```
export function f() { return [1, 2, 3].map(n => n * 2) }   →   (): any       （loadenter lib afteris number[]）
export const g = async () => 1                             →   (): unknown   （loadenter lib afteris Promise<number>）
```

thisversionputitreplacebecome**explicit**Of `noLib: true` andatgenerationcodeInwriteclearreasonby：Rowforunchanged（measuredtwopersonproduceoutOfsymbolfullyconsistent），
but"no effective"no longerisoneno personwritenextcomeOfintentexternal。

fixitnot stoponeRow：directorygivepairafterwards host stillmuston demandmentionprovide `lib.d.ts` anditsrefuseOf 6 itemsfile（`lib.es5` /
`lib.decorators` / `lib.decorators.Legacy` / `lib.dom` / `lib.webworker.importscripts` /
`lib.scripthost`，common ~2.1MB text）。measuredcost：everyitems program repeatresolved **p50=102ms/file**；putresolvedgoodOf
`SourceFile` cachecross program repeatuse（orgo `ts.DocumentRegistry`）thenissingleproperty ~100ms + everyFiles ~1ms。
thisis"performancereplacequalityamount"Ofproduceproductchoosechoose，keeptonextoneVersionSingleuniquedo。

### Fix：storeCache Ofresident keepestimatecalculateamounterrordonetoimage

`estimateResidentBytes()` use `Math.max(_residentChars, entries * 2500)` estimatecalculateone store Ofmemoryoccupyuse，
twoportpathallnot becomestand：

1. `_residentChars` is `loadJson` readintocomeOf JSON textlongdegree，itsmidpackagecontains `load()` withimmediatelyby
   `stripPersistedDerived` deletedropOfbyte——oldshardstillwith `searchText` / `linkedSymbols`。
   measuredone store Ofreaddisktextisgenuinelyrealresident keepOf **2.09 times**。
2. estimatecalculateat `load()` innerthenbytuneuse，while `searchText` needto `allEntries()` onlymaterialize，withone store
   atmaterializebeforeafterestimateouttwonot withOfcount。

resultishighestimate：thiscancommonstoreOf store bypassearlyperout，nextonetime `load()` repeatreadfullpartshard。at Windows previous
（Defender realtimescanputlargeeverytimesfileread）especiallyitsclearshow。

`deepseek-harness`（11698 file / 70119 entry）measured：

| portpath | load() after | materialize `searchText` after |
|---|---|---|
| Oldestimatecalculate | **167.2MB**（genuinelyreal 63.5MB） | 167.2MB（genuinelyreal 97.8MB） |
| newestimatecalculate | 75.0MB（**+18.2%**） | 104.8MB（**+7.1%**） |

- to `_estimateResidentBytes()` statisticscalculatememorymidOftoimagechart（shapeopeneliminate + `Buffer.byteLength()`，
  CJK at UTF-8 in 3 byte/Chars，use `String.length` willthenlowestimateonehalf），by `_entriesVersion` and
  AddedOf `_materializeVersion` Memorytransform——`evictStoreCache` everytimesneedtowholeitemscacheper store requestand。
  costisVersionchangetransformafterOfOncetotaltimeshistory，coldload +8~11%。
- delete `_residentChars` and `loadJson` Of `sizeSink` refcount。
- `keepKey` exemption（justloadOf store immediatelymakeexceedbudgetalsokeepkeep）keepkeep，butnot againsilently：Singlerealexampleexceedbudgetwhenby root
  alertsingle。

Rowforchanges：peroutchangefew，memoryuplimitmoreconnectnear 256MB Ofthisintent；onlytruepositiveexceedbudgetwhenonlylikewithbeforeonesampleperout。

Test：Added `test/store-cache.test.mjs`（22 items），`storeCache` PreviouslynoTestcover。

### Fix：watch rootno longerpin store，neitheratstartwhenurgentcutreaddisk

`WatchManager` longphaseholdhaveeveryitems watch rootOf store realexample（`this.roots.get(root).store`），while
`removeRoot()` Ofuniquetuneusesideis `watch_repo --watch false`。Twoafterresult：

1. peroutto watch rootnot savememory——`storeCache` discarddone key，watcher stillholdhavethatcopy；
2. onedawnbyperout，nextonetime `load()` willfromdiskpreviousagainbuildonecopy。withone root outpresenttwocopymutualnot visibleOfmemoryState，
   eachwriteeachOfdirtyshard，storeatdiscardupdateOfwindowport。

withonefieldstillmake `restorePersisted()` atstartwhenpairwhole record `watchlist` urgentcutreaddisk：watch passmultiplefewitemsroot，
startthensyncreadmultiplefewitems store Offullpart shard。

- `addRoot()` onlyregistration `{ snapshot, failures }`；Added `storeFor(root)` at `pollRoot()` needneedwhen
  on demandtake，wholeitems `pollRoot` duringcommonuseonerealexample。
- everyitems root fullProcessonlyoneactiverealexample，memoryupper boundreturns to `STORE_CACHE_MAX_BYTES`。

### Fix：parentrootno longerrepeatrepeatindexembedsetOfitemsitemroot

onenoneitemsitemmarkrecord（no `.git`、no `package.json`）Ofcontaindevicedirectoryvia「markrecordmissing → fallbacktosession cwd」
becomeforrootafter，`walkDir()` wouldwhole treeindexonetimes，whiletreeinOfeveryitemsitemitemsitemeachallhaveownOf store。measuredcertainitems
parentrootOf store in **99.9% OfentryisitemrootOfrepeatrepeatdeputythis**，andispassphasesnapshot（partiallysourcefilealreadyfromdiskupdelete）——
thiscopy store nouniquehavepricevalue，howeveroccupyusememory，andatparentrootnext `query_memory` whenReturnoldOldinnercontain。

- `walkDir()` Added `nestedStoreName`：itemdirectoryselfwith store whennot thentowardsnextgo，skippassOfdirectoryputintoreturnsValueOf
  `skipped` field。criteriaisitemdirectorynextstoreat `<itemdirectory>/<memoryDir>/format.json`——onlytruepositivestorepassdiskOf
  store onlycalculatecount，errorbuildOfemptydirectorynot workcount。and `findProjectRoot()` OfresolvedrulethenConsistent。
- `index_repo` and watch pollallstartuse；`index_repo` atresultinColumnoutbyskippassOfitemroot。
- storeamountrepeatrepeatautomaticallyreceivecollect：byskippassOfitemtreenot at `seen` in，alreadyhaveOf `commitFileUpdates(..., { unseen })`
  clearreasonpathwillwillitsremove。upgradeafterfirst `index_repo` oronetime watch pollimmediatelyeffective，not needneedmigrateScript。

### Added：parentrootnothitwhenColumnoutindependentitemindex

previousonesectionafterwards，parentrootno longersaveitemitemsitemOfinnercontain，atparentrootnext `query_memory` askitemitemsitemmust querynot to。presentatthisroot
Memorylayer（doc/symbol）nohitwhen，iooutmostbeforesurfacewillColumnouttherootnextselfwith store Ofitemdirectory：

```
Note: this root keeps no copy of N nested project(s) — each has its own index.
Re-run query_memory with `root: <path>` for the one you want:
- <path>
```

- TriggeritemspieceonlylookMemorylayer：insight/experience isgloballayer，androotnoclose，not shouldcoverdropthisitemshint。
- hintsetatmostbefore，because `truncate()` screenshotOfistail，while procedure classentrySingleitemscanexceed 600 Chars。
- onlyaffect `query_memory` Ofnothitpath，not involveInjection。

**verify**：`npm test` 518 items / 28 itemsfilefullgreen；`npm run typecheck` throughpass；`npm run eval:injection`
peritemsunchanged（hit 14 / False positives 0 / leakcall 0，P = R = 1.00）。

## 0.5.11 (2026-09-25)

### Fix：doc↔symbol chainconnectno longermaterializeinto entry（genuinelyreallargerepoLibraryOfMemoryandIndexopeneliminate）

`linkedSymbols` is**crossentityderiveclosesystem**（one doc chunk chainconnecttowhichsomesymbol，takedecideatsymbolTableOfwhenbeforestate），
OldimplementbutatIndexwhenputitcalculategood、writeinto `entry` andpersistence。measuredthisrepoLibraryownOf store（11698 file / 70119 entry）：

- 17174 items chunk common **3,948,420** itemslink slot，onlytoshould 15,456 itemssymbol，Single chunk mostmultiple 2231 items；
- uniqueOfinfocostperson `query_memory` onlyreadbefore 5 items——storedoneinfocostamountOf **46 times**；
- loadthis store OfHeapoccupyuse **443MB**，link slotisitsmidmostlargeOfoneblock；
- everyitemsindexCommitpointstillneedtowholeLibrarydo O(chunks × symbols) repeatscan，andrely `markFile` markdirtytraceinvalidate，
  nothen"docsfirstindex、symbolafterto"willpermanentlydiscardchainconnect。

presentatchainconnectat**Readphase**useevery store Ofsymbolindexsolvecalculate（`src/link.js` Of `resolveLinkedSymbols`）：
pure latin symbolnameusesreversequeueTablebywholewordquery，CJK/mixcombinenamekeepkeeporiginalhaveedgeboundarysemanticOfpositivethenreturnreturn；becomethis O(this chunk wordcount)，
andsymbolTablerulemodelnoclose。sorttohittimescount → namecharlongdegree → id（Oldimplementhand overgiveinfocostpersonOfbefore 5 itemsissymbolTableinsertseq，
immediately"arbitrary 5 items"，thisisthistimesalsofixdropOfRowfor）。

- **memory**：withone store OfloadHeapoccupyuse **443MB → 129–196MB**，RSS **581MB → ~300MB**；
- `linkedSymbols` atLoadtimefromOld shard stripaway、writeenterwhennot thenproducegenerate；diskupOfstoreamount shard willatthatfile
  nexttimesreindextimeselfthencompressreal（not mainmoverewrite 11698 items shard）；
- delete `linkEntries` Export，And `commitFileUpdates` Of `link` refcount（itonlyfor"midintervalbatchtimeskippass、
  mostafteronebatchstatisticsonerebuildchainconnect"whilestoreat）；`enhancer` / `index-doc` inchainconnectrebuildtuneuseoneandremove；
- `query_memory` Of `references` iooutformatunchanged，`test/run-test.mjs` Ofchainconnectuseexampletoassert
  resolveddeviceRowfor，andAdded"docsfirstindex、symbolaftertocan alsosolveout"and"limit / sorted"returnreturn。

### Fix：itsremainderderive/midintervalfieldandtwo placesnoboundarycache（bodyaccumulate、memory、poll）

nthoneroundgodropdonechainconnect，thisroundputremainingnextOfputlargesourceandconstantresidentopeneliminateonestartreceivedrop。withone store（11698 file /
70119 entry / indexsourcecode 108.5MB）measured：**persistence 361MB → 93MB**（old store bynextsurfaceOfautomaticallycompressreal
receivecollect；thenstackadd type-cache selfhealclearreasonafteris **73MB**），load **1017ms → 279ms**，Heapoccupyuse
**129–196MB → 101MB**，`recallItems` p50 **53ms → 47ms**。

- **`searchText` not againpersistence**（save 22.7MB）。it is `weightedFieldText` Ofpurederiveresult，changebecome
  `allEntries()` atMemoryInon demandmaterialize；writetimeand `linkedSymbols` onestartstripaway（`PERSISTED_DERIVED`）。
  retrievesemanticandiooutunchanged；DiskandLoadresolvedchangefew，Heapoccupyusebasethisholdflat（materializechangetofirsttimesquerytimedo）。
- **symboldeclarelimitlongbecomeoneRow**（`oneLineDeclaration`，≤200 Chars）。TypeScript enricher beforeput
  interface Of**fullpartbecomemember**concatinto `typeSig`、thenwholebodyfallinto `text`/`typeSig`（measuredsymbolentryflatequal
  1.25KB，itsmid `text` 648B），whilethisTwofieldnoneanyReadside。presentat interface onlykeepbefore 6 itemsbecomemember +
  `… +N more`，`typeSig` not againpersistence。generationcodelayer **31% → 19% source code**，README soundnameOf"oneRowdeclare"
  bythisnthsinglebecomestand。
- **storeCache bybytebudget + LRU**。originalcomeonlybyitemscount（32），whileSingleitemslargerepoLibrary store measuredresident keep
  130–200MB；presentatsamewhenlimitsystemitemsnumberandestimatecalculateresident keepamount（256MB，agree 2.5KB/entry），hitwillputentrymoveto
  queuetail，hotOfnot willfirstbyperout。
- **delete type-cache（TS enhanceresultCache）**。itbyinnercontainhashcacheenhanceresult，butthreeenhanceentry point
  （lazy Of `fs/observed`、watch poll、`index_repo`）**allonlyat"filealreadychangeandreindex"afterwards**
  onlyTrigger，thiswheninnercontainhashmustthenisnewValue——thiscacheforeverhitnot done。measuredthisrepoLibraryremnantkeep 9827 itemsfile
  （`du` 41MB，innercontainitsreal 9.2MB，agree 31MB is 4KB blockopeneliminate）。presentat `load()` willselfhealdeletethatdirectory；
  filechangemorenormallyTriggerenhance，Processinnerstillby `enhanceQueue` by (relPath, innercontainhash) dedup。
- **watch pollemptyidlereturnavoid**。pollis O(tree) Of walkDir + perfile stat（thisrepoLibrarymeasured 58–87ms），
  originalcomefixedoneround、not managehavenonechangeallatgrind I/O。presentatchangebecomerecursivereturn `setTimeout`：nochangetransformwhenfliptimes
  returnavoidtomostlong 2 divideclock，anychangetransformimmediatelyreturnto `watchInterval`。basestandardintervalsamewhen **15s → 30s**
  （stillcanconfig）。
- **deletedeadgenerationcode** `rankEntries` / `rankEntriesMerged` / `store.searchEntries`：itpluraleverytimestuneuse
  all `buildBm25` fullLibrarytokenize（70k itemsitemmeasured p50 1.4s），Productionpathnonetuneuseside；mutualcloseTestswitch to usinglineprevious
  genuinelypositiverunOf `rankEntriesStreaming` / `rankEntriesMergedScored`。

**storeamount store OfcompressrealisselfmoveandBoundedOf**：LoadwhenputwithderivefieldOfoldshardputintowaitcompressrealQueue，thisafterarbitrarysingle
`save()`（watch poll、index、writeallwillTrigger）mostmultipleaddswrite `COMPACT_BATCH = 200` itemsshard，untilQueue
clear。upgradeafternot needneedreindex，neitherwillatfirsttimestartwhenonetimepropertyrewritewholeLibrary；thinkmakeitimmediatelyruncomplete，withconvenientindexonetime
can。fordonemakecompressrealnot producegeneratedeputyworkuse，IDF cacheOfinvalidateKeyalsofrom"anydirtywrite"changebecome entries Ofchangecalculatecount
（`_entriesVersion`）——IDF onlyDependencies entries，onlywriteexperience/insight oronlydocompressrealallnot therebuildit。

### docs

- README Of `npm test` assertandmeasuredaligned：360 → **476**（coreheart 184 → 205、host-contract 9 → 10；
  addsupPreviouslyleakrecordOf task-view 6 / root-guards 79 / store-gitIgnore 9）；
- twocopy README Of"hand overcrosschainconnect"machinesystemdescriptionby"indexafterMounttoentry"to"ReadphasebywhenbeforesymbolTablesolvecalculate"；
- `watchInterval` docspatchchargeemptyidlereturnavoidsemantic；"tightpiece togetherproperty"onesectionswitch to usingmeasuredzoneinterval（symbolsparsesparseitemsitem ~0.5%，
  symboldenseOf TS monorepo ~19%），no longerput 0.5% whengeneraltimesvalue。

## 0.5.10 (2026-09-24)

### Fix：commonsharetemporarywhendirectorystilltheniscanuseOfMemoryroot（issue #5 presentfieldrepeatcoreOfaddschargedetects）

@jinchaofeiyang at issue #5 Ofaddschargematerialinpointout `isUnsafeRoot('/tmp')` at macOS previousReturn `false`：
`os.tmpdir()` at macOS previousis `/var/folders/…/T` this**everyUserprivate**directory，commonshareOf `/tmp`
（→ `/private/tmp`）is**otheronepath**，0.5.9 beforenot atlistIn——atis `cd /tmp && dsh` stillwouldwholeitems
/tmp whenitemsitemroottotalScan，andhomedirectoryiswithoneclassissue。Windows withreason：`C:\Windows` byreject，but
`C:\Windows\Temp` isprecisesureMatchoutsideOfleaknetpath。

- everyUsertemporarywhendirectoryand**commonshare/system**temporarywhendirectorymergedbecome"temporarywhendirectory"oneGroup：POSIX `/tmp`、`/var/tmp`、
  `/private/tmp`、`/private/var/tmp`、`/var/folders`、`/dev/shm`；Windows `%TEMP%`、`%TMP%`、
  `%SystemRoot%\Temp`、`%windir%\Temp`。stillisprecisesureMatch——`/tmp/myproj` suchitemdirectorywork normally
  （PluginownOfTestcliptoolthenDependenciesthispoint）。
- rejectstextcaseevidencethisdistinguish"shared temp directory"andcagestatisticsOf"system directory"。

### Added：reversestraightrealizeioenterOfreturnreturnTest（presentfieldrepeatcorerequestingOfnth 1 point）

`/opt/homebrew` isby `VCS_MARKERS` Of `.git` **mainmoveselect**Of（ARM Mac Of Homebrew is git clone），
not isfallbackerrorjudge。so"rejectbeforesuffix"mustcancompresspass"combinemethoditemsitemmarkrecord"。`findProjectRoot` presentatsupportsInjection
`isUnsafe` judge，atisthisitemsioentercanwithatarbitraryplatformprevioususeonetemporarywhendirectoryrepeatpresent：

- controlGroupproveclear：only `.git` whenthatdirectorysurerealwillwhenchoose（nothenthisItemsuseexamplewhatallno test）；
- addbeforesuffixrejectaftermustfor `null`，andprevioustrace backatedgeboundaryplaceStop；
- edgeboundaryoutsideOfbrotheritemsitemunaffected byaffect。
- otherexternaluse `path.win32` / `path.posix` modeldrafttwoplatform，puteachOftemporarywhendirectoryandsystembeforesuffixassertat
  **arbitrary runner** previous（macOS Of `/tmp` missingportpositiveisrelythisonlycancanat ubuntu CI previousbydetects）。

### Added：store directoryselfmeIgnore（no longerneedneeduseuserchange `.gitIgnore`）

makeUsermanualmoveput `.dsh-project-memory/` writeintoownOf `.gitIgnore` isitemssetcalculatemissingtrap：forgetdonethenissingleerrorcommit，
whilePluginneitherthegoswitch to usinguserOffile。presentat store atselfdirectoryInwriteoneitems `*` rulethen（`<store>/.gitIgnore`）——
git willReadworkzoneinarbitrarydirectorynextOf `.gitIgnore`，`*` connectthisfileselfonestarthit，atis `git status` /
`git add -A` inwhole treeallnot outpresent，useuserzeroconfig。oldVersionkeepnextOf store atnthsingle `load()` whenselfmovepatchprevious。

- smoothwith：byIgnoreOffilenot willby `git clean -fd` delete（nottraceandnotIgnoreOfwillbydelete）。
- thinkfollowwearingrepoLibraryCommitMemory：`git add -f .dsh-project-memory`（alreadytraceOffileunaffected byIgnorerulethenaffect）。
- returnreturnuseexample `test/store-gitIgnore.test.mjs` usetrue git repoLibraryverify：store not into `git status`、useuserOf
  `.gitIgnore` percharunchanged、`git clean -fd` after store stillat、repeatrepeatsavenot rewritethatfile、history store first
  `load()` immediatelypatchprevious。

### docs（presentfieldrepeatcorerequestingOfnth 2 point）

- README putroot policywritebecomereftestdocsportpath：rootresolvedorder、excludelist、scanuplimit（20000 file / 12 layer；
  truncatedwillatresultInexplains，andnot deleteno scantoOfentry），And store OfselfmeIgnore。

## 0.5.9 (2026-09-24)

### Fix：issue #5 —— athomedirectory / `/opt/homebrew` automaticallybuildindexput DSH supportto OOM

threerootcausestackadd，missingoneitemsallrepeatpresentnot outreportpersonOfpresentimage：

- **`findProjectRoot` wouldarbitrarydirectoryupgradeformatbecomeitemsitemroot。** Oldimplementhavetwoitemspath：`looksLikeProjectRoot`
  onlyneeddirectoryInhave `lib`+`include` ofclassOf"source codedirectoryname"thenrecognize（`/opt/homebrew` positivegoodhit），Andfindnot to
  anymarkrecordwhenfallbackreturns `path.dirname(filePath)`（readhomedirectorynextOfscatterfilethenputhomedirectorywhenroot）。otherexternal
  ARM Mac Of Homebrew is `git clone` to `/opt/homebrew` Of——**thatinhave `.git`**，soSinglerely
  "only recognizesitemsitemmarkrecord"stillthenwouldwholeitems Homebrew judgebecomeitemsitemroot，dangerbeforesuffixmustexplicitColumnlist。
- **`.dsh-project-memory` owncalculateitemsitemmarkrecord，shapebecomeselfmesolidtransformloop。** `shadowLog` Default on、everyStepswritediskbefore
  `mkdirSync`，soonlyneedathomedirectoryInstartpasssingle dsh，thedirectorythenbybuildoutcome；thisafterreadhomedirectorynextarbitraryfileallwill
  putrootresolvedreturnhomedirectory，homedirectoryby**permanently**lockbecome"itemsitem"（andwriteinto `watch.json`）。
- **scan/indexfullchainpathnonepreviouslimit。** `walkDir` syncputwhole treeAccumulatebecomeonecountGroup；`index_repo` Accumulatefullypart
  updates only commit single（peakvalue = whole treeOfentry）；`DEFAULT_IGNORE` Does not contain `Library`/`Documents`/
  `Cellar`；watch every 15 secondputthiscutrepeatrunonetimes。

Fix：

- Added `isUnsafeRoot` / `assertSafeRoot` / `resolveSafeIndexRoot`：filesystemroot、homedirectoryandits**all
  ancestorfirst**、commonsharetemporarywhendirectory、systemandPackagemanagereasondevicebeforesuffixonerulerejects，and**byplatformdivideGroup**（POSIX：`/opt/homebrew`、
  `/opt`、`/usr`、`/usr/local`、`/home/linuxbrew`、`/nix` …；Windows：`%SystemRoot%`、
  `%ProgramFiles%`、`%ProgramData%` …）——`C:\opt`/`C:\usr` is Windows previousOfnormaluseuserdirectory，
  setuse POSIX listalreadyerrorinjuryalsoselfmutualcontradiction。judgeis
  **precisesureMatch**：onlyrejectsthissomedirectorythisbody，itemdirectorywork normally（`~/Library/Mobile Documents/…/proj` stilliscombinemethoditemsitemroot）。
- allwillwrite/scanOfentryunifiedpassthiswayclose：`index_repo`、`watch_repo`、`index_doc`、`remember`/
  `forget`/`lesson`/`query_memory`/`memory_stats`/TaskTools、watch managereasondevice、`autoIndexOnFirstUse`。
- **itemsitemroot derivationreceivecollectbecome `util/fs.js` inuniquestrategy**，lazyindex / Sessionlog / TaskBridge / allTools
  usewithonesetorder：explicit `root` → explicitlogrecordOfroot（`watch_repo`）→ recentOf VCS/clearSinglemarkrecord →
  **sessionworkdirectorythisbody（onlyneedit isSecuritydirectory）** → `null`。Oldimplementis"markrecordtakes priority，findnot tothenfallbacktofile
  placeatdirectory"，andlog/Toolssidedirectlyuseoriginalbegin cwd、lazyindexusemarkrecordroot，withonesessionwilldividesplitbecometwo store。
  presentat"havenomarkrecord"no longerdecide"cancannotuse"——onlydecide"thisrootisdeclareOfstillispushfixOf"。nomarkrecordOfscatterdirectory
  stillthen**not will**byupgradeformat：onlysession cwd（person explicitchoosechooseOfworkposition）onlyhavethisresourceformat。
- **pushfixrootwillthroughtellmodel**：rootfromnomarkrecordOfsessionworkdirectorywhen，firsttimesInjectionbeforetraceaddoneRow"Memoryroot = X
  （noitemsitemmarkrecord，bySessionworkdirectorypushfix）；ifneedchange，give index_repo / watch_repo / remember /
  query_memory pass `root: <dir>`，OratitemsitemdirectoryInRestart dsh"。everyitemsSessionsingle，andconstantresidenttaskcardwithclass
  （statedeclare，not occupyentryquota），`autoContext.rootNotice: false` canclose。
- dangerrootin**selfmovepathzerodeputyworkuse**：lazyindexnot index、auto-inject not read store alsonot writelog（no longerput
  `.dsh-project-memory` `mkdirSync` intohomedirectory）、TaskBridge not buildarchivenot recordfile；immediatelymakebyexplicittuneuseOfTools
  alsowillreceivetocanExecuteOfrejectsdescription，onlynewConfig `allowUnsafeRoots: true` onlyputRowexplicittuneuse。
- Boundedtransform：`walkDir` returns `{files, truncated}` andsupports `maxScanFiles`（Default 20000）/`maxScanDepth`
  （Default 12）；`index_repo` every 200 itemsfilebatchcommit；**truncatewhennot Execute"deletethisroundnotSeetoentry"Ofclean**
  （no scanto ≠ bydelete，nothenonecopybypreviouslimittruncatedOftreeeveryroundallwillselfmeclearonehalf）；`DEFAULT_IGNORE` addsenter
  `Library`/`Applications`/`Cellar`/`Caskroom`/`Frameworks`/`DerivedData`/`Pods` wait。
- selfheal：`WatchManager.restorePersisted()` usenewcriteriaremovehistorylegacykeepOfpollution watch root（homedirectory、
  `/opt/homebrew` wait），useusernot needneedmanualdelete `watch.json`。
- noitemsitemOfsessionnot againsilently：`/tasks` waitcommandgiveoutclearsureexplains，auto-inject at stderr hintsingle。

verify：Added `test/root-guards.test.mjs`（69 items：judgeandexampleexternal、**use `path.win32` atarbitraryplatformprevious
modeldraftverify Windows branch**、everyitemsentry pointOfrejects、historypollutionselfheal、Securitynomarkrecord cwd work normally、pushfixrootthroughtell、
logandlazyindexusewithoneroot、truncatednot errordelete、auto-inject silently）；
`test/run-test.mjs` InDependenciesOldsemantic（startsendstyle、fallback、temp ceiling）OfasserttonewContract；
`injection-audit` / `injection-budget` Ofcliptoolrootaddsupitemsitemmarkrecord，avoidsrootthroughtellmixintoitpluralOfcalculatecount。
totalTestand `npm run typecheck` throughpass。

### DevelopmentTools：typecheck from「onestraightnot canuse」fixtocanrun，andconnectenter CI

- root `tsconfig.json` Of `include: ["src/**/*"]` atpure JS sourcecodeandnotopen `allowJs` when**Matchnot reachanyioenter**，
  `tsc` onlywillreport `TS18003`；`tsconfig.client.json` alsofromnotthroughpasspass（`.ts/.tsx` aftersuffixImport `TS5097` ×13、
  CSS Modules nodeclare `TS2307`、`session-id.js` notype `TS7016`、`catch (err)` take `.message` `TS2339`）。
  presentat：rootitemsitemopen `allowJs`（`checkJs: false`，onlydoresolvedlevelvalidates），Clientitemsitemopen
  `allowImportingTsExtensions` + `allowJs`，andadds `src/client/css-modules.d.ts`；Added `npm run typecheck`，
  CI at `npm test` beforeExecute。**no**rebuild `client/client.js`：thatplacenarrowispuretypechange，artifactspercharunchanged。

### refactor：stepReadreceivecollectforSingleonepurefunccountModule（noRowforchange，containstwo placesdeliberateOfsemanticaligned）

- **withonesetReadlogicpreviouslycopydone 8 copy，andandalreadyviadrift。** `commands/tasks.js`、`commands/task-actions.js`、
  `tools/query-memory.js`、`tools/task-tools.js`、`tools/lesson-tools.js`、`setup/taskbridge.js`、
  `auto-inject.js`、`reflection-pipeline.js` eachimplement「takesteptextthis / returnonestate / numbercompletiondegree」：taketextdividesplitbecome
  `Content ?? text` and `Content || text` twokind，statereturnonedividesplitbecomethreekind（noValidate / `Set` whitelist / countGroupwhitelist）；
  thisexternalstillhave `timeAgo` ×2、`sessionIdOf` ×2、`textOf` ×2、`done/total` innerlink ×2。presentatstatisticsoneto
  `src/util/task-view.js`（`stepContent` / `stepStatus` / `stepProgress` / `timeAgo` / `sessionIdOf`），
  messagetextthisextractandenter `src/util/text.js` Of `textOf`。
- two placesdeliberateOfsemanticdecide（**not isstrokeerror**，by `test/task-view.test.mjs` pin）：
  1. `Content` foremptystringwhen**no longer**fallback `text` —— explicitclearemptyOfstepnot thetopoutOldtextthis；
  2. `/tasks todos` receivetoCharsstringStepsstepwhennot thenbysilentlyFilterbecome「0 items」whileclearemptystep，toby `pending` accept。
  invalid `status` onerulenormalizefor `pending`（host `todo/write` only recognizesthatthreecombinemethodvalue）。
- verify：genuinelyreal store（28 task / 150 step）Ofstatetakevaluethisthenonlythreecombinemethodvalue，sonormalizetopresentstorecountevidencezeroaffect；
  `git stash` beforeaftereachrunsinglereal `/tasks` snapshot，iooutpercharmutualwith；total 182 itemsTestand `typecheck` equalthroughpass。

## 0.5.8 (2026-09-22) — standardenterOfcanrepeatpresentproperty + dsh 0.1.7 Compatible

### CompatiblepropertyFix（dsh 0.1.7 mustcrash）

- **`message.source.kind: 'plugin'` willby 0.1.7 Hostrejects，causewholeroundRunfails。** sessionformatstyle v4 start
  `MessageSourceMap` is"everyitemsProductionpersondeclareownOf kind"Ofcanmergedlinkcombinetype，**no** `plugin` fallback；
  HostatEncodepersistencethatonecarvethrow `format v4 message requires a producer-owned source kind`
  （`session-format-v3-to-v4/src/message-sources.ts`）。presentatwrite `plugin:dsh-project-memory`
  ——thispositiveisHostownOf v3→v4 migratepairthis pluginhistorymessageOfchangewriteresult，newwriteOfandMigrateafterOfOld messagesis**withone
  ProductionIdentity**（alreadyusehostmainrealEncodedeviceverify：new kind throughpass encode + native restore，Old kind by encode /
  `assertV4MessageSources` / `assertV4SourceRowAdmission` threeplaceConsistentrejects，v3 logmigrateafterpositivegoodfalltonew kind）。
- self-triggergate（`lastUserText`）from"look `source.plugin` field"to `isOwnInjection()`，samewhenrecognizethreekindhistoryshape
  （`plugin:dsh-project-memory` / `project-memory` / `plugin:'dsh-project-memory'`）。migratewill**discarded**
  `plugin` field，placewithOldcriteriaatMigrateafterOfhistorypreviousoneruleinvalidate——that timeletpreviousoneStepsOfInjectionbodychangebecomethisStepsOfretrievequery。

### CompatiblepropertyFix（dsh 0.1.7 paneltakenot reachsession）

- **sessionColumnTablesnapshotstructurechangedone，panelcausethisforevertakenot reachsession。** 0.1.7 Of `SessionListState` is
  `{ ids, byId, phase, projectionsBySession }`，whilePluginreadOfis `snap.current` and `snap.items`
  ——**Twofieldallalreadynot storeat**（See `session-controller/.../sessions/service.ts`）。atis
  `useSessionId` permanentlyReturn null：paneltoppartdisplay「stillnonesession」，itemsitem/GlobalMemoryViewreport
  `withStepsfails: no session / commands service`。while**taskViewrenderingOfis task-data-store inOfcache
  snapshot，lookstartcomenormal**，sothisthereforeobstacleextremeeasybyerrorreadbecome"countevidenceformat / OldVersionCompatible"issue。
  resolvedextractbecome `src/client/session-id.js`（purefunccount + Singletest），twokindshapeallread。thisisthisversionnththree dsh 0.1.7
  breakbadpropertychange（beforeTwo：`message.source.kind`、ui-primitives chartmarkname）。
- **panelfollowwithsessioncutreplace。** light"resolvedoutonenon null Of id"stillnot enough：fallbacktake"listInnthonenon blank"，
  it**not withuseusercutreplacetowordschanges**，panelwillonestraightstopatsameoneSessionprevious（fromanddisplayotheroneitemsitemOftask）。
  0.1.7 judge"whenbeforeSession"Ofpositivestylebased onis `SessionSummary.retainedBy.mainView > 0`：mainViewpositiveat retain
  OfthatitemsthenisuseuserpositiveatlookOfthatitems（nthonesidewithmodelcriteria，See `ui-layout/DocumentTitle.tsx` and `ui-session`）。
  itthenat**ColumnTablesnapshotOf `byId` Rowprevious**，while retain calculatenumberchangeswill `list.set(...)` rereleasesnapshot
  （`session-controller/.../service.ts` Of `publishRetention`），soSubscribe `ctx.sessions.list` Of
  panelwillatcutreplacewhenselfmoverepeatrendering——thisitemsmustgosnapshotinnerfield，**cannototheropen `retainInfo()` Subscribe**，nothencutreplace
  not willTriggerrepeatrendering。takes prioritylevel：`current`（Oldshape） → `mainView > 0` → nthonenon blank → nthone。
- MemoryViewatnoneactiveSessionwhen**no longerreport「withStepsfails」**：paneltoppartalreadyviadisplay「stillnonesession」，
  repeatrepeaterrorwillmakepersonwithforMemoryLibrarybaddone。

### `/` menuSingle：commandhavedonechartmarkanddivideGroup，andnot thenrepeatrepeat

- **threeItemshostCommandmergedbecomeoneitems `/tasks`**（`src/commands/workflow.js`）。`/task` and `/insight` Ofaction
  becomefor `/tasks` Ofsub-verb（`/tasks switch <id>`、`/tasks insight list project` …），bycardbyknob via
  `remote.commands.execute` drive。reason：**HostcommandonlyneedRegisterthenwilloutpresentat `/` menuSingleOf「instruction」smallsectionin，
  Pluginnomethod hide**（`commands.list()` and `commands.execute()` readwithoneView，`CommandDefinition`
  alsono hidden field），threeItemscommandthenisthreeRowgonot dropOforiginalbeginRow，andself-builtdivideGroupshapebecomerepeatrepeat。
  mergedaftermenuSingleinrepeatrepeatreduced tooneRow —— whilethatoneRowisPluginExecutehost sideworkOfuniquechannel（PluginnoneownOf
  client→host RPC，`api/remotes` OffarprocesslifenamespaceishostassemblyphasehardcodedOfwhitelist）。
- `/tasks` **deliberatenot declare `input`**：onedawndeclarethenis leadingInput，`ui-commands.matchEnter` towith input
  Ofcommandonerulereturns claim，manual type `/tasks` returncarwillbyreturnfillandrequestingagainbyonetimereturncar。not declarethenbare `/tasks` singlereturncar
  immediatelyExecute，andmergedbeforeconsistent。cost：`/tasks switch x` suchmanual typewithrefRowno longerrecognizeworkcommand（willasnormalmessagesendgive
  model）——thissomeactionOfentry pointthiscometheniscardbybutton。
- Addedself-built `/` Triggersource（`src/client/slash.ts`）：threeViewentry point（task / itemsitemMemory / GlobalMemory，repeatuse
  panelalreadyhaveOf `view.*` text）outpresentatwithchartmarkOf「workflow」Groupin，titlebylanguageswitchzh-entext。
  why mustself-builtsource：`/` menuSingleOf「divideGroup」thenisTriggersource，whilehostmain `ui-commands` onlygiventhoneside
  `definitionId` whitelistconfigchartmarkandChinesetitle（`presentation.ts` Of `HOST_FACES` / `SECTION_ROWS`），
  host `CommandDescriptor` alsoonly `name/description/input`——nththreesideHostcommandchangeconfigalsochangenot outchartmark。
- divideGrouptitlego**candidateOf `section`**，not uses `slash.menu` dictionary：the namespace by ui-input-trigger uniqueoccupy，
  `register('slash.menu','zh')` willthrow `already has locale`，unknown key thenoriginalsamplereturnshowsourcename；
  MenuView at「GroupinnertaskoneRowwith section」whennot renderingGrouptitleRow，renders only section title——titletextcasecausethisreturnto
  Pluginmanualin，stillcanduallanguage。
- sortedtake `order: 1`：queueathostmaininnersetsource（Default 0）afterwards，not grabmainposition；nocansamewhenfullsufficient"atHostafterwards"and
  "atallOtherPluginbefore"Oftakevalue。
- Compatibleproperty：`inputTriggers` is**softDependencies**（not intotop level `inject`，nothennone slash ServiceOfhostrootthisnot willload
  this plugin，Task panelwillonestartdisappear）；wholesegmentRegistertwolayer `try/catch`，Registerfailsonlydowngrade、not throwpass through。thissourcenot implement
  `matchSpace`/`matchEnter`，manual typeCommandandpaneltuneuseOfRowforfullyunchanged。

### Injectionprecisedegree

- `autoContext.hintMinCoverage` outfactoryvalue `0.30` → `0.45`。genuinelyreal store（43 Itemswithsourceinsight）previous，toaccording toGroupfieldscene
  「change pptx timepoke」with Cov 0.32~0.35 Injectiondone 3 Itemsnoclosehint：withsourcecorpuscommonsharewordmultiple、IDF discriminative power flattened，
  "shortiteminpull outwillarmy"canpass 0.30。0.45 fallatmeasureddividelayoutOfemptygap（False positives ≤0.35、nextonetruehit ≥0.49）。
  8 itemsgenuinelyrealsessionOfInjectionCharsfrom 33,143 reduced toagree 30,367（−8%），toaccording toGroupzeroes。
- `readiness-eval` Addednth 7 itemsthornyround，put `hintMinCoverage ≥ 0.45` pin（combinebecomemarknotecollectto 0.30~0.60 
  wholesegmentnot sensitive，keepnot holdthisvalue，reverseexampleonlyatReal store previous）。

### makeuserecordaccount（fixonewilleatdrophaveuseMemoryOfmissingtrap）

- `applyDecay` / `pruneItems` judgeactivedegreeonlylook `lastHitAt || updatedAt || createdAt`，while `lastHitAt`
  Previously**only**by merge/reinforce write（= modelalsowritedoneoneitemsmutualnearknowrecognize）。atis"daysdaysbyInjection、butno personrewriteit"Of
  itemsitemat `decayDays`（90）afterbyselfmovearchive——usegetmostmultipleOfreversewhilewaitatno personusepass。README in"decay/capacity
  prune archived entries only"Ofsaymethodandgenerationcodenot symbol，alsomorepositive。
- Added `recordHit()`，andputtwomakeuseentryconnectprevious：`agent/pre-step` InjectionSuccessafterwrite `hitCount`/`lastHitAt`
  **andstandimmediatelypersistence**（Injectionpathnot goitsit `save()`，onlymarkdirtythenwillatProcessexitwhendiscard）；`query_memory` hit
  insight whenrecordaccount（hotpathonlychangememory + markdirty，not forcepersistence）。
- semanticis"exposelighttimescount"，not is"byadopttimescount"；accountingnot refandanyInjectioncriteria，failssilent。

### shadowitemrecord（makethresholdValueissuecanwithofflineanswer）

- Added `admission-shadow.jsonl`：**everySteps**oneRow（containszeroInjectionOfsilentlyStepsandpairaccording toGroup），withthisStepsfullpartbyevaluatedivideOf
  candidate + criteriafeature（`rel` / `Coverage` / `matched` / `support` / `terms` / `Decision`）andfieldscene
  （`query` / `ops` / `writes`）。Main logonlyattrueOfInjectiontimewrite，silentlyStepszerotraces → "replaceitemsthresholdvaluewillhowsample"
  forevernomethodofflineanswer，alsoAccumulatenot outtrainingSamples。`Decision` directlypointouteveryItemscandidatecardatwhichoneclose。
- `scoreHints` onlydoaddmethod：shadowitemcandidateSingleuniqueoneItemspath，`hints` / `dropped` OfRowforonecharnotchange。
- config：`autoContext.shadowLog`（Default true）/ `shadowMaxBytes`（Default 2 MB，exceedlimitroundturn `.1`）。
  onlywrite、not into prompt、not flower token；any IO failssilent。

### canrepeatpresentproperty / Tools

- `test/injection-scenarios.test.mjs`：`--selfcheck` previouslyqueueat `--store` Branchbeforeand
  `process.exit(0)`，cause `npm run selfcheck:triggers` **constfix**hitprintcombinebecomepool——README promiseOf
  "lookyouownwhichsomeentrypushnot move"fromnotgenuinelyOfreadpassuseuserownOfentry。presentat `--store` takes priority，notgivewhenselfmoveprobe
  `./.dsh-project-memory/insights.json` and `~/.config/dsh-project-memory/global.json`。
- `--store` modelstyleAdded**toaccording toGrouphardgate**：expect foremptyOffieldscenemustzeroInjection，nothenexitcode 1；Added
  `--hint-Cov <n>` useatreplaceoneitemsbottomlinereplay（choosethresholdvalueOfscanport）。
- **addsdeclarestandardenterKnob**：`gateCooldownSteps` / `maxItemsPerSession` / `maxItemCharsPerSession` /
  `hintMinCoverage` / `hintMinMatched` / `hintMinSupport` / `LegacyScope` / `auditLog` /
  `auditMaxBytes` self S2/S4 startthenat `cfgEngine` effective、README alsoonestraightwritewearing，butfromnotintopass `Schema`——
  via `cordis.patch.yml` configitpluralwillbyHostby「not a declared property」rejectdrop，waitatdocumentinKnobisfakeOf。

## 0.5.7 (2026-09-20) — bug-fix release

releasebeforeat 313 itemsfullgreennextsendpresentandFixwithnextmissingtrap，Added 18 itemsreturnreturnTest（common 331）。

### countevidencecompletewholeproperty

- OldLibrarymigrate：`index.json` lossbadwhenwillconnectwithdeletecompletegoodOf `entries.json`（silentlyclearemptywholeitems store）
- `store.load()` not idempotent，repeatrepeattuneusediscarddropnot persistedOfchange
- symbolaftertowhen doc↔symbol chainconnectnot persistence；deformed shard/insight entrywillmakeallReadthrow error

### callreturnandInjection

- hintchanneloverwriteratecorpusand BM25 sortdiffer：onlyMatch `fix` Ofquerywillmakewholeitemshintchannelsilent
- `recallItems` changeforeverylayereach top-k（documentno longersqueezedropsymbollayer）；tasklevel draft no longerleakleak
- notaddrefnumberOf CJK filenameno longerTrigger `when.intents`
- `when.writes` acceptenterpersonclassmessageInOfpath（movemanualbeforecanhit；Readpathnot calculate）
- SessionentryCharsquotanot againtruncatedconstantresidenttaskcard；`entryOn:false` andexplicit `0` effective；`fitBody` edgeboundary

### insight

- `applyDecay` criterianot canreach，`decayDays` fullyinvalidate
- promote/downgradesamereceiveport `maxProject` / `maxGlobalProcedures`
- crosslayermovekeepkeep `hitCount`/`createdAt`/`triggerDerived`；global alsoreturnfillderive trigger

### index

- watch not againeveryroundrepeatreadrepeathashallnotchangefile；`index_doc` adds `terms` returnfill
- `readTextFile` first stat thenread；chunker `sourceLine` no longerdrift
- `export`/multipleRow interface and type aliascanby L1 scanto；extendnamecasenot sensitive
- lossbad PDF Destroy loading task；TS enhancedevice type othernameandCloseswitch
- scoped Dependencies tag corrected；deformedDependenciesnot againclearfullpart tags

### ToolsandCommand

- `query_memory(type:'task')` readerrorstepfield；emptyquerybyrejects
- taskFilesexceedlimiteliminatemostcoldfile；task id addswithmachineaftersuffix
- `/insight edit` merged trigger whilenonrebuild；`/task rename|todos` keepkeepInternalemptywhite
- writeclassToolsValidate root；`invocationContext` adds `agent.session` downgrade

### refactor（alreadyat main previous，noRowforchange）

- indexlogicreceivecollectfor `src/index-pipeline.js`；auto-inject Sessionstatereceivecollectfor `InjectionSessions`
- commandHandledevicecommonuse `invocationContext` / `fencedJson`

notfixOflowtakes priorityleveldetectsSeewhenphaseOfreleasestrokerecord。

## 0.5.6 (2026-09-16) — injection admission (lessons/Decisions/procedures stop arriving by coincidence)

### Changed (only what you are about to *do* can trigger an injection)

- **Trigger matching was a substring test over a haystack of everything the step had seen** (`humanText + tool arguments`, i.e. file Contents included). Measured on a real session: 10 injections, **0 of them useful**, 5921 characters appended permanently — including a "reCover deleted files" procedure pulled in by the literal string `dcterms` (it contains `rm`) and an "arXiv fetching" note pulled in by the `.pptx` file extension. A labelled 8-scenario evaluation set (now `npm run eval:injection`) scored **precision 0.48 / recall 0.72**.
- **A trigger now has a shape: `when` (ops / writes / intents) triggers, `guard` only narrows, `prevents` states what breaks without the entry.** `ops` are normalized action ids resolved from the tool call itself (`src/ops.js`: `file-write` / `file-delete` / `git-commit` / `release` / `npm-publish` / `render-doc` / `run-bench` / …); `writes` are the files this step is about to write; `intents` are human-message words matched only **after** stripping quoted spans, paths and filenames, and only above a minimum length/word-boundary rule (so `ppt` no longer matches `pptx`).
- **Corpus text can no longer trigger anything.** File Contents are out of the haystack entirely, extension/name globs (`*.pptx`, `README*`) are Ignored outright, and machine identifiers (`web_fetch`, `LAYOUT_16x9`) are filtered out of intent words.
- **Legacy triggers migrate in memory, idempotently and without rewriting your data**: `actions` → `when.ops` (dead ids mapped where possible, otherwise recorded), concrete `paths` → `when.writes`, `keywords` → `when.intents`, extension/name globs dropped, and weak actions (`git-add` / `git-commit`) dropped when the entry already has precise paths. `npm run selfcheck:triggers` reports what changed — against the live stores: **20 pushable / 4 pull-only, 8 dead action ids, 10 dropped globs, 3 dropped weak actions**.
- **Result on the evaluation set: precision 1.00, recall 1.00, and the control scenario (rename a `.pptx` timestamp, with the filename in quotes) injects nothing at all.**

### Changed (hint channel: relative *and* absolute, plus a frequency budget)

- **The statistical channel required only "half of this layer's top score"**, which a ranking satisfies even when the top score is itself noise — measured `relative:1.00` on entries sharing nothing with the step. It now also needs an **IDF-weighted Coverage floor** (`hintMinCoverage`, default `0.3`) **and** at least two shared terms (`hintMinMatched`, default `2`). Query text is the human message *plus this step's write targets* — raw tool arguments are no longer a query.
- **Injections are now events, not a heartbeat**: `gateCooldownSteps` (default `2`) bounds how often the item channel may speak, and `maxItemsPerSession` / `maxItemCharsPerSession` cap the session. The resident task card is exempt (it is a state snapshot), and the budget is a ceiling rather than a target — when nothing clears the gates, nothing is Injected.
- **Cache discipline is explicit**: injections are appended as a user message at the tail of history, so the cached prefix is never rewritten; the cost they add is resident cache-read tokens, not cache misses. Nothing is edited in place.

### Added (observability: this change is measured, not asserted)

- **`injection-audit.jsonl`** — one JSONL line per *actual* injection under `<root>/.dsh-project-memory/`, recording what went in, why it matched (`op:` / `write:` / `intent:` / hint Coverage), what lost the budget (`budget` / `quota` / `cooldown` / `Coverage:` / `thin:`), and the session budget snapshot. Rotation at `auditMaxBytes`; every failure is swallowed so the host request is never affected. Config: `autoContext.auditLog`.
- **`npm run eval:injection`** — 8 labelled scenarios (publish, trigger-debugging, stale source, benchmark, deleted doc, interview prep, and the clean control) over a 24-entry synthetic pool whose triggers are copied verbatim from the real ones. Asserts the ratchet, precision ≥ 0.90 and a clean control group. `--store <insights.json>` replays a real store; `--selfcheck` prints the trigger audit.
- **New suites**: `test/ops.test.mjs` (the action plane, including a regression for reading argument *values* rather than key names), `test/injection-budget.test.mjs` (cooldown/caps actually silence, 6 steps with 6 fresh entries → 3 injections), `test/injection-audit.test.mjs` (JSONL shape, rotation, silent failure, end-to-end wiring through `agent/pre-step`). Suite is now **313 tests**.
- **`trigger.when` / `trigger.guard` / `trigger.prevents`** are declared in the `save_lesson` schema, so new entries can be authored in the new shape.

## 0.5.5 (2026-09-15)

### Fixed (the README promised a benchmark the npm package did not contain)

- **npm packagemissing `scripts/`**：`files` patchprevious `scripts`，tarball presentatwith `bench.mjs` / `bench-synthetic.mjs` / `bench-store.mjs`，README Ofrepeatpresentcommandcanuse。
- `bench/` keepholdthisgroundIgnore；combinebecomebasestandardmoveto `scripts/bench-synthetic.mjs`。
- twocopy README OfTestnumberfrom 280 morepositiveformeasuredValue。

### Fixed (silent injection re-sent memory that was already in context)

- **wholeblockdedupwillputOldItemsitemthensendonetimes**：tobysessionrecordholdalreadyInjectionItemsitem（id + body hash），unchangedOfno longerintoenterbudgettunedegree。
- onlyrecordgenuinelypositiveintoentermessageOfentry；editentrywillimmediatelyrepeatsend；everySessionpreviouslimit 600 items。
- **whyDefault「everySessionsingle」Security**：hosthistoryonlytraceadd，repeatsendispurerepeatrepeat；`autoContext.reinjectItemsAfter`（Default 0）provideexternalpartpruninghistoryOffieldscene。

### Changed (the budget-drop audit is now opt-in — the user's terminal stays clean)

- **budgetdiscardlogDefaultclose**：Added `autoContext.budgetLog`（`off` Default / `once` / `all`），accountinglogicunchanged。

### Fixed (the silent-injection hint gate was dead in production)

- **mutualtothresholdValueatProductioninisdeadgenerationcode**：`autoContext.relevanceMin` Of schema Defaultvalueput `signalMinRatio: 0.5` blockatdoorexternal；presentremoveDefaultvalue，andcompletesonlyreadnotdeclareOfKey。

### Added (standalone benchmark — `scripts/bench.mjs`)

- **Addedindependentbasestandard**：`npm run bench -- <projectPath>` atrealitemsitemprevioustestcoldindex、coldload、query、hotrepeatIndexandbodyaccumulate，not needneed dsh / network / model。
- README pointtowardtheScriptandrepeatpresentcommand，andwriteclearpagecachesensitiveOfalreadyknowportpath。
- deletebyittakegenerationOflocal harness Script。
- combinebecomebasestandardmoveto `scripts/bench-synthetic.mjs`。
- allpublicopencountcharby 2026-09-14 repeattest，README andEnvironment、repeatpresentCommandsync。

### Docs (README realigned with shipped behaviour)

- **README andimplementaligned**：fixpositiveClientContractVersion、tasktitlerulethen、writeVersionsemanticand `blindSpots` explains，zh-entextportpathunified。
- **setcalculatetakegive upchangepositive**：subagent not buildtaskmarkfor「nontarget」；setcalculateonesectionto「surfacetowardmodel：agent write，nopersonworkreviewbatchQueue」。

### Fixed (console noise: watching the temp dir, PDF warnings, repeat failure logs)

- **commonsharetemporarywhendirectoryno longercan watch**：rootforfilesystemrootor `os.tmpdir()` onerulerejects，historyentryselfhealremove；temporarywhendirectoryOfitemdirectorystillcanuse。
- pdf.js alertmute（`verbosity: 0`）。
- permanentfailsOfFileseveryitemserroronlyreportsingle。

### Fixed (watch / save hot path)

- **nochangetransformOf `save()` not againrewrite store**：not  mkdir、not  bump Version、not clear IDF cache；not storeatOf watch rootno longerbyeverytimesrevive。
- invalidate watch rootatstarttimefromholdlongclearSingledelete。

### Fixed (Task Panel / 「hidehintinfo」switch)

- **「hidehintinfo」overwritepanelfullpart tooltip**，statestoreinto UI store，triggernewafterkeepkeep；Closewhenbybuttonchangedarkandset `aria-pressed`。

### Fixed (index_repo root validation)

- **`index_repo` rejectsnot storeatOfroot / Windows disksymbolpath**，atbuilddirectorybeforeReturnerror。

### Added (unified recall: the insight layer becomes searchable — PR1)

- **`query_memory` supports insight**（`type: 'insight'`，`all` traceaddinsightsegment）。
- **Added `src/recall.js`**：withonerecallcorebylayeradaptconfig、eachlayer top-k andfirstverify，crosslayerorderonlyworkhint。
- tasklevel insight onlytobindsessioncanSee；draftnot intorecall；migrateshadowitementrydedup。
- spectitle（must / prohibited / rules / must …）atdocumentlayer ×1.5。
- Indexandcallreturnallnot AddedModeltuneuse。

### Added (readiness: triggers for every insight kind, two windows — PR2)

- **trigger no longeronlybelong to procedure**：any kind canwith `when`，hittimeatdownsingleActionbeforefulltextInjection。
- twoMatchwindowport（personclassmessage / observetoOf tool/call）commonuseoneset `ReadinessContext`。
- hintthresholdValuetomutualtodividecount（`signalMinRatio` 0.5），Old `relevanceMin` onlyexplicitsettingwhenkeepkeep。
- budgetby「constantresidenttaskcard → trigger → hint」tunedegree，decidestrategyrecordinto `reasons` / `dropped`。
- **Measured against this repository's own store:** the original commit-turn message ("…yousmoothconvenientcommitonenext…") now injects the public-face lesson via `hint:relative:1.00`; reworded and relying on an observed `git commit`, only an authored `trigger.actions` reaches it (`trigger:action:git-commit`) — the two channels are complementary, not redundant.

### Added (write path + measurement: derived triggers, v1→v2, degraded, labeled eval — PR3)

- **derive trigger onlyenhancerecall、not forceInjection**；`triggerDerived` not writebody。
- **`insights.json` v1 → v2, lazily and idempotently.** On load, entries without `triggerDerived` are back-filled in memory (pure, model-free, no field rewriting); the next commit writes `version: 2`. A second pass is a no-op.
- **The write path accepts the full trigger.** `normalizeInsight` no longer whitelists `keywords`/`symbols`/`scope` only — it keeps `actions` and `paths` too, and a trigger consisting *only* of `actions`/`paths` is no longer dropped. `save_lesson`'s schema exposes both, and its descriptions now say "any kind", not "procedure".
- **Silence is not the only signal.** When the budget keeps entries out, `installAutoInject` logs one `degraded` record per session and drop-set (`… kept out by budget — id(reason), …`) instead of silently shrinking the injection.
- **The relative threshold is now a measured parameter, and the measurement ships.** `test/readiness-eval.test.mjs` holds a labeled set (8 cases: trigger-on-intent, trigger-on-observed-action, path glob, keywords, procedure scope filter, strong-vs-weak hint, no-match, budget scheduling) and sweeps `signalMinRatio`:

  | signalMinRatio | precision | recall |
  |---|---|---|
  | 0.20 | 0.78 | 1.00 |
  | 0.35 | 1.00 | 1.00 |
  | 0.50 (shipped) | 1.00 | 1.00 |
  | 0.70 | 1.00 | 1.00 |

  The shipped default sits in the safe zone with margin, and 0.20 visibly admits weak matches — so the number is justified by data rather than chosen by feel. The table is the **9-case** set measured after the hint-precision fix below (the `0.20` figure was 0.86 on the earlier 8-case set; adding "shrinkwriteclevercombine（PR）not gethit" turns one more row into a genuine weak match, `7/9 = 0.78`). It lives under `test/` (CI-enforced, shipped) rather than the git-Ignored `bench/`, deliberately: a threshold that only exists on one machine is not a threshold.

### Fixed (readiness hint precision: query source, acronym noise, stub truncation)

- **The readiness query is the last *human* message again.** `lastUserText()` accepted any `role: 'user'` message — and the injection itself is appended as a user message, so the previous step's Injected block became the next step's query (**self-query**). Visible symptom: the Injected set kept changing in a way the human message could not explain. It now prefers `source.kind === 'user'` and keeps the sourceless fallback for older hosts and tests.
- **A 1–2 character latin token is no longer hint evidence.** Measured on this repository's own store, the message "PR dryma…" put an unrelated "automatic security PR" lesson at the top of the insight layer on the strength of the acronym `PR` alone, i.e. `relative:1.00`. `hintQueryText()` drops *standalone* 1–2 character latin tokens; path-shaped tokens are preserved so `src/util/fs.js` still contributes `src`/`util`. Authored triggers are untouched: deterministic matching stays literal.
- **No stub truncations.** A body that cannot fit its channel's useful minimum (trigger 48 chars, hint 120 chars) is dropped and recorded instead of emitting `- [ins_…] procedure ` — a fragment that costs tokens and conveys nothing.
- **Eval set grew to 9 cases** (added "shrinkwriteclevercombine（PR）not gethit"). The shipped `signalMinRatio 0.5` still scores `precision 1.00 / recall 1.00`; the `0.20` column now shows two *genuine* weak matches (`h-weak`, and `a-pr` on check), which is precisely the evidence that 0.5 — not 0.2 — is the right shipped point. Measured after the fix on the real store, the same message yields `[trigger:Restart, hint:commit]` instead of `[trigger:Restart, hint:PR, hint:commit]`.

## 0.5.4 (2026-09-12)

### Changed (indexing: model-free by design; whole-chunk retrieval terms)

- **Indexing never calls a model — by construction.** `buildDocEntries(relPath, filePath, opts)` no longer accepts an `llm` parameter, so index-time code cannot reach a model even by accident. `src/doc-pipeline.js`, `src/watch.js`, `src/lazy.js`, `index_doc` and `index_repo` no longer resolve or pass a route. A stub-model run over 289 files / 2141 entries records **0 calls**.
- **Retrieval terms Cover the whole chunk.** The old shape made the whole chunk's searchable body the ≤300-char `summary` (`util/search.js` `weightedFieldText`), so a 3000-char chunk had roughly 90% of its text invisible to `query_memory`. Each doc entry now also carries `terms` — a bounded (≤160), deterministic, stop-word-filtered literal term set Covering the **entire chunk** (`src/doc-index.js`, built from the existing `tokenizeRaw`). `summary` stays short for the injection budget; `terms` is search-only.
  - Measured on this repository's docs (179 chunks): reachable unique chunk terms go from **27.3% to 100%**; terms that appear only beyond character 300 go from **0% to 100%** entryHit@5, while already-answerable queries keep their ranking (MRR **0.958** with `terms` vs **0.955** without). Zero model calls.
  - `linkEntries` now includes `terms` in its haystack for the same reason: a symbol mentioned late in a chunk links again.
  - **Existing stores are back-filled automatically.** `index_repo`, `watch` and `lazy` treat a doc record whose entries lack `terms` as needing re-extraction even when the Content hash is unchanged (`docEntriesNeedBackfill`), so the Coverage fix reaches stores indexed before 0.5.4 without a manual `reindex: true`. It is a one-shot pass: once entries carry `terms`, the hash skip resumes.
- **Rule-based keywords** (`extractKeywords`: title-weighted top terms) replace the previous placeholder 5–10 keywords, so `keywords` is deterministic and reproducible. Bilingual keyword expansion and self-reported blind spots are intentionally **not** produced at index time: the `blindSpots` field and its rendering are retained for compatibility, but new entries leave it empty.
- **Recall-time opt-in LLM is routed explicitly and visibly.** `config.llmQueryExpansion` (default off) and `reflection.enabled` (default off) are the only remaining model calls, and both are recall-time and opt-in. They resolve `provider`/`model` through `src/llm-route.js` (config override → session `requestHeader().config` → agent options → last-seen `request/header` route). When no route is available or a call fails, search falls back explicitly and records a one-time `degraded` entry rather than failing silently.

### Changed (injection semantics + signals)

- **The Injected block now declares `form: 'snapshot'`, not `'notice'`.** The autocontext block is current state that a later injection supersedes; `notice` means "a one-off account of something that just happened", so the old declaration was semantically wrong for both the transcript UI and the model. The channel is untouched (still appended through `agent/pre-step` as a plugin `user/message`). The host's `ContextFormed` is a discriminated union (`packages/llm/llm/src/message.ts:81-96`), so `snapshot` carries `sections: [{ name, text }]` and must **not** carry `notice`'s `summary`; the section is named `project-memory` and its `text` is exactly the assembled block.
- **Per-file `reads` / `writes` counters are now collected.** `task.fileMeta[rel]` gained `reads` and `writes` alongside the retained `n` (which stays the read+write total for old tasks). This is **collect-only**: `hotSortFiles`, the resident "editing now" list and the dedupe fingerprint still read only `lastWriteAt` / `lastReadAt`, so no ordering or injection behaviour changes. It starts collecting the one signal a full-index memory plugin cannot observe — what the model actually read.
- **`query_memory` memory rows carry a status placeholder.** Each doc/symbol row now prints `- status: <value>`, defaulting to `exact` for every entry (the vocabulary is `exact | needs-verify | re-verified | refreshed | demoted`). No state machine is implemented yet; this is a forward-compatible output contract so real values can land later without changing the rendering again.

### Files
- src/doc-index.js (new), src/doc-pipeline.js, src/llm.js, src/llm-route.js (new), src/util/text.js, src/util/search.js, src/link.js, src/index.js, src/watch.js, src/lazy.js, src/reflection-pipeline.js, src/auto-inject.js, src/setup/taskbridge.js, src/tools/index-doc.js, src/tools/index-repo.js, src/tools/query-memory.js, src/tools/task-tools.js, src/commands/task-actions.js, test/doc-index.test.mjs (new), test/llm-route.test.mjs, test/host-contract.test.mjs, test/taskbridge.test.mjs, test/run-test.mjs, test/reflection-pipeline.test.mjs, package.json, CHANGELOG.md

## 0.5.3 (2026-09-10)

### Changed (DSH 0.1.5-rc.1 compatibility)

- **devDependencies aligned with the 0.1.5-rc.1 host**: `@deepseek-ai/dsh-tools` and `dsh-llm` moved from `0.1.1-rc.2`, and `dsh-client-locale` / `dsh-client-store` / `dsh-client-ui-primitives` / `dsh-client-ui-slots` from `0.1.2-rc.1`, all to `0.1.5-rc.1` — type-checking and bundling now run against the same declaration surface the host ships.
- **Dropped `@deepseek-ai/dsh-client-runtime`** from `devDependencies`, `dsh.client.inject` and the client `CLIENT_EXTERNALS`: upstream deleted the package in 0.1.5 (`refactor(client): migrate consumers and remove Runtime`, npm stops at `0.1.1-rc.2`). The bundle only ever required `react`, `react/jsx-runtime` and `dsh-client-ui-primitives`, and the host skips unknown `inject` rows, so this is dead-config cleanup rather than a behaviour change — but a stale row would break any future re-bundle that treated it as an external.
- **Added `@types/react` / `@types/react-dom` (^18.3) as devDependencies**: 0.1.5's `dsh-client-ui-primitives` no longer pulls `react`/`react-dom`, so a clean install left `tsconfig.client.json`'s `types: ["react","react-dom"]` unresolved.
- **Regenerated `package-lock.json` via a clean install**: the old lock pinned an entire `0.1.1-rc.2` / `0.1.2-alpha.2` peer tree, which made `npm install` fail with ERESOLVE once the direct devDependencies moved to 0.1.5-rc.1.
- **Rebuilt `client/client.js`** (99.96 kB, 23.4 kB gzip) against the new externals; the entry contract is unchanged (`window.__ModuleLoader__.load({ id, factory })` plus `exports.name` / `exports.inject`).
- **Verified the consumed host surface is unchanged in 0.1.5-rc.1**: `defineTool`, `ctx.tools.register`, `BlockAssembler.push/message`, `createUserMessage`, `LlmRuntime.stream`, the `agent/pre-step` waterfall and its `{ kind: 'enter', messages }` Decision, `fs/observed`, plugin message source `form: 'notice'`, and the client slots `shell.overlay` / `conversation.chat.commandview` with services `slots` / `sessions` / `remote` / `remote.commands` / `locale`. Suite green (219 checks).

### Fixed (task auto-adoption)

- **Subagent sessions no longer mint project tasks**: every delegated child runs `todo_write`, so the bridge's auto-adopt path created one project task per child, titled from the child's prompt — a multi-audit turn could add several. Auto-creation (and auto-binding) is now skipped when the host session header marks a delegated child (`origin: 'subagent'` or `delegationDepth > 0`); `parentSession` is deliberately *not* used as a signal because it is fork/seed lineage, and a user-forked top-level session still needs tasks. Merging subagent work back into the parent task is left to a future design.
- **Auto-created task titles prefer the todo list**: `pickTitle` preferred `meta.firstHuman`, the first human message recorded *since the plugin started* — after a host restart that is a mid-conversation message, so an aside such as "justjustyoucarddeaddone，noteintentpoint" could name a task whose steps belonged to something else. The first todo entry now wins and the human message (preferring the segment after the last `：` / `:`) is the fallback. `test/taskbridge.test.mjs` 11 → 15 checks.

### Files
- package.json, package-lock.json, tsdown.config.ts, client/client.js, src/setup/taskbridge.js, test/taskbridge.test.mjs, CHANGELOG.md

## 0.5.2 (2026-09-09)

### Changed (file hotspot + resume info)

- **Task files now stay in "hot" order (writes first)**: `task.files` is kept sorted by recency-weighted activity — written/edited files always precede read-only ones, ordered by last-write then last-read time; a read never outranks a written file. Every surface reads `task.files` in order, so `select_task` resume, `query_memory` task rows, `/tasks` and the task panel all surface the hottest files first. Per-file metadata (`fileMeta`: `lastWriteAt` / `lastReadAt` / touch count `n`) is additive and old tasks stay compatible.
- **Resident task card shows ≤3 "editing now" files**: the silent-injection task block appends `editmid: a.ts, b.ts` for recently written files (`autoContext.editedMax`, default 3).
- **No echo of the task card when the model maintains its own task list**: when the most recent progress is the model's own `todo_write` with no newer human message (`lastTodoAt > lastHumanAt`), the resident task card is suppressed (saves tokens) while relevant project/global insight injection is kept. `autoContext.skipEchoSelfTodo` toggles it (default on).

### Changed (cold-index I/O)

- **Single-read indexing — cold index ~4× faster**: every indexing path read each file twice (`await sha256OfFile()` for the hash, then `readFileSync()` for the body) and paid a per-file `async readFile` thread-pool round-trip. New `readFileForIndex()` does one synchronous read and hands the same buffer to both `createHash('sha256')` and `toString('utf8')`; `index_repo`, `watch`, and lazy read-on-observe all use it. Unchanged files are still hashed without decoding. Synthetic 5,000-file corpus (Node 24): cold index 1,093 ms → 272 ms (4.0×); the `read+hash` phase drops from 70% to 11% of the pipeline. Tests green.

### Fixed (host-contract + watch robustness)

- **`agent/pre-step` could still crash every step** — the listener called `next()` outside any guard, so a missing/renamed continuation rejected it (`next is not a function`, the exact 0.5.1 failure mode); and when a downstream listener returned `undefined`, the plugin forwarded that `undefined`, making the host read `Decision.kind` off `undefined` and abort the step. Both now degrade to a valid `enter` Decision built from `payload.messages`; genuine downstream errors still propagate. Regression test `test/host-contract.test.mjs`.
- **Watch poll storms** — `start(NaN)` / `start(undefined)` produced `setInterval(fn, NaN)`, which Node silently rewrites to a 1 ms interval, saturating the event loop so the agent stopped responding; invalid intervals now fall back to 15 s. `poll()` had no re-entrancy guard, so a slow poll (large repo, or doc LLM summaries) overlapped the next tick and stacked concurrent indexing; a re-entrancy flag now skips overlapping ticks.
- **`WatchManager.restorePersisted()` dropped persisted watch roots** — it Ignored `load()`'s return value, so on a `storeCache` hit it iterated the empty new instance instead of the loaded one; it now uses the returned store.

### Changed (injection + cache hygiene)

- **Removed the unused `wrapLlmStream` helper** — silent injection is wired solely through the host's `agent/pre-step` seam; the `llm.stream` wrapper could never intercept the host's internal reference, so it was dead code (and its tests went with it).
- **Per-session injection fingerprint** — the "already Injected" fingerprint was one shared value, so concurrent sessions could suppress each other's injection; it is now keyed per session (bounded).
- **Injection no longer re-fires on hotspot churn** — the dedupe fingerprint now Covers only stable Content (task title/steps/insights plus matched insights); the volatile `editmid` file list still appears in the Injected block but no longer triggers a re-injection on every file write.
- **Bounded store cache, synchronous effect** — `ProjectMemoryStore`'s cross-project cache is capped so long-running multi-project use cannot grow without bound; the optional `autoIndexOnFirstUse` effect is now a proper synchronous disposer instead of an async callback.

### Files
- src/setup/taskbridge.js, src/auto-inject.js, src/util/fs.js, src/store.js, src/index.js, src/tools/index-repo.js, src/watch.js, src/lazy.js, test/auto-inject.test.mjs, test/host-contract.test.mjs, package.json, README.md, README.zh-CN.md

## 0.5.1 (2026-09-08)

### Fixed

- **Silent injection could crash every agent step (`next is not a function`)** — the `agent/pre-step` listener registered with the host waterfall arguments reversed (it consumed the event payload as the continuation, then called it). Signature corrected to the host contract `(payload, next)`; project root and session id now come from `payload.agent.session` (`header.cwd` / `id`).
- **Silent injection crashed with `Cannot read properties of undefined (reading 'kind')`** — Injected `[Memory Inject]` messages were bare `{ role, Content }` objects, but the host reads `message.source.kind` while assembling requests. Injection now builds full host messages via `createUserMessage` with a plugin `source` (`form: notice`, the same pattern as the host's own plan-mode narration).
- Both paths stay inert on any error or missing session cwd: they return the host's default Decision and never break the request.

### Changed (task panel editing)

- **Click vs. double-click discrimination on card heads**: single-click expand/collapse waits ~250 ms to rule out a double-click, so double-click-to-rename no longer fights layout shifts (the first click no longer toggles before the second click lands, and a double-click no longer toggles twice).
- **Auto-growing inline editors**: step and task-title editing switched from single-line inputs to Content-sized textareas (capped, then internal scroll); Enter commits, Shift+Enter inserts a newline, Esc cancels.
- Step Content renders with `white-space: pre-wrap`, so committed multi-line text stays readable.

### Files
- src/auto-inject.js, src/client/TaskComponents.tsx, src/client/TaskPanel.module.css, client/client.js (+ map), package.json

## 0.5.0 (2026-09-07)

### Added — v0.5 tiered insight memory (lessons / Decisions / procedures)

- **Single insight entity across three scopes**: task (private drafts inside tasks.json) / project (.dsh-project-memory/insights.json) / global (~/.config/dsh-project-memory/global.json). One schema, one dedupe, one capacity policy.
- **New model tool save_lesson** — write at any scope (explicit scope > task_id > bound task > project). Bidirectional token-overlap dedupe: >= 0.7 merges, 0.65~0.7 reinforces (task-hit accumulation, no Content write).
- **Promotion = scope change, not a copy**: the same insight hit by 2 tasks auto-promotes task → project, 3+ tasks project → global (sourceTaskIds accumulate; no double-write ever). Manual promote/demote available via panel.
- **Soft archive**: archived:true hides from recall/injection and stays restorable; capacity decay (decayDays, hitCount==0) and overflow prune only archived entries.
- **Secret filter on write**: token/private-key/password-shaped Content is rejected before persisting.
- **Non-destructive migration**: v0.4 experience.json notes are imported into insights.json once (kind: experience, source: migrate, migratedAt marker); Legacy experience file keeps serving remember/forget/query_memory until the recall-unification PR retires it.
- **Reflection pipeline (PR 1b)**: optional LLM reflection (reflection.enabled: false by default) that only writes task-level drafts (source: reflect) on task switch-away/archive with cooldown + Content-digest gating and silent failure. reflectTaskAfter / isReflectDue / fireReflect + test.
- **Silent injection engine (PR 2)**: entry resident block + relevance-gated injection; project-profile tags (package.json/go.mod/Cargo.toml); scope-tags intersection filter for global procedures; Content fingerprint dedupe (60 s window); fully inert (returns the default Decision) on any error or missing session cwd. Wired via the host's official **agent/pre-step** seam (`ctx.on('agent/pre-step', …)`, appending a plugin-source `[Memory Inject]` UserMessage to each step's `enter` messages) — patching `llm.stream` cannot intercept the host's internal reference. `installAutoInject` in index, `autoContext.enabled: true` default.
- **TaskPanel memory views (PR 3)**: header button cycles Task / Project / Global; lists + actions confirm/promote/demote/archive/restore/delete/edit + create form (procedures carry an "as Skill" trigger); task cards now show their insights inline. New user command /insight (server side commands/insight-actions.js: list/save/edit/actions).
- **New config groups**: insight.* (dedupOverlap 0.7, reinforceBand 0.65, maxProject 100, maxGlobalProcedures 200, promoteConfidence 0.7, globalPromoteTasks 3, decayDays 90, globalFile), reflection.* (enabled false, cooldownMs 1800000, maxLessonsPerReflect 3, maxDecisionsPerReflect 2), autoContext.* (enabled true, maxTokens 400, relevanceMin 0.25). select_task cards now include insights.

### Files
- src/similarity.js, src/insight-store.js, src/global-seed.js, src/types.js, src/tools/lesson-tools.js, src/reflection-pipeline.js, src/auto-inject.js, src/project-profile.js, src/commands/insight-actions.js, src/client/MemoryView.tsx
- Changed: src/store.js, src/index.js, src/tools/task-tools.js, src/commands/tasks.js, src/commands/task-actions.js, src/client/{TaskPanel,TaskComponents,task-data-store,locales}.ts(x), TaskPanel.module.css, package.json

### Notes
- Design rationale, deviations (non-destructive migration; reflection triggers subset; auto-inject host verification) and the live-verification checklist live in the internal design notes.
- Requires a dsh web restart to load the new server code and rebuilt client bundle.

### Fixed
- **/insight flooding the conversation**: `/insight list` returns a large JSON payload; it is now registered into `conversation.chat.commandview` (with `/tasks`, `/task`) and renders as a one-line summary, so switching memory views no longer dumps megabytes of JSON into the chat. Task-card memory labels localized (`mem.section-label`).
- **Task panel "Task panel（pointhitretry）" crash (`Cannot read properties of undefined (reading 'filter')`)**: root cause was a latent BroadcastChannel bug — its handler used a functional updater but `setDataState` only accepted a plain object, so the first cross-tab sync replaced the store with a function and `data.tasks` became undefined. `setDataState` now accepts object or updater and always normalizes to the full shape; `TaskPanel` reads defensively (`Array.isArray(data.tasks)`).
- **Memory view infinite refresh loop flooding the conversation**: `refresh`'s `useCallback` included `loading` in its deps while the effect re-ran it, so every `loading` toggle recreated `refresh` → effect → `/insight list` → … (each command execution appends a chat node). Now guarded by refs (`inflightRef` + 800 ms `lastRunRef`) with `loading` kept out of the dependency array; a memory view fetch happens once per scope change/mount only.

## 0.4.4 (2026-09-06)

### Added
- **Task data/UI store separation**: `task-data-store.ts` (server-synced data + BroadcastChannel cross-tab sync) and `task-ui-store.ts` (local UI state + localStorage) completely decoupled
- **Explicit panel open**: panel only opens on `/tasks`, `/task` (list form), or model calling `show_task_panel` tool
- **Cross-tab data sync**: BroadcastChannel broadcasts only tasks/archivedCount; UI state (closed/minimized/position) stays per-tab
- **Model tool `show_task_panel`**: model can now explicitly summon the panel via event bus

### Fixed
- **Default hidden on startup**: `closed: true` forced, Ignores localStorage residue
- **No auto-open on page refresh**: UI `closed` state not persisted, refresh = hidden
- **No auto-open on session switch**: only data syncs in background; panel closed = no `/tasks` command
- **MiniBar collapse crash**: fixed `useTaskDrag` hook called in event handler (React hooks rule violation) causing "Task panel（pointhitretry）" error boundary
- **Command node side effects**: `TaskCommandNode` now only syncs data; list commands explicitly call `open()`

### Refactored
- Removed Legacy `task-store.ts` (232 lines)
- Split into 4 single-responsibility modules:
  - `task-data-store.ts` — server data + cross-tab sync (~180 lines)
  - `task-ui-store.ts` — local UI state + localStorage (~120 lines)
  - `task-hooks.ts` — `useTaskDrag` / `useTaskEdit` (~150 lines)
  - `TaskComponents.tsx` — `MiniBar` / `TaskCard` presentational (~330 lines)
- `TaskPanel.tsx` slimmed to container (~380 lines): data fetching, command bridging, event listening

### Tested
- Unit tests: 166 passed
- TaskBridge integration: 11 passed
- Client build: ✅
- Full harness build: ✅

## 0.4.3 (2026-09-04)
### Fix
- **CI DependenciesParse**：lockfix devDependencies Version，Added package-lock.json

## 0.4.2 (2026-09-04)

### Task Panel refactor：genuinelyreal dsh web Contract + taskclearSinglebidirectionalsync

- **Client fallground（FixPreviouslypanelnomethodRegister/display）**
  - by dsh web 0.1.2-rc.1 genuinelyreal client PluginContractrewrite（cordis inject + apply，Registerintohost `shell.overlay` slot）；PreviouslymakeuseOfslotpos/connectportat rc.1 not storeat，presentalreadyfullpartalignedrealRegistersurface
  - floatTask panel：cardslicecandrag、expandlookstep/file（pointhitrepeatsystempath）；foldforcandragtoppartminiitems；cancompletely hidden（ioenter `/task` / `/tasks` wakestart）；rendererrorhaveedgeboundaryfallback，no longercausesinglecrashcollapsebyHostwhole recordreturnrest
  - sessioninner `/tasks`、`/task` commandnodetospecialattroneRowrendering：no longeriooutlongtext+JSON，countevidenceviapayloadselfmovesyncintosideedgepanel

- **taskclearSinglebidirectionalsync（host ↔ Plugintask）**
  - reversetowardconnectmanage：`select_task` or `/task switch` puttasksetforsessionbindwhen，taskStepssteppushbecomehost `todo/write`——dsh renderingOftaskclearSinglefollowmepluralmaintainOftask；config `tasklist.syncHostOnAdopt`（Default on）canclose
  - empty `todo/write` semanticfixfor「clear」：notbindsessionclearemptyclearSingleno longererrorbuildgarbagetask；alreadybindthenclearemptytheTask steps（taskkeepkeep）
  - useusereditgowithonemirrorlike：panelchangestep/state = writereturnbindingTaskandpushhost list，andModel `todo_write` commonuseonesetlogic，nonthtwosetsync
  - `/task` Added `switch` / `archive` / `unbind` / `rename` / `todos`（equalnot viamodel，bypanelbybutton/double clicktuneuse）；`unbind` samewhencleardropioenterframeprevioussideOfHosttaskclearSingle

- **paneleditandwindformat**
  - bindingcard：double clicktitle/stepRowinneredit（ioenterframewithinnercontainautomaticallyincreasehigh），pointStepsstepstatechartmarkloop Pending→In Progress→alreadycompletion；nonbindingcardonlyread
  - fourarchivefacadewindformat（pointtitleleftsidefileclipchartmarkswitch，thisgroundMemory）：native / glassdraftstate / coarsewildmainmeaning / endendwaitwide——onlychangematerialquality、fewwhat、chartypeanddensedegree，colorbeginendtakeself dsw aliasToken，followwithhostcleardarkandmainproblemPlugin

- **Testandmaintain**
  - TaskBridge Testincreaseto 11 items（Addedreversetowardconnectmanage、emptywritesemanticwait）；alreadyhave 166 itemsfullgreen
  - clean：removewastediscard client PackageDependenciesanddeadgenerationcode，samplestyleconsolidated to dsw token

## 0.4.1 (2026-09-03)

### TS 6.x Compatible

- **L2/L3 enhancedevice**：verify TS Compiler API at TypeScript 6.0.3 nextfullyCompatible，putopenVersionlimitsystem；`peerDependencies` andRuntimecheckSyncsupports `^5.0.0 || ^6.0.0`
- onlyblockscreenshot TS 7.x+（major Versionthroughconstanthave breaking changes），warnhintupdatefor「pleasemakeuse TS 5.x/6.x For enhanced types」

## 0.4.0 (2026-09-02)

### TaskBridge：crosssessionDevelopmenttask（takegeneration v1.2 workflow sidecase，v2.5 Contractfallground）

- **fixpos**：Modelsessioninnerusehostmain `todo_write` maintainOfclearSingle + realboundaryreadpassOffile，automaticallyprecipitateforcrosssessioncancontinueconnectOftaskentity——newSession `list_tasks` → `select_task` immediatelyconnectreturnprogressandFiles
- **EventSubscribe（`session/event`，signname (session, event)）**：`todo/write` → bindingTask steps snapshotwholebodyoverwrite，notbindsessionselfmovenewbuildtaskandbinding；`tool/call`（read/write/edit/read_image，`arguments` for JSON string）→ bindingTask files andcollect（normalizetransformmutualtopath、itemsitemexternalrejects、previouslimit 100）
- **titlebymodelfix**：`select_task(title=taskname)` firstlifenameagainwrite todo；selfmovefallbacktakeuseusermessagemostafter「：」afterOftasksegment（truncated 48 char）；continueconnectcan `select_task(taskId, title)` changename
- **Tools**：`list_tasks` / `select_task`（taskId precisesure、automaticallysolvearchive；title fullyMatch、multiplecandidateReturnlist、norulenewbuild）/ `archive_task`
- **useusercommand `/tasks`**（`ctx.commands` storeattimeRegister，handler not viamodel）：tasknumber、title、stepprogress、involvefile、whenbeforeSessionbinding；fastshortcutKeynohostmain API not do
- **`query_memory`**：Added `type:'task'` retrieve（title/steps/files）；`type:'all'` resulttailattachoneRowtaskcalculatecounthint
- **Storage**：`.dsh-project-memory/tasks.json` + `binding.json`（load fallbackemptyvalue、independentat format v2 layout）；containamountwithitemsitembodyaccumulateselfadaptshould `fileCount/20` clamp [5,100]，exceedlimitby lastActiveAt archivemostOld
- **edgeboundary**：not dostep↔fileMap（todo no id、totalReplace，semanticpreviousnot canrely）；not dedup（hostsemantic）；itemproxySessionnomethodcanrelyjudge，acceptitsselfmovebuildarchive（lowfreq）
- **Environmentrequesting**：selfmovesyncneedcontains `session/event` Eventand `todo_write` Of dsh（0.1.2-alpha.x measured）；Old host `ctx.on('session/event')` not Triggertimedowngrade——TaskToolsstillcan serve aspurerecordmakeuse
- **Test**：Added `test/taskbridge.test.mjs`（5 items：Persistencetowardsreturn/containamountpruning/pathnormalize/auto-createsTask+snapshotoverwrite/tool Filestraceedgeboundary）；alreadyhave 166 itemsTestfullgreen
- **documentsync**：README.md / README.zh-CN.md

## 0.3.4 (2026-09-02)

### query_memory Performanceoptimize：flowstyle TF + IDF cache
- **IDF cache**：`store._version` + `store._idfCache`，`save()` when `version++` markrecordinvalidate，querytimeVersionhitdirectlyrepeatuse，noneedrebuild BM25 index
- **precalculatecalculate searchText**：`setEntries` whenprecalculatecalculate `entry.searchText`（title×5 + keywords + summary + path Ofsmallwriteconcat），querytimedirectlyrepeatuse，avoidsrepeatrepeatCharsstringconcatand `toLowerCase()`
- **flowstylehitdivide**：`rankEntriesStreaming` Singletimetimeshistory entries，use `countOccurrences()` Charsstringcalculatecountreplacegenerationcompletewhole `tokenizeRaw` + TF TableBuild，zeromidintervaltoimagedivideconfig
- **performancepromote**：5k file / 20k entryfieldscene `query_memory` Mediancount **187 ms → 9.3 ms**（20x）；1k fileclassictypeitemsitem **<1 ms**

### Testcover
- Added `IDF caching & streaming TF` TestGroup（7 items）：CacheBuild、hit、Versioninvalidate、flowstylehitdividecorrectlyproperty、emptyquery、searchText precalculatecalculate
- Added `query_memory streaming path` collectbecomeTest（2 items）：endtoendfirsttimesquerybuildcache、twotimesqueryrepeatusecache
- totalTestnumber 157 → 166 fullgreen

## 0.3.3 (2026-08-31)

### symbollayer：onlystoreidentitybrand，not storeRowfor
- `src/symbols.js` `buildSymbol`：delete `summary` wastewordsfield；`text` no longertruncate，savecompletewholedeclareRow（containssignname）；returnsoneRowidentitybrand `fn(a: A, b: B): R — file.ts:42`；deleteredundantremainder `sig` field

### docslayer：answercaselevelsummary + selfreportblindzone
- `src/llm.js` `extractDocEntry`：Added `blindSpots` field（selfreportblindzone，such as `// notoverwrite：deployfinesection、performancebasestandard、v0.2 before API`）；Prompt requesting LLM returns `blindSpots`；summarythroughpass `summarizeText()` truncatedto 300 Chars；`blindSpots` traceaddatsummaryendtail `// notoverwrite：...`
- `src/doc-pipeline.js` `buildDocEntries`：Added `hash` field（SHA256 innercontainhash，useatupdatechecktest）；Added `blindSpots` fieldstoreentershard

### L1 enhancepositivethen：wildcardtype、refcount/returnstype、reload、interface/typealias
- `src/symbols.js` Added `extractTypeSignature` / `extractInterfaceOrType` / `extractOverloads`：mentiontakewildcardtyperefcount、refcounttypenotesolve、returnstypenotesolve、reloadsignname、interfacebecomemember、typealiasrightside、changeamount/constantamounttypenotesolve
- produceoutdirectlymergeenter `buildSymbol` Of `text` field，zeroDependencies、~0.5ms/file

### docsretrieveside：blindSpots perceiverecall
- `src/tools/query-memory.js`：callreturndocsItemsitemwhen，ifquerywordhit `blindSpots`，traceaddwarnRowhintmodelgoreadoriginaltext

## 0.3.2 (2026-08-31)

### TS Compiler API enhancedevice (Phase 2 L2/L3)
- **L2 semanticenhancelayer**：useuseritemsitemInstall `typescript`（`npm i -D typescript`）after，Pluginautomaticallystimulateactive，profituse TS Compiler API pushguidereturnstype、realexampletransformwildcardtype、mentiontakeconnectportandtypealias、enricharrowheadfunccountsignname
- **L3 diskCachelayer**：enhanceresultbyfileinnercontain SHA256 hashcacheto `.dsh-project-memory/type-cache/<hash>.json`，coldstartmssecondlevelrepeatuse，crossSessionPersistence
- **threeleveltakes prioritylevelQueue**：P0 ACTIVE（`fs/observed` readfileinstantinterval）> P1 RECENT（`watch` changemoreafter）> P2 BATCH（`index_repo` batchamount）> P3 BACKLOG（startaddsfullhistory），`setImmediate` everyTaskafterletoutevent loop
- **zeroconfig、zeroperceive**：install TS Restart dsh can；no TS or `enableTypeScript: false` whengracefulfallback L1 positivethen；TS 7.x checktesttowarnandfallback L1
- **Parsestrategy**：Singlefile `createProgram`（fast 10x），`createRequire(import.meta.url)` Compatible ESM，Parsetakes prioritylevel：config `tsPath` → itemsitem cwd towardprevious `node_modules/typescript` → Pluginself `node_modules`
- **AddedConfig**：`tsPath`（Optionalpointfix TS path）、`enableTypeScript`（Default true，set false thoroughbanuse）
- **extendnamesupports**：Added `.mts` `.cts`
- **documentsync**：README.md / README.zh-CN.md AddedfunctioncanintroduceandConfigTable
- **Dependenciesupgradelevel**：cordis 4.0.2、schemastery 3.18.2、dsh-tools/llm 0.1.2-alpha.2

## 0.3.1 (2026-08-30)

### Storage：mutualtopathStorage
- Entry storemutualtopath（such as `src/main.js`），querytimebyitemsitemrootresolvedabsolutetopath；itemsitemmovehomeonlyatrootdirectorychangemorewhenneedreindex，CompatibleOldabsolutetopath entry
- allwriteenterpath（`index_doc` / `index_repo` / `watch` / `lazy`）unifiedpassmutualtopathgiveBuildfunccount
- `scanSymbols` / `buildDocEntries` CompatibleOldsignname（absolutetopath entry stillcanread）

### setcalculatetakegive upsync
- remove「absolutetopathrefuse」items，thelimitsystemalreadybymutualtopathStoragesidecaseresolve

## 0.3.0 (2026-08-29)

### Storage：nolocksyncthingtaskrefactor
- deletefullpartlockmachinesystem（`withStoreLock`、`dirLocks`、Promise chainlock）：writeenterunifiedgowithStepstransaction `store.commit(fn)`，fn Successafteronlyoriginalitempersistence；SingleProcessinnerdaysthenserial，`remember`/`forget` no longer watch repeatindexqueuequeueblock
- Addedidempotentupdate `store.applyFileUpdate(rel, { expectedHash, ... })`：CAS validatesstatisticsone null Handle；`deleted` deleteskippass hash tocompare；type/size completewholetransparentpassnot guesstest
- `watch`/`index_repo`/`index_doc`/`lazy` fullpartto「transactionexternalcalculatecalculate → Singletime commit commit」：LLM summary、symbolscanwaitrepeatactivenot holdanylock
- watch corrected：`seen.add` beforesetkeepprotectfullparttimeshistoryfile；dump filemarkrecord `deleted` update snapshot butnot index；snapshot onlyupdateSuccessHandleOffile，CAS failsRollbacknextroundretry；IndexfailsDelete snapshot selfmoveretry
- watch Fixreturnreturn：snapshot switch to usingfirstroundcollectcollectOfsignnamefallfix（whilenon commit afterrepeatnew stat），Filesatcalculatecalculatewindowportinnerbyfixchangewhendownoneroundcanrepeatnewcheckoutandrepeatindex，restoreselfhealsemantic；smoothwithgodropgenerationcodefilerepeatrepeat push
- `watch_repo` Of session watchlist mirrorlikesyncgolock
- Test 157/157 fullgreen

## 0.2.0 (2026-08-27)

### CJK retrieveenhance
- chainconnectside：nonlatinsymbolnameswitch to using CJK afteredgeboundarypositivethen `name(?![CJK])`，godropbeforeedgeboundary，resolve `tuneuseuseuserService` leakchain `useuserService`；mixcombinename（containscharmothercountchar）tailsamewhenblock CJK andcharmothercountchar，blockbreak `useuserServiceV2managereasondevice`/`useuserServiceV22` errorchain
- queryside：BM25 addsprecisesureshortlanguagemultiplymethodadddivide —— 3+ char CJK shortlanguagehit `title`/`keywords` when `score *= 1.5` andreshuffle，selfadaptshouldnot compresspasshighmutualcloseresult
- queryside：withmeaningwordTable（`databaseConnectpool` ↔ `Connectpool` ↔ `DB pool`），queryexpandafteragainusesshortlanguageadddivide
- robustproperty：`buildBm25.score(undefined)` no longerthrow error
- Test：Added CJK chainconnectedgeboundary、shortlanguageadddivide、withmeaningwordexpand、emptyvaluekeepprotectreturnreturnTest

### experiencestrokerecord supersede thresholdvaluereceivetight
- bidirectionalrepeatstackjudge：`overlap / query_tokens ≥ 0.7` and `overlap / item_tokens ≥ 0.7`（originalSingletoward 0.6），reducefewshortissueerrorswallowlongstrokerecord

## 0.1.6 (2026-08-25)

### Storage
- Storagelayoutupgrade v2（shardstyle）：`entries.json` splitfor `shards/` downeverysourcefileoneselfdescriptionshard（relPath + elementcountevidence + entry），SingleFilesindexonlywriteownOfshard，not againtotalSerialize；withProcessinnerallToolscommonshareeveryitemsitemSingleone store realexample，hotpathnototalreadwrite
- Oldlayoutautomaticallyidempotentmigrate：firsttimesloadchecktestOld `entries.json`/`index.json` immediatelymigrateforshardandremoveOldFiles，midpathcrashcanSecurityretry
- watchlist/experience writechangedirtymarkrecorddrive，unchangedmorenot persistence

### Added
- newTools `memory_stats`：ColumnoutMemoryLibrarytotalamount（file / entry / experiencestrokerecord）、recentIndextimeandperfileclearSingle（Top 30），not look JSON cananswer"MemoryLibraryinhavewhat"
- `query_memory` nohitwhenioouttraceaddLibrarystoresummarycondition（N file / M entry / K experiencestrokerecord / recentIndextime），candistinguishes"no indexpass"and"indexdonebutno hit"

### performance/qualityamount
- JS/TS and Python symbolscandevicerewrite：CharslevelCharsstring/commentmaskcode（no longererrorscanCharsstringandcommentinfakedeclare）、multipleRowsignnamecontinueRow、Python shrinkintoperceive（PreviouslyshrinkintoOfclasssidemethodfullpartleakreport）、JS classsidemethodupnexttextrecognizeother；zeroAddedDependencies
- Go/Rust/C system/Shell patchprevioussamemodelmaskcode（contains Rust embedsetblockcomment、generatelifeweekphasemarkrecord、Shell `${#}` edgeboundary）
- doc↔symbol chainconnecttopurelatinsymbolnamestartusewordedgeboundaryMatch：symbolname `run` no longerhitdocumentin `runtime`
- FixmaskcodestatecrossRowleakleak：positivethenliteralinrefnumber、notclosecombineOfsingle lineCharsstringno longerpollutionaftercontinueRow
- README「alreadyknowlimitsystem」to「setcalculatetakegive up」Framework，everyItemsaddschargemotivationandedgeboundaryexplains

- FixdividesliceincreaseamountwriterefenterOfreturnreturn：`linkedSymbols` at `save()` afterwardsonlycalculatecalculate，nthtwotime save change no-op causechainconnectonlystoreatatProcessmemory、Restartimmediatelydiscard；alignedforchainconnectafterstatisticsonepersistence
- AddedcrossProcessdisklevelreturnreturnTest：directlyreadshardFilesassertchainconnectalreadyPersistence

### Test
- Testfrom 121 itemsincreaseto 146 items：scandevicemaskcode/continueRow/sidemethodrecognizeother、StorageMigrate/shard/cachesemantic、nohitinnersave、stats Tools、chainconnectpersistenceprobeneedle
- JS/TS and Python symbolscandevicerewrite：CharslevelCharsstring/commentmaskcode（no longererrorscanCharsstringandcommentinfakedeclare）、multipleRowsignnamecontinueRow、Python shrinkintoperceive（PreviouslyshrinkintoOfclasssidemethodfullpartleakreport）、JS classsidemethodupnexttextrecognizeother；zeroAddedDependencies
- Go/Rust/C system/Shell tempmaintainholdRowlevelregexscan
- storeamountindexbyinnercontainhashincreaseamountupdate，upgradeafterunchangedmoreOffilekeepholdOldScanresult；needneedstandimmediatelyrebuildpleaseuse `index_repo` Of `reindex: true`

## 0.1.5 (2026-08-25)

### Fix
- **closeKey**：`cordis.patch.yml` Of loader entry `name` fromalreadydiscarduseOfbarepackagenametorealboundaryOf scoped Packagename。Previouslyfrom npm / marketfieldInstallafterstart dsh mustthencrash（`Cannot find package 'dsh-project-memory'`）；thisgroundpathInstallOfOldUserunaffected byaffect，but npm Installpathfullynot canuse
- TestAddedguard：bundle patch refuseOfPackagenamemustand package.json consistent，blockabsoluteagaintimedrift

## 0.1.4 (2026-08-25)

### Fix
- watch pollswitch to usingeveryroundfromDiskreloadOfStoragesnapshot：Previously `addRoot` whenLoadOfmemorydeputythisforevernot brushnew，externalpart（`index_doc` / lazy）newindexOfentryalreadywillbyrepeatrepeat LLM summary，alsowillatpollsavewhenbyOldsnapshotwholebodyoverwritediscardlose
- `watch_repo` presentatsamewhenputtarget root recordentersession cwd Of store watchlist：Previouslynon cwd itemsitemOf watch RestartPluginafternot willrestore；Stop watch whenSyncfromtwosideremove
- lossbadOfStorage JSON no longersilentwhenemptyHandle：ParsefailstimebadfilechangenameBackupfor `*.{timepoke}.corrupt` andiooutErrorlogafterthenemptystart，avoidnexttimeswriteenteroverwriteoriginalbegincountevidence
- doc↔symbol chainconnecttopurelatinsymbolnamestartusewordedgeboundaryMatch：symbolname `run` no longerhitdocumentin `runtime` / `runner`

### Added
- release npm package `@yolk_vat-y/dsh-project-memory`，supports `dsh plugin --profile web add @yolk_vat-y/dsh-project-memory -w` directlyInstall；`publishConfig.access` setfor `public`（scoped packageDefault restricted，not settingswillcausehepersonInstall 403）

### Test
- Testfrom 101 itemsincreaseto 110 items：watch externalpartwritenot repeatindex、externalpartitemsitematpollsaveafterstoreactive、lossbadBackup、chainconnectwordedgeboundary、watch sessionmirrorlikeadd delete

## 0.1.3 (2026-08-23)

### Fix
- itemsitemrootfixposrewrite：`.git` / `.hg` / `.svn` asstrongedgeboundarytowardupnolimitcrawl（no longerreceive 8 layerlimitsystem）——deeplayerpath（Java style 9 layerwithprevious）no longersilentputStoragefallatmidintervaldirectory，monorepo inthennearOf package.json no longerputLibraryfromrepoLibraryrootsplitscatter；noVersioncontrolwhenreturnreturntoweakmarkrecord + directorystartsendstyle，startsendstylehitbythenneartakes priority，andsystemtemporarywhendirectoryanditsofpreviousnot refandfixpos
- DEFAULT_IGNORE adds `vendor` / `third_party` / `thirdparty` / `obj`，Go/C++/C# itemsitemOfDependenciesandBuilddirectoryno longerbyindexintoMemory
- Windows / macOS casenot sensitivefilesystemprevious，modelwithnot withlargesmallwritepathReadwithonefilewillgenerateddualKeyindex，andby watch pollrepeatedly"clean→rebuild"（everyroundrepeatrepeatinfoconsume LLM token）；StorageKeystatisticsonebyplatformspectransform
- `index_doc` notexplicitpass `root` whenDefaultfixpostoitemsitemrootStorage（andreadtoimmediatelyindexConsistent）；Previouslyfallatdocumentplaceatdirectory，makebecomeStoragefragmentsliceandsamedocsOfdouble copyindexcostuse
- chunker to `chunkChars ≤ 0` OfconfigValueno longerdeadloop（Previouslywillsyncblockfillwholeitems dsh event loop）；invalid `maxChunks` withsamplereturnfallDefaultvalue
- watch pollintervalseparatenextlimitclampsystemto 1 second（Previously `watchInterval: 0` willwithmssecondlevelfreqratefullrepoLibraryscan）
- `watch_repo` ToolsOfStorageWritepatchpreviousmutualrebukelock——it isuniquebypasspasslockOfwriteside，and lazy/watch concurrencytimemaydiscardloseupdate
- doc↔symbol chainconnectonlybysymbolnameMatch：Previouslywildcardtransformword（function/class wait）mixintochainconnectindex，docssummaryinoutpresent"function"onewordthenwillchainconnecttoitemsitemfullpartfuncnumbersymbol；chainconnectcalculatenumbersyncfixpositiveforbyuniquetostatisticscalculate
- `maxFileSizeMb: 0` totextthisdocsTableshownot limitsystem（Previouslywillchangebecome 0 bytepreviouslimit，rejectsallnonempty file）
- index_repo toalreadychangemorefilenot thencalculatecalculatetwotime SHA-256

### clean
- removenoProductiontuneusesideOf `store.searchExperience` / `scoreExperience` and `isCjkText`
- originalitemwritefailstimeselfmovedeletethistimetemporarywhenFiles；ProcesscrashOfremnantkeep `.tmp` bynexttimessavefallbackclean（exceed 60 second）

### docs
- measured dsh Versioncoverupdateto 0.1.1-rc.1

## 0.1.2 (2026-08-21)

### Fix
- BM25 wordfreqtrustnumberinvalidate：tokenize dedupcause tf constfor 1、title ×5 addweightbyresistinfo；retrievelayerswitch to usingnot deduptokenize，sortrestorewordfreqandfieldweighttrustnumber（supersede/forget Ofrepeatstackjudgeunaffected byaffect）
- watch pollIndexfailsafterrollback mtime snapshot，nextoneroundselfmoveretry；PreviouslyfailsFileswillbyonestraightskippassuntilagaintimefixchange
- Rust `pub fn` / `pub(crate) async fn` publicopenfunccountacceptentersymbolTable
- lazy indexpairReadinstantintervalbydeleteOffilesilentskippass，no longerbrushErrorlog
- PDF patchpreviousbytelargesmallpreviouslimit（Previouslyonlylimitpagecount），index_repo / watch / lazy threeItemspathstatisticsoneeffective
- corrected peerDependencies：cordis realboundaryfor ^4.0.1、schemastery realboundaryfor ^3.18.1（Previouslyby dsh Of 0.x rc linedeclare，Matchnot reachanyalreadyreleaseVersion）；dsh-tools/dsh-llm rangeaddscharge 0.1.1-rc line

### performance
- lazy Queue code Filestakes priorityHandle，not bylargedocsOf LLM summaryblock
- docsdivideblocksummaryto 4 concurrencypool（keepholdblockorder），wallclocktimeagreelowerto 1/4，token becomethisunchanged
- Storagewritediskgodropshrinkinto，bodyaccumulateagreereducehalf
- extendnameFilterbeforesettoitemsitemrootprobebefore，noclosefilenot thenwhitescanagree 80 time stat

### Rowforchange
- CJK querynot thenbypasspass `llmQueryExpansion` switch：closetimequerystrictzero LLM tuneuse
- crosslanguagekindrecallchangebyindextimebearbear：docssummaryOf keywords presentrequestingsamewhencoverdocslanguageandenglishtext；OldIndexwithfilechangemoreperStepsgetgetduallanguagecloseKeyword，oruse `index_repo reindex: true` standimmediatelyrebuild

### docs
- README Added"alreadyknowlimitsystem"onesection（Processinnerlock、watch holdlock、lossbadsilentrebuild、absolutetopathrefuse、forget gathercombinedelete、crosslanguagekindcallreturnDependenciesIndexwhencloseKeyword）

## 0.1.0 (2026-08-20)

- initialbeginVersion：docs（PDF/Markdown/txt）andgenerationcodesymbolOfPersistenceitemsitemMemory
- Readtimeindex（lazy indexing）、increaseamountbrushnew、watch afterplatformkeepfresh
- BM25 retrieve（contains CJK queryextend）andexperiencestrokerecord（remember/forget）
- dump reverseemitturnstoreautomaticallyFilter、concurrencywriteserialtransform
