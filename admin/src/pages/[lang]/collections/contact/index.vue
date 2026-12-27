<template>
  <div />
</template>

<script setup lang="ts">
const route = useRoute()

await navigateTo(`/${String(route.params.lang || 'en')}/crm/contact`, {
  replace: true,
})
</script>
