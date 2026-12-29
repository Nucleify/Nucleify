<template>
  <div v-if="error" class="nuc-frame-status">{{ error }}</div>
  <p v-else-if="showPending && !embedded" class="nuc-frame-status">
    Loading preview…
  </p>
  <template v-else-if="!showPending || embedded">
    <p v-if="!embedded" class="nuc-preview-banner">
      Draft preview — not published
    </p>
    <Suspense v-if="sections.length">
      <FrameSections :sections="sections" />
    </Suspense>
  </template>
</template>

<script setup lang="ts">
import { FrameSections } from '@shared_modules/nuc_cms/components/FrameSections'

import { usePreviewPage } from './use_preview_page'

const { error, sections, showPending, embedded } = usePreviewPage()
</script>

<style lang="scss" scoped src="./_index.scss" />
