export const CalendarAgendaEvent = ({ event, title }) => (
  <div className="calendar-agenda-event" style={{ borderLeftColor: event.bgColor }}>
    <span
      aria-hidden="true"
      className="mt-1.5 size-2 shrink-0 rounded-full"
      style={{ backgroundColor: event.bgColor }}
    />
    <span className="min-w-0">
      <span className="block break-words font-semibold text-slate-800">{title}</span>
      {event.user?.name && (
        <span className="mt-0.5 block text-xs font-medium text-slate-500">{event.user.name}</span>
      )}
    </span>
  </div>
)
