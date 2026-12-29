<template>
  <nav v-if="links.length" class="nuc-cms-menu-nav" :aria-label="ariaLabel">
    <a v-for="link in links" :key="link.href + link.label" :href="link.href">
      {{ link.label }}
    </a>
  </nav>
</template>

<script setup lang="ts">
import { useCmsMenuNav } from './use_cms_menu_nav'

const { ariaLabel, links } = useCmsMenuNav()
</script>

<style lang="scss" scoped src="./_index.scss" />
