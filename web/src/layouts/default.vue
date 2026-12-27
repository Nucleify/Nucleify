<template>
  <Suspense>
    <CmsFrame>
      <slot />
    </CmsFrame>
  </Suspense>
</template>

<script setup lang="ts">
import CmsFrame from '@shared_modules/nuc_cms/frame/cms_frame/index.vue'
</script>
