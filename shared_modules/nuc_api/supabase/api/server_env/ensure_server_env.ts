import path from 'node:path'

import { applyEnvFile } from './apply_env_file'
import { isDev, repoRoot } from './constants'
import { serverEnvState } from './state'

export function ensureServerEnv(): void {
  if (serverEnvState.envLoaded) return
  serverEnvState.envLoaded = true

  const mode = process.env.NODE_ENV || 'development'
  const files = ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]

  for (const file of files) {
    applyEnvFile(path.join(repoRoot, file), !isDev)
  }
}
