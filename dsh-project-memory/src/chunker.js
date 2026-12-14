/**
 * lazy byRowScan：semanticAnd `text.split(/\r?\n/)` fullyConsistent（contains `\r\n` Andtrailing emptyRow），
 * but**not **Oncepropertymaterialize wholeRownumberGroup——thatisAndFilessame phaseOfonecopycopy。
 */
function* iterLines(text) {
  let start = 0
  for (;;) {
    const nl = text.indexOf('\n', start)
    if (nl === -1) {
      yield text.slice(start)
      return
    }
    let end = nl
    if (end > start && text.charCodeAt(end - 1) === 13) end--
    yield text.slice(start, end)
    start = nl + 1
  }
}

/**
 * body → chunk。
 *
 * 2026-10-11 changefor**by section flowstyle**：originalimplementfirstputwholecopybody `split(/\r?\n/)`，againputall section
 * OfbodysametimekeepinMemoryIn，peakValueAndFileslargesmallsame phase（Measured PDF edgeboundary 20×、SingleFiles 50 MB → ~1.2 GB RSS）。
 * presentinperRowlazypropertyScan、one section Handlecompletethenputdrop，andand**Accumulateenough `maxChunks` stop immediately**。
 *
 * twoItemsequivalentpropertybasis（allbydiffdivideTestpin：newold implementationperexamplepaircomparewithmachinedocument + realFiles，requireperbyteConsistent）：
 *   1. section ofmutualnot affect——each section Of block onlybyitselfOfRowconcatoutcome；
 *   2. reachto `maxChunks` aftercanwithstop——originalimplementin while In break afterstillwillpushOnce"remainingremainderpartdivide"，
 *      butthatOnceOfdownmarkmustthen ≥ `maxChunks`，willbymostafterOf `.slice(0, maxChunks)` discard。
 * thusonly"**forevernot bykeepkeep**"Ofioenterbyomitpass，bykeepkeepOf chunk AndRownumberpercharunchanged。
 */
export function chunkText(text, chunkChars = 3000, maxChunks = 40) {
  if (!Number.isFinite(chunkChars) || chunkChars < 1) chunkChars = 3000
  if (!Number.isFinite(maxChunks) || maxChunks < 1) maxChunks = 40

  const chunks = []

  /** putone section cutbecome chunk（Andoriginalimplementpercharmutualsame，onlyischangebecomeby section call）。 */
  const flush = (section) => {
    const rawBlock = section.lines.join('\n')
    if (!rawBlock.trim()) return
    // `.trim()` willeatdropsegmentfirstOfemptywhiteAndreplaceRow——putitpluralcalculateintoRownumber，OtherwisewholesegmentOfrefuseRownumberwillbiaslow。
    const lead = rawBlock.match(/^\s*/)[0]
    let line = section.line + (lead.match(/\n/g) || []).length
    let block = rawBlock.trim()
    while (block.length > chunkChars) {
      let splitAt = block.lastIndexOf('\n\n', chunkChars)
      if (splitAt < chunkChars * 0.5) splitAt = block.lastIndexOf(' ', chunkChars)
      if (splitAt < chunkChars * 0.5) splitAt = chunkChars
      const rawPart = block.slice(0, splitAt)
      const part = rawPart.trim()
      if (part) chunks.push({ title: section.title, text: part, line })
      // Rownumberby**originalbegin**cutsliceInOfreplaceRownumberpushinto，againaddupbydownOnce trim eatdropOfsegmentfirstreplaceRow。
      // oldwritemethod `part.split('\n').length` eachtimescrossRowcutdivideall mustmultiplecalculateoneRow，errordiffwillaccumulate。
      const rest = block.slice(splitAt)
      const nextLead = rest.match(/^\s*/)[0]
      line += (rawPart.match(/\n/g) || []).length + (nextLead.match(/\n/g) || []).length
      block = rest.trim()
      if (chunks.length >= maxChunks) break
    }
    // `chunks.length >= maxChunks` timethistimes push Ofdownmark ≥ maxChunks，originalimplementwithafterwillputit slice drop。
    if (block && chunks.length < maxChunks) chunks.push({ title: section.title, text: block, line })
  }

  let section = { title: '', lines: [], line: 1 }
  let lineNo = 0
  for (const line of iterLines(text)) {
    lineNo++
    if (/^\s*#{1,6}\s/.test(line)) {
      if (section.lines.length) {
        flush(section)
        if (chunks.length >= maxChunks) return chunks
        section = { title: '', lines: [], line: lineNo }
      }
      section.title = line.replace(/^\s*#{1,6}\s*/, '').trim()
      section.line = lineNo
    }
    section.lines.push(line)
  }
  if (section.lines.length) flush(section)

  return chunks.filter((c) => c.text).slice(0, maxChunks)
}
