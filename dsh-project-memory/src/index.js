import Schema from '@deepseek-ai/schemastery'
import { DEFAULT_SCAN_DEPTH, DEFAULT_SCAN_FILES, assertSafeRoot } from './util/fs.js'
import { indexDocTool } from './tools/index-doc.js'
import { indexRepoTool, indexRepository } from './tools/index-repo.js'
import { queryMemoryTool } from './tools/query-memory.js'
import { rememberTool } from './tools/remember.js'
import { forgetTool } from './tools/forget.js'
import { watchRepoTool } from './tools/watch-repo.js'
import { statsTool } from './tools/stats.js'
import { WatchManager, applyWatchSettings } from './watch.js'
import { setupLazyIndexing } from './lazy.js'
import { initTypeScript } from './enhancer.js'
import { setupTaskbridge } from './setup/taskbridge.js'
import { listTasksTool, selectTaskTool, archiveTaskTool, showTaskPanelTool } from './tools/task-tools.js'
import { lessonTool } from './tools/lesson-tools.js'
import { installAutoInject } from './auto-inject.js'
import { installProjectMemoryService } from './project-memory-service.js'
import { rememberRoute } from './llm-route.js'
import { workflowCommandDefinition } from './commands/workflow.js'
import { setupSkill } from './skill.js'
import { flushDirtyStores } from './util/flush.js'
import { cfgValue, changedConfigKeys, asVolatile } from './util/config.js'

export const name = 'dsh-project-memory'
export const inject = ['llm', 'tools']

