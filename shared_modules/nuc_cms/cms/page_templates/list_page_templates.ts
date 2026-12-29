import { templates } from './state'
import type { PageTemplateDefinition } from './types'

export function listPageTemplates(): PageTemplateDefinition[] {
  return [...templates]
}
