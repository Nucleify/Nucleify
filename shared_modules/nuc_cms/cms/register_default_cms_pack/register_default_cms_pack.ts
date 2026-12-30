import { sectionModules } from './constants'
import { lazySection } from './lazy_section'
import { nucCmsState } from './state'
import { defaultSectionWidgets } from '../default_section_widgets'
import { registerPageTemplate } from '../page_templates'
import { registerDefaultWidgets } from '../register_default_widgets'
import { registerSection } from '../registry'

export function registerDefaultCmsPack(): void {
  registerDefaultWidgets()
  if (nucCmsState.componentsRegistered) return
  nucCmsState.componentsRegistered = true

  for (const widget of defaultSectionWidgets) {
    const path = `../../${widget.webComponentKey}/index.vue`
    const loader = sectionModules[path]
    if (!loader) {
      throw new Error(
        `[nuc_cms] missing section SFC for ${widget.type} at ${path}`
      )
    }
    registerSection({
      ...widget,
      component: lazySection(loader),
    })
  }

  registerPageTemplate({
    id: 'rail',
    label: 'Rail',
    frameEffects: true,
    Rail: lazySection(() => import('../../templates/rail/index.vue')),
    Shear: lazySection(() => import('../../templates/shear/index.vue')),
  })
  registerPageTemplate({
    id: 'bare',
    label: 'Bare',
    frameEffects: false,
  })
}
