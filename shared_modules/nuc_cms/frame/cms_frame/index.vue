<template>
  <div
    ref="rootEl"
    class="nuc-frame"
    :class="{
      'nuc-menu-open': menuOpen,
      'is-pitch': isPitch,
      'is-thank-you': isThankYou,
      'nuc-no-iris': !isIrisEnabled || !hasFrameEffects,
      'nuc-frame--bare': !hasFrameEffects,
    }"
  >
    <component
      :is="pageTemplate.Shear"
      v-if="hasFrameEffects && showShear && pageTemplate.Shear"
    />
    <CmsMenuNav v-if="showMenu" />
    <component
      :is="pageTemplate.Rail"
      v-if="hasFrameEffects && showRail && railSections.length && pageTemplate.Rail"
      :sections="railSections"
      :active-section="activeSection"
      :aria-label="frame.railAriaLabel"
      @select="goToSection"
    />

    <main class="nuc-inner">
      <div class="nuc-scroller">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import CmsMenuNav from '../../components/cms_menu_nav/index.vue'

import { loadCmsFramePage } from './utils/load_cms_frame_page'
import { useCmsFrame } from './utils/use_cms_frame'

const frame = await loadCmsFramePage()

const {
  rootEl,
  menuOpen,
  isPitch,
  isThankYou,
  isIrisEnabled,
  hasFrameEffects,
  pageTemplate,
  showShear,
  showMenu,
  showRail,
  railSections,
  activeSection,
  goToSection,
} = useCmsFrame(frame)
</script>

<style lang="scss" src="./_index.scss" />
