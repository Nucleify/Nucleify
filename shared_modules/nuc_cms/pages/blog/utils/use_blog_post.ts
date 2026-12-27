import { useHead, useRoute } from 'nuxt/app'
import { computed, reactive, ref, watchEffect } from 'vue'

import type { PostPayload } from '../types'

export function useBlogPost() {
  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))
  const slug = computed(() => String(route.params.slug || ''))
  const post = ref<PostPayload | null>(null)
  const pending = ref(true)
  const comments = ref<{ id: string; author_name: string; body: string }[]>([])
  const commentsEnabled = ref(true)
  const commentOk = ref('')
  const commentError = ref('')
  const form = reactive({ authorName: '', authorEmail: '', body: '' })

  watchEffect(async () => {
    pending.value = true
    try {
      const body = await $fetch<{ data?: PostPayload }>(
        `/api/public/posts/${encodeURIComponent(slug.value)}`,
        { query: { locale: lang.value } }
      )
      post.value = body?.data
        ? {
            ...body.data,
            body: Array.isArray(body.data.body) ? body.data.body : [],
          }
        : null
      if (post.value) {
        useHead({
          title: post.value.seo?.title || post.value.title,
          meta: [
            {
              name: 'description',
              content: post.value.seo?.description || post.value.excerpt || '',
            },
            {
              name: 'robots',
              content: post.value.seo?.robots || 'index,follow',
            },
          ],
          link: post.value.seo?.canonical?.trim()
            ? [
                {
                  key: 'canonical',
                  rel: 'canonical',
                  href: post.value.seo.canonical.trim(),
                },
              ]
            : [],
        })
        const list = await $fetch<{ data?: typeof comments.value }>(
          `/api/public/comments/${post.value.id}`
        )
        comments.value = list?.data ?? []
      }
    } catch {
      post.value = null
    } finally {
      pending.value = false
    }
  })

  async function submitComment() {
    if (!post.value) return
    commentOk.value = ''
    commentError.value = ''
    try {
      await $fetch('/api/public/comments', {
        method: 'POST',
        body: {
          documentId: post.value.id,
          authorName: form.authorName,
          authorEmail: form.authorEmail,
          body: form.body,
        },
      })
      commentOk.value = 'Thanks — your comment awaits moderation.'
      form.body = ''
    } catch (e) {
      commentError.value = e instanceof Error ? e.message : 'Failed to submit'
    }
  }

  return {
    post,
    pending,
    comments,
    commentsEnabled,
    commentOk,
    commentError,
    form,
    submitComment,
  }
}
