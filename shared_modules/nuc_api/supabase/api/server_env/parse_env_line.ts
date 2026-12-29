export function parseEnvLine(
  line: string
): { key: string; value: string } | null {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) return null

  const withoutExport = trimmed.startsWith('export ')
    ? trimmed.slice(7).trim()
    : trimmed

  const eq = withoutExport.indexOf('=')
  if (eq === -1) return null

  const key = withoutExport.slice(0, eq).trim()
  if (!key) return null

  let value = withoutExport.slice(eq + 1).trim()
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1)
  }

  return { key, value }
}
