import { colorStorageGetInitializedKey } from './color_storage'
import { resetColorsToDefault } from './reset_colors_to_default'

import { localStorageGetItem } from '../../nuc_stores/localStorage/get_item'
import { localStorageSetItem } from '../../nuc_stores/localStorage/set_item'

export function resetColorsIfEmpty(): void {
  if (typeof window === 'undefined') return

  const initializedKey = colorStorageGetInitializedKey()
  const shouldReset =
    localStorageGetItem(initializedKey) === 'true' ? false : true

  if (!shouldReset) return

  localStorageSetItem(initializedKey, 'true')
  void resetColorsToDefault()
}
