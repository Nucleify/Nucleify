import { listWidgets, postBlockWidgets } from '@shared_modules'
import { computed, onMounted, ref } from 'vue'
import type { Ctx, WidgetPickerEmit, WidgetPickerProps } from '../types'
import { pick as pickUtil } from './pick'

export function useWidgetPicker(
  props: WidgetPickerProps,
  emit: WidgetPickerEmit
) {
  const query = ref('')

  const recentTypes = ref<string[]>([])

  const all = computed(() => {
    const widgets = [...listWidgets(), ...postBlockWidgets]
    if (!props.allowedTypes?.length) return listWidgets()
    const allow = new Set(props.allowedTypes)
    return widgets.filter((w) => allow.has(w.type))
  })

  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    if (!q) return all.value
    return all.value.filter(
      (w) =>
        w.label.toLowerCase().includes(q) || w.type.toLowerCase().includes(q)
    )
  })

  const recent = computed(
    () =>
      recentTypes.value
        .map((type) => all.value.find((w) => w.type === type))
        .filter(Boolean)
        .slice(0, 6) as typeof all.value
  )

  const groups = computed(() => {
    const home: typeof all.value = []
    const investor: typeof all.value = []
    const blocks: typeof all.value = []
    const other: typeof all.value = []
    for (const w of filtered.value) {
      if (w.type.startsWith('block.')) blocks.push(w)
      else if (w.type.includes('investor') || w.type.includes('Investor')) {
        investor.push(w)
      } else if (w.type.includes('home') || w.type.includes('Home')) home.push(w)
      else other.push(w)
    }
    return [
      { label: 'Home', items: home },
      { label: 'Investor', items: investor },
      { label: 'Post blocks', items: blocks },
      { label: 'Other', items: other },
    ].filter((g) => g.items.length)
  })

  const ctx: Ctx = {
    props,
    emit,
    query,
    recentTypes,
    all,
    filtered,
    recent,
    groups,
    pick,
  }

  function pick(type: string) {
    return pickUtil(ctx, type)
  }

  onMounted(() => {
    if (!import.meta.client) return
    try {
      recentTypes.value = JSON.parse(
        localStorage.getItem('admin-widget-recent') || '[]'
      ) as string[]
    } catch {
      recentTypes.value = []
    }
  })

  return { query, filtered, recent, groups, pick }
}
