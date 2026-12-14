/**
 * SessionlevelStateOfcapacity management。
 *
 * InjectedengineOf「eachSessiononecopy」State（Injectedfingerprint / discardSign / alreadyInjectedItemsitem / Stepsnumber / quota / observation window /
 * personwordsdedup / rootthroughtell / canSeesurfacereconcile …）eachallneedneedeliminatemostoldSession。earlyphaseissameone
 * `while (map.size > CAP) delete(oldest)` bycopydonemultiplecopy、containamountuplimitscatterfallineachcallpoint，
 * copyleakoneplacethenisNoneboundaryincreaselong，dispose timealsoleakclear。thisInputcontainamountreceivebecomeuniquefact：
 * newincreaseonekindSessionStateonlyneedreplaceone create funcnumber，need notagainthinkeliminate。
 */

const DEFAULT_MAX_SESSIONS = 200

/** containamountreceivelimitOf Map：Writeexceed max timebyinsertenterordereliminatemostolditem（repeatwritealreadyhaveKeywillRefreshitOfposition）。 */
export class BoundedMap extends Map {
  constructor(max, entries) {
    super(entries)
    this.max = max
  }

  set(key, value) {
    if (this.has(key)) super.delete(key)
    super.set(key, value)
    while (this.size > this.max) super.delete(this.keys().next().value)
    return this
  }
}

/**
 * Session → Value，containamountbySessionnumbercap（eliminatemostlongnottouchtouchOfSession）。
 * - `ensure(id)`：readnot reachthenuse create buildonecopyandrecorddown，adaptcombinenumberGroup / calculatenumber / quotathisclasstiredadddevice；
 * - `peek(id)` / `set(id, v)`：adaptcombineonlyneedreadwriteOfValue（fingerprint、Sign），not fakesetDefaultValue。
 */
export class SessionCache {
  constructor({ create = () => undefined, maxSessions = DEFAULT_MAX_SESSIONS } = {}) {
    this.create = create
    this.store = new BoundedMap(maxSessions)
  }

  /** onlyreadFind；Not existReturn undefined（not Create）。readtoimmediatelyRefreshits"recentmakeuse"position。 */
  peek(sessionId) {
    const value = this.store.get(sessionId)
    if (value !== undefined) this.store.set(sessionId, value)
    return value
  }

  /** Readand（mustneedtime）Create：create onlywillinthatSessionnthOnceoutpresenttimecall。 */
  ensure(sessionId) {
    const value = this.store.get(sessionId)
    if (value !== undefined) {
      this.store.set(sessionId, value)
      return value
    }
    const created = this.create(sessionId)
    this.store.set(sessionId, created)
    return created
  }

  set(sessionId, value) {
    this.store.set(sessionId, value)
  }

  delete(sessionId) {
    return this.store.delete(sessionId)
  }

  clear() {
    this.store.clear()
  }

  get size() {
    return this.store.size
  }
}
