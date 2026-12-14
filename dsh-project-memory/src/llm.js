// assist LLM call（**only recall phase / reflection phase，on demandOptional**；Indexphase calls nothingModel）。
// chatText isuniqueOfHostcalloutport：provider/model required，missingtimeExplicitthrow error，bycallsidedecidereturnreturnandrecord degraded。
import { BlockAssembler, createUserMessage } from '@deepseek-ai/dsh-llm'
import { noteDegraded } from './llm-route.js'
import { textOf } from './util/text.js'

function systemMessage(text) {
  return { role: 'system', content: [{ type: 'text', text }] }
}

export async function chatText(llm, system, user, { timeoutMs = 120000, route } = {}) {
  // provider/model isHost GenerateOptions Ofrequireditem，missingtime LlmRuntime throw NO_ADAPTER。
  // thisInExplicitFail（bycallsidedecidereturnreturnandrecord degraded），not letdifferentconstantquietlyinfolose。
  if (!route?.provider || !route?.model) {
    throw new Error('auxiliary LLM call requires an explicit provider/model route')
  }
  const assembler = new BlockAssembler()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    for await (const chunk of llm.stream({
      provider: route.provider,
      model: route.model,
      messages: [systemMessage(system), createUserMessage({ content: [{ type: 'text', text: user }] })],
      signal: controller.signal,
    })) {
      assembler.push(chunk)
    }
  } finally {
    clearTimeout(timer)
  }
  // 0.2.0 start BlockAssembler.message(source) Of source is**required**（Omit<ModelMessageSource,'kind'>）；
  // not passinRuntimestillcanrun（createAssistantMessage onlydo `{kind:'model', ...source}`），butgettoOf
  // assistant infoinfowillmissing provider/model returnattr。mepluralthiscomethenknowroute，directlysuch asrealwithup。
  return textOf(assembler.message({ provider: route.provider, model: route.model }))
}

export function parseStructuredJson(text) {
  return parseJson(text, (parsed) => parsed && typeof parsed === 'object' && !Array.isArray(parsed))
}

export function parseJsonArray(text) {
  return parseJson(text, (parsed) => Array.isArray(parsed))
}

function parseJson(text, validate) {
  if (!text) return null
  let candidate = text.trim()
  const fence = candidate.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) candidate = fence[1].trim()
  const first = candidate.indexOf('[')
  const firstObj = candidate.indexOf('{')
  let start = firstObj
  if (first >= 0 && (firstObj < 0 || first < firstObj)) start = first
  const end = candidate.lastIndexOf(start === first ? ']' : '}')
  if (start >= 0 && end > start) {
    candidate = candidate.slice(start, end + 1)
  }
  try {
    const parsed = JSON.parse(candidate)
    if (validate(parsed)) return parsed
  } catch {
    // fall through
  }
  return null
}

/** callreturnphaseOptionalOfQueryextend（Defaultclose；openstarttimeonlyneedneed provider/model route）。 */
export async function expandQuery(llm, query, count = 6, { route } = {}) {
  if (!llm) return [query]
  if (!route) {
    noteDegraded('llm.expand.no-route', 'no provider/model route for query expansion; search uses the raw query')
    return [query]
  }
  const system =
    'You are a search-query expander for a codebase/document memory search engine. ' +
    'Given a user query, return a STRICT JSON array of alternative search queries that ' +
    'capture the same intent with different words: synonyms, English/Chinese equivalents, ' +
    'code identifier guesses, and narrower/longer phrasings. Include the original query first. ' +
    'Output only the JSON array of strings, no fences, no commentary.'
  try {
    const raw = await chatText(llm, system, `Query: "${query}"\n\nReturn the JSON array.`, { route })
    const parsed = parseJsonArray(raw)
    if (Array.isArray(parsed) && parsed.length) {
      const variants = parsed.map(String).filter((s) => s.trim()).slice(0, count)
      if (variants.length) return variants
    }
  } catch (err) {
    noteDegraded('llm.expand.failed', `query expansion LLM call failed: ${err?.message || err}`)
  }
  return [query]
}
