import { useRoute } from 'nuxt/app'
import { computed, type Ref } from 'vue'

import {
  type FramePageConfig,
  useFramePage,
} from '../../../composables/use_frame_page'
import { usePublicFramePage } from '../../../composables/use_public_frame_page'

export async function loadCmsFramePage(): Promise<Ref<FramePageConfig>> {
  const route = useRoute()
  const slug = computed(() => String(route.params.slug || ''))
  const isPreviewRoute = computed(() =>
    String(route.path || '').includes('/preview/')
  )
  const frame = useFramePage()

  // Preview pages hydrate the shell from a draft token — skip the published
  // fetch so we don't redirect drafts / overwrite preview sections.
  if (!isPreviewRoute.value) {
    // Layout renders before the page Suspense resolves — await the same shell
    // payload here so rail/shear are not SSR'd as empty comments.
    await usePublicFramePage(slug)
  } else {
    frame.value = {
      ...frame.value,
      sections: [],
      pending: true,
    }
  }

  return frame
}
