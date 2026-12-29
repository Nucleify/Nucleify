export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type FieldCheckboxEmit = {
  (event: 'update:checked', checked: boolean): void
}