// Explicit portable type: without it, declaration emit (rolldown-plugin-dts)
// cannot name the inferred schemastery type and fails with TS2742.
/** @type {Schemastery.Schema} */
export const Config = Schema.object({
  memoryDir: Schema.string().default('.dsh-project-memory'),
  chunkChars: Schema.number().default(3000),
  maxChunksPerFile: Schema.number().default(40),
  // SingleFilesMemorygate，notDisksetting：IndexoneFilesmust first fully materialize，peakValuewithFilessize linespropertygo。
  // Measuredmarginal systemnumber（peakValue RSS / Disk MB，See scripts/file-peak.mjs）：
  // classictypesourcecode ~10×、symboldensegenerationcode ~22×、textthistype PDF ~20×；10 putSingleFilesincreaseamountcompressin ~+300 MB。
  maxFileSizeMb: Schema.number().default(10),
  maxOutputChars: Schema.number().default(8000),
  maxPdfPages: Schema.number().default(1000),
  llmQueryExpansion: asVolatile(Schema.boolean().default(false)),
  expansionCount: Schema.number().default(6),
  // assist LLM callOfrouteoverwritewrite —— **Indexphasezero LLM**，onlyServicecallreturnphaseQueryextendAndreflection phase。
  // notsettingtimetakecurrentSession header Of provider/model，backgroundpathtakerecentOnceSessionroute；alltakenot reachtime
  // goreturnreturnandrecord degraded（not silent）。
  llm: Schema.object({
    provider: Schema.string(),
    model: Schema.string(),
  }).default({}),
  // withdownthreeKeyin web OfPluginpageuphavecanviewtransformsetting（`plugins.bundle.config`，See src/client/settings-card.tsx）。
  // `.volatile()` isHostsettings pageOfstandardenterCondition：only volatile fieldcanvia settings connectportWrite，andWriteafter**not Restart**
  // Plugin、with ref shapestyleoriginalgroundUpgrade。Readonerulego util/config.js Of cfgValue()（ref ispairimage，directlyjudgetruewillreaderror）。
  //
  // remainingOfKey**deliberatenot mark volatile**：`lazyIndexing` / `watch` / `enableTypeScript` closedroponlywillletmemorychangeold，
  // not belong to"Userpreference"；itpluralstillcanin profile Inchange，butnot outpresentincardup（closedrop monitor equals neglectIndexpassphase）。
  lazyIndexing: Schema.boolean().default(true),
  autoIndexOnFirstUse: asVolatile(Schema.boolean().default(false)),
  watch: Schema.boolean().default(true),
  watchInterval: asVolatile(Schema.number().default(30)),
  // dangerrootguardrail：homedirectory / Filessystemroot / systemdirectory / Packagemanagereasondeviceprefix（/opt/homebrew …）wholebodyScanwilleatfull
  // Memory，Defaultonerulereject。`roots.*` isConfigarchivelevelexampleexternalTable；`allowUnsafeRoots` onlyputopeninnersetnameSingle，deny/exclude stillpriority。
  allowUnsafeRoots: Schema.boolean().default(false),
  roots: Schema.object({
    // immediatelymakeininnersetnameSingleInalsoallowworkroot。precisesureMatch；Filessystemrootnot incanputRowofColumn。
    allow: Schema.array(Schema.string()).default([]),
    // thisdirectorycannotwhenroot。precisesureMatch：itemdirectorystillcaneachbecomeroot。
    deny: Schema.array(Schema.string()).default([]),
    // thistreeitemtreeInOfFilesonerulenot intoIndex（prefixMatch，containsitemdirectory）。
    exclude: Schema.array(Schema.string()).default([]),
  }).default({}),
  // SingletimesScanuplimit。exceedimmediatelytruncate（andskippass"DeletethisroundnotSeetoItemsitem"OfCleanup，avoidputno scantoOfFileserrordelete）。
  // **not canCancel**：0 / negative / nonnumberValueonerulereturnfallDefaultValue（See util/fs.js Of scanLimits）。
  maxScanFiles: Schema.number().default(DEFAULT_SCAN_FILES),
  maxScanDepth: Schema.number().default(DEFAULT_SCAN_DEPTH),
  tsPath: Schema.string(),
  enableTypeScript: Schema.boolean().default(true),
  tasklist: Schema.object({
    enabled: Schema.boolean().default(true),
    // TaskbecomeforSessionbind（select_task / /task switch）time，putTaskStepssteppushbecomeHost todo/write snapshot
    syncHostOnAdopt: Schema.boolean().default(true),
  }).default({}),
  // insight entity：dividelayerdedup/reinforce/promote/containamount/archive
  insight: Schema.object({
    dedupOverlap: Schema.number().default(0.7),
    reinforceBand: Schema.number().default(0.65),
    // Vector band（Requires leanvec；notinstallselfmovereturntransformbecomeupsurfaceOfpurewordmethodwith）。`0` = ClosepairshouldthatItemswith
    // （not set ≠ 0，DefaultValuestillis 0.9 / 0.7）。
    autoMergeCos: Schema.number().default(0.9),
    autoMergeMargin: Schema.number().default(0.05),
    hintCos: Schema.number().default(0.7),
    maxForgetMatches: Schema.number().default(10),
    maxProject: Schema.number().default(100),
    maxGlobalProcedures: Schema.number().default(200),
    promoteConfidence: Schema.number().default(0.7),
    globalPromoteTasks: Schema.number().default(3),
    decayDays: Schema.number().default(90),
    globalFile: Schema.string(),
  }).default({}),
  // reflection pipeline（callreturnphaseOptional LLM infocostpoint，Defaultclose）。produceoutonlywrite task leveldraft。
  reflection: Schema.object({
    enabled: Schema.boolean().default(false),
    cooldownMs: Schema.number().default(1800000),
    maxLessonsPerReflect: Schema.number().default(3),
    maxDecisionsPerReflect: Schema.number().default(2),
  }).default({}),
  // silentInjected（entry Resident block + relevance gating）；Noneitemitem root canParsetimezerodeputyworkuse。
  autoContext: Schema.object({
    enabled: Schema.boolean().default(true),
    entryOn: Schema.boolean().default(true),
    maxTokens: Schema.number().default(400),
    entryMaxInsights: Schema.number().default(6),
    // Hint channel relative threshold（layerinnermosthighdivideOfcompareexample）——outfactorycriteria
    signalMinRatio: Schema.number().default(0.5),
    // resident TaskCard shows at most how many「Editing」Files
    editedMax: Schema.number().default(3),
    // memoryrootis"pushfix"Of（SessionworkdirectoryandNoneitemitemmarkrecord）time，firsttimesInjectedbeforethroughtellModelrootinwhich；onlysendOnce、not occupyItemsitemquota。
    rootNotice: Schema.boolean().default(true),
    // ModelselfmaintainclearSingleand afternonenew human infoinfotime，not putTaskcardechogiveModel
    skipEchoSelfTodo: Schema.boolean().default(true),
    // ⚠️ oldCompatibility gate，**deliberatenot giveDefaultValue**：cfgEngine with「isnofor number」chooseBranch，haveDefaultValuethenforevergo
    // oldOfAbsolute overlap criteria（longinfoinfoMeasuredonly 0.014~0.057，mustthenpassnot done），signalMinRatio changedeadgenerationcode；
    // onlyUserExplicitly configuresetonlykeepkeepoldRowfor。
    relevanceMin: Schema.number(),
    // budgetAuditlog（stderr）**Default off**：Budget squeezing out low-priority entries is normal degradation, not a failure。
    // off（forevernot hitprint）/ once（eachSessionmostmultipleoneRow）/ all（discardCompositeeachchangetransformOnceoneRow，workpersonqueuequery）
    budgetLog: Schema.union(['off', 'once', 'all']).default('off'),
    // sameItems insight repeatrepeatInjectedOfcoldbut（Pre-step steps）。0（Default）= bodyno changethennot againInjected（Injectedinfoinfo
    // keepinSessionhistoryIn，repeatsendonlyisrepeatrepeatoccupypos）；>0 Used forexternalparttrimhistoryOffieldscene。
    reinjectItemsAfter: Schema.number().default(0),
    gateCooldownSteps: Schema.number().default(2),
    // thisTwois**Fuse**Not throttle valve：Throttling by gateCooldownSteps AndSingleround maxTokens Responsible。
    // MeasuredOld default 12 / 4000 time 11/81 Sessions hit limit then go permanently silent；Longest session used 35 Items / 8640 Chars，
    // therefore raiseto 60 / 24000。Explicitly configuresmallValuecanrepeatpresentoldRowfor。
    maxItemsPerSession: Schema.number().default(60),
    maxItemCharsPerSession: Schema.number().default(24000),
    hintMinCoverage: Schema.number().default(0.45),
    hintMinMatched: Schema.number().default(2),
    hintMinSupport: Schema.number().default(0.15),
    // Optional vector layer（leanvec）：**not installthenispurewordmethod**，installdonealsoonlychangeexperience/insight layerOf**sort**，gateAndReturn
    // Itemsnumberunchanged，doc/symbol layerunaffected byaffect。`vectorDir` deliberate**not giveDefaultValue**（Otherwise"isnoEnable"foreverfortrue）。
    // Parseorder：thisitemExplicitpath > DSH_LEANVEC_DIR > OptionalDependency `leanvec`；directoryneedhave dist/leanvec.f32
    // And tokenizer.json。**fill `off` canforceClose**（connectModelallnot Load）。
    vectorDir: Schema.string(),
    // mergecombineweight (1-α)·BM25returnone + α·cosine。Measuredsmall k up α=0.5 mostexcellent（k=3 64% vs 58%、k=5 69% vs 67%），
    // and α=1（purevector）clearshowmorediff（hit@10 53% vs 81%）。`0` = closedroprepeatqueue（connectModelallnot Load）；
    // it**only**managerepeatqueue，Writesidededuplook `vectorDedup`。
    vectorAlpha: Schema.number().default(0.5),
    // Writesidenearrepeatrepeatchecktest（0.9 Auto-merge / 0.7 Near-neighbor hint）Ofindependentswitch。Default on；closedroponlyaffectWrite，not affectcallreturnsort。
    vectorDedup: Schema.boolean().default(true),
    // ⚠ Two**Experimental**Knob：No publishable default values，So unset means disabled（not set ≠ 0）。
    //   itemMin  —— Hint channelItemsitemlevelcosinegroundboard；speakMin —— channellevel"semanticrescue"thresholdValue。
    // dividediscernmentconclusionSee src/auto-inject.js Of scoreHints comment（**evidencenot sufficient**），keepworkrealDatauprepeatpresent A/B。
    vectorItemMin: Schema.number(),
    vectorSpeakMin: Schema.number(),
    // Legacy `trigger.scope` Ofplaceset。Default **Ignore**：Valuebyworkpersonmanualwrite，fewalmostnot cancanfallinselfmovederiveOf
    // itemitemprofile tag spaceIn，whennarrowConditiononlywilljudgedeadItemsitem。Explicitly configure 'filter' canRestoreoldsemantic。
    legacyScope: Schema.union(['filter', 'ignore']).default('ignore'),
    auditLog: Schema.boolean().default(true),
    auditMaxBytes: Schema.number().default(262144),
    // shadowitemrecord（admission-shadow.jsonl）：**eachSteps**oneRow，containsfullpartcandidateOfCriteria features and scenarios。mainAuditonlyin
    // trueOfInjectedtimewrite，silentStepszerotraces → Nonemethodofflinereplay"replaceitemsthresholdValuewillhowsample"。onlywritedisk、not into prompt、not flower token，
    // placewithDefault on。roundturnonlykeep `.1` One generation，SingleitemitemlogHard limit is `2 × shadowMaxBytes + 2 × auditMaxBytes`。
    shadowLog: Schema.boolean().default(true),
    shadowMaxBytes: Schema.number().default(524288),
  }).default({}),
})

