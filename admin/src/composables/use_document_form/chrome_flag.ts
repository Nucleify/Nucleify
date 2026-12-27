export function chromeFlag(val: unknown, fallback = true): boolean {
  return val === undefined || val === null
    ? fallback
    : val !== false && val !== 0 && val !== '0' && val !== 'false'
}
