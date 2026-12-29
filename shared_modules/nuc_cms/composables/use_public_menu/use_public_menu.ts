import { useAsyncData } from 'nuxt/app'
import { type ComputedRef, computed, type Ref } from 'vue'

import { normalizeItems } from './normalize_items'
import { slugOf } from './slug_of'
import type { PublicMenuItem, PublicMenuPayload } from './types'

/**
 * Load a published cms_menus entry for the public shell.
 */
export function usePublicMenu(
  slug: Ref<string> | ComputedRef<string> | string,
  locale: Ref<string> | ComputedRef<string> | string = 'en'
) {
  const slugValue = () => slugOf(slug).trim()
  const localeValue = () => slugOf(locale).trim() || 'en'

  const watchSources = [
    ...(typeof slug === 'string' ? [] : [slug]),
    ...(typeof locale === 'string' ? [] : [locale]),
  ]

  const asyncData = useAsyncData(
    () => `public-menu:${slugValue()}:${localeValue()}`,
    async (): Promise<PublicMenuPayload> => {
      const s = slugValue()
      const loc = localeValue()
      if (!s) {
        return {
          slug: '',
          locale: loc,
          label: '',
          items: [],
          source: 'missing',
        }
      }
      try {
        const body = await $fetch<{
          data?: {
            slug?: string
            locale?: string
            label?: string
            items?: unknown
            source?: string
          }
        }>(`/api/public/menus/${encodeURIComponent(s)}`, {
          query: { locale: loc },
        })
        const items = normalizeItems(body?.data?.items)
        return {
          slug: body?.data?.slug || s,
          locale: body?.data?.locale || loc,
          label: String(body?.data?.label || s),
          items,
          source: body?.data?.source === 'cms' ? 'cms' : 'missing',
        }
      } catch {
        return { slug: s, locale: loc, label: s, items: [], source: 'missing' }
      }
    },
    {
      watch: watchSources,
      default: () => ({
        slug: slugValue(),
        locale: localeValue(),
        label: '',
        items: [] as PublicMenuItem[],
        source: 'missing' as const,
      }),
    }
  )

  const menu = computed(
    () =>
      asyncData.data.value ?? {
        slug: slugValue(),
        locale: localeValue(),
        label: '',
        items: [] as PublicMenuItem[],
        source: 'missing' as const,
      }
  )

  return { menu, pending: asyncData.pending, ready: asyncData }
}
