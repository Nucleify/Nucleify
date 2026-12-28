export function readServerEnv(key: string): string {
  return process.env[key] ?? ''
}
