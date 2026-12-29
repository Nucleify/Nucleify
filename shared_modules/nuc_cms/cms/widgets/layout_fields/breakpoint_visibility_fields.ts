import type { FieldConfig } from '../../fields/types'
import type { BreakpointVisibility } from '../../merge_props'

/** Mobile / tablet / desktop checkboxes as a named group. */
export function breakpointVisibilityFields(
  name: string,
  label: string,
  defaults: BreakpointVisibility,
  description?: string
): FieldConfig {
  return {
    type: 'group',
    name,
    label,
    admin: description ? { description } : undefined,
    fields: [
      {
        type: 'row',
        fields: [
          {
            type: 'checkbox',
            name: 'mobile',
            label: 'Mobile',
            defaultValue: defaults.mobile,
          },
          {
            type: 'checkbox',
            name: 'tablet',
            label: 'Tablet',
            defaultValue: defaults.tablet,
          },
          {
            type: 'checkbox',
            name: 'desktop',
            label: 'Desktop',
            defaultValue: defaults.desktop,
          },
        ],
      },
    ],
  }
}
