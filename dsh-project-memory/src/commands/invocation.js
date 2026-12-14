/**
 * CommandHandledeviceOfpublic wiring：/tasks、/task、/insight three definitionsPreviouslyeach copied
 * 「Parse CommandInvocation → SessionAnd cwd」and「concat JSON fence payload」two code segmentscode。
 * centralizeinthisIn，semanticonlyinonemaintain。
 */
import { sessionWorkingDir } from '../util/session-dir.js'

/**
 * fromCommandcallInsolveoutSessionupcontext。
 *
 * `sid` prioritytake `agent.id`；`session` prioritygo `sessions` Service（getOfisHostrealtimeSession，
 * with append such capabilities），ServicemissingOrnot canusetimefall back `agent.session`。
 * @param {object} invocation - Host CommandInvocation（handler Ofenterref）。
 * @returns {{agent: object|undefined, sid: string|undefined, session: object|null, cwd: string|undefined}}
 */
export function invocationContext(invocation) {
  const agent = invocation?.agent
  const sid = agent?.id || agent?.session?.id
  const fromService = sid && agent?.ctx ? agent.ctx.sessions?.get(sid) : null
  // sessions Servicemissing**Orquerynot reach**timeallfall back agent.session（documentpromiseOfDowngradepath）。
  // oldwritemethodonlyin agent.ctx Not existtimefall back：Servicein、but get Return undefined time session directlyis undefined，
  // /task switch|todos|unbind thussilentskippass session.append（Host todo Syncinvalid）。
  const session = fromService || agent?.session || null
  // current working directorygo util/session-dir.js：0.2.1+ by workingDirectory projectdecide（cd afterwillchange），
  // oldHostreturnreturn header.cwd —— panel/TaskbridgeOf"thisitemitem"mustAndToolsidesameportpath。
  const cwd = sessionWorkingDir(session, { agent })
  return { agent, sid, session, cwd }
}

/**
 * statisticsoneOfCommandiooutpayload：personclasscanreadsummary + ```json block。
 * clientCommandnodebytail JSON Parseandrenderpanel，thereforethreeCommandsharedsameformatstyle。
 * @param {string} note - personclasscanreadsummary（canmultipleRow）。
 * @param {string} payload - alreadySerializeOf JSON payload。
 * @returns {string}
 */
export function fencedJson(note, payload) {
  return `${note}\n\n\`\`\`json\n${payload}\n\`\`\``
}
