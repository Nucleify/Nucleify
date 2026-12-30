export function localStorageRemoveItem(item: string): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(item)
  }
}
