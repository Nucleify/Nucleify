import { adminRootConfig } from './constants'

import type { GlobalConfig } from '../fields/types'

export function getGlobalConfig(slug: string): GlobalConfig | undefined {
  return adminRootConfig.globals.find((g) => g.slug === slug)
}
