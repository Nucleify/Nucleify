import { useRoute } from 'nuxt/app'
import { computed } from 'vue'

export function useFramePageSlug() {
  const route = useRoute()
  return computed(() => String(route.params.slug || ''))
}
