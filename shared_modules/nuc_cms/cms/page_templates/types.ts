import type { Component } from 'vue'

export type PageTemplateDefinition = {
  id: string
  label: string
  /** When false, layout skips rail / shear / iris chrome. */
  frameEffects: boolean
  Rail?: Component
  Shear?: Component
}
