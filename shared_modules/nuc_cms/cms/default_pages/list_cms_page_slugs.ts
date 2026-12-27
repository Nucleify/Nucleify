import { CMS_CANONICAL_PAGE_SLUGS } from './constants'

export function listCmsPageSlugs(): string[] {
  return [...CMS_CANONICAL_PAGE_SLUGS]
}
