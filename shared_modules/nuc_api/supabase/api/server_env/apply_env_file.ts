import { parseEnvLine } from './parse_env_line'

import fs from 'node:fs'

export function applyEnvFile(filePath: string, onlyMissing: boolean): void {
  if (!fs.existsSync(filePath)) return

  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const parsed = parseEnvLine(line)
    if (!parsed) continue
    if (!onlyMissing || process.env[parsed.key] === undefined) {
      process.env[parsed.key] = parsed.value
    }
  }
}
