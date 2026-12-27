import { computed, onMounted, ref, watch } from 'vue'
import type { FieldSelectOption } from '../../select/types'
import type { Ctx, FieldMenuSlugEmit } from '../types'
import { loadMenus as loadMenusUtil } from './load_menus'

export function useFieldMenuSlug(
  props: { modelValue: string; locale: string },
  emit: FieldMenuSlugEmit
) {
  const loaded = ref<FieldSelectOption[]>([])

  const options = computed((): FieldSelectOption[] => {
    const rows = [...loaded.value]
    const current = String(props.modelValue || '').trim()
    if (current && !rows.some((row) => row.value === current)) {
      rows.unshift({ label: `${current} (missing)`, value: current })
    }
    if (!rows.some((row) => row.value === '')) {
      rows.unshift({ label: '— None —', value: '' })
    }
    return rows
  })

  const ctx: Ctx = {
    props,
    emit,
    loaded,
    options,
    loadMenus,
  }

  async function loadMenus() {
    return loadMenusUtil(ctx)
  }

  onMounted(() => {
    void loadMenus()
  })

  watch(
    () => props.locale,
    () => {
      void loadMenus()
    }
  )

  return { options }
}
