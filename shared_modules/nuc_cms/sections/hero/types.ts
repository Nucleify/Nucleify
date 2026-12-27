export type HeroShellPhase = 'typing' | 'running' | 'done'

export type HeroShellPlayerHandlers = {
  onIndex: (index: number) => void
  onTyped: (value: string) => void
  onPhase: (phase: HeroShellPhase) => void
  onProgress: (value: number) => void
}
