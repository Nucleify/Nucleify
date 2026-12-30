<template>
  <div>
    <nui-toast position="top-right" multiple />
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { useWebAppHead } from './composables/use_web_app_head'

useWebAppHead()
</script>

<style lang="scss" src="./assets/_app.scss" />
