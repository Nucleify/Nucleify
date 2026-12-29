export function focusNuiInput(host: HTMLElement | null): void {
  const root = host as (HTMLElement & { shadowRoot?: ShadowRoot | null }) | null
  const input =
    root?.shadowRoot?.querySelector('input') || root?.querySelector?.('input')
  if (input instanceof HTMLInputElement) input.focus()
}
