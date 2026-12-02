import { useEffect, useRef, useState } from 'react'

export const DeleteConfirmation = ({
  eventTitle,
  isDeleting,
  isOpen,
  onCancel,
  onConfirm,
}) => {
  const [isMounted, setIsMounted] = useState(isOpen)
  const [isVisible, setIsVisible] = useState(false)
  const cancelButtonRef = useRef(null)
  const confirmButtonRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setIsMounted(true)
      const animationFrame = requestAnimationFrame(() => {
        setIsVisible(true)
        cancelButtonRef.current?.focus()
      })

      return () => cancelAnimationFrame(animationFrame)
    }

    setIsVisible(false)
    const timeout = setTimeout(() => setIsMounted(false), 200)

    return () => clearTimeout(timeout)
  }, [isOpen])

  if (!isMounted) {
    return null
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && !isDeleting) {
      event.preventDefault()
      event.stopPropagation()
      onCancel()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    if (isDeleting) {
      event.preventDefault()
      return
    }

    if (event.shiftKey && document.activeElement === cancelButtonRef.current) {
      event.preventDefault()
      confirmButtonRef.current?.focus()
    } else if (!event.shiftKey && document.activeElement === confirmButtonRef.current) {
      event.preventDefault()
      cancelButtonRef.current?.focus()
    }
  }

  return (
    <div
      aria-describedby="delete-confirmation-description"
      aria-hidden={!isOpen}
      aria-labelledby="delete-confirmation-title"
      aria-modal="true"
      className={`absolute inset-x-0 top-0 -bottom-1 z-20 grid place-items-center rounded-2xl bg-gray-200/25 p-4 backdrop-grayscale-100 transition-opacity ${
        isVisible ? 'duration-100' : 'duration-200'
      } ease-out motion-reduce:transition-none ${
        isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      inert={!isOpen}
      onKeyDown={handleKeyDown}
      role="alertdialog"
    >
      <section
        aria-busy={isDeleting}
        className={`w-full max-w-sm rounded-2xl bg-white/85 p-5 text-slate-800 shadow-[0_24px_65px_-25px_rgba(15,23,42,0.5)] backdrop-blur-xl backdrop-saturate-150 transition-all ${
          isVisible ? 'duration-100' : 'duration-200'
        } ease-out motion-reduce:transition-none sm:p-6 ${
          isVisible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'
        }`}
      >
        <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-rose-100/80 text-rose-600">
          <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
            <path
              d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
        </div>

        <h3 className="text-base font-semibold tracking-tight text-slate-900" id="delete-confirmation-title">
          ¿Eliminar este evento?
        </h3>
        <p className="mt-2 break-words text-sm leading-6 text-slate-600" id="delete-confirmation-description">
          Vas a eliminar <span className="font-semibold text-slate-800">“{eventTitle}”</span>. Esta acción no se puede deshacer.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            className="btn btn-ghost w-full rounded-xl px-5 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:w-auto"
            disabled={isDeleting}
            onClick={onCancel}
            ref={cancelButtonRef}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="btn w-full rounded-xl border-0 bg-rose-600 px-5 text-sm font-semibold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700 disabled:bg-rose-400 sm:w-auto"
            disabled={isDeleting}
            onClick={onConfirm}
            ref={confirmButtonRef}
            type="button"
          >
            {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
          </button>
        </div>
      </section>
    </div>
  )
}
