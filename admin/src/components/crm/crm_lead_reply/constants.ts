import { CRM_DRAFT_CATEGORIES } from '@shared_modules'

export const CRM_DRAFT_CATEGORY_OPTIONS = CRM_DRAFT_CATEGORIES.map(
  (category) => ({
    label: category.replaceAll('_', ' '),
    value: category,
  })
)
