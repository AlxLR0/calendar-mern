import { apiRequest } from '../../api/apiClient'

const AUTH_STORAGE_KEY = 'dayflow.auth'

const validateSession = (session) => {
  if (
    !session ||
    typeof session.token !== 'string' ||
    typeof session.uid !== 'string' ||
    typeof session.name !== 'string'
  ) {
    throw new Error('La sesión guardada no tiene un formato válido. Inicia sesión de nuevo.')
  }

  return session
}

const parseAuthResponse = (response) => {
  if (
    typeof response?.token !== 'string' ||
    typeof response?.uid !== 'string' ||
    typeof response?.name !== 'string'
  ) {
    throw new Error('El servidor no devolvió los datos de sesión esperados.')
  }

  return { token: response.token, uid: response.uid, name: response.name }
}

export const authService = {
  getStoredSession() {
    const storedSession = globalThis.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!storedSession) {
      return null
    }

    let session
    try {
      session = JSON.parse(storedSession)
    } catch {
      throw new Error('La sesión guardada no se pudo leer. Inicia sesión de nuevo.')
    }

    return validateSession(session)
  },

  saveSession(session) {
    globalThis.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(validateSession(session)))
  },

  clearSession() {
    globalThis.localStorage.removeItem(AUTH_STORAGE_KEY)
  },

  async login(credentials) {
    const response = await apiRequest('/auth', { method: 'POST', body: credentials })
    return parseAuthResponse(response)
  },

  async register(userData) {
    const response = await apiRequest('/auth/register', { method: 'POST', body: userData })
    return parseAuthResponse(response)
  },

  async renew(token) {
    const response = await apiRequest('/auth/renew', { token })
    if (typeof response?.token !== 'string') {
      throw new Error('El servidor no devolvió un token renovado válido.')
    }

    return response.token
  },
}
