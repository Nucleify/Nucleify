import type { Component } from 'vue'

import { componentsByType } from './state'

export function resolveCmsSection(type: string): Component | undefined {
  return componentsByType.get(type)
}
