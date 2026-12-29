<template>
  <div />
</template>

<script setup lang="ts">
import { useLangRedirect } from '../../../composables/use_lang_redirect'

// Legacy markdown editor removed from nav — send editors to JSON pages.
await useLangRedirect('/collections/pages', {
  redirectCode: 302,
  replace: true,
})
</script>
