import type { Json } from '../nuc_server'

export function ok(data: unknown, extra?: Json): Json {
  return extra ? { data, ...extra } : { data }
}
