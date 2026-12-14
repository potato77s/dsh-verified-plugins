/**
 * Client-side translation function entry point.
 *
 * English-only (verified fork: Chinese locale removed).
 * The locale service is no longer consulted — we always return the English translator.
 * This avoids any dependency on the host's locale service and guarantees consistent English output.
 *
 * @module dsh-project-memory/client/i18n
 */
import { createTranslate, en } from './locales.ts'

/** Translator function signature (key may be constructed at runtime, so not constrained to dict keys). */
export type Translator = (key: string, params?: Record<string, string | number>) => string

/**
 * Returns the English translator function.
 * @param ctx - client context (kept for API compatibility; not used)
 * @returns English translation function
 */
export function translatorFor(ctx: any): Translator {
  return createTranslate(en) as unknown as Translator
}