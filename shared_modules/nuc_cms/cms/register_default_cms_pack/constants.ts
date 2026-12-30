import type { Component } from 'vue'

export const sectionModules = import.meta.glob<{ default: Component }>(
  '../../sections/*/index.vue'
)
