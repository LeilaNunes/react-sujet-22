import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Loading } from './components/ui'
import { RequireAuth } from './features/auth/RequireAuth'
import AppLayout from './layout/AppLayout'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const FindMentorPage = lazy(() => import('./pages/FindMentorPage'))
const RequestsPage = lazy(() => import('./pages/RequestsPage'))
const PairsPage = lazy(() => import('./pages/PairsPage'))
const SkillsProfilePage = lazy(() => import('./pages/SkillsProfilePage'))
const StatsPage = lazy(() => import('./pages/StatsPage'))
const UsersPage = lazy(() => import('./pages/UsersPage'))

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route index element={<FindMentorPage />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="pairs" element={<PairsPage />} />
            <Route path="profile" element={<SkillsProfilePage />} />
          </Route>
          <Route element={<RequireAuth role="ADMIN" />}>
            <Route path="stats" element={<StatsPage />} />
            <Route path="users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
