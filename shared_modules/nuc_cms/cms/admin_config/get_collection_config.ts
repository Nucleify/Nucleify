import { getAdminConfig } from './get_admin_config'

import type { CollectionConfig } from '../fields/types'

export function getCollectionConfig(
  slug: string
): CollectionConfig | undefined {
  return getAdminConfig().collections.find((c) => c.slug === slug)
}
