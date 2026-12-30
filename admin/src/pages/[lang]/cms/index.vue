<template>
  <div />
</template>

<script setup lang="ts">
import { useLangRedirect } from '@admin'

await useLangRedirect('/collections/pages', {
  redirectCode: 302,
  replace: true,
})
</script>
