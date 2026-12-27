<template>
  <Teleport v-if="canTeleport" :to="to">
    <footer class="nuc-frame-page-footer">
      <span>© {{ year }} {{ brand }}</span>
      <nav
        class="nuc-frame-page-footer-links"
        :data-sep="separator"
        aria-label="Footer"
      >
        <a
          v-for="link in links"
          :key="link.href + link.label"
          :href="link.href"
        >
          {{ link.label }}
        </a>
      </nav>
    </footer>
  </Teleport>
</template>

<script setup lang="ts">
import type { FramePageFooterProps } from './types'
import { useFramePageFooter } from './use_frame_page_footer'

const props = defineProps<FramePageFooterProps>()

const { to, links, brand, separator, year, canTeleport } =
  useFramePageFooter(props)
</script>
