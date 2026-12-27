import { useHead, useRoute } from 'nuxt/app'
import { computed, ref, watchEffect } from 'vue'

import type { PostRow } from '../types'

export function useBlogIndex() {
  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))

  const posts = ref<PostRow[]>([])
  const pending = ref(true)

  watchEffect(async () => {
    pending.value = true
    try {
      const body = await $fetch<{ data?: { posts?: PostRow[] } }>(
        '/api/public/posts',
        { query: { locale: lang.value } }
      )
      posts.value = body?.data?.posts ?? []
    } catch {
      posts.value = []
    } finally {
      pending.value = false
    }
  })

  useHead({ title: 'Blog' })

  return { lang, posts, pending }
}
