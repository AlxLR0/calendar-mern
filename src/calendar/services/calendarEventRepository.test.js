import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it, vi } from 'vitest'
import { calendarEventRepository } from './calendarEventRepository.js'

const storage = new Map()
const session = { token: 'test-token', uid: 'user-1', name: 'Alex' }

const response = (payload, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => JSON.stringify(payload),
})

describe('calendarEventRepository', () => {
  beforeEach(() => {
    storage.clear()
    storage.set('dayflow.auth', JSON.stringify(session))
    globalThis.localStorage = {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    }
    vi.stubEnv('VITE_API_URL', 'https://api.example.test/api')
  })

  afterEach(() => {
    delete globalThis.localStorage
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('loads only owned events and normalizes ids, dates, and default color', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response({
      ok: true,
      eventos: [{
        id: 'event-1',
        title: 'Reunión',
        notes: 'Preparar agenda',
        start: '2026-11-30T16:30:00.000Z',
        end: '2026-11-30T17:30:00.000Z',
        user: { _id: 'user-1', name: 'Alex' },
      }],
    })))

    const [event] = await calendarEventRepository.getAll()
    const [, options] = fetch.mock.calls[0]

    assert.equal(fetch.mock.calls[0][0], 'https://api.example.test/api/events')
    assert.equal(options.headers['x-token'], session.token)
    assert.equal(event._id, 'event-1')
    assert.ok(event.start instanceof Date)
    assert.ok(event.end instanceof Date)
    assert.equal(event.bgColor, '#4f46e5')
    assert.equal(event.user.name, 'Alex')
  })

  it('does not display events returned for another user', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response({
      ok: true,
      eventos: [{
        id: 'event-2',
        title: 'Privado',
        start: '2026-11-30T16:30:00.000Z',
        end: '2026-11-30T17:30:00.000Z',
        user: { _id: 'user-2', name: 'Otra cuenta' },
      }],
    })))

    await assert.rejects(
      calendarEventRepository.getAll(),
      /eventos de otras cuentas/,
    )
  })

  it('uses the backend response keys and ISO dates for create and update', async () => {
    const eventData = {
      title: 'Reunión',
      notes: 'Preparar agenda',
      start: new Date('2026-11-30T16:30:00.000Z'),
      end: new Date('2026-11-30T17:30:00.000Z'),
    }
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(response({
        ok: true,
        evento: { id: 'event-1', ...eventData, user: 'user-1' },
      }))
      .mockResolvedValueOnce(response({
        ok: true,
        event: { id: 'event-1', ...eventData, title: 'Actualizado', user: 'user-1' },
      })))

    const createdEvent = await calendarEventRepository.create(eventData)
    const updatedEvent = await calendarEventRepository.update('event-1', {
      ...eventData,
      title: 'Actualizado',
    })
    const [, createOptions] = fetch.mock.calls[0]
    const [, updateOptions] = fetch.mock.calls[1]

    assert.equal(createdEvent._id, 'event-1')
    assert.equal(updatedEvent.title, 'Actualizado')
    assert.deepEqual(JSON.parse(createOptions.body), {
      title: 'Reunión',
      notes: 'Preparar agenda',
      start: '2026-11-30T16:30:00.000Z',
      end: '2026-11-30T17:30:00.000Z',
    })
    assert.equal(fetch.mock.calls[0][0], 'https://api.example.test/api/events')
    assert.equal(fetch.mock.calls[1][0], 'https://api.example.test/api/events/event-1')
    assert.equal(updateOptions.method, 'PUT')
  })

  it('deletes an event using the authenticated token', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response({ ok: true })))

    await calendarEventRepository.delete('event-1')
    const [url, options] = fetch.mock.calls[0]

    assert.equal(url, 'https://api.example.test/api/events/event-1')
    assert.equal(options.method, 'DELETE')
    assert.equal(options.headers['x-token'], session.token)
  })
})
