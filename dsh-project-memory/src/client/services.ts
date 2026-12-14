/**
 * Client Servicesoft probe —— top level `inject` is「whole half silently disappears」Ofswitch，thisInputitDowngradebecomeRuntimeprobe。
 *
 * cordis Oftop level `inject` is**assembly-time gate**：onlyneeddeclareOfoneitemincurrentclientassemblyInnot canuse，
 * itrootthisnot willcall `apply()`。This isPlugincan encounterOfmostbadFailform —— nonepanel、none `/` Group、
 * alsononeanyerror（0.1.7 Sessionformat change、0.2.0 assemblydiffdifferentallstep onpassthisItems）。
 *
 * placewiththisPluginOf client halfedgeputRequiredServicefullpartwhen**softDependency**：
 *   - top level `inject` keepempty → `apply()` onefixbycall，PluginonefixMount；
 *   - eachServiceuse `ctx.get(name)` presentfieldread（cordis Init**not needneed inject**），readnot reachthenDowngrade；
 *   - missingwhatby {@link missingServices} sayclear：panelupdisplay、logInalert，andnotsilentinfolose。
 *
 * otheroneItemsAnd `inject` same originOfpit：**attrpropertypath（`ctx.remote.commands`）alsois inject gateOf**。
 * itemnamingspacein cordis Inis**independentRegisterOfflatService**（namecharthencall `remote.commands`，by gateway Of
 * `RemoteNamespaceService` inembedset fiber In provide），readitonly `ctx.get('remote.commands')`
 * thisItemspathnot needneed inject；`ctx.remote.commands` willgo ctx Proxy，report
 * `cannot get property "remote.commands" without inject` —— thus"Hostclearclearhave，Pluginbutsaymissing"。
 * See {@link service}：wholenamepriority，attrpropertypathonlyworkoldHostreturnreturn。
 */

/**
 * RequiredService。with `.` Ofnamechar（`remote.commands`）is cordis In**independentRegisterOfflatServicename**，
 * not"parentServiceupOfattrproperty"——onlyisoldHostcancanputithanginServicepairimageup，`service()` onlykeepdoneattrpropertyreturnreturn。
 * orderimmediatelyalerttextcaseInOforder，from"noneitthenno Boundedsurface"to"noneitonlyisfewitemsDatachannel"。
 */
export const REQUIRED_SERVICES = ['slots', 'sessions', 'remote', 'remote.commands', 'locale'] as const

/**
 * readoneService（OritOfattrpropertypath），**forevernot Throw**。
 *
 * readmethodhavetwoItems，ordercannotreverse：
 *  1. **wholenamepriority**：`ctx.get('remote.commands')`。cordis InitemnamingspacethenisindependentRegisterOfflatService，
 *     thisItemspathnot viapass inject gate —— itis"nonetop level inject OfPlugin"read `remote.commands` Of**unique**canRowpath。
 *  2. **attrpropertypathreturnreturn**：`ctx.get('remote').commands`。oldHost / TestreplacebodyputitemnamingspacehanginparentServicepairimageuptimegothisItems。
 *
 * `ctx.get()` is cordis officialsideOf"None inject Read"entry；oldHostnoneittimeFallback to `ctx[name]` —— butthatItemspath
 * alreadywillcause"none inject alsononeimplement"**throw error**（andnotReturn undefined），also**readnot reachflatitemnamingspace**，
 * placewithmustwholesegmentconnecthold：softDependencyOffullpartmeaningtheniscannotletitwithcrashcallside，readnot reachthenhand overgivecallsideby undefined Handle。
 * @param ctx - client upcontext（Hostno giveupcontexttimeReturn undefined）。
 * @param path - Servicename，Or `Servicename.attrproperty.attrproperty`。
 * @returns ServiceValue；missing/not canreadtimefor undefined。
 */
export function service(ctx: any, path: string): any {
  const whole = readService(ctx, path)
  if (whole !== undefined) return whole
  const [head, ...rest] = path.split('.')
  if (rest.length === 0) return whole
  let value = readService(ctx, head)
  for (const key of rest) {
    if (value === null || value === undefined) return undefined
    try {
      value = value[key]
    } catch {
      return undefined
    }
  }
  return value
}

/**
 * readonelayerServiceimplement：first `ctx.get(name)`，againFallback toattrpropertyvisitask。
 * @param ctx - client upcontext。
 * @param name - Servicename（Does not containpath）。
 * @returns ServiceValue，Or undefined。
 */
function readService(ctx: any, name: string): any {
  if (ctx === null || ctx === undefined) return undefined
  try {
    const get = ctx.get
    if (typeof get === 'function') {
      const found = get.call(ctx, name)
      if (found !== undefined) return found
    }
  } catch {
    // Servicenotassembly / readbyreject：continuegoattrpropertyreturnreturn，missingbycallsideby undefined Handle。
  }
  try {
    return ctx[name]
  } catch {
    return undefined
  }
}

/**
 * currentassemblyInreadnot reachOfRequiredService。
 * @param ctx - client upcontext。
 * @param names - waitCheckOfServicepath，Default {@link REQUIRED_SERVICES}。
 * @returns missingOfServicepath；fullallintimefor `[]`。
 */
export function missingServices(ctx: any, names: readonly string[] = REQUIRED_SERVICES): string[] {
  return names.filter((name) => service(ctx, name) === undefined)
}

/**
 * DowngradeCheckOfwidelimitphase（mssecond）。assemblyisAsyncOf：`apply()` timecertainitemsServicestillno topos**not calculatemissing**
 * （itcancanfewhundredmssecondafteronly provide），placewithonlyinpassdonewidelimitphasestillthenreadnot reachtimeonlyalert。
 */
export const DEGRADED_GRACE_MS = 3000

/**
 * delayafterExecuteOnce（Host ctx have `setTimeout` thenuseitOf，canwith fiber onestartrecycle）。
 * @param ctx - client upcontext。
 * @param delay - mssecond。
 * @param fn - Callback。
 */
export function later(ctx: any, delay: number, fn: () => void): void {
  try {
    if (typeof ctx?.setTimeout === 'function') {
      ctx.setTimeout(fn, delay)
      return
    }
    const handle: any = (globalThis as any).setTimeout(fn, delay)
    // Node（thisrepoTestthenrunin Node）In pending fixtimedevicewilldragholdProcessexit；browsedeviceReturnValueisnumberchar，thisRowis no-op。
    if (handle !== null && typeof handle === 'object' && typeof handle.unref === 'function') handle.unref()
  } catch {
    // nonecanusecalculatetimedevice：Pluginaccording toconstantMount，Downgradeoriginalcausestillbypanelrendertimedisplay。
  }
}
