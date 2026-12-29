export function decodeBase64(value: string): Uint8Array | null {
  try {
    const binary = atob(value.replace(/^data:[^,]*,/, ''))
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes
  } catch {
    return null
  }
}
