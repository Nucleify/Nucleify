import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function resolveContentDir(): string {
  const fromPackage = join(
    dirname(fileURLToPath(import.meta.url)),
    '..',
    '..',
    '..',
    '..',
    'content'
  )

  if (existsSync(fromPackage)) {
    return fromPackage
  }

  const fromCwd = resolve(process.cwd(), 'content')
  if (existsSync(fromCwd)) {
    return fromCwd
  }

  return fromPackage
}
