// plain textToolresult：allToolsharedOf output declare；Hostby render output textthisblock。
export const TEXT_OUTPUT = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

/**
 * ToolParameterInOf `root` declare。Optionalrootdefault by `openProjectContext` ParsebecomeSessionworkdirectorybelong toOfproject root，
 * placewithdescriptionInmustputDefaultValuewriteoutcome——OtherwiseModelonlycan guess"not passwillhowsample"。
 *
 * thissegment 4 Rowliteraloncein 9 itemsToolFilesIneach copyonecopy，OptionalrootOfwording driftbecometwokind（`save_lesson` onlywrite
 * "project root"，remainingwrite "(default: cwd)"）。descriptiontextthis**stillisParameter**：`index_doc` Ofrootfrom
 * `file_path` reversepush，`index_repo` / `watch_repo` mustExplicitgiveroot——thisthreeclassDefaultValueDifferent，cannotin
 * callpointbysmooth out；receivecollectOfisshapeAnd"not pass root"Ofstatisticsonesemantic，notputallToolchangebecomesamesentencewords。
 * @param {{ required?: boolean, description?: string }} [opts]
 * @returns {{ type: 'string', description: string, required?: true }}
 */
export function rootParam({ required = false, description = 'project root (session cwd, or its nearest project marker)' } = {}) {
  return required ? { type: 'string', required: true, description } : { type: 'string', description }
}

/**
 * writediskFailOfstatisticsonehint。`save()` / `commit()` inLockcompete、onlyreadMount、ENOSPC、directorynot canbuildtimeReturn false
 * andnot throw（RetryAndexit flush stillwilltry），butToolcannotthereforereport"alreadysave"。callsideputitconcatinSuccesstextcaseaftersurface。
 * @param {...(object|null|undefined)} stores cancanwith lastSaveOk / lastCommitOk Of store
 * @returns {string} needneedhinttimewithTworeplaceRowopenhead
 */
export function persistenceNote(...stores) {
  const failed = stores.some((s) => s && (s.lastSaveOk === false || s.lastCommitOk === false))
  if (!failed) return ''
  return '\n\n⚠ Not persisted to disk (permissions, disk space, or another dsh process holds the lock). '
    + 'The change is still in memory and will be retried; check the store directory before relying on it.'
}
