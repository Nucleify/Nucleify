export function displayName(row: Record<string, unknown> | null | undefined) {
  const name = String(row?.name ?? '').trim()
  return name || String(row?.email ?? '').trim()
}
