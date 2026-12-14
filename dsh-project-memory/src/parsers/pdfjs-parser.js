import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const WORKER_SPECIFIER = 'pdfjs-dist/legacy/build/pdf.worker.mjs'

let pdfjsPromise

/**
 * Parse pdf.js Of worker Moduleposition，Return file:// URL；Parsenot reachReturn undefined。
 *
 * why mustExplicitgive：pdf.js onlyin `isNodeJS` fortruetimefallback `workerSrc ||= './pdf.worker.mjs'`，
 * and `isNodeJS` exclude `process.versions.electron && process.type !== 'browser'`。HostOfPlugin
 * Processpositiveisthiskindform → DefaultValuewholeblockskippass、worker alsono byDisable，take workerSrc timedirectlythrow
 * `No "GlobalWorkerOptions.workerSrc" specified`。pure Node TestIn `isNodeJS` fortrue，foreverlooknot See。
 *
 * use file:// URL andnotpath：worker by pdf.js `import(this.workerSrc)` Load，Windows Of
 * `C:\...` willbywhenbecomeprotocol。
 */
function resolveWorkerSrc() {
  // Node ≥ 20.6 / 18.19 None flag；moreoldOfVersionthisInwillthrow，fall back require Parse
  try {
    if (typeof import.meta.resolve === 'function') return import.meta.resolve(WORKER_SPECIFIER)
  } catch {}
  try {
    return pathToFileURL(createRequire(import.meta.url).resolve(WORKER_SPECIFIER)).href
  } catch {}
  return undefined
}

function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist/legacy/build/pdf.mjs')
      .then((mod) => {
        // pdf.js selfalreadysetOfDefaultValue > byFilespositionParseoutcomeOf URL。
        // mustuse `||` andnot `??`：GlobalWorkerOptions.workerSrc OfinitialbeginValueisemptyCharsstring
        // （GlobalWorkerOptions.#src = ""），`??` willstopin "" updirectlyskippassfallbackParse。
        const workerSrc = mod.GlobalWorkerOptions.workerSrc || resolveWorkerSrc()
        if (workerSrc) mod.GlobalWorkerOptions.workerSrc = workerSrc
        return mod
      })
      .catch((err) => {
        pdfjsPromise = undefined
        throw err
      })
  }
  return pdfjsPromise
}

const PDFJS_OPTIONS = {
  useSystemFonts: true,
  isEvalSupported: false,
  useWorkerFetch: false,
  // thisInnone useWorker：pdf.js 4.x not recognizethisKey（only useWorkerFetch），
  // worker isnoEnableonlyby GlobalWorkerOptions.workerSrc decide。
  // 0 = ERRORS。lossbad/linepropertytransformmissingOf PDF willlet pdf.js hit "Warning: Indexing all PDF objects"
  // ofclassOfalert——thatisitselfOfRestorepath，pairmakeusepersonnonecanoperateworkproperty，mute。
  verbosity: 0,
}

function buildMarkdown(pages) {
  return pages
    .map((p) => (pages.length > 1 ? `## Page ${p.page}\n\n${p.text}` : p.text))
    .join('\n\n')
}

function extractPageText(items) {
  const lines = []
  let currentY = null
  let currentLine = ''
  for (const item of items) {
    if (!item.str || !item.str.trim()) continue
    const y = item.transform ? item.transform[5] : 0
    if (currentY === null || Math.abs(y - currentY) < 2) {
      currentY = y
      currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str
    } else {
      lines.push(currentLine)
      currentY = y
      currentLine = item.str
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines.join('\n')
}

export async function parsePdf(filePath, { maxPages = 1000 } = {}) {
  const data = new Uint8Array(await readFile(filePath))
  const { getDocument } = await loadPdfjs()
  const loadingTask = getDocument({ data, ...PDFJS_OPTIONS })
  try {
    const doc = await loadingTask.promise
    const total = doc.numPages
    if (total > maxPages) {
      throw new Error(`PDF has ${total} pages, over the maxPages limit of ${maxPages}`)
    }

    const pageList = []
    for (let n = 1; n <= total; n++) {
      const page = await doc.getPage(n)
      const content = await page.getTextContent()
      pageList.push({ page: n, text: extractPageText(content.items) })
    }
    if (pageList.length === 0) {
      throw new Error('No pages matched the selection, or the PDF contains no extractable text')
    }

    return {
      pageCount: pageList.length,
      pages: pageList,
      markdown: buildMarkdown(pageList),
    }
  } finally {
    await loadingTask.destroy()
  }
}
