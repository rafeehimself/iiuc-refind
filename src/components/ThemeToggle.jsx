import { useState } from 'react'

// Remembers the choice in localStorage. The small script in index.html applies it before the page paints.
export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('refind-theme', next ? 'dark' : 'light')
    } catch {
      // storage can be blocked; the toggle still works for this visit
    }
    setDark(next)
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="rounded-md px-2.5 py-2 text-lg hover:bg-white/10"
    >
      {dark ? '☀️' : '🌙'}
    </button>
  )
}
