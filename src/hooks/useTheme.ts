import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// index.html sets data-theme on <html> before the app starts; that attribute is the source of truth.
const root = document.documentElement
const getTheme = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light')

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function setTheme(theme: Theme) {
  root.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage can be blocked. The theme still applies until the page is closed.
  }
}

export function useTheme() {
  return { theme: useSyncExternalStore(subscribe, getTheme), setTheme }
}
