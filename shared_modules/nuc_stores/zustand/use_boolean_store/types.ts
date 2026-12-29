export interface BooleanStoreActions<K extends string> {
  toggle: (key: K) => void
  setAllTo: (value: boolean) => void
}

export type BooleanStateMap<K extends string> = Record<K, boolean>

export type BooleanStoreInterface<K extends string> = BooleanStateMap<K> &
  BooleanStoreActions<K>
