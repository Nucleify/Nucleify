import { adminRootConfig, pagesCollection, postsCollection } from './constants'
import { withLiveRegistries } from './with_live_registries'

import type { AdminRootConfig } from '../fields/types'

export function getAdminConfig(): AdminRootConfig {
  return {
    ...adminRootConfig,
    collections: [withLiveRegistries(pagesCollection), postsCollection],
  }
}
