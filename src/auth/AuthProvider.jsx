import { useEffect, useState } from 'react'
import { ApiError } from '../api/apiClient'
import { AuthContext } from './AuthContext'
import { authService } from './services/authService'

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    status: 'checking',
    session: null,
    error: '',
  })

  useEffect(() => {
    let active = true

    const restoreSession = async () => {
      let storedSession
      try {
        storedSession = authService.getStoredSession()
      } catch (error) {
        if (active) {
          setAuthState({
            status: 'not-authenticated',
            session: null,
            error: error instanceof Error ? error.message : 'No se pudo leer la sesión guardada.',
          })
        }
        return
      }

      if (!storedSession) {
        if (active) {
          setAuthState({ status: 'not-authenticated', session: null, error: '' })
        }
        return
      }

      try {
        const token = await authService.renew(storedSession.token)
        const session = { ...storedSession, token }
        authService.saveSession(session)
        if (active) {
          setAuthState({ status: 'authenticated', session, error: '' })
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          try {
            authService.clearSession()
          } catch (clearError) {
            if (active) {
              setAuthState({
                status: 'not-authenticated',
                session: null,
                error: clearError instanceof Error
                  ? clearError.message
                  : 'No se pudo limpiar la sesión vencida.',
              })
            }
            return
          }
          if (active) {
            setAuthState({ status: 'not-authenticated', session: null, error: '' })
          }
          return
        }

        if (active) {
          setAuthState({
            status: 'not-authenticated',
            session: null,
            error: error instanceof Error ? error.message : 'No se pudo validar la sesión.',
          })
        }
      }
    }

    void restoreSession()

    return () => {
      active = false
    }
  }, [])

  const login = async (credentials) => {
    const session = await authService.login(credentials)
    authService.saveSession(session)
    setAuthState({ status: 'authenticated', session, error: '' })
  }

  const register = async (userData) => {
    const session = await authService.register(userData)
    authService.saveSession(session)
    setAuthState({ status: 'authenticated', session, error: '' })
  }

  const logout = () => {
    authService.clearSession()
    setAuthState({ status: 'not-authenticated', session: null, error: '' })
  }

  return (
    <AuthContext.Provider
      value={{
        authStatus: authState.status,
        authError: authState.error,
        session: authState.session,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
