import { computed, defineComponent, h, type PropType, type VNode } from 'vue'

import { isKnownCmsSection, resolveCmsSection } from '../../cms/registry'
import {
  orderedKnownSections,
  sectionBindAttrs,
  uniqueAnchorsBySectionId,
} from '../../cms/section_runtime'
import type { PageSection } from '../../cms/validate_layout'
import { useFramePage } from '../../composables/use_frame_page'
import FramePageFooter from '../frame_page_footer/index.vue'
import { selectorForSectionId } from './utils/selector_for_section_id'
import { stampSectionEl } from './utils/stamp_section_el'

/** Render-fn host — avoids template `v-bind="obj"` (compiler convert cannot emit it). */
export const FrameSections = defineComponent({
  name: 'FrameSections',
  props: {
    sections: {
      type: Array as PropType<PageSection[]>,
      default: () => [],
    },
  },
  setup(props) {
    const frame = useFramePage()
    const known = computed(() => orderedKnownSections(props.sections))
    const anchors = computed(() => uniqueAnchorsBySectionId(props.sections))
    const unknown = computed(() =>
      [...(props.sections ?? [])].filter((s) => !isKnownCmsSection(s.type))
    )

    return () => {
      const list = known.value
      const lastId = list[list.length - 1]?.id
      const nodes: VNode[] = [
        ...list.flatMap((section) => {
          const Comp = resolveCmsSection(section.type)
          if (!Comp) return []
          const anchor =
            anchors.value.get(section.id) ||
            section.id.replace(/[^a-zA-Z0-9_-]/g, '-') ||
            section.id
          return [
            h(Comp, {
              key: section.id,
              ...sectionBindAttrs(section, {
                anchor,
                frameLast: section.id === lastId,
              }),
              onVnodeMounted: (vnode: VNode) =>
                stampSectionEl(vnode, section.id, anchor),
              onVnodeUpdated: (vnode: VNode) =>
                stampSectionEl(vnode, section.id, anchor),
            }),
          ]
        }),
        ...unknown.value.map((section) =>
          h(
            'p',
            {
              key: `unknown-${section.id}`,
              class: 'nuc-frame-unknown',
            },
            `Unknown section type: ${section.type}`
          )
        ),
      ]

      // Teleport into last panel (snap-visible). Absolute CSS keeps width
      // out of pulse/section grid tracks.
      if (frame.value.showFooter !== false && lastId) {
        nodes.push(
          h(FramePageFooter, {
            key: 'frame-page-footer',
            to: selectorForSectionId(lastId),
          })
        )
      }

      return nodes
    }
  },
})
