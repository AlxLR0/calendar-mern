import { apiRequest } from '../../api/apiClient'
import { authService } from '../../auth/services/authService'

const DEFAULT_EVENT_COLOR = '#4f46e5'

const getSession = () => {
  const session = authService.getStoredSession()
  if (!session) {
    throw new Error('Inicia sesión para consultar tus eventos.')
  }

  return session
}

const normalizeEvent = (event) => {
  if (!event || typeof event.title !== 'string') {
    throw new Error('El servidor devolvió un evento con formato inválido.')
  }

  const id = event.id ?? event._id
  const start = new Date(event.start)
  const end = new Date(event.end)
  if (
    typeof id !== 'string' ||
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    throw new Error('El servidor devolvió un evento con formato inválido.')
  }

  const user = typeof event.user === 'string'
    ? { _id: event.user, name: '' }
    : event.user

  return {
    ...event,
    _id: id,
    start,
    end,
    notes: typeof event.notes === 'string' ? event.notes : '',
    bgColor: typeof event.bgColor === 'string' ? event.bgColor : DEFAULT_EVENT_COLOR,
    user: user && typeof user === 'object'
      ? { ...user, _id: user._id ?? user.id, name: user.name ?? '' }
      : null,
  }
}

const toIsoDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new Error('La fecha del evento no es válida.')
  }

  return date.toISOString()
}

const serializeEvent = ({ title, notes, start, end }) => ({
  title,
  notes: notes ?? '',
  start: toIsoDate(start),
  end: toIsoDate(end),
})

const assertOwnedEvents = (events, uid) => {
  const hasUnverifiedOwner = events.some((event) => event.user?._id !== uid)
  if (hasUnverifiedOwner) {
    throw new Error(
      'El servidor devolvió eventos de otras cuentas o sin propietario verificable. No se mostrarán. GET /events debe filtrar por el usuario autenticado.',
    )
  }
}

export const calendarEventRepository = {
  async getAll() {
    const session = getSession()
    const response = await apiRequest('/events', { token: session.token })
    if (!Array.isArray(response?.eventos)) {
      throw new Error('El servidor devolvió una lista de eventos inválida.')
    }

    const events = response.eventos.map(normalizeEvent)
    assertOwnedEvents(events, session.uid)
    return events
  },

  async create(eventData) {
    const session = getSession()
    const response = await apiRequest('/events', {
      method: 'POST',
      token: session.token,
      body: serializeEvent(eventData),
    })
    if (!response?.evento) {
      throw new Error('El servidor no devolvió el evento creado.')
    }

    return normalizeEvent(response.evento)
  },

  async update(id, eventData) {
    const session = getSession()
    const response = await apiRequest(`/events/${encodeURIComponent(id)}`, {
      method: 'PUT',
      token: session.token,
      body: serializeEvent(eventData),
    })
    if (!response?.event) {
      throw new Error('El servidor no devolvió el evento actualizado.')
    }

    return normalizeEvent(response.event)
  },

  async delete(id) {
    const session = getSession()
    await apiRequest(`/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token: session.token,
    })
  },
}
