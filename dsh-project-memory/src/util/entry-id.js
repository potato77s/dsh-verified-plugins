// entry id Of「pathprefix」Encode：**must beSingleemit**（Differentpath → Differentprefix）。
//
// whyValuegetSingleuniqueoneModule：sameoneRuleonceinthreeeach write at placeonecopy（doc-pipeline Of relativeId、
// symbols.js Of buildSymbol、enhancer.js Of applyEnhancedSymbols），threecopyallis
// `replace(/[\\/:\s]/g, '_')`。thus `a b.md` And `a_b.md`（And `a/b.md`、`a:b.md`、
// `a\b.md`）getto sameitemsprefix，`${prefix}#0` thencollisionbecomesameone id。
//
// collision id not「not good looking」，itwillletretrieve**silentfewresult**：`rankEntriesStreaming` by id Merge
// multipleQueryhit（src/util/search.js），twoItemsDifferentFilesOfItemsitemwillbycombinebecomeoneItems、lowdivideOfthatItemsbydiscarddrop。
//
// EncodeRule：
//   - `/` → `_`（mostconstantSeeOfthatkinddivideseparatesymbol，keephold id canread：`src/foo.js` → `src_foo.js`）；
//   - remainingwindriskChars（`\` `:` eachclassemptywhite `_` `%` `#`）→ `%` + thatCharscodepointOftensixintosystem。
//
// Singleemitreasonby：iooutInOf `%` onlycancanfromturnmeaning（sourceInOf `%` onefixbyturnbecome `%25`），andeachwindriskChars
// Ofturnmeaningstringmutualnot mutualsame、alsoDifferentat `_`（`/` specialattr）；remainingCharsoriginalsampleioout，andoriginalsampleCharsInnot cancanoutpresent
// upsurfacethissomewindriskChars。placewithDecodeunique。
//
// noteintent「alldivideseparatesymbolallchangebecome `_`」is**not enough**Of：thatpositiveisold implementationOferror（`a b.md` And `a/b.md` stillthen
// same id）。eachkinddivideseparatesymbolmusthaveeachOfioout。
//
// aftersuffix（`#<chunkIndex>` / `#<line>`）onlybywholenumberbuildbecome，thereforeprefixSingleemit ⇒ completewhole id Singleemit。

const RISKY = /[\\/:\s_%#]/g

/** putmutualpairpathEncodebecome entry id Ofpathprefix（Singleemit、basethiscanread）。 */
export function entryIdPrefix(relPath) {
  return String(relPath).replace(RISKY, (ch) => {
    if (ch === '/') return '_'
    return `%${ch.codePointAt(0).toString(16).toUpperCase().padStart(2, '0')}`
  })
}
