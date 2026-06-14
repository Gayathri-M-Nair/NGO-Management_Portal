import { motion } from 'framer-motion'

interface RegistrationBadgeProps {
  /** Whether the current user has already joined */
  isRegistered: boolean
  /** Whether the event is at full capacity */
  isFull: boolean
  /** Whether the join action is in progress */
  isJoining: boolean
  /** Whether the event can be joined (Upcoming or Ongoing) */
  canJoin: boolean
  onJoin: () => void
}

export default function RegistrationBadge({
  isRegistered,
  isFull,
  isJoining,
  canJoin,
  onJoin,
}: RegistrationBadgeProps) {
  // Already joined
  if (isRegistered) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
          bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 w-full"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        Joined
      </motion.div>
    )
  }

  // Event full
  if (isFull) {
    return (
      <div className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
        bg-white/5 text-white/30 border border-white/10 w-full cursor-not-allowed">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
        </svg>
        Event Full
      </div>
    )
  }

  // Can't join (Completed / Cancelled)
  if (!canJoin) {
    return (
      <div className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
        bg-white/5 text-white/30 border border-white/10 w-full cursor-not-allowed">
        Registration Closed
      </div>
    )
  }

  // Join button
  return (
    <button
      onClick={onJoin}
      disabled={isJoining}
      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold w-full
        bg-gradient-to-r from-emerald-500 to-teal-600 text-white
        hover:from-emerald-600 hover:to-teal-700 hover:shadow-lg hover:shadow-emerald-500/25 hover:-translate-y-0.5
        active:translate-y-0 transition-all duration-200
        disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
      aria-label="Join this event"
    >
      {isJoining ? (
        <>
          <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          Joining…
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          Join Event
        </>
      )}
    </button>
  )
}
