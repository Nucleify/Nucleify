export const SKELETON_CELL = [
  ['42%', '28%', '18%', '22%', '30%', '24%'],
  ['56%', '20%', '14%', '26%', '24%', '18%'],
  ['48%', '32%', '16%', '20%', '34%', '22%'],
  ['62%', '18%', '12%', '18%', '28%', '16%'],
  ['38%', '26%', '20%', '24%', '22%', '30%'],
  ['50%', '22%', '15%', '28%', '26%', '20%'],
]

export const COLLECTION_LIST_DEFAULTS = {
  rowIdKey: 'id',
  linkForRow: undefined,
  emptyLabel: 'No documents yet.',
  emptyDescription: '',
  searchable: false,
  searchPlaceholder: 'Search…',
  statusFilters: () => [],
  selectable: false,
  selected: undefined,
  bulkActions: () => [],
  rowActionsFor: undefined,
  storageKey: '',
  showToolbar: true,
  perPage: 25,
  loading: false,
  skeletonRows: 6,
}
