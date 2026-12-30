<template>
  <div />
</template>

<script setup lang="ts">
import { useLangRedirect } from '@admin'

await useLangRedirect('/crm/contact', { replace: true })
</script>
