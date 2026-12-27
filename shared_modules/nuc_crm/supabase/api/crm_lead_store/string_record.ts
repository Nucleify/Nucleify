import { str } from './str'

export function stringRecord(
  value: unknown,
  maxKeys = 40
): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const out: Record<string, string> = {}
  for (const [key, raw] of Object.entries(value).slice(0, maxKeys)) {
    const v = str(raw, 500)
    if (v) out[key.slice(0, 60)] = v
  }
  return out
}
