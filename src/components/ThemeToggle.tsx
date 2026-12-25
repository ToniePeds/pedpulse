/* ----------------------------------------------------------------
   components/ThemeToggle.tsx
   Sun/moon icon button that toggles light/dark mode.
---------------------------------------------------------------- */
'use client'

import { useTheme } from '@/context/ThemeContext'
import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="w-11 h-11 grid place-items-center rounded-lg hover:bg-surface-hover transition-colors"
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4 text-amber-400" />
      ) : (
        <Moon className="w-4 h-4 text-muted" />
      )}
    </button>
  )
}
