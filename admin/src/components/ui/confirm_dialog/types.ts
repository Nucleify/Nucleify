export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type ConfirmDialogEmit = {
  (event: 'confirm'): void
  (event: 'cancel'): void
}
