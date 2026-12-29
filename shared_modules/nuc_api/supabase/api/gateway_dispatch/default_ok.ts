import type { Json } from '../../../types/context'

export const defaultOk = (data: unknown, extra: Json = {}) => ({
  data,
  ...extra,
})
