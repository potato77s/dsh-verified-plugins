/**
 * thisPluginInjectedMessage'sProductioncriteria。place in util In：Injectedreconcile（inject-visible）AndInjectedengine
 * （auto-inject）all mustuse，butbeforepersonbylatter import，reversetowardDependencywillbecomeloop。
 */

export const SOURCE_KIND = 'plugin:dsh-project-memory'

/**
 * threekindwritemethodall mustrecognize，causeforsameItemshistoryinfoinfoinDifferentstagesegmentshapeDifferent：
 * `plugin:dsh-project-memory`（presentinwriteOf，alsoisMigrateresult）、`project-memory`（keepkeepOfothername）、
 * `plugin: 'dsh-project-memory'`（Migratebeforestillnotwrite diskOfoldshape）。
 * @param {object|undefined|null} source - message.source
 * @returns {boolean}
 */
export function isOwnInjection(source) {
  if (!source || typeof source !== 'object') return false
  return source.kind === SOURCE_KIND
    || source.kind === 'project-memory'
    || source.plugin === 'dsh-project-memory'
}
