import { motion } from 'framer-motion'
import type { Volunteer } from '../types'
import { formatVolunteerDate, isProfileComplete } from '../services/volunteerService'
import { useAuth } from '../context/AuthContext'

interface VolunteerCardProps {
  volunteer: Volunteer
  onEdit: (volunteer: Volunteer) => void
  onDelete: (volunteer: Volunteer) => void
  index: number
}

const GRADIENTS = [
  'from-indigo-400 to-purple-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-pink-400 to-rose-500',
  'from-blue-400 to-cyan-500',
  'from-violet-400 to-purple-600',
]

export default function VolunteerCard({ volunteer, onEdit, onDelete, index }: VolunteerCardProps) {
  const { isAdmin } = useAuth()

  const initials = volunteer.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const gradient = GRADIENTS[index % GRADIENTS.length]
  const profileDone = isProfileComplete(volunteer)

  const skillList = (volunteer.skills ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="glass-card p-5 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 transition-all duration-300 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-md`}>
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold text-sm leading-tight truncate">{volunteer.fullName}</h3>
          <p className="text-white/50 text-xs mt-0.5 truncate">{volunteer.email}</p>
        </div>
        {/* Profile completeness badge */}
        <span className={`flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
          profileDone
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20'
            : 'bg-amber-500/20 text-amber-300 border border-amber-500/20'
        }`}>
          {profileDone ? 'Active' : 'Incomplete'}
        </span>
      </div>

      {/* Details */}
      <div className="space-y-2">
        {volunteer.mobile && (
          <InfoRow
            icon={<PhoneIcon />}
            text={volunteer.mobile}
          />
        )}
        {volunteer.city && (
          <InfoRow
            icon={<LocationIcon />}
            text={volunteer.city}
          />
        )}
        <InfoRow
          icon={<CalendarIcon />}
          text={`Joined ${formatVolunteerDate(volunteer.createdAt)}`}
        />
      </div>

      {/* Skills */}
      {skillList.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {skillList.map((skill) => (
            <span key={skill} className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/20">
              {skill}
            </span>
          ))}
          {(volunteer.skills ?? '').split(',').filter(Boolean).length > 4 && (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-white/40">
              +{(volunteer.skills ?? '').split(',').filter(Boolean).length - 4} more
            </span>
          )}
        </div>
      ) : (
        <p className="text-white/30 text-xs italic">No skills listed yet</p>
      )}

      {/* Admin-only actions */}
      {isAdmin && (
        <div className="flex gap-2 pt-1 border-t border-white/10">
          <button
            onClick={() => onEdit(volunteer)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
              bg-blue-500/20 text-blue-300 border border-blue-500/20
              hover:bg-blue-500/30 hover:text-blue-200 transition-all duration-200"
            aria-label={`Edit ${volunteer.fullName}`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => onDelete(volunteer)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium
              bg-red-500/20 text-red-300 border border-red-500/20
              hover:bg-red-500/30 hover:text-red-200 transition-all duration-200"
            aria-label={`Delete ${volunteer.fullName}`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Remove
          </button>
        </div>
      )}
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

function PhoneIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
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

function CalendarIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}
