import { UUID_RE } from './constants'

export function isMediaId(value: string): boolean {
  return UUID_RE.test(value.trim())
}
