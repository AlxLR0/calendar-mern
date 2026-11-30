import { useEffect, useState } from 'react'
import { calendarEventRepository } from '../calendar/services/calendarEventRepository'

export const useCalendarEvents = () => {
  const [events, setEvents] = useState([])
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    const loadEvents = async () => {
      try {
        const savedEvents = await calendarEventRepository.getAll()
        if (active) {
          setEvents(savedEvents)
        }
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar los eventos.')
        }
      }
    }

    void loadEvents()

    return () => {
      active = false
    }
  }, [])

  const createEvent = async (eventData) => {
    const savedEvent = await calendarEventRepository.create(eventData)
    setEvents((currentEvents) => [...currentEvents, savedEvent])
    return savedEvent
  }

  const updateEvent = async (id, eventData) => {
    const savedEvent = await calendarEventRepository.update(id, eventData)
    setEvents((currentEvents) =>
      currentEvents.map((event) => (event._id === id ? savedEvent : event)),
    )
    return savedEvent
  }

  const deleteEvent = async (id) => {
    await calendarEventRepository.delete(id)
    setEvents((currentEvents) => currentEvents.filter((event) => event._id !== id))
  }

  return { events, loadError, createEvent, updateEvent, deleteEvent }
}
