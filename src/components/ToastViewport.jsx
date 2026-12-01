import { useCallback, useEffect, useRef, useState } from 'react'

const toastDurations = {
  success: 3500,
  error: 6000,
  info: 4000,
}

const toastStyles = {
  success: 'alert-success bg-emerald-400/75 text-emerald-950',
  error: 'alert-error bg-rose-400/75 text-rose-950',
  info: 'alert-info bg-sky-400/75 text-sky-950',
}

const ToastIcon = ({ type }) => {
  if (type === 'success') {
    return (
      <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
        <path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      </svg>
    )
  }

  if (type === 'error') {
    return (
      <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
        <path d="M12 8v5m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 11v5m0-8h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  )
}

const ToastMessage = ({ toast, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const exitTimeout = useRef(null)
  const type = toastStyles[toast.type] ? toast.type : 'info'

  const dismiss = useCallback(() => {
    if (exitTimeout.current) {
      return
    }

    setIsExiting(true)
    exitTimeout.current = setTimeout(() => onDismiss(toast.id), 250)
  }, [onDismiss, toast.id])

  useEffect(() => {
    const animationFrame = requestAnimationFrame(() => setIsVisible(true))
    const timeout = setTimeout(dismiss, toastDurations[type])

    return () => {
      cancelAnimationFrame(animationFrame)
      clearTimeout(timeout)
      clearTimeout(exitTimeout.current)
    }
  }, [dismiss, type])

  return (
    <div
      aria-atomic="true"
      className={`alert ${toastStyles[type]} pointer-events-auto flex items-center gap-3 rounded-xl shadow-[0_12px_35px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ease-out motion-reduce:transition-none ${
        isVisible && !isExiting ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <ToastIcon type={type} />
      <span className="min-w-0 flex-1 break-words text-sm">{toast.message}</span>
      <button
        aria-label="Cerrar aviso"
        className="btn btn-ghost btn-sm btn-circle shrink-0"
        onClick={dismiss}
        type="button"
      >
        <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
          <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      </button>
    </div>
  )
}

export const ToastViewport = ({ toasts = [], onDismiss }) => {
  if (!toasts.length) {
    return null
  }

  return (
    <div
      aria-label="Notificaciones"
      className="toast toast-end toast-bottom !fixed !left-auto !top-auto !right-4 !bottom-4 z-[100] w-[calc(100vw-3rem)] max-w-sm gap-2 pointer-events-none"
      role="region"
    >
      {toasts.map((toast) => (
        <ToastMessage key={toast.id} onDismiss={onDismiss} toast={toast} />
      ))}
    </div>
  )
}

export const ModalToastViewport = ({ toasts = [], onDismiss }) => {
  if (!toasts.length) {
    return null
  }

  return (
    <div
      aria-label="Notificaciones"
      className="toast !static !m-0 !w-full !max-w-none !p-0 sticky top-0 z-[100] mt-4 gap-2 pointer-events-none"
      role="region"
    >
      {toasts.map((toast) => (
        <ToastMessage key={toast.id} onDismiss={onDismiss} toast={toast} />
      ))}
    </div>
  )
}
