import { motion, AnimatePresence } from 'framer-motion'
import type { Registration } from '../types'
import { formatRegistrationDate } from '../services/registrationService'
import LoadingSpinner from './LoadingSpinner'

interface RegistrationListProps {
  registrations: Registration[]
  loading: boolean
  maxVisible?: number
}

const AVATAR_GRADIENTS = [
  'from-indigo-400 to-purple-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-blue-400 to-cyan-500',
  'from-pink-400 to-rose-500',
  'from-violet-400 to-purple-600',
]

export default function RegistrationList({
  registrations,
  loading,
  maxVisible = 5,
}: RegistrationListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-3">
        <LoadingSpinner size="sm" />
      </div>
    )
  }

  if (registrations.length === 0) {
    return (
      <p className="text-white/30 text-xs text-center py-2">No volunteers joined yet</p>
    )
  }

  const visible = registrations.slice(0, maxVisible)
  const overflow = registrations.length - maxVisible

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-white/50 text-xs font-medium uppercase tracking-wider">
          Registered Volunteers
        </p>
        <span className="text-white/40 text-xs">{registrations.length} joined</span>
      </div>

      {/* Stacked avatars row */}
      <div className="flex items-center gap-1.5 mb-2">
        <div className="flex -space-x-1.5">
          <AnimatePresence>
            {visible.map((reg, i) => {
              const initials = reg.volunteerName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)
              const grad = AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]
              return (
                <motion.div
                  key={reg.id}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  title={`${reg.volunteerName} — joined ${formatRegistrationDate(reg.registeredAt)}`}
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${grad}
                    flex items-center justify-center text-white text-xs font-bold
                    ring-2 ring-white/10 flex-shrink-0 cursor-default`}
                >
                  {initials}
                </motion.div>
              )
            })}
          </AnimatePresence>
          {overflow > 0 && (
            <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20
              flex items-center justify-center text-white/50 text-xs font-medium ring-2 ring-white/10">
              +{overflow}
            </div>
          )}
        </div>
      </div>

      {/* Volunteer name list (latest first, max 3) */}
      <div className="space-y-1">
        {visible.slice(0, 3).map((reg) => (
          <div key={reg.id} className="flex items-center justify-between">
            <span className="text-white/60 text-xs truncate">{reg.volunteerName}</span>
            <span className="text-white/30 text-xs flex-shrink-0 ml-2">
              {formatRegistrationDate(reg.registeredAt)}
            </span>
          </div>
        ))}
        {registrations.length > 3 && (
          <p className="text-white/30 text-xs">
            +{registrations.length - 3} more volunteer{registrations.length - 3 !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  )
}
