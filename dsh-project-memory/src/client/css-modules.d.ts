/**
 * CSS Modules Oftype declaration（onlyService tsc typeCheck）。
 *
 * client styles by tsdown Of `dsh-css-modules-inline` PlugininBuildphaseinnerlink：
 * `.module.css` bycompilebecome `{ <local>: '<hash>_<local>', ... }` Map，
 * thereforeRuntimegetOfisone「classname → confusionafterclassname」Ofnormalpairimage。
 * thisIngive tsc oneequivalentshape，avoid `import css from './x.module.css'` report TS2307。
 */
declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>
  export default classes
}
