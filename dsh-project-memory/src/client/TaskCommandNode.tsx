/**
 * /tasks（contains /tasks insight …）Andold version /task、/insight nodeOfrenderer（conversation.chat.commandview）。
 * ColumnTabletypeCommandonlydisplayoneRowsummary；memoryActionclassonlydisplayonesentenceresult——
 * itemOf：large JSON payloadabsolutenot wholesegmentrenderintopairwords（OtherwisecutViewwillspam）。
 */
import { useEffect, useRef } from 'react'
import { createElement } from 'react'
import { IconFolderOpenOutline16 } from './icons.ts'
import { parseTaskPayloadText, taskDataStore } from './task-data-store.ts'
import { parseInsightPayloadText } from './MemoryView.tsx'
import { taskUIStore } from './task-ui-store.ts'
import { translatorFor } from './i18n.ts'
import css from './TaskCommandNode.module.css'

export function TaskCommandNode({ node, ctx }: { node?: any; ctx?: any }) {
  const t = ctx ? translatorFor(ctx) : (key: string) => key
  const name = node?.name ?? 'task'
  const outcome = node?.outcome ?? null
  const args = typeof node?.args === 'string' ? node.args : ''
  const tokens = args.trim().split(/\s+/).filter(Boolean)
  const verb = tokens[0] ?? ''
  const sub = tokens[1] ?? ''
  const isTasks = name === 'tasks'
  // MergeafteronlyoneUserCommand /tasks：memoryColumnTableis `/tasks insight list …`，
  // cannotonlybyCommandnamejudge——OtherwisecutOncememorypagethenwillkeeponeRow“alreadyExecute”node。
  const isInsight = name === 'insight' || (isTasks && verb === 'insight')
  const insightVerb = name === 'insight' ? verb : sub
  const isList = isInsight
    ? (name === 'insight' ? (!verb || verb === 'list') : sub === 'list')
    : isTasks && !verb
  const text = outcome?.text ?? ''

  const parsedTasks = isInsight ? null : parseTaskPayloadText(text)
  const parsedInsights = isInsight ? parseInsightPayloadText(text) : null

  // thatnodeisno“presentfieldExecute”（MounttimeplaceatExecutemid）：for true descriptionisUserwhenfieldioenterOfCommand，
  // CompleteafterSyncDataandOpenpanel。Refresh/cutreplaceSessionafterhistorynodewithCompletestaterepeatMount，
  // thistimeonlydodisplay、not againwriteData/openpanel（panelkeepholdClose，And“Refreshafternot display”Consistent）。
  const live = useRef(outcome === null)

  // payloadintoData store；ColumnTabletypeTaskCommand（/tasks、Nonemoveword /task）SyncDataandOpenpanel
  useEffect(() => {
    if (!parsedTasks || !live.current) return
    taskDataStore.actions.setTasks({
      tasks: parsedTasks.tasks,
      boundTaskId: parsedTasks.boundId,
      archivedCount: parsedTasks.archived,
      root: parsedTasks.root,
    })
    if (isList) taskUIStore.actions.open()
  }, [text])

  if (outcome === null) {
    return <div className={css.row} data-variant="running">/{name} {t('task.running')}</div>
  }

  if (outcome.kind === 'error') {
    const brief = String(text ?? '').split('\n')[0].slice(0, 120)
    return <div className={css.row} data-variant="error">/{name} {t('task.failed')}{brief ? `：${brief}` : ''}</div>
  }

  // ColumnTabletypeCommandis**panelselfOfreadchannel**，notpairwordsinnercontain：Hosteachtimes execute allwillwrite
  // command/run + command/done，clientuniquecansuppresssystemOfthenisthisInOfrender。payloadalreadySyncinto store
  // （/tasks stillwillOpenpanel），againkeeponeRowonlywillletcutpage/RefreshinSessionInHeapnode。
  // ParseFailtimekeepkeeponeRow，avoid"CommandSuccessdonebutwhatallnot display"。
  if (isList && (isInsight ? parsedInsights : parsedTasks)) return null

  // memoryAction：onlydisplayonesentenceresult（forevernot wholesegmentrender）。newCommandis /tasks insight …，
  // oldSessionInstillcancankeepwearing name='insight' Ofnode。
  if (isInsight) {
    const note = String(text ?? '').split('\n')[0].slice(0, 120)
    const label = name === 'insight' ? '/insight' : '/tasks insight'
    return <div className={css.row} data-variant="ok">{label} {insightVerb} {note || t('step.completed')}</div>
  }

  if (!isList) {
    const note = String(text ?? '')
      .split(/\n{2,}/)[0]
      .replace(/```.*$/s, '')
      .trim()
      .slice(0, 200)
    return <div className={css.row} data-variant="ok">/{name} {note || t('step.completed')}</div>
  }

  const count = parsedTasks ? parsedTasks.tasks.length : 0
  const archived = parsedTasks ? parsedTasks.archived : 0
  const archivedSuffix = archived ? t('task.archived-suffix', { count: archived }) : ''
  const label = parsedTasks
    ? t('task.list-label', { count, archived: archivedSuffix })
    : `/${name} ${t('task.executed')}`
  return (
    <div className={css.row} data-variant="ok">
      <IconFolderOpenOutline16 className={css.icon} />
      <span>{label}</span>
    </div>
  )
}