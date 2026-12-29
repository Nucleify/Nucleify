export function closeToast(): void {
  if (typeof document === 'undefined') return
  document
    .querySelectorAll('.p-toast-message')
    .forEach((element: Element): void => {
      element.remove()
    })
}
