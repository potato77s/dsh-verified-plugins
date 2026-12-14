/**
 * Session「current working directory」Ofonly takeValueport。
 *
 * why need it：dsh 0.2.1 introduced `@deepseek-ai/dsh-working-directory`，put**currentExecutedirectory**
 * from `Session.header.cwd` Insplit out——`header.cwd` presentinonlyTableshow「original itemitemidentity / Permissionroot」，
 * `working_directory({cd})` changeOfisSessionproject `workingDirectory`，**not writereturn header**。
 * thisPluginOffullpartrootParse（Index / retrieve / lazyIndex / AuditInjected / Taskbridge / watch）useOfallis「person explicit
 * choosechooseOfworkposition」thislayersemantic（See util/fs.js Ofroot derivationcomment），placewithmustfollowwearingthisItemsnewweightprestigego，
 * OtherwiseUser cd tootheroneitemitemafter，memorystillfallinoriginalitemitemOf store up（not error，onlyissilenterrorroot）。
 *
 * compatiblecontainStrategy：newServiceuse `ctx.get()` **soft probe**——italreadynot inPluginOftop level inject In（thatisassemblyphase
 * gate，missingoneitemPluginthenwholeitemsnot Mount），inoldHost（< 0.2.1）upalsorootthisNot exist；twopersonallFallback to
 * `header.cwd`，alsothenisthatServiceoutpresentofbefore"current working directory"Ofstoreputposition。
 */

/**
 * readthatSessionOfcurrent working directory。
 *
 * takeValueorder（beforepersononlyintrueOfcanusetimeonlygenerateeffect）：
 *  1. `workingDirectory.get(session)` —— 0.2.1+ Ofweightprestige。thatprojectOf `init` thenis
 *     `header => header.cwd ?? null`，placewith**no  cd passtimeitAnd header.cwd constwait**，
 *     thisfuncnumberpairalreadyhaveRowforis no-op；cd passonlyReturnAfter rewriteOfdirectory。
 *  2. `session.header.cwd` —— Servicemissing（oldHost）OrSessionnotHost Session timeOfreturnreturn。
 *  3. `agent.session.header.cwd` —— SessionpairimageAndServicealltakenot reachtimeOfmostafterreturnreturn。
 *
 * fullprocessnot Throw：rootParseinAudit / InjectedwaitsidepathInbycall，thatInreadnot reachdirectoryonlyshouldDowngrade，not shouldwithcrashcallside。
 * @param {object|null} [session] - Host Session（`workingDirectory.get` needneedit）。
 * @param {{agent?: object, ctx?: object}} [opts] - `agent` mentionprovide `agent.ctx` returnreturn；`ctx` directlypointfixHostupcontext（Taskbridgethisclassonly ctx Ofgroundside）。
 * @returns {string|undefined} Absolutedirectory；alltakenot reachtime undefined。
 */
export function sessionWorkingDir(session, opts = {}) {
  const agent = opts.agent
  const target = session || agent?.session || null
  const host = opts.ctx || agent?.ctx || null

  try {
    const svc = host && typeof host.get === 'function' ? host.get('workingDirectory') : null
    if (svc && typeof svc.get === 'function' && target) {
      const dir = svc.get(target)
      if (typeof dir === 'string' && dir) return dir
    }
  } catch {
    // oldHostnonethatService；Or session notHostrecognizerecognizeOf Session——twokindsituationallgo header returnreturn。
  }

  const cwd = target?.header?.cwd ?? agent?.session?.header?.cwd
  return typeof cwd === 'string' && cwd ? cwd : undefined
}
