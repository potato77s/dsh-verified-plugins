/**
 * clientCommandcall layer：all `remote.commands.execute` only go thisIn。
 *
 * three things must be centralized in one place，Otherwiseeachcallpoints all leak separatelyoneitem：
 *  - Timeout/Cancel（Host RPC not Returntimecannotput panelpermanentLockdead）；
 *  - envelopeParse（Host `{ok:false,error}` And `{ok:true,value}` istwokindshape）；
 *  - Errorreturnone（callpointonlycloseheart ok/text/error，not repeat guess）。
 */
import { service } from './services.ts'

export interface InvokeResult {
  ok: boolean
  text: string
  error?: string
}

function errorText(value: unknown): string {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const record = value as { message?: unknown; code?: unknown }
    if (typeof record.message === 'string' && record.message) return record.message
    if (typeof record.code === 'string' && record.code) return record.code
  }
  return ''
}

/**
 * ExecuteoneItems `/tasks` Command。
 * @param ctx client upcontext（Serviceonerulesoft probe）
 * @param sessionId currentSession；foremptyTableshownonecanuseDatachannel
 * @param line completewholeCommandRow（with `/tasks` openhead）
 * @param timeoutMs Timeout；topoint abort，callsidegetcanRetryOfErrorstate
 */
export async function invokeCommand(
  ctx: any,
  sessionId: string | null,
  line: string,
  timeoutMs = 15_000,
): Promise<InvokeResult> {
  const commands = service(ctx, 'remote.commands')
  if (!sessionId || !commands || typeof commands.execute !== 'function') {
    return { ok: false, text: '', error: 'no-channel' }
  }
  const controller = typeof AbortController === 'function' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  try {
    const response = await commands.execute(sessionId, line, [], controller?.signal)
    const envelope = response && typeof response === 'object' ? response as { ok?: boolean; value?: any; error?: unknown } : null
    if (envelope && envelope.ok === false) {
      return { ok: false, text: '', error: errorText(envelope.error) || 'command rejected' }
    }
    const execution = envelope && 'value' in envelope ? envelope.value : envelope
    if (execution === undefined || execution === null) {
      return { ok: false, text: '', error: 'unknown or malformed command' }
    }
    const result = execution.result ?? execution
    if (result?.kind === 'error') {
      return { ok: false, text: '', error: String(result.text ?? 'command error') }
    }
    return { ok: true, text: typeof result?.text === 'string' ? result.text : '' }
  } catch (err) {
    const aborted = controller?.signal.aborted === true
    return { ok: false, text: '', error: aborted ? 'command timed out' : String((err as { message?: unknown } | null | undefined)?.message ?? err) }
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}
