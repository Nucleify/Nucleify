<template>
  <Suspense>
    <FrameSections :sections="sections" />
  </Suspense>
</template>

<script setup lang="ts">
import { FrameSections } from '@shared_modules/nuc_cms/components/FrameSections'
import { usePublicFramePage } from '@shared_modules/nuc_cms/composables/use_public_frame_page'

import { useFramePageSections } from './utils/use_frame_page_sections'
import { useFramePageSlug } from './utils/use_frame_page_slug'

const slug = useFramePageSlug()

await usePublicFramePage(slug)

const { sections } = useFramePageSections()
</script>

<style lang="scss" scoped src="./_index.scss" />
