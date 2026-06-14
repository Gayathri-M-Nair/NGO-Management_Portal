import { AnimatePresence } from 'framer-motion'
import type { NGOEvent } from '../types'
import EventCard from './EventCard'
import EmptyState from './EmptyState'
import LoadingSpinner from './LoadingSpinner'

interface EventListProps {
  events: NGOEvent[]
  loading: boolean
  searchQuery: string
  onEdit: (event: NGOEvent) => void
  onDelete: (event: NGOEvent) => void
  onAddFirst: () => void
  onJoined?: () => void
}

export default function EventList({
  events,
  loading,
  searchQuery,
  onEdit,
  onDelete,
  onAddFirst,
  onJoined,
}: EventListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <LoadingSpinner size="lg" />
          <p className="text-white/50 text-sm">Loading events…</p>
        </div>
      </div>
    )
  }

  if (events.length === 0 && searchQuery) {
    return (
      <EmptyState
        title="No results found"
        description={`No events match "${searchQuery}". Try a different name, location, or status.`}
        icon={
          <svg className="w-9 h-9 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        }
      />
    )
  }

  if (events.length === 0) {
    return (
      <EmptyState
        title="No events yet"
        description="Create your first NGO event and start assigning volunteers to it."
        icon={
          <svg className="w-9 h-9 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
        action={
          <button onClick={onAddFirst} className="btn-primary">
            Create First Event
          </button>
        }
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <AnimatePresence mode="popLayout">
        {events.map((e, i) => (
          <EventCard
            key={e.id}
            event={e}
            index={i}
            onEdit={onEdit}
            onDelete={onDelete}
            onJoined={onJoined}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
