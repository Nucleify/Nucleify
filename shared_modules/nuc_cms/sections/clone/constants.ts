export const packageManagers = [
  {
    id: 'npm',
    label: 'npm',
    steps: ['npm install -g @nucleify/cli', 'nuc emit'],
  },
  {
    id: 'pnpm',
    label: 'pnpm',
    steps: ['pnpm add -g @nucleify/cli', 'nuc emit'],
  },
  {
    id: 'yarn',
    label: 'yarn',
    steps: ['yarn global add @nucleify/cli', 'nuc emit'],
  },
  {
    id: 'npx',
    label: 'npx',
    steps: ['npx @nucleify/cli@latest emit'],
  },
] as const
