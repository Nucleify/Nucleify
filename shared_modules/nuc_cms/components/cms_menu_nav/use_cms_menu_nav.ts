import { useRoute } from 'nuxt/app'
import { computed } from 'vue'

import { useFramePage } from '../../composables/use_frame_page'
import { usePublicGlobal } from '../../composables/use_public_globals'
import { usePublicMenu } from '../../composables/use_public_menu'

export function useCmsMenuNav() {
  const route = useRoute()
  const frame = useFramePage()
  const lang = computed(() => String(route.params.lang || 'en'))

  const { global: header } = usePublicGlobal('header', lang)

  const headerData = computed(
    () => header.value.data as Record<string, unknown>
  )

  const resolvedSlug = computed(() => {
    const fromPage = String(frame.value.menuSlug || '').trim()
    if (fromPage) return fromPage
    const fromGlobal = String(headerData.value.menuSlug || '').trim()
    return fromGlobal || 'primary'
  })

  const { menu } = usePublicMenu(resolvedSlug, lang)

  const ariaLabel = computed(() => menu.value.label || 'Primary')

  const links = computed(() => {
    if (menu.value.items.length) {
      return menu.value.items.map((item) => ({
        label: item.label,
        href: item.href,
      }))
    }
    const raw = headerData.value.links
    if (!Array.isArray(raw)) return [] as { label: string; href: string }[]
    return raw
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object' && !Array.isArray(item))
      )
      .map((item) => ({
        label: String(item.label || '').trim(),
        href: String(item.href || '').trim(),
      }))
      .filter((item) => item.label && item.href)
  })

  return { ariaLabel, links }
}
