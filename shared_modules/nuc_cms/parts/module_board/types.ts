import type { NucHomeModule } from '../../cms/defaults/content/home'
import type { BreakpointVisibility } from '../../cms/merge_props'

export type ModuleBoardProps = {
  modules?: NucHomeModule[]
  coreInspect?: string
  coreLive?: string
  coreLaneSdk?: string
  coreLaneData?: string
  coreLaneUi?: string
  laneSdk?: string
  laneData?: string
  laneUi?: string
  showCube?: BreakpointVisibility | boolean
  showGlance?: BreakpointVisibility | boolean
}
