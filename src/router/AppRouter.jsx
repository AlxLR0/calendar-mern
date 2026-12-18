import { Navigate, Route, Routes } from 'react-router'
import { LoginPage, RegisterPage } from '../auth'
import { CalendarPage } from '../calendar'
import { useAuth } from '../auth/useAuth'
import { ProfilePage } from '../profile'

export const AppRouter = () => {
  const { authStatus } = useAuth()
  const loadingMessage = <p className="p-6 text-sm text-slate-600">Cargando...</p>

  return (
    <Routes>
      <Route
        path="/auth/login"
        element={authStatus === 'checking'
          ? loadingMessage
          : authStatus === 'authenticated'
            ? <Navigate to="/" replace />
            : <LoginPage />}
      />
      <Route
        path="/auth/register"
        element={authStatus === 'checking'
          ? loadingMessage
          : authStatus === 'authenticated'
            ? <Navigate to="/" replace />
            : <RegisterPage />}
      />
      <Route
        path="/"
        element={authStatus === 'checking'
          ? loadingMessage
          : authStatus === 'authenticated'
            ? <CalendarPage />
            : <Navigate to="/auth/login" replace />}
      />
      <Route
        path="/profile"
        element={authStatus === 'checking'
          ? loadingMessage
          : authStatus === 'authenticated'
            ? <ProfilePage />
            : <Navigate to="/auth/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
