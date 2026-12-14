import { createHash } from 'node:crypto'
import path from 'node:path'
import { stat } from 'node:fs/promises'
import { looksLikeDump, readTextFile } from './util/fs.js'
import { summarizeText } from './util/text.js'
import { parsePdf } from './parsers/pdfjs-parser.js'
import { chunkText } from './chunker.js'
import { extractKeywords, extractTermText } from './doc-index.js'
import { TOKENIZER_VERSION } from './util/search.js'
import { entryIdPrefix } from './util/entry-id.js'

export async function extractTextFromFile(filePath, { maxFileSizeMb = 10, maxPdfPages = 1000 } = {}) {
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.pdf') {
    if (maxFileSizeMb) {
      const stats = await stat(filePath)
      if (stats.size > maxFileSizeMb * 1024 * 1024) {
        throw new Error(`File too large to index (${(stats.size / 1024 / 1024).toFixed(1)} MB), limit is ${maxFileSizeMb} MB`)
      }
    }
    const result = await parsePdf(filePath, { maxPages: maxPdfPages })
    return result.markdown
  }
  return readTextFile(filePath, maxFileSizeMb ? maxFileSizeMb * 1024 * 1024 : Infinity)
}

/**
 * document shard → memoryItemsitem（Indexphase calls nothingModel：pureRule、deterministic、canreplay）。
 *
 * Injecteduse summary Andretrieveuse terms separate：
 *   - summary：≤300 Chars，intoupcontext，keep small budget；
 *   - terms：wholeitems chunk Ofcharsurfaceterms，onlyinto BM25 retrievetextthis，not intoInjected。
 * thus「chunk onlybefore 300 Charscanretrieve」Ofoldlimitsystembyremove，andnoneany LLM call。
 * funcnumberSignIndeliberatenone llm —— Indexphasezero LLM byconstructguarantee，andnotrely catch。
 */
export async function buildDocEntries(relPath, filePath, opts = {}) {
  const text = await extractTextFromFile(filePath, opts)
  if (looksLikeDump(text)) return null

  // Compute Content hash for update detection
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 16)

  const chunks = chunkText(text, opts.chunkChars, opts.maxChunks)
  return chunks.map((chunk, i) => ({
    id: `${entryIdPrefix(relPath)}#${i}`,
    sourcePath: relPath,
    sourceLine: chunk.line,
    type: 'doc',
    title: chunk.title || relPath,
    summary: summarizeText(chunk.text),
    keywords: extractKeywords(chunk.title, chunk.text),
    terms: extractTermText(chunk.text),
    termsVersion: TOKENIZER_VERSION,
    hash,
  }))
}
