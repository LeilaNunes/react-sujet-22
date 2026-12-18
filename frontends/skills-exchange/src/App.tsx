import { createContext, useContext, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router'
import { mockApi, type UserDto } from './mocks/api'
import FindMentorPage from './pages/FindMentorPage'
import LoginPage from './pages/LoginPage'
import PairsPage from './pages/PairsPage'
import RequestsPage from './pages/RequestsPage'
import SkillsProfilePage from './pages/SkillsProfilePage'
import StatsPage from './pages/StatsPage'

// Utilisateur connecté : gardé en mémoire (état React), jamais dans localStorage.
interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}

function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Bourse aux compétences</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Trouver un mentor</NavLink>
          <NavLink to="/requests">Demandes</NavLink>
          <NavLink to="/pairs">Mes binômes</NavLink>
          <NavLink to="/profile">Mon profil</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/stats">Statistiques</NavLink>}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <span className="badge badge--accent">admin</span>}
          <button className="btn btn--ghost btn--small" onClick={logout}>Déconnexion</button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<UserDto | null>(null)
  const value: AuthContextValue = {
    user,
    login: setUser,
    logout: () => {
      mockApi.logout()
      setUser(null)
    },
  }
  return (
    <AuthContext.Provider value={value}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/" element={<RequireAuth><FindMentorPage /></RequireAuth>} />
            <Route path="/requests" element={<RequireAuth><RequestsPage /></RequireAuth>} />
            <Route path="/pairs" element={<RequireAuth><PairsPage /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><SkillsProfilePage /></RequireAuth>} />
            <Route path="/stats" element={<RequireAuth admin><StatsPage /></RequireAuth>} />
            <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
