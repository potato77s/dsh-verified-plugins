import { defineConfig } from 'tsdown'
import { readFile } from 'node:fs/promises'
import { basename, dirname, relative, sep, resolve as resolvePath } from 'node:path'
import { fileURLToPath } from 'node:url'
import { transform } from 'lightningcss'

// repoLibraryroot：virtual CSS Module id use relative path，avoid esbuild putAbsolutepathwriteintoartifact
const ROOT = dirname(fileURLToPath(import.meta.url))

const id = '@dsh-verified/dsh-project-memory'

const CLIENT_EXTERNALS = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  '@deepseek-ai/dsh-client-locale',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-store',
]

const CSS_VIRTUAL_PREFIX = '\0dsh-css:'
const CSS_VIRTUAL_SUFFIX = '.mjs'

// virtual id Andhand overgive lightningcss Of `filename` allmust be **POSIX mutualpairpath**：
// `[hash]` put filename Charsstringcalculateintoclassnamehash（Absolutepath、evenonlyis `\` And `/` Ofdifferenceallwillchange），
// takeAbsolutepathwhen filename willletartifactwithmachinedevice/platformwholebodyreplaceonesetclassname——same CSS inotherplace
// `npm run build:client` thenisfewhundredRowfake diff，andDefaultnone CI ValidateartifactisnoConsistent。
const posixRelToRoot = (abs: string) => relative(ROOT, abs).split(sep).join('/')

export default defineConfig([
  {
    entry: 'src/index.js',
    format: ['esm'],
    dts: true,
    outDir: 'lib',
    platform: 'node',
    external: ['pdfjs-dist'],
  },
  {
    entry: { client: 'src/client/client.ts' },
    outDir: 'client',
    format: 'cjs',
    platform: 'browser',
    target: 'es2022',
    // client OfpublicopenentryisRuntimePlugin（Hostonly apply），nonepairexternaltypesurface；`dts:false` time
    // oldartifactInOf client.d.ts willonestraightlie，placewithiooutdirectorymusteachtimescleardrynet。
    dts: false,
    sourcemap: true,
    clean: true,
    external: [...CLIENT_EXTERNALS],
    noExternal: (source) => (CLIENT_EXTERNALS.includes(source) ? undefined : true),
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      'import.meta.env.MODE': JSON.stringify('production'),
      'import.meta.env': JSON.stringify({ MODE: 'production' }),
    },
    plugins: [{
      name: 'dsh-css-modules-inline',
      resolveId(source, importer) {
        if (!source.endsWith('.module.css')) return null
        const abs = importer !== undefined ? resolvePath(dirname(importer), source) : source
        // virtual id storemutualpairrepoLibraryrootOf POSIX path（artifactcommentnot willagainwithplatformwritebecome `src\client\...`，alsoDoes not containAbsolutepath）
        return CSS_VIRTUAL_PREFIX + posixRelToRoot(abs) + CSS_VIRTUAL_SUFFIX
      },
      async load(this, virtualId) {
        if (!virtualId.startsWith(CSS_VIRTUAL_PREFIX)) return null
        const relId = virtualId.slice(CSS_VIRTUAL_PREFIX.length, -CSS_VIRTUAL_SUFFIX.length)
        const fileId = resolvePath(ROOT, relId)
        this.addWatchFile(fileId)
        const source = await readFile(fileId)
        const { code, exports: cssExports } = transform({
          // usemutualpair POSIX pathandnotAbsolute `fileId`：See posixRelToRoot() Comments（classnamehashOfuniquestableioenter）
          filename: relId,
          code: source,
          cssModules: { pattern: '[hash]_[local]' },
          minify: true,
          targets: { chrome: 90 << 16, firefox: 100 << 16, safari: 13 << 16, edge: 90 << 16 },
        })
        // KeymustExplicitsort：lightningcss Of `exports` by Rust HashMap supportsupport，its hasher eachProcesswithmachine
        // broadcastkind，same CSS eachtimesBuildOfKeyseqallDifferent。classnameMapOfKeyseqinRuntimenot canviewtest（onlybyKeytakeValue），
        // butartifactisCommitintorepoLibraryOf，not sortwillleteachtimes `npm run build:client` allproducegenerateNonemeaning diff。
        const classMap: Record<string, string> = {}
        const exportsByLocal = cssExports ?? {}
        for (const local of Object.keys(exportsByLocal).sort()) classMap[local] = exportsByLocal[local].name
        return [
          `const css = ${JSON.stringify(code.toString())};`,
          `const tagId = ${JSON.stringify(`${id}/${basename(fileId)}`)};`,
          'if (typeof document !== \'undefined\') {',
          '  const selector = \'style[data-plugin-css=\' + JSON.stringify(tagId) + \']\';',
          '  const existing = document.querySelector(selector);',
          '  if (existing) {',
          '    existing.textContent = css;',
          '  } else {',
          '    const tag = document.createElement(\'style\');',
          `    tag.dataset.plugin = ${JSON.stringify(id)};`,
          '    tag.dataset.pluginCss = tagId;',
          '    tag.textContent = css;',
          '    document.head.appendChild(tag);',
          '  }',
          '}',
          `export default ${JSON.stringify(classMap)};`,
        ].join('\n')
      },
    }],
    outputOptions: {
      entryFileNames: 'client.js',
      banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(id)}, factory: (require) => {`,
      footer: 'return module.exports; } });',
      intro: 'var module = { exports: {} }; var exports = module.exports;',
    },
  },
])