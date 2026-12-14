/**
 * write diskFailOfcanSeepropertyStrategy：**Defaultsilent**。
 *
 * `ProjectMemoryStore.save()` / `GlobalStore.commit()` cant get crossProcesswriteLocktimekeep dirtyStateandReturn
 * false；**diagnoseRowDefaultsilent**，butToolresultnot willconceal——`tools/output.js` Of `persistenceNote()`
 * willconcatonesentence `⚠ Not persisted to disk`，Commandsideother「notwrite disk」hint。reasonby（workperson 2026-10-25 decide）：
 *
 * - memoryWriteisidempotentOf（experiencestrokerecordexceptexternal，butrepeatwriteOnceOfbecomethisalsoverylow），FailnotDatadisaster；
 * - endend/returnrepeatInOfErrorhintalreadyviaenoughmultiple，"thistimesno writeintoDisk"belong tonormalDowngrade，not thathitbreakUser；
 * - longphaseRunOfHostwillinbackgroundRetry（store mostmultiple ~20s），largesummaryrateinUserperceivebeforethenwriteintogodone。
 *
 * queuequeryneedneedtime：`DSH_PROJECT_MEMORY_DEBUG=1` onlyhitprintoneRow（each store ProcessinnermostmultipleOnce）。
 * innerpartState `store.lastSaveOk` / `globalStore.lastCommitOk` stillthenkeepkeep，provideTestAndwillcomeOfdiagnosesurfacemakeuse。
 */

/** isnoiooutwrite diskFailOfdiagnoseRow。DefaultClose：quietisDefaultRowfor。 */
export function persistenceDebugEnabled() {
  return process.env.DSH_PROJECT_MEMORY_DEBUG === '1'
}

/**
 * on demandiooutoneRowdiagnose。callsideResponsible"onlyhitOnce"Ofdedup。
 * @param {string} message
 */
export function debugPersistence(message) {
  if (!persistenceDebugEnabled()) return
  console.error(message)
}
