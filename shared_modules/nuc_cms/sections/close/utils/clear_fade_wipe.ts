export function clearFadeWipe(item: HTMLElement): void {
  item.classList.remove('nuc-anim-mask')
  item.style.removeProperty('--frame-wipe')
  item.style.removeProperty('--frame-wipe-l')
  item.style.removeProperty('--frame-wipe-r')
  item.style.removeProperty('mask-image')
  item.style.removeProperty('-webkit-mask-image')
  item.style.clipPath = 'none'
  item.style.filter = 'none'
  item.style.transform = 'none'
  item.style.opacity = '1'
  item.style.removeProperty('box-shadow')
  item.style.removeProperty('transition')
}
