import { Film } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

const links = [
  { to: '/', label: 'Watchlist' },
  { to: '/movies/new', label: 'Add Movie' },
  { to: '/stats', label: 'Stats' },
  { to: '/profile', label: 'Profile' },
]

export default function Layout() {
  const { user, loading, logout } = useAuth()
  const { pathname } = useLocation()

  if (loading) return null
  if (!user) return <Navigate to="/login" />

  return (
    <>
      <header className="border-b">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 p-4">
          <Link to="/" className="mr-4 flex items-center gap-2 font-semibold">
            <Film className="size-5" /> Movie Watchlist
          </Link>
          {links.map((link) => (
            <Button key={link.to} asChild size="sm" variant={pathname === link.to ? 'secondary' : 'ghost'}>
              <Link to={link.to}>{link.label}</Link>
            </Button>
          ))}
          <span className="ml-auto text-sm text-muted-foreground">{user.username}</span>
          <Button variant="outline" size="sm" className="ml-2" onClick={logout}>
            Log out
          </Button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        <Outlet />
      </main>
    </>
  )
}
