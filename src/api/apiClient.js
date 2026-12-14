const REQUEST_TIMEOUT_MS = 60_000

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const getErrorMessage = (payload, status) => {
  if (payload?.msg && typeof payload.msg === 'string') {
    return payload.msg
  }

  if (payload?.errors && typeof payload.errors === 'object') {
    const messages = Object.values(payload.errors)
      .map((error) => (typeof error === 'string' ? error : error?.msg))
      .filter((message) => typeof message === 'string' && message.length > 0)

    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return `La solicitud falló${status ? ` (HTTP ${status})` : ''}.`
}

export const apiRequest = async (path, { method = 'GET', token, body } = {}) => {
  const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
  if (!apiUrl) {
    throw new Error('Configura VITE_API_URL en tu archivo .env para conectar con el servidor.')
  }

  const headers = { Accept: 'application/json' }
  if (token) {
    headers['x-token'] = token
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let response
  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('El servidor tardó demasiado en responder. Inténtalo de nuevo en un momento.')
    }

    throw new Error('No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.')
  } finally {
    clearTimeout(timeoutId)
  }

  const responseText = await response.text()
  let payload = null
  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch {
      if (response.ok) {
        throw new Error('El servidor devolvió una respuesta que no se pudo interpretar.')
      }
    }
  }

  if (!response.ok || payload?.ok === false) {
    throw new ApiError(getErrorMessage(payload, response.status), response.status)
  }

  return payload
}
