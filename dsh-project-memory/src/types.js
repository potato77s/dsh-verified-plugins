// JSDoc type definition（Serviceend all .js；thisFilesonly for editor/read shared mental model，NoneRuntimeExport）。
// v0.5 Single insight entity：kind distinguishsemantic，Scope layered，promote = scope field changed。

/**
 * @typedef {'lesson' | 'Decision' | 'procedure' | 'experience'} InsightKind
 *  lesson: once stepped in pit/correct bias（pattern→fix）；Decision: oncetradeoffOfchoosetype（topic→choice+reason）；
 *  procedure: multipleStepsoperation guide（steps）；experience: problem→solution penrecord（`remember` writeOfthenisit，
 *  v0.4 experience.json inLoadtimeImportbecomesameentity，not againhaventhtwoitemsstorage）。
 *
 * @typedef {'task' | 'project' | 'global'} InsightScope
 *  task: tasks.json embeddedatTaskentity task.insights[]（privatedraft）；
 *  project: .dsh-project-memory/insights.json（team/itemitemresourceproduce）；
 *  global: ~/.config/dsh-project-memory/global.json（personalabilityLibrary，crossitemitem）。
 *
 * @typedef {object} Insight
 * @property {string} id Globalunique（newItemsitem "ins_…"；MigrateItemsitemalonguseold uuid）
 * @property {InsightKind} kind
 * @property {InsightScope} scope
 * @property {boolean} [draft] true = reflectionselfmoveproduceout，notaudit、not refAndInjected
 * @property {string} title onesentencewordstitle
 * @property {string} [body] body
 * @property {string[]} [steps] procedure haveseqStepsstep
 * @property {string} [choice] Decision：chooseitem
 * @property {string} [reason] Decision：reasonby
 * @property {string} [pattern] lesson：Errormodelstyle
 * @property {string} [fix] lesson：fixpositivedomethod
 * @property {string} [problem] experience：problem（old fieldkeepkeep）
 * @property {string} [solution] experience：solvemethod（old fieldkeepkeep）
 * @property {string[]} [files] closelinkgenerationcodeposition
 * @property {string[]} [symbols] closelinksymbol
 * @property {string[]} [sourceTaskIds] onceinwhichsomeTaskmidoutpresent/byhit（promotejudgeuniquebasis）
 * @property {'reflect' | 'agent' | 'user' | 'migrate'} [source] Source
 * @property {{ scope: string, id: string, at: string }} [movedFrom] promote/DowngradeAudit
 * @property {{ when?: { ops?: string[], writes?: string[], intents?: string[] },
 *   guard?: { paths?: string[], not_paths?: string[], hosts?: string[], tags?: string[] },
 *   prevents?: string, keywords?: string[], symbols?: string[], actions?: string[],
 *   paths?: string[], scope?: string[] }} [trigger]
 *   authored TriggerRule：when isuniqueTriggersurface（threepersontakeOr），guard onlynarrow；old fieldonlyforhistoryDatacompatiblecontain。
 * @property {{ keywords: string[], actions: string[], paths: string[] }} [triggerDerived]
 *   frombodydeterministicderiveOfretrievetrustnumber，onlypromotecallreturn、not refAndforceInjected
 * @property {number} [confidence] 0..1
 * @property {number} [hitCount] byInjected/hitOftimesnumber（reinforcetrustnumber，None LLM）
 * @property {string} [lastHitAt] recentOncehittime ISO（decay/archivebasis）
 * @property {object} [prev] byAuto-merge/in placeUpgradesqueezedropOf**upone**Value（byfieldname），onlykeeponeversion：
 *   errorcoverafterusesameone id againwriteOnceimmediatelycanwritereturn；nothistory（not dofold、not compressreal）
 * @property {boolean} [archived] Archive = soft delete：not intocallreturn/Injected，canRestore
 * @property {string[]} [tags]
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {object} InsightConfig
 * @property {number} [dedupOverlap] bidirectional token overlap thresholdValue（≥ Merge/takegeneration）
 * @property {number} [reinforceBand] nearrepeatrepeatreinforcewithdownboundary（0.65~dedupOverlap → reinforce）
 * @property {number} [autoMergeCos] vectorcosineAuto-mergewith（Default 0.9，Requires leanvec；Nonevectorrulenot use）
 * @property {number} [autoMergeMargin] Auto-merge also requiresnthonenamecollarfirstnthtwonamethiswhatmultiple（Default 0.05）
 * @property {number} [hintCos] vectorNear-neighbor hintwith（Default 0.7，onlyinReturntextthisInhint id，not changeData）
 * @property {number} [maxForgetMatches] forget closeKeywordDeleteOfhituplimit（Default 10）；exceeddoneoneItemsallnot delete，onlyreportcandidate
 * @property {number} [maxProject] project insights containamount（containsarchive；exceedlimitfirstdeletearchiveItemsitem）
 * @property {number} [maxGlobalProcedures] global insights containamount
 * @property {number} [promoteConfidence] promote project placeneedmostlow confidence
 * @property {number} [globalPromoteTasks] sourceTaskIds ≥ N → promote global
 * @property {number} [decayDays] longsetarchivestartsend：recentactivemove（hit/updated/created）exceedthatdaynumber → archive（softdelete）
 * @property {string} [globalFile] global.json Absolutepath（Default ~/.config/dsh-project-memory/global.json）
 */

export {}
