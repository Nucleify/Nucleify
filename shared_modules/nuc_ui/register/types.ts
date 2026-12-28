export type LitHost = HTMLElement & { updateComplete?: Promise<unknown> }

export type NuiRegisterState = {
  registered: boolean
  loading: Promise<void> | undefined
}
