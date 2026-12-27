import { computed } from 'vue'

export function useStatusPill(props: { status: string; label: string }) {
  const display = computed(() => props.label || props.status || 'draft')
  const toneClass = computed(() => {
    const s = String(props.status || '').toLowerCase()
    if (
      s === 'published' ||
      s === 'approved' ||
      s === 'active' ||
      s === 'read'
    ) {
      return 'admin-badge--ok'
    }
    if (s === 'trash' || s === 'spam' || s === 'error') {
      return 'admin-badge--danger'
    }
    if (s === 'scheduled' || s === 'pending' || s === 'new') {
      return 'admin-badge--info'
    }
    return 'admin-badge--warn'
  })

  return { display, toneClass }
}
