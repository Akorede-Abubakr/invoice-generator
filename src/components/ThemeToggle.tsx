import { useTheme } from '../hooks/useTheme'
import { Icon } from './Icon'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-tint" aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={() => setTheme(next)}>
      <Icon name={next === 'dark' ? 'moon' : 'sun'} className="size-5.5" />
    </button>
  )
}
