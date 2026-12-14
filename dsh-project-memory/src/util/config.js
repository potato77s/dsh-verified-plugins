/**
 * ConfigReadOfunique entry。
 *
 * Config Inmarked `.volatile()` Offield byHostInjectedbecome **ref**（`{ get() }`）——This issettings page
 * 「immediate effect after change、not RestartPlugin」Ofcost：sameone `config` pairimageup，volatile fieldis ref、
 * remainingfieldstillisnormalValue。direct write `if (config.watch)` willput ref pairimagewhenbecomeforeverfortrue（watch closenot drop），
 * placewithallReadpointallgo {@link cfg}。
 *
 * whyno top-level `inject` Oreachtimesread `config.x.get()`：ref AndValuemixinoneRowwilllet「thisKeyisactiveOfquestion」
 * changebecomehidestyleknowrecognize；`cfgValue()` twokindshapeallgivesameoneanswercase，changefieldOf volatile attrpropertynot needneedconnectwithchangeReadpoint。
 */

/**
 * readonetop levelConfigfieldOf**currentValue**。
 * @param {object | undefined} config Plugin Config
 * @param {string} key top levelfieldname
 * @returns {*} fieldValue；volatile fieldtake `ref.get()`
 */
export function cfgValue(config, key) {
  const value = config?.[key]
  return value && typeof value.get === 'function' ? value.get() : value
}

let warnedNoVolatile = false
/**
 * put schema markbecome volatile；Host schemastery < 3.18.3 timeDowngradefornormalValue。
 *
 * `.volatile()` is 3.18.3 onlyhaveOfsidemethod，and peer rangeonceviawritebecome `^3.18.1`：oldHostin
 * **ModuleLoadphase**Execute `Schema.boolean().default(false).volatile()` willdirectlythrow TypeError，Plugin
 * wholeitemsstartnot come。thisIndoOncespecialpropertyprobe：sidemethodnot inthenoriginalsampleReturn（settings pagenot canuse，but cfgValue stillcanreadValue，
 * Pluginremainingfunctioncannormal），andonlyalertOnce。
 * @template T
 * @param {T} schema arbitrary schemastery schema
 * @returns {T}
 */
export function asVolatile(schema) {
  const method = schema?.volatile
  if (typeof method === 'function') return method.call(schema)
  if (!warnedNoVolatile) {
    warnedNoVolatile = true
    console.warn(
      '[dsh-project-memory] host schemastery has no .volatile() (needs >= 3.18.3); ' +
        'visual settings are unavailable, config values stay static',
    )
  }
  return schema
}

/**
 * put `loader/volatile-update` OfpathColumnTablereturnbecometop levelfieldnamecollectcombine。
 *
 * emptypath `[]` Tableshowwholecopy Config allcancanchangedone：Return `null`（callsideby「fullpartrepeatread」Handle），
 * andnotoneemptycollectcombine——emptycollectcombinewillbyreadbecome「whatallno change」，positivegoodismutualreverseOfconclusion。
 * @param {readonly (readonly string[])[] | undefined} paths changemorepath
 * @returns {Set<string> | null} top levelfieldname；`null` = fullpart
 */
export function changedConfigKeys(paths) {
  if (!Array.isArray(paths) || paths.length === 0) return null
  const keys = new Set()
  for (const path of paths) {
    if (!Array.isArray(path) || path.length === 0) return null
    keys.add(path[0])
  }
  return keys
}
