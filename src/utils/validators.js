export function isValidAmount(v) {
  const n = Number(v);
  return !Number.isNaN(n) && Number.isFinite(n);
}
