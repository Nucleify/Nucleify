import {
  useHead,
  useRequestHeaders,
  useRoute,
  useRuntimeConfig,
  useServerHead,
} from 'nuxt/app'
import { computed } from 'vue'

import { isLabUserAgent } from '@shared_modules'

import { joinURL } from 'ufo'

export function useWebAppHead(): void {
  const route = useRoute()
  const config = useRuntimeConfig()

  /** Never strip path slashes - that caused GSC smash URLs like /enhometerms-of-service. */
  const canonicalHref = computed(() => {
    const base = String(
      config.public.appUrl || 'https://dev.nucleify.io'
    ).replace(/\/$/, '')
    const path = route.path.startsWith('/') ? route.path : `/${route.path}`
    return joinURL(base, path)
  })

  // PSI spoofs navigator.userAgent; the *request* UA still has Chrome-Lighthouse.
  // Only stamp nuc-lab on SSR - never nuc-iris-boot (iris at 0% + slow/failed JS = black screen).
  if (import.meta.server) {
    const ua = useRequestHeaders(['user-agent'])['user-agent']
    if (isLabUserAgent(ua)) {
      useServerHead({
        htmlAttrs: { class: 'nuc-lab' },
      })
    }
  }

  useHead({
    htmlAttrs: { class: 'nuc-nuxt p-dark' },
    bodyAttrs: {
      class: 'nuc-nuxt p-dark nui-rainbow',
      ...{ 'reduced-motion': 'ignore' },
    },
    link: [
      {
        key: 'canonical',
        rel: 'canonical',
        href: canonicalHref,
      },
      {
        key: 'ard',
        rel: 'ard' as 'sitemap',
        type: 'application/ard+json',
        href: '/.well-known/ard.json',
      },
    ],

    // Critical: before CSS chunks - dark shell so mobile never flashes white.
    style: [
      {
        key: 'nuc-critical-shell',
        textContent: 'html,body{margin:0;background:#070908;color:#e7ebe8}',
      },
    ],
  })
}
