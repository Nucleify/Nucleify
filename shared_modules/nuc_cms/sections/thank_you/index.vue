<template>
  <section
    :id="domId"
    class="nuc-section nuc-thank-you nuc-panel"
    aria-label="Thank you"
  >
    <div class="nuc-thank-you-inner">
      <div class="nuc-thank-you-layout">
        <aside
          v-if="showAnyCube"
          class="nuc-thank-you-cube"
          :class="cubeClasses"
          aria-label="Nucleify nucleus"
        >
          <NucHoloCube
            :focus="focusId"
            :faces="faces"
            :paused="paused"
            @focus="onFocus"
          />
        </aside>

        <div class="nuc-thank-you-copy">
          <h1 class="nuc-thank-you-title" :aria-label="copy.thankYouTitle">
            <span>{{ copy.thankYouTitle }}</span>
          </h1>
          <p class="nuc-thank-you-support">{{ copy.thankYouSupport }}</p>

          <div class="nuc-thank-you-cta">
            <a :href="homeHref(lang)" class="nuc-btn is-primary">
              <nui-icon icon="mdi:arrow-left" class="nuc-btn-icon" mode="svg" />
              <span>{{ copy.thankYouCta }}</span>
            </a>
            <a :href="homeInvestorHref(lang)" class="nuc-btn is-outlined">
              <nui-icon
                icon="mdi:chart-timeline-variant"
                class="nuc-btn-icon"
                mode="svg"
              />
              <span>{{ copy.thankYouInvestCta }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import NucHoloCube from '@shared_modules/nuc_cms/parts/holo_cube/index.vue'

import { homeHref, homeInvestorHref } from '../../cms/defaults/content/home'
import { useThankYouSection } from './use_thank_you_section'

defineOptions({ inheritAttrs: false })

const {
  domId,
  copy,
  lang,
  showAnyCube,
  cubeClasses,
  faces,
  focusId,
  paused,
  onFocus,
} = useThankYouSection()
</script>

<style lang="scss" src="./_index.scss" />
