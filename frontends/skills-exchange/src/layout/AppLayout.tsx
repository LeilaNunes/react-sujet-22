import { NavLink, Outlet } from 'react-router'
import { Badge, Button } from '../components/ui'
import { useAuth } from '../features/auth/useAuth'
import './AppLayout.scss'

export default function AppLayout() {
  const { user, logout } = useAuth()
  if (!user) return <Outlet />
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Bourse aux compétences</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Trouver un mentor</NavLink>
          <NavLink to="/requests">Demandes</NavLink>
          <NavLink to="/pairs">Mes binômes</NavLink>
          <NavLink to="/profile">Mon profil</NavLink>
          {user.role === 'ADMIN' && (
            <>
              <NavLink to="/stats">Statistiques</NavLink>
              <NavLink to="/users">Utilisateurs</NavLink>
            </>
          )}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={logout}>Déconnexion</Button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
