import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTheme } from '../../context/ThemeContext'
import { useLogout } from '../../hooks/useAuth'
import Button from '../ui/Button'
import NotificationBell from './NotificationBell'

/**
 * Floating pill navigation per DESIGN-mastercard.md — white pill, ~24px from
 * viewport top, never flush at y=0. Shared shell for customer/mechanic layouts.
 */
export default function FloatingNav({ brand = 'Auto Fix', links }) {
  const user = useSelector((s) => s.auth.user)
  const { theme, toggleTheme } = useTheme()
  const logout = useLogout()

  return (
    <div className="sticky top-6 z-40 mx-auto mb-8 w-[calc(100%-2rem)] max-w-5xl">
      <nav className="rounded-pill shadow-nav dark:bg-charcoal/95 flex items-center justify-between gap-4 bg-white/95 px-6 py-3 backdrop-blur">
        <span className="px-2 text-lg font-medium tracking-[-0.02em]">{brand}</span>
        <div className="hidden items-center gap-6 md:flex">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${isActive ? 'text-signal' : 'text-ink dark:text-cream hover:opacity-70'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="border-ink/20 text-ink dark:text-cream flex h-9 w-9 items-center justify-center rounded-full border text-sm"
          >
            {theme === 'dark' ? '☀' : '🌙'}
          </button>
          {user && <NotificationBell />}
          {user && (
            <Button variant="secondary" size="md" onClick={logout}>
              Log out
            </Button>
          )}
        </div>
      </nav>
    </div>
  )
}
