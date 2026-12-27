import { getAdminConfig } from './get_admin_config'

export function listCollectionSlugs(): string[] {
  return getAdminConfig().collections.map((c) => c.slug)
}
