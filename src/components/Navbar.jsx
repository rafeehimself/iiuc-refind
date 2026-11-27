import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'
import { supabase } from '../lib/supabase'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 hover:bg-white/10 ${isActive ? 'bg-white/10' : ''}`

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [pathname])

  // Unread notification count (refreshes on every page change)
  useEffect(() => {
    if (!user) return setUnread(0)
    supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('read', false)
      .then(({ count }) => setUnread(count || 0))
  }, [user, pathname])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-brand-dark text-white">
      <div className="mx-auto flex min-h-16 w-[min(1100px,92%)] items-center justify-between">
        <Link to="/" className="font-display text-xl font-semibold">
          IIUC <b className="text-gold">ReFind</b>
        </Link>


        <nav
          className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-16 flex-col gap-1 bg-brand-dark p-4 md:static md:ml-auto md:flex md:flex-row md:items-center md:p-0`}
        >
          {user ? (
            <>
              <NavLink to="/lost" className={linkClass}>Lost</NavLink>
              <NavLink to="/found" className={linkClass}>Found</NavLink>
              <NavLink to="/search" className={linkClass}>Search</NavLink>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
                {unread > 0 && (
                  <span className="ml-1 rounded-full bg-gold px-1.5 text-xs font-bold text-gold-ink">{unread}</span>
                )}
              </NavLink>
              {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
              <button onClick={handleSignOut} className="rounded-md px-3 py-2 text-left hover:bg-white/10">
                Log out
              </button>
              <Link to="/report/lost" className="rounded-lg bg-gold px-4 py-2 font-semibold text-gold-ink">
                Report item
              </Link>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link to="/register" className="rounded-lg bg-gold px-4 py-2 font-semibold text-gold-ink">
                Create account
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center md:ml-2">
          <ThemeToggle />
          <button className="px-2.5 py-1 text-2xl md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
            ☰
          </button>
        </div>
      </div>
    </header>
  )
}
