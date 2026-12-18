const getInitials = (name) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return initials || 'U'
}

export const ProfileHeader = ({ name }) => (
  <section className="flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_20px_60px_-35px_rgba(15,23,42,0.35)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
    <div className="flex min-w-0 items-center gap-4">
        <div
          aria-hidden="true"
          className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-xl font-semibold text-white shadow-lg shadow-indigo-600/20 sm:size-20 sm:text-2xl"
        >
          {getInitials(name)}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Cuenta Dayflow</p>
          <h2 className="mt-1 break-words text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {name}
          </h2>
        </div>
    </div>

    <div className="flex sm:justify-end">
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
        <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
        Sesión activa
      </span>
    </div>
  </section>
)
