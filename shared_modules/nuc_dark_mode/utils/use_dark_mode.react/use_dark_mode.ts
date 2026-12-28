'use client'

import { readBrowserCookie } from './read_browser_cookie'
import { writeBrowserCookie } from './write_browser_cookie'
import { applyDarkMode } from '../apply_dark_mode'

import { useCallback, useEffect, useState } from 'react'
import type { UseDarkModeInterface } from '../../types/interfaces'

export function useDarkMode(): UseDarkModeInterface {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    const actual = readBrowserCookie()
    setIsDark(actual)
    applyDarkMode(actual)
  }, [])

  const toggleDarkMode = useCallback((): void => {
    setIsDark((prev) => {
      const next = !prev
      writeBrowserCookie(next)
      applyDarkMode(next)
      return next
    })
  }, [])

  return { isDark, toggleDarkMode }
}
