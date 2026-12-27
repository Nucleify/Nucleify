import { type ComputedRef, computed } from 'vue'

import { INVESTOR_MULTILINE_TITLE_KEYS } from './constants'
import { useCmsAttrs } from './use_cms_attrs'
import { mergeCopyBag, restoreMultilineDefaults } from '../merge_props'

import { NUC_INVESTOR_COPY } from '../defaults/content/investor'

/** Investor pitch copy: CMS overrides on top of `NUC_INVESTOR_COPY`. */
export function useInvestorCmsCopy(): ComputedRef<Record<string, string>> {
  const cms = useCmsAttrs()
  const defaults = { ...NUC_INVESTOR_COPY } as unknown as Record<string, string>
  return computed(() =>
    restoreMultilineDefaults(
      mergeCopyBag(defaults, cms, Object.keys(defaults)),
      defaults,
      INVESTOR_MULTILINE_TITLE_KEYS
    )
  )
}
