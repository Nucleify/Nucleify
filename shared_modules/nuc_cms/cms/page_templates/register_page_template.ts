import { byId, templates } from './state'
import type { PageTemplateDefinition } from './types'

export function registerPageTemplate(def: PageTemplateDefinition): void {
  const existing = byId.get(def.id)
  if (existing) {
    const idx = templates.indexOf(existing)
    if (idx >= 0) templates[idx] = def
  } else {
    templates.push(def)
  }
  byId.set(def.id, def)
}
