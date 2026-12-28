import type { LocaleDict } from './types'
import { unwrapApiBody } from '../translation_api'

export function normalizeTranslationPayload(raw: unknown): LocaleDict | null {
  const payload = unwrapApiBody<unknown>(raw) ?? raw

  if (Array.isArray(payload)) {
    const out: LocaleDict = {}
    for (const row of payload) {
      if (!row || typeof row !== 'object') continue
      const { key, value } = row as { key?: unknown; value?: unknown }
      if (typeof key === 'string' && value != null) out[key] = String(value)
    }
    return Object.keys(out).length > 0 ? out : null
  }

  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const out: LocaleDict = {}
    for (const [k, v] of Object.entries(payload as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v
    }
    return Object.keys(out).length > 0 ? out : null
  }

  return null
}