/**
 * 12 itemsToolOfuniquedefineplace：apply And schema budgetTestshared，avoidTestInmanualcopyonecopyColumnTable
 *（newincreasenth 13 itemsToolnot willcauseforleakcopyandbypasspassbudget）。
 * @param {object} config PluginConfig
 * @param {object} ctx Hostupcontext（onlypartdivideToolconstructtimeneedneed）
 * @param {object} watchManager watch managereasondevice
 * @returns {object[]} defineTool Artifact
 */
export function toolDefinitions(config, ctx, watchManager) {
  return [
    listTasksTool(config),
    selectTaskTool(config, { llm: ctx?.llm, ctx }),
    archiveTaskTool(config, { llm: ctx?.llm, ctx }),
    showTaskPanelTool(config),
    indexDocTool(ctx, config),
    indexRepoTool(ctx, config),
    queryMemoryTool(ctx, config),
    rememberTool(config),
    forgetTool(config),
    lessonTool(config),
    watchRepoTool(watchManager, config),
    statsTool(config),
  ]
}

/**
 * peritemsRegisterTool，SingleitemsFailonlydiscardthatone。
 *
 * TriggerthistimeschangemoveOfistruethingtherefore：`dsh-memory-tiers` alsoRegisterdone `memory_stats`，Host `ctx.tools.register`
 * encountertorepeatnamedirectlythrow error，andthisInoriginalthisisbareloop——oneToolnamebyotherOfPluginoccupydrop，wholeItems fiber then failed，
 * 12 itemsToolconnectsameclientpanel、`/tasks` onestartinfolose，UserseeOfis"Plugininstalldonebutwhatallno generateeffect"。
 * repeatnamenotthisPluginOf bug，costnot thatisfullpartreturnzero；Failmustpointnamehitlog，Otherwiseonlyisreplacebecome"fewdoneitemsTool"
 * Ofsilent。itsitRegisterError（schema not combinemethodwait）sameswallowandaccording toconstantlogrecordremainingTool——thatkind bug returnTestmanage，
 * lineupstillshouldexhaustamountkeepkeepcanusesurface。
 *
 * @param {object} ctx Hostupcontext（Read `ctx.tools.register`）
 * @param {object[]} defs `toolDefinitions()` Artifact
 * @returns {string[]} RegisterFailOfToolname，providecallside/Testcorepair
 */
