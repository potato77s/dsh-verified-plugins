/**
 * SingleoneUserCommand `/tasks`：putMergebeforeOfthreeItemsHostCommand（`/tasks`、`/task`、`/insight`）harvest into oneItems，
 * remainingActionas「sub-verb」bypanelbyknob via `remote.commands.execute` directly drive。
 *
 * whyMerge：HostCommand**onlyneedRegisterthenwilloutpresentin `/` menuSingleOf「instruction」GroupIn** —— `commands.list()`
 * And `commands.execute()` readsameoneView，`CommandDefinition` alsonone hidden field，PluginNonemethod hide
 * selfOfHostCommand（See client/slash.ts Oflongcomment）。threeItemsCommand = threeRowgonot dropOforiginalbeginRow；andUsercanSee
 * entryalreadyviareceiveintoself-builtOf「workflow」Group，thussamebatchabilityinmenuSingleInoutpresenttwotimes。MergeafteronlyremainingoneRow。
 *
 * why**not **declare `input`：declaredonethenis leadingInput —— manual type `/tasks` returncartime，
 * `ui-commands.matchEnter` pairwith input OfCommandoneruleReturn claim（returnfill `/tasks ` andrequireagainbyOnce
 * returncar）。not declaretimebare `/tasks` returncarimmediatelyExecute，AndMergebeforefullyConsistent。
 * cost：manual type `/tasks switch x` thisclasswithParameterOfRownot againbyrecognizeworkCommand（willasnormalinfoinfosendgiveModel）。
 * thissomeActionOfentrythiscomethenispanelbybutton，not needneedUsermanual type。
 *
 * sub-verbagreefix：
 *   /tasks                                   → TaskclearSinglesnapshot（equivalentatMergebeforeOf /tasks）
 *   /tasks switch|archive|unbind|rename|todos …  → TaskAction（equivalentat /task …）
 *   /tasks insight list|confirm|promote|… …      → memoryAction（equivalentat /insight …）
 */
import { tasksCommandDefinition } from './tasks.js'
import { taskCommandDefinition } from './task-actions.js'
import { insightCommandDefinition } from './insight-actions.js'

/** memoryActionOfdividedispatchprefix；alsois `/tasks` afternthone token。 */
const INSIGHT_VERB = 'insight'

/**
 * createuniqueOfUserCommanddefine。
 * @param {object} config - PluginConfig
 * @param {object} ctx - Hostupcontext
 * @returns {{name: string, description: string, handler: Function}}
 */
export function workflowCommandDefinition(config, ctx) {
  const snapshot = tasksCommandDefinition(config, ctx)
  const taskAction = taskCommandDefinition(config, ctx)
  const insightAction = insightCommandDefinition(config, ctx)
  return {
    name: 'tasks',
    description: 'workflowpanel：TaskclearSingleAnditemitemexperience（cutreplace/archive/auditwaitActionbypanelbybuttondrive）',
    handler: (invocation) => {
      const raw = (invocation?.rawInput || '').trim()
      const verb = raw === '' ? '' : raw.split(/\s+/)[0]
      // bare /tasks：TaskclearSinglesnapshot（keepholdMergebeforeOfRowforAndtextcase）
      if (verb === '') return snapshot.handler(invocation)
      // /tasks insight …：putprefixstripdropafteroriginalsamplehand overgivememoryActionHandledevice（itself trim + tokenize）
      if (verb === INSIGHT_VERB) {
        return insightAction.handler({ ...invocation, rawInput: raw.slice(INSIGHT_VERB.length) })
      }
      // remainingonerulewhenTaskAction（switch / archive / unbind / rename / todos）
      return taskAction.handler(invocation)
    },
  }
}
