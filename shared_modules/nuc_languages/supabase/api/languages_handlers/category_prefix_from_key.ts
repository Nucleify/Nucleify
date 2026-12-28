export function categoryPrefixFromKey(key: string): string {
  const i = key.indexOf('-')
  return i === -1 ? key : key.slice(0, i)
}
