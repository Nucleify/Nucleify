import { useRuntimeConfig } from '#imports'
import { computed, onMounted, ref, watch } from 'vue'
import { isMediaUrl, mediaPublicUrl } from '../../../../utils/media_url'
import { getWebOrigin } from '../../../../utils/web_origin'
import type { Ctx, FieldMediaRefEmit, MediaRow } from '../types'
import { clear as clearUtil } from './clear'
import { onSelect as onSelectUtil } from './on_select'
import { patchAlt as patchAltUtil } from './patch_alt'
import { refreshRows as refreshRowsUtil } from './refresh_rows'

export function useFieldMediaRef(
  props: { modelValue: string },
  emit: FieldMediaRefEmit
) {
  const config = useRuntimeConfig()

  const supabaseUrl = computed(() =>
    String((config.public as { supabaseUrl?: string }).supabaseUrl || '')
  )

  const rows = ref<MediaRow[]>([])

  const pickerOpen = ref(false)

  const isExternalUrl = computed(
    () => Boolean(props.modelValue) && isMediaUrl(props.modelValue)
  )

  const selected = computed(() => {
    if (!props.modelValue || isExternalUrl.value) return null
    const row = rows.value.find((r) => r.id === props.modelValue)
    if (!row) return null
    return { ...row, publicUrl: mediaPublicUrl(row, supabaseUrl.value) }
  })

  const previewSrc = computed(() => {
    if (!props.modelValue) return ''
    if (isExternalUrl.value) {
      const url = props.modelValue.trim()
      return url.startsWith('/') && !url.startsWith('//')
        ? `${getWebOrigin()}${url}`
        : url
    }
    return selected.value?.publicUrl || ''
  })

  const previewFailed = ref(false)

  const previewAlt = computed(
    () => selected.value?.alt || selected.value?.filename || 'Selected image'
  )

  const metaLabel = computed(() => {
    if (selected.value?.filename) return selected.value.filename
    if (isExternalUrl.value) return 'External URL'
    return ''
  })

  const ctx: Ctx = {
    props,
    emit,
    config,
    supabaseUrl,
    rows,
    pickerOpen,
    isExternalUrl,
    selected,
    previewSrc,
    previewFailed,
    previewAlt,
    metaLabel,
    onSelect,
    clear,
    patchAlt,
    refreshRows,
  }

  function onSelect(id: string) {
    return onSelectUtil(ctx, id)
  }

  function clear() {
    return clearUtil(ctx)
  }

  async function patchAlt(alt: string) {
    return patchAltUtil(ctx, alt)
  }

  async function refreshRows() {
    return refreshRowsUtil(ctx)
  }

  watch(previewSrc, () => {
    previewFailed.value = false
  })

  onMounted(() => {
    void refreshRows()
  })

  watch(
    () => props.modelValue,
    async () => {
      if (!props.modelValue || isMediaUrl(props.modelValue)) return
      if (rows.value.some((r) => r.id === props.modelValue)) return
      await refreshRows()
    }
  )

  return {
    pickerOpen,
    selected,
    previewSrc,
    previewFailed,
    previewAlt,
    metaLabel,
    onSelect,
    clear,
    patchAlt,
  }
}
