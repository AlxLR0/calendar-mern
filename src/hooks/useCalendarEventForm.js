import { useState } from 'react'

const toLocalDateValue = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const toLocalTimeValue = (date) => {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${hours}:${minutes}`
}

export const useCalendarEventForm = (onSave, initialEvent) => {
  const start = initialEvent ? new Date(initialEvent.start) : null
  const end = initialEvent ? new Date(initialEvent.end) : null
  const [title, setTitle] = useState(initialEvent?.title ?? '')
  const [startDate, setStartDate] = useState(start ? toLocalDateValue(start) : '')
  const [startTime, setStartTime] = useState(start ? toLocalTimeValue(start) : '')
  const [endDate, setEndDate] = useState(end ? toLocalDateValue(end) : '')
  const [endTime, setEndTime] = useState(end ? toLocalTimeValue(end) : '')
  const [notes, setNotes] = useState(initialEvent?.notes ?? '')
  const [titleTouched, setTitleTouched] = useState(false)
  const [touchedFields, setTouchedFields] = useState({})
  const [validationMessage, setValidationMessage] = useState('')
  const [saveError, setSaveError] = useState(false)

  const missingTitle = !title.trim()
  const missingStartDate = !startDate
  const missingStartTime = !startTime
  const missingEndDate = !endDate
  const missingEndTime = !endTime
  const sameDate = Boolean(startDate && endDate && startDate === endDate)
  const invalidDateRange = Boolean(startDate && endDate && startDate > endDate)
  const invalidTimeRange = Boolean(
    sameDate && startTime && endTime && startTime >= endTime,
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaveError(false)
    setTitleTouched(true)
    setTouchedFields({
      startDate: true,
      startTime: true,
      endDate: true,
      endTime: true,
    })

    if (missingTitle) {
      return
    }

    if (!event.currentTarget.reportValidity()) {
      return
    }

    if (!startDate || !endDate) {
      setValidationMessage('Selecciona las fechas de inicio y fin.')
      return
    }

    if (invalidDateRange) {
      setValidationMessage('La fecha de fin debe ser igual o posterior a la fecha de inicio.')
      return
    }

    if (invalidTimeRange) {
      setValidationMessage('La hora de fin debe ser posterior a la hora de inicio.')
      return
    }

    setValidationMessage('')

    try {
      await onSave({
        title: title.trim(),
        notes: notes.trim(),
        start: new Date(`${startDate}T${startTime}`).toISOString(),
        end: new Date(`${endDate}T${endTime}`).toISOString(),
      })
      setTitle('')
      setStartDate('')
      setStartTime('')
      setEndDate('')
      setEndTime('')
      setNotes('')
      setTitleTouched(false)
      setTouchedFields({})
    } catch (error) {
      setSaveError(true)
      setValidationMessage(
        error instanceof Error ? `No se pudo guardar el evento: ${error.message}` : 'No se pudo guardar el evento.',
      )
    }
  }

  const handleTitleBlur = () => setTitleTouched(true)

  const handleTitleChange = (event) => {
    setTitle(event.target.value)
    setValidationMessage('')
    setSaveError(false)
  }

  const handleStartDateChange = (value) => {
    setStartDate(value)
    setValidationMessage('')
    setSaveError(false)
  }

  const handleEndDateChange = (value) => {
    setEndDate(value)
    setValidationMessage('')
    setSaveError(false)
  }

  const handleStartTimeChange = (event) => {
    setStartTime(event.target.value)
    setValidationMessage('')
    setSaveError(false)
  }

  const handleEndTimeChange = (event) => {
    setEndTime(event.target.value)
    setValidationMessage('')
    setSaveError(false)
  }

  const handleNotesChange = (event) => setNotes(event.target.value)

  const markFieldTouched = (field) => () => {
    setTouchedFields((fields) => ({ ...fields, [field]: true }))
  }

  return {
    title,
    startDate,
    startTime,
    endDate,
    endTime,
    notes,
    titleTouched,
    touchedFields,
    validationMessage,
    saveError,
    missingTitle,
    missingStartDate,
    missingStartTime,
    missingEndDate,
    missingEndTime,
    sameDate,
    invalidDateRange,
    invalidTimeRange,
    handleSubmit,
    handleTitleBlur,
    handleTitleChange,
    handleStartDateChange,
    handleEndDateChange,
    handleStartTimeChange,
    handleEndTimeChange,
    handleNotesChange,
    markFieldTouched,
  }
}
