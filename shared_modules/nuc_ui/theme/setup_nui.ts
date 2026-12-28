import { applySetup } from './apply_setup'
import type { SetupNuiOptions } from './types'
import { ensureNuiRegistered } from '../register'

/**
 * Apply shell class + nucleify-ui palette/mode.
 * Registers Lit elements on the client before applying theme.
 * Resolves when every registered `nui-*` tag is defined.
 */
export function setupNui(opts: SetupNuiOptions): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve()
  return ensureNuiRegistered().then(() => applySetup(opts))
}
