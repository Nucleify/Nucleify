import { useRoute } from 'nuxt/app'
import { computed, ref } from 'vue'

import { closeReveal } from '../motion'

import { NUC_HOME_CONTACT_TYPES } from '../../../cms/defaults/content/home'
import { coalesceArray } from '../../../cms/merge_props'
import {
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../../cms/use_section_props'
import { useContactFormPanel } from '../../../composables/use_contact_form_panel'
import { useFrameSectionReveal } from '../../../composables/use_frame_section_reveal'

export function useCloseSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, closeReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('start')
  const copy = useHomeCmsCopy()
  const route = useRoute()
  const lang = computed(() => (route.params.lang as string) || 'en')

  const contactTypes = coalesceArray(
    cms.contactTypes,
    NUC_HOME_CONTACT_TYPES
  ) as { label: string; value: string }[]
  const typeOptions = contactTypes.map((opt) => ({
    label: opt.label,
    value: opt.value,
  }))
  const defaultWebsiteType =
    contactTypes[0]?.value ?? NUC_HOME_CONTACT_TYPES[0].value

  const panel = useContactFormPanel({
    defaultWebsiteType: () => defaultWebsiteType,
    lang,
  })

  return { rootEl, domId, copy, typeOptions, ...panel }
}
