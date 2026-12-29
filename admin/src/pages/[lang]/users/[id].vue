<template>
  <div />
</template>

<script setup lang="ts">
import { useLangRedirect } from '../../../composables/use_lang_redirect'

await useLangRedirect('/collections/users/:id', {
  redirectCode: 302,
  replace: true,
})
</script>
