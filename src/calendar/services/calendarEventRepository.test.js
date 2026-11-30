import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'vitest'
import { calendarEventRepository } from './calendarEventRepository.js'

const storage = new Map()

describe('calendarEventRepository', () => {
  beforeEach(() => {
    storage.clear()
    globalThis.localStorage = {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    }
  })

  afterEach(() => {
    delete globalThis.localStorage
  })

  it('creates an event with an id and demo user and reloads it', async () => {
    const createdEvent = await calendarEventRepository.create({
      title: 'Reunión',
      notes: 'Preparar agenda',
      start: '2026-11-30T16:30:00.000Z',
      end: '2026-11-30T17:30:00.000Z',
    })

    const [reloadedEvent] = await calendarEventRepository.getAll()

    assert.ok(createdEvent._id)
    assert.equal(createdEvent.user.name, 'AlX')
    assert.equal(reloadedEvent._id, createdEvent._id)
    assert.equal(reloadedEvent.title, 'Reunión')
    assert.ok(reloadedEvent.start instanceof Date)
    assert.ok(reloadedEvent.end instanceof Date)
  })

  it('updates an event without changing its id or owner', async () => {
    const createdEvent = await calendarEventRepository.create({
      title: 'Reunión',
      notes: '',
      start: '2026-11-30T16:30:00.000Z',
      end: '2026-11-30T17:30:00.000Z',
    })

    const updatedEvent = await calendarEventRepository.update(createdEvent._id, {
      title: 'Reunión actualizada',
      notes: 'Sala 2',
      start: '2026-12-01T16:30:00.000Z',
      end: '2026-12-01T17:30:00.000Z',
    })

    assert.equal(updatedEvent._id, createdEvent._id)
    assert.deepEqual(updatedEvent.user, createdEvent.user)
    assert.equal(updatedEvent.title, 'Reunión actualizada')
    assert.equal(updatedEvent.notes, 'Sala 2')
    assert.equal((await calendarEventRepository.getAll()).length, 1)
  })

  it('deletes an event and reports a missing event', async () => {
    const createdEvent = await calendarEventRepository.create({
      title: 'Reunión',
      notes: '',
      start: '2026-11-30T16:30:00.000Z',
      end: '2026-11-30T17:30:00.000Z',
    })

    await calendarEventRepository.delete(createdEvent._id)

    assert.deepEqual(await calendarEventRepository.getAll(), [])
    await assert.rejects(
      calendarEventRepository.delete(createdEvent._id),
      /No se encontró el evento que intentas eliminar/,
    )
  })
})
