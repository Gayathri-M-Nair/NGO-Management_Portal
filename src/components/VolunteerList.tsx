import { AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import type { Volunteer } from '../types'
import VolunteerCard from './VolunteerCard'
import EmptyState from './EmptyState'
import LoadingSpinner from './LoadingSpinner'

interface VolunteerListProps {
  volunteers: Volunteer[]
  loading: boolean
  searchQuery: string
  onEdit: (volunteer: Volunteer) => void
  onDelete: (volunteer: Volunteer) => void
  onAddFirst?: () => void
}

export default function VolunteerList({
  volunteers,
  loading,
  searchQuery,
  onEdit,
  onDelete,
  onAddFirst,
}: VolunteerListProps) {
  const { isAdmin } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <LoadingSpinner size="lg" />
          <p className="text-white/50 text-sm">Loading volunteers…</p>
        </div>
      </div>
    )
  }

  if (volunteers.length === 0 && searchQuery) {
    return (
      <EmptyState
        title="No results found"
        description={`No volunteers match "${searchQuery}". Try a different name, city, or skill.`}
        icon={
          <svg className="w-9 h-9 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        }
      />
    )
  }

  if (volunteers.length === 0) {
    return (
      <EmptyState
        title="No volunteers yet"
        description="Volunteers will appear here once they register through the public registration page."
        icon={
          <svg className="w-9 h-9 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
        action={
          isAdmin && onAddFirst ? (
            <a
              href="/register"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-sm"
            >
              Share Registration Link
            </a>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <AnimatePresence mode="popLayout">
        {volunteers.map((v, i) => (
          <VolunteerCard
            key={v.id}
            volunteer={v}
            index={i}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
