import { sectionLayoutFields } from './constants'

import type { FieldConfig } from '../../fields/types'

export function tabsFields(
  content: FieldConfig[],
  data: FieldConfig[],
  layout: FieldConfig[] = sectionLayoutFields
): FieldConfig[] {
  return [
    {
      type: 'tabs',
      tabs: [
        { label: 'Content', fields: content },
        { label: 'Data', fields: data },
        { label: 'Layout', fields: layout },
      ],
    },
  ]
}
