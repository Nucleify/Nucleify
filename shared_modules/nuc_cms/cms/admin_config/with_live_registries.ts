import { listPageTemplates } from '../page_templates'
import { listWidgets } from '../registry'

import type { CollectionConfig } from '../fields/types'

export function withLiveRegistries(pages: CollectionConfig): CollectionConfig {
  return {
    ...pages,
    fields: pages.fields.map((field) => {
      if (field.type === 'select' && field.name === 'template') {
        return {
          ...field,
          options: listPageTemplates().map((t) => ({
            label: t.label,
            value: t.id,
          })),
        }
      }
      if (field.type === 'blocks' && field.name === 'sections') {
        return {
          ...field,
          blocks: listWidgets().map((w) => w.type),
        }
      }
      return field
    }),
  }
}
