/**
 * Codex `apply_patch` bodyInOftarget path。
 *
 * thisToolnone `file_path` / `path` Parameter，path only appears in patch bodyOfFilesheadIn：
 *   *** Add File: src/a.ts / *** Update File: src/b.ts / *** Delete File: src/c.ts
 *   *** Move to: src/d.ts（followin Update File after，isafter moveOfnewpath）
 * bodyInOfadd deleteRowallwith `+` / `-` / spaceprefix，placewithRowfirstOf `*** …` onlymaybeFileshead。
 *
 * onlydomechanical mentiontake：not Validatepatchlanguagemethod、not judgeFilesisnoexists——callsidegetOfpathstillneedgo
 * selfOfrootnormalize（outside projectwillbydiscard）。
 *
 * @param {string} input - `apply_patch` Of `input` Parameter（whole patch textthis）
 * @returns {string[]} byoutpresentorderdedupafterOfpath（originalsample，notParseforAbsolutepath）
 */
export function patchFilePaths(input) {
  if (typeof input !== 'string' || input === '') return []
  const paths = []
  const seen = new Set()
  for (const line of input.split(/\r?\n/)) {
    const matched = /^\*\*\* (?:Add|Update|Delete) File:\s*(.+)$/.exec(line) || /^\*\*\* Move to:\s*(.+)$/.exec(line)
    if (!matched) continue
    const raw = matched[1].trim().replace(/^(['"`])(.*)\1$/, '$2').trim()
    if (!raw || seen.has(raw)) continue
    seen.add(raw)
    paths.push(raw)
  }
  return paths
}
