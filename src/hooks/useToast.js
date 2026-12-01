import { useCallback, useRef, useState } from 'react'

export const useToast = () => {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const showToast = useCallback(({ type = 'info', message }) => {
    const id = `${Date.now()}-${nextId.current++}`
    setToasts((currentToasts) => [...currentToasts, { id, type, message }])
    return id
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id))
  }, [])

  return { toasts, showToast, dismissToast }
}
