export function syncLang(): void {
  const lang = location.pathname.split('/').filter(Boolean)[0] || 'en'
  document.querySelectorAll('.docs-lang-switch a').forEach((link) => {
    const active = (link as HTMLElement).dataset.lang === lang
    if (active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
    link.classList.toggle('is-active', active)
  })
}
