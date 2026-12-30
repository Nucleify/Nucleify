<template>
  <div>
    <nui-toast position="top-right" multiple />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { useAdminHead } from './composables/use_admin_head'

useAdminHead()
</script>
