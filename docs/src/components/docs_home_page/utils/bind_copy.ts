export function bindCopy() {
  document.querySelectorAll<HTMLButtonElement>('.docs-home-copy').forEach((btn) => {
    if (btn.dataset.bound === '1') return
    btn.dataset.bound = '1'
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy ?? ''
      try {
        await navigator.clipboard.writeText(text)
        const prev = btn.textContent
        btn.textContent = 'Copied'
        btn.classList.add('is-done')
        window.setTimeout(() => {
          btn.textContent = prev
          btn.classList.remove('is-done')
        }, 1400)
      } catch {
        btn.textContent = 'Failed'
      }
    })
  })
}
