import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { getVolunteerRegistrations, formatRegistrationDate } from '../services/registrationService'
import { formatEventDate } from '../services/eventService'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import VolunteerProfileForm from '../components/VolunteerProfileForm'
import type { Registration, EventStatus } from '../types'

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<EventStatus, { badge: string; dot: string }> = {
  Upcoming:  { badge: 'bg-blue-500/20 text-blue-300 border border-blue-500/20',     dot: 'bg-blue-400' },
  Ongoing:   { badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20', dot: 'bg-emerald-400' },
  Completed: { badge: 'bg-purple-500/20 text-purple-300 border border-purple-500/20', dot: 'bg-purple-400' },
  Cancelled: { badge: 'bg-red-500/20 text-red-300 border border-red-500/20',         dot: 'bg-red-400' },
}

// ─── Registration Card ────────────────────────────────────────────────────────

function RegistrationCard({ reg, index }: { reg: Registration; index: number }) {
  const statusCfg = reg.eventStatus ? STATUS_CONFIG[reg.eventStatus] : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      className="glass-card p-5 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-white font-semibold text-sm leading-snug flex-1 line-clamp-2">
          {reg.eventName}
        </h3>
        {statusCfg && reg.eventStatus && (
          <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${statusCfg.badge}`}>
            {reg.eventStatus}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4">
        {reg.eventDate && (
          <InfoRow
            icon={<CalendarIcon />}
            text={formatEventDate(reg.eventDate)}
          />
        )}
        {reg.eventLocation && (
          <InfoRow
            icon={<LocationIcon />}
            text={reg.eventLocation}
          />
        )}
        <InfoRow
          icon={<TicketIcon />}
          text={`Registered on ${formatRegistrationDate(reg.registeredAt)}`}
        />
      </div>

      {/* Registered badge */}
      <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 w-full justify-center">
        <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
        </svg>
        <span className="text-emerald-300 text-xs font-medium">You're registered</span>
      </div>
    </motion.div>
  )
}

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
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
    </svg>
  )
}

function LocationIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
    </svg>
  )
}

function TicketIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/>
    </svg>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MyRegistrationsPage() {
  const { currentUser, userProfile } = useAuth()

  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading] = useState(true)
  const profileComplete = !!(userProfile?.mobile && userProfile?.city && userProfile?.skills)

  async function loadRegistrations() {
    if (!currentUser) return
    setLoading(true)
    try {
      setRegistrations(await getVolunteerRegistrations(currentUser.uid))
    } catch {
      toast.error('Failed to load your registrations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadRegistrations() }, [currentUser])

  // ─── Summary counts ───────────────────────────────────────────────────────
  const upcoming  = registrations.filter((r) => r.eventStatus === 'Upcoming').length
  const ongoing   = registrations.filter((r) => r.eventStatus === 'Ongoing').length
  const completed = registrations.filter((r) => r.eventStatus === 'Completed').length

  return (
    <div>
      <PageHeader
        title="My Registrations"
        subtitle={`${registrations.length} event${registrations.length !== 1 ? 's' : ''} joined`}
      />

      {/* Profile completion prompt */}
      {!profileComplete && (
        <VolunteerProfileForm onSaved={loadRegistrations} />
      )}

      {/* Summary strip */}
      {!loading && registrations.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {upcoming > 0 && (
            <span className="text-xs px-3 py-1.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/20">
              {upcoming} Upcoming
            </span>
          )}
          {ongoing > 0 && (
            <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
              {ongoing} Ongoing
            </span>
          )}
          {completed > 0 && (
            <span className="text-xs px-3 py-1.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/20">
              {completed} Completed
            </span>
          )}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <LoadingSpinner size="lg" />
            <p className="text-white/50 text-sm">Loading your registrations…</p>
          </div>
        </div>
      ) : registrations.length === 0 ? (
        <EmptyState
          title="No registrations yet"
          description="Browse available events and click 'Join Event' to register. Your registrations will appear here."
          icon={
            <svg className="w-9 h-9 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          }
          action={
            <a href="/events" className="btn-primary text-sm">Browse Events</a>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {registrations.map((reg, i) => (
              <RegistrationCard key={reg.id} reg={reg} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
