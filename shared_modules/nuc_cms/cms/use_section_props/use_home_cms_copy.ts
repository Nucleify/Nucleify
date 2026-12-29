import { type ComputedRef, computed } from 'vue'

import { HOME_LEGACY_TITLES, HOME_MULTILINE_TITLE_KEYS } from './constants'
import { useCmsAttrs } from './use_cms_attrs'
import {
  applyLegacyTitleLines,
  mergeCopyBag,
  restoreMultilineDefaults,
} from '../merge_props'

import { NUC_HOME_COPY } from '../defaults/content/home'

/** Home marketing copy: CMS overrides on top of `NUC_HOME_COPY` defaults. */
export function useHomeCmsCopy(): ComputedRef<Record<string, string>> {
  const cms = useCmsAttrs()
  // String fields only — bags also hold arrays like `thankYouProof`.
  const defaults = { ...NUC_HOME_COPY } as unknown as Record<string, string>
  return computed(() =>
    restoreMultilineDefaults(
      applyLegacyTitleLines(
        mergeCopyBag(defaults, cms, Object.keys(defaults)),
        cms,
        HOME_LEGACY_TITLES
      ),
      defaults,
      HOME_MULTILINE_TITLE_KEYS
    )
  )
}
