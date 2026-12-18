const UserIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
    <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const IdIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
    <rect x="3.5" y="5" width="17" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ProfileField = ({ icon, label, value, valueClassName = '' }) => (
  <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
      {icon}
    </span>
    <div className="min-w-0 pt-0.5">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 break-all text-sm font-semibold text-slate-800 ${valueClassName}`}>
        {value}
      </p>
    </div>
  </div>
)

export const ProfileInformation = ({ name, uid }) => (
  <section
    aria-labelledby="profile-information-title"
    className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_20px_60px_-35px_rgba(15,23,42,0.25)] sm:p-7"
  >
    <div className="mb-5">
      <h2 className="text-base font-semibold tracking-tight text-slate-900" id="profile-information-title">
        Información de la cuenta
      </h2>
      <p className="mt-1 text-sm text-slate-500">Datos asociados a tu sesión actual.</p>
    </div>

    <div className="grid gap-3 sm:grid-cols-2">
      <ProfileField icon={<UserIcon />} label="Nombre" value={name} />
      <ProfileField
        icon={<IdIcon />}
        label="Identificador de cuenta"
        value={uid}
        valueClassName="font-mono text-xs"
      />
    </div>
  </section>
)