export function registerTools(ctx, defs) {
  const failed = []
  for (const def of defs) {
    try {
      ctx.tools.register(def)
    } catch (err) {
      failed.push(def.name)
      console.error(`[dsh-project-memory] tool "${def.name}" was not registered: ${err?.message ?? err}`)
    }
  }
  return failed
}

export function apply(ctx, config) {
  if (config.enableTypeScript !== false) {
    initTypeScript(config)
  }

  const watchManager = new WatchManager(ctx, config)
  // watchInterval is volatile field：settings pagechangecompleteneedwhenfieldgenerateeffect（reorder fixtimedevice），andnotwaitdowntimesstart。
  // watch thisbodynot mentionprovideboundarysurfaceswitch（closedrop monitor equals neglectIndexpassphase），butstillcanin profile Inset false。
  // persistOfrootclearSingleonlyRestoreOnce；firstcloseafteropentimepatchOnce（Otherwise"Openmonitorview"needwaittodowntimesstartonlytrueOfStartpoll）。
  let watchRestored = false
  const syncWatch = () => {
    if (cfgValue(config, 'watch') !== false && !watchRestored) {
      watchRestored = true
      watchManager.restorePersisted()
    }
    return applyWatchSettings(watchManager, config)
  }
  ctx.effect(() => {
    syncWatch()
    return () => watchManager.stop()
  })

  if (config.lazyIndexing) {
    setupLazyIndexing(ctx, config, watchManager)
  }

  // settings pagesave（Host volatile Upgrade）after：only watchInterval willaffectRunmidOffixtimedevice，
  // remaining volatile fieldallineachOfReadpointwhenfieldgenerateeffect（llmQueryExpansion eachtimesQueryread、autoIndexOnFirstUse onlyrecognizestartValue）。
  // paths for `[[]]` timeTableshowwholecopy Config allcancanchangedone → changedConfigKeys Return null，by"fullpartrepeatread"Handle。
  ctx.on('loader/volatile-update', (paths) => {
    const changed = changedConfigKeys(paths)
    if (changed === null || changed.has('watchInterval')) syncWatch()
  })

  // Uninstall/exitbeforeputstilldirtywearingOf store SyncwriteOnce（backgroundRetryonlyisfallback，cannotwhen correctpropertyguarantee）。
  if (typeof ctx.effect === 'function') {
    ctx.effect(() => () => flushDirtyStores({ timeoutMs: 1500 }))
  }
  // TaskBridge：Taskentity + Host todo Sync
  setupTaskbridge(ctx, config)
  // usemethodthisbodyalsoismemoryOfonepartdivide：RegisterbecomeHost skill（OptionalDependency，none skills Servicethensilentskippass）。
  setupSkill(ctx)
  // followtraceSessionroute（request/header Event），forNoneSessionupcontextOfcallreturnphaseOptional LLM（Queryextend / reflection）fallback
  ctx.on('session/event', (session, event) => {
    if (event?.type === 'request/header') rememberRoute(session)
    // Sessionactivetrustnumber：runreturncombinetimeput watch pollpress tomostlow，returncombineEndimmediatelypatchscanOnce（See watch.js）。
    const key = session?.id ?? 'unknown'
    if (event?.type === 'turn/start' || event?.type === 'step/start') watchManager.setSessionActive(key, true)
    else if (event?.type === 'turn/end') watchManager.setSessionActive(key, false)
  })
  // SessionbyDestroytimealsoneedremoveactivemarkrecord，Otherwisenonenormal turn/end OfSessionwillputpoll**permanent**compressinfallbacksectionbeat。
  ctx.on('session/disposed', (session) => {
    watchManager.setSessionActive(session?.id ?? 'unknown', false)
  })
  registerTools(ctx, toolDefinitions(config, ctx, watchManager))

  // /tasks：uniqueOfUserCommand（HostCommandRegisteraftermustthenoutpresentin `/` menuSingleandNonemethod hide，placewithonlykeeponeItems）；
  // cutreplace/archive/auditwaitsub-verbbypanelbyknob via remote.commands.execute drive。
  try {
    ctx.inject(['commands'], (commandsCtx) => {
      commandsCtx.commands.register(workflowCommandDefinition(config, ctx))
    })
  } catch (err) {
    console.error(`[dsh-project-memory] /tasks registration skipped: ${err.message}`)
  }


  // nativeService seam（D3-1）：Host/otherPlugincanthroughpass `ctx.get('projectMemory')` infocostcallreturnAndWrite。
  // oldHostnone `ctx.provide` time install Return null andSecurityskippass，not affectremainingRegisterAnd apply OfReturnValue。
  installProjectMemoryService(ctx, config)

  // Register agent/pre-step Listen，towardeachStepsRequesttraceaddmemoryinfoinfo（Default on；differentconstant/NoneSession cwd → hand overreturnDefaultdecidestrategy）。
  installAutoInject(ctx, config)

  // starttimefullamountIndexis**Onceproperty**Action：settings pageputitOpenonlyaffectdownOncestart，not willwhenfieldscanfulltree
  // （cardupOfdescriptionalsothiswhatwrite）。placewiththisInreadOfisthistimesstarttimeOfValue，not Subscribeaftercontinuechangetransform。
  if (cfgValue(config, 'autoIndexOnFirstUse')) {
    // effect CallbackmustSyncandReturn disposer；AsyncbodyindependentExecute，use cancelled marklogavoidUninstallafteragainwritelog
    ctx.effect(() => {
      let cancelled = false
      const run = async () => {
        const root = process.cwd()
        // fullamountIndex cwd isExplicitopenstartOfRowfor，but"cwd ishomedirectory"fewalmosttotaliserroruse：rejectanddescription，
        // andnotreplaceUserscanfulltree。thisIngoAndToolcallsameone assertSafeRoot：allow / deny / exclude fullgenerateeffect。
        try {
          assertSafeRoot(root, { config })
        } catch (err) {
          if (!cancelled) console.error(`[dsh-project-memory] autoIndexOnFirstUse skipped: ${err.message}`)
          return
        }
        try {
          watchManager.addRoot(root)
          const report = await indexRepository(ctx, config, root, { allowUnsafe: config.allowUnsafeRoots === true })
          if (!cancelled) console.log(`[dsh-project-memory] ${report}`)
        } catch (err) {
          if (!cancelled) console.error(`[dsh-project-memory] auto-index failed for ${root}: ${err.message}`)
        }
      }
      run()
      return () => {
        cancelled = true
      }
    })
  }
}