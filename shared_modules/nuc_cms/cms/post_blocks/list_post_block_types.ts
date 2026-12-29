import { postBlockWidgets } from './constants'

export function listPostBlockTypes(): string[] {
  return postBlockWidgets.map((w) => w.type)
}
