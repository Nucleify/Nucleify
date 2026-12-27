<template>
  <div />
</template>

<script setup lang="ts">
import { useLangRedirect } from '../../../../composables/use_lang_redirect'

await useLangRedirect('/crm/contact', { replace: true })
</script>
