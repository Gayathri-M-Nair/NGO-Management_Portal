import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import type { NGOEvent, EventStatus, Registration } from '../types'
import { formatEventDate } from '../services/eventService'
import {
  joinEvent,
  isAlreadyRegistered,
  getEventRegistrations,
} from '../services/registrationService'
import { useAuth } from '../context/AuthContext'
import RegistrationBadge from './RegistrationBadge'
import RegistrationList from './RegistrationList'

interface EventCardProps {
  event: NGOEvent
  onEdit: (event: NGOEvent) => void
  onDelete: (event: NGOEvent) => void
  /** Called after a successful join so the parent can refresh the event list */
  onJoined?: () => void
  index: number
}

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<EventStatus, { label: string; badge: string; bar: string }> = {
  Upcoming:  { label: 'Upcoming',  badge: 'bg-blue-500/20 text-blue-300 border border-blue-500/20',     bar: 'from-blue-400 to-indigo-500'   },
  Ongoing:   { label: 'Ongoing',   badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20', bar: 'from-emerald-400 to-teal-500'  },
  Completed: { label: 'Completed', badge: 'bg-purple-500/20 text-purple-300 border border-purple-500/20', bar: 'from-purple-400 to-violet-500' },
  Cancelled: { label: 'Cancelled', badge: 'bg-red-500/20 text-red-300 border border-red-500/20',         bar: 'from-red-400 to-rose-500'       },
}

const CARD_GRADIENTS = [
  'from-indigo-500/10 to-purple-500/5',
  'from-emerald-500/10 to-teal-500/5',
  'from-amber-500/10 to-orange-500/5',
  'from-blue-500/10 to-cyan-500/5',
  'from-pink-500/10 to-rose-500/5',
  'from-violet-500/10 to-purple-500/5',
]

const JOINABLE_STATUSES: EventStatus[] = ['Upcoming', 'Ongoing']

export default function EventCard({ event, onEdit, onDelete, onJoined, index }: EventCardProps) {
  const { currentUser, userProfile, isAdmin } = useAuth()

  const config = STATUS_CONFIG[event.status]
  const cardGradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length]
  const isFull = event.joinedVolunteers >= event.requiredVolunteers
  const canJoin = JOINABLE_STATUSES.includes(event.status)
  const fillPct =
    event.requiredVolunteers > 0
      ? Math.min(100, Math.round((event.joinedVolunteers / event.requiredVolunteers) * 100))
      : 0

  // Registration state
  const [isRegistered, setIsRegistered] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [regLoading, setRegLoading] = useState(true)
  const [showRegistrations, setShowRegistrations] = useState(false)

  // Load registrations + check if current user is already joined
  useEffect(() => {
    let cancelled = false

    async function load() {
      setRegLoading(true)
      try {
        const [regs, alreadyJoined] = await Promise.all([
          getEventRegistrations(event.id),
          currentUser
            ? isAlreadyRegistered(currentUser.uid, event.id)
            : Promise.resolve(false),
        ])
        if (!cancelled) {
          setRegistrations(regs)
          setIsRegistered(alreadyJoined)
        }
      } catch {
        // Silently fail — registration state just stays default
      } finally {
        if (!cancelled) setRegLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [event.id, event.joinedVolunteers, currentUser])

  async function handleJoin() {
    if (!currentUser) {
      toast.error('You must be logged in to join an event.')
      return
    }

    const volunteerName = userProfile?.fullName ?? currentUser.email ?? 'Unknown'

    setIsJoining(true)
    try {
      const result = await joinEvent(
        currentUser.uid,
        volunteerName,
        event.id,
        event.eventName
      )

      if (result.success) {
        toast.success(`You've joined "${event.eventName}"!`)
        setIsRegistered(true)
        // Refresh registrations list
        const updated = await getEventRegistrations(event.id)
        setRegistrations(updated)
        onJoined?.()
      } else if (result.reason === 'full') {
        toast.error('This event is already at full capacity.')
      } else if (result.reason === 'duplicate') {
        toast('You have already joined this event.', { icon: 'ℹ️' })
        setIsRegistered(true)
      } else {
        toast.error('Failed to join. Please try again.')
      }
    } catch {
      toast.error('Failed to join. Please try again.')
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className={`glass-card p-5 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 transition-all duration-300 flex flex-col gap-4 bg-gradient-to-br ${cardGradient}`}
    >
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-white font-semibold text-sm leading-snug flex-1 line-clamp-2">
          {event.eventName}
        </h3>
        <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${config.badge}`}>
          {config.label}
        </span>
      </div>

      {/* ── Description ── */}
      <p className="text-white/50 text-xs leading-relaxed line-clamp-2">{event.description}</p>

      {/* ── Details ── */}
      <div className="space-y-2">
        <InfoRow
          icon={<CalendarIcon />}
          text={formatEventDate(event.eventDate)}
        />
        <InfoRow
          icon={<LocationIcon />}
          text={event.location}
        />
      </div>

      {/* ── Volunteer capacity progress ── */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-white/50">Volunteers</span>
          <span className="text-white font-medium">
            {event.joinedVolunteers}
            <span className="text-white/40"> / {event.requiredVolunteers}</span>
            {isFull && (
              <span className="ml-1.5 text-amber-400 font-semibold">· Full</span>
            )}
          </span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ duration: 0.8, delay: index * 0.04 + 0.2, ease: 'easeOut' }}
            className={`h-full rounded-full bg-gradient-to-r ${config.bar}`}
          />
        </div>
        <p className="text-white/30 text-xs mt-1">{fillPct}% filled</p>
      </div>

      {/* ── Join Event button ── */}
      <RegistrationBadge
        isRegistered={isRegistered}
        isFull={isFull && !isRegistered}
        isJoining={isJoining}
        canJoin={canJoin}
        onJoin={handleJoin}
      />

      {/* ── Registered Volunteers toggle ── */}
      <div className="border-t border-white/10 pt-3">
        <button
          onClick={() => setShowRegistrations((p) => !p)}
          className="flex items-center justify-between w-full text-xs text-white/50 hover:text-white/80 transition-colors"
          aria-expanded={showRegistrations}
        >
          <span className="font-medium">
            {registrations.length} Volunteer{registrations.length !== 1 ? 's' : ''} Registered
          </span>
          <svg
            className={`w-3.5 h-3.5 transition-transform duration-200 ${showRegistrations ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showRegistrations && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-3 overflow-hidden"
          >
            <RegistrationList
              registrations={registrations}
              loading={regLoading}
            />
          </motion.div>
        )}
      </div>

      {/* ── Admin actions ── */}
      {isAdmin && (
      <div className="flex gap-2 pt-1 border-t border-white/10">
        <button
          onClick={() => onEdit(event)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
            bg-blue-500/20 text-blue-300 border border-blue-500/20
            hover:bg-blue-500/30 hover:text-blue-200 transition-all duration-200"
          aria-label={`Edit ${event.eventName}`}
        >
          <EditIcon />
          Edit
        </button>
        <button
          onClick={() => onDelete(event)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
            bg-red-500/20 text-red-300 border border-red-500/20
            hover:bg-red-500/30 hover:text-red-200 transition-all duration-200"
          aria-label={`Delete ${event.eventName}`}
        >
          <DeleteIcon />
          Delete
        </button>
      </div>
      )}
    </motion.div>
  )
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function InfoRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-white/60 text-xs">
      <span className="flex-shrink-0 text-white/30">{icon}</span>
      <span className="truncate">{text}</span>
    </div>
  )
}

function CalendarIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}

function LocationIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  )
}

function DeleteIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}
