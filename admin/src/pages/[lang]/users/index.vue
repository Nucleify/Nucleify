<template>
  <div />
</template>

<script setup lang="ts">
import { useLangRedirect } from '@admin'

await useLangRedirect('/collections/users', {
  redirectCode: 302,
  replace: true,
})
</script>
