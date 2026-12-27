import { useRoute } from 'nuxt/app'
import { computed, ref } from 'vue'

import { askReveal } from './motion'

import { NUC_COMPANY_CONTACT_TYPES } from '../../cms/defaults/content/company'
import { NUC_INVESTOR_CONTACT_TYPES } from '../../cms/defaults/content/investor'
import { coalesceArray } from '../../cms/merge_props'
import {
  useCmsAttrs,
  useInvestorCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { useContactFormPanel } from '../../composables/use_contact_form_panel'
import { useFrameSectionReveal } from '../../composables/use_frame_section_reveal'

export function useAskSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, askReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('ask')
  const copy = useInvestorCmsCopy()
  const route = useRoute()
  const lang = computed(() => (route.params.lang as string) || 'en')
  const slug = computed(() => String(route.params.slug || ''))
  const contactFallback =
    slug.value === 'migrations-company'
      ? NUC_COMPANY_CONTACT_TYPES
      : NUC_INVESTOR_CONTACT_TYPES
  const contactTypes = coalesceArray<{ label: string; value: string }>(
    cms.contactTypes,
    contactFallback
  ) as {
    label: string
    value: string
  }[]
  const typeOptions = contactTypes.map((opt) => ({
    label: opt.label,
    value: opt.value,
  }))
  const defaultWebsiteType = contactTypes[0]?.value ?? contactFallback[0].value

  const panel = useContactFormPanel({
    defaultWebsiteType: () => defaultWebsiteType,
    lang,
  })

  return { rootEl, domId, copy, typeOptions, ...panel }
}
