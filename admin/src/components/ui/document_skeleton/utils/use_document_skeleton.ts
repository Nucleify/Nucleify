import type { Ctx } from '../types'
import { checkLabel as checkLabelUtil } from './check_label'
import { mainLabel as mainLabelUtil } from './main_label'
import { sectionLabel as sectionLabelUtil } from './section_label'
import { sectionType as sectionTypeUtil } from './section_type'
import { sideLabel as sideLabelUtil } from './side_label'

export function useDocumentSkeleton() {
  const ctx: Ctx = {
    sectionLabel,
    sectionType,
    mainLabel,
    sideLabel,
    checkLabel,
  }

  function sectionLabel(i: number) {
    return sectionLabelUtil(ctx, i)
  }

  function sectionType(i: number) {
    return sectionTypeUtil(ctx, i)
  }

  function mainLabel(i: number) {
    return mainLabelUtil(ctx, i)
  }

  function sideLabel(i: number) {
    return sideLabelUtil(ctx, i)
  }

  function checkLabel(i: number) {
    return checkLabelUtil(ctx, i)
  }

  return { sectionLabel, sectionType, mainLabel, sideLabel, checkLabel }
}
