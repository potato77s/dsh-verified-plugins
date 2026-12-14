// ValuejudgeAnd ISO time：Disk JSON OfshapeValidate、sortKeycomparison shared same semantics across layers。
// timepokeonlyverify non-emptyCharsstring，missing/illegal/numbercharonerule 0（`Date.parse('0')` willgetto 2000-01-01）。

export function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function isoMs(value) {
  if (typeof value !== 'string' || !value) return 0
  const t = Date.parse(value)
  return Number.isFinite(t) ? t : 0
}

export function newerIso(a, b) {
  return isoMs(a) - isoMs(b)
}
