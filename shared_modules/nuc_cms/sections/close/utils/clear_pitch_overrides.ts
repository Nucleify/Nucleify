export function clearPitchOverrides(pitch: HTMLElement): void {
  pitch.style.removeProperty('transition')
  pitch.style.removeProperty('opacity')
  pitch.style.removeProperty('visibility')
  pitch.style.removeProperty('transform')
  pitch.style.removeProperty('pointer-events')
}
