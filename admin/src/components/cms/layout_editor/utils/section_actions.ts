import type { AdminAction } from '../../../../types/actions'
import type { Section } from '../index.vue'
import type { Ctx } from './context'

export function sectionActions(ctx: Ctx, section: Section, index: number): AdminAction[] {
  return [
    {
      id: 'dup',
      label: 'Duplicate',
      onClick: () => ctx.duplicateAt(index),
    },
    {
      id: 'up',
      label: 'Move up',
      disabled: index === 0,
      onClick: () => ctx.move(index, -1),
    },
    {
      id: 'down',
      label: 'Move down',
      disabled: index >= ctx.sections.value.length - 1,
      onClick: () => ctx.move(index, 1),
    },
    {
      id: 'vis',
      label:
        section.props?.showSection === false ? 'Show section' : 'Hide section',
      onClick: () => ctx.toggleVisibility(index),
    },
    {
      id: 'copy',
      label: 'Copy props JSON',
      onClick: () => ctx.copyProps(index),
    },
    {
      id: 'paste',
      label: 'Paste props',
      disabled: !ctx.clipboard.value,
      onClick: () => ctx.pasteOnto(index),
    },
    {
      id: 'remove',
      label: 'Remove',
      danger: true,
      onClick: () => ctx.removeAt(index),
    },
  ]
}
