import type { Component } from 'vue'

import type { WidgetDefinition } from './types'

export const widgets: WidgetDefinition[] = []
export const byType = new Map<string, WidgetDefinition>()
export const componentsByType = new Map<string, Component>()
