import type { EventStatus } from '../types'

const STATUS_FILTERS: { label: string; value: EventStatus | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: 'Upcoming', value: 'Upcoming' },
  { label: 'Ongoing', value: 'Ongoing' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Cancelled', value: 'Cancelled' },
]

const STATUS_ACTIVE: Record<EventStatus | 'All', string> = {
  All: 'bg-white/20 text-white border-white/30',
  Upcoming: 'bg-blue-500/30 text-blue-200 border-blue-400/30',
  Ongoing: 'bg-emerald-500/30 text-emerald-200 border-emerald-400/30',
  Completed: 'bg-purple-500/30 text-purple-200 border-purple-400/30',
  Cancelled: 'bg-red-500/30 text-red-200 border-red-400/30',
}

const STATUS_IDLE = 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white/70'

interface EventSearchBarProps {
  value: string
  onChange: (value: string) => void
  statusFilter: EventStatus | 'All'
  onStatusChange: (status: EventStatus | 'All') => void
}

export default function EventSearchBar({
  value,
  onChange,
  statusFilter,
  onStatusChange,
}: EventSearchBarProps) {
  return (
    <div className="space-y-3">
      {/* Text search */}
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
          <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by event name, location or status…"
          className="input-glass pl-10 pr-10 w-full"
          aria-label="Search events"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="absolute inset-y-0 right-3 flex items-center text-white/40 hover:text-white/70 transition-colors"
            aria-label="Clear search"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => onStatusChange(f.value)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all duration-200 ${
              statusFilter === f.value ? STATUS_ACTIVE[f.value] : STATUS_IDLE
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  )
}
