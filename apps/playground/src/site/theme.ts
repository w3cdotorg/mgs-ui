import * as React from 'react'
import { MGS_THEMES, type MgsTheme } from '@w3cdotorg/mgs-ui'

const THEME_KEY = 'mgs-ui:theme'

export function storedTheme(): MgsTheme {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (MGS_THEMES.some((t) => t.value === stored)) return stored as MgsTheme
  } catch {
    /* storage unavailable */
  }
  return 'mgs1'
}

export function persistTheme(theme: MgsTheme) {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* storage unavailable */
  }
}

export const ThemeContext = React.createContext<{ theme: MgsTheme; setTheme: (t: MgsTheme) => void }>({
  theme: 'mgs1',
  setTheme: () => {},
})

export function useTheme() {
  return React.useContext(ThemeContext)
}
