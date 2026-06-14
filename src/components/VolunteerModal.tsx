import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import type { Volunteer } from '../types'

// ─── Form shape (admin edits mobile / city / skills / fullName) ───────────────

interface VolunteerEditFields {
  fullName: string
  mobile: string
  city: string
  skills: string
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 } }
const panelVariants    = { hidden: { opacity: 0, scale: 0.95, y: 20 }, visible: { opacity: 1, scale: 1, y: 0 } }
const spring = { duration: 0.25, type: 'spring' as const, stiffness: 300, damping: 30 }

function useLockScroll(active: boolean) {
  useEffect(() => {
    document.body.style.overflow = active ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [active])
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────

interface EditModalProps {
  volunteer: Volunteer | null
  isOpen: boolean
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (data: VolunteerEditFields) => Promise<void>
}

export function EditVolunteerModal({ volunteer, isOpen, isSubmitting, onClose, onSubmit }: EditModalProps) {
  useLockScroll(isOpen)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<VolunteerEditFields>()

  useEffect(() => {
    if (volunteer) {
      reset({
        fullName: volunteer.fullName ?? '',
        mobile:   volunteer.mobile  ?? '',
        city:     volunteer.city    ?? '',
        skills:   volunteer.skills  ?? '',
      })
    }
  }, [volunteer, reset])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div key="bd" variants={backdropVariants} initial="hidden" animate="visible" exit="hidden"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />

          <motion.div key="panel" variants={panelVariants} initial="hidden" animate="visible" exit="hidden"
            transition={spring}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
            role="dialog" aria-modal="true" aria-label="Edit volunteer">

            <div className="glass-card w-full max-w-lg p-6 shadow-2xl my-auto" onClick={(e) => e.stopPropagation()}>
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-white font-bold text-lg">Edit Volunteer</h2>
                  <p className="text-white/50 text-sm mt-0.5">
                    Updating profile for <span className="text-white/70">{volunteer?.fullName}</span>
                  </p>
                </div>
                <button onClick={onClose} aria-label="Close"
                  className="text-white/50 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="ev-fullName">Full Name</label>
                    <input id="ev-fullName" type="text" placeholder="Jane Doe"
                      className={`input-glass ${errors.fullName ? 'border-red-400/60' : ''}`}
                      {...register('fullName', { required: 'Full name is required', minLength: { value: 2, message: 'Min 2 characters' } })} />
                    {errors.fullName && <p className="text-red-400 text-xs mt-1.5">{errors.fullName.message}</p>}
                  </div>

                  {/* Mobile */}
                  <div>
                    <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="ev-mobile">Mobile Number</label>
                    <input id="ev-mobile" type="tel" placeholder="+91 98765 43210"
                      className={`input-glass ${errors.mobile ? 'border-red-400/60' : ''}`}
                      {...register('mobile', {
                        pattern: { value: /^[+]?[\d\s\-().]{7,15}$/, message: 'Enter a valid mobile number' },
                      })} />
                    {errors.mobile && <p className="text-red-400 text-xs mt-1.5">{errors.mobile.message}</p>}
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="ev-city">City</label>
                    <input id="ev-city" type="text" placeholder="Mumbai"
                      className={`input-glass ${errors.city ? 'border-red-400/60' : ''}`}
                      {...register('city')} />
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1.5" htmlFor="ev-skills">Skills / Interests</label>
                  <textarea id="ev-skills" rows={3} placeholder="e.g. Teaching, First Aid, Cooking…"
                    className="input-glass resize-none"
                    {...register('skills')} />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={isSubmitting}
                    className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {isSubmitting ? (
                      <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"/>Saving…</>
                    ) : 'Update Volunteer'}
                  </button>
                  <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-secondary flex-1">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// ─── Delete Confirmation Modal ────────────────────────────────────────────────

interface DeleteModalProps {
  volunteer: Volunteer | null
  isOpen: boolean
  isSubmitting: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
}

export function DeleteVolunteerModal({ volunteer, isOpen, isSubmitting, onClose, onConfirm }: DeleteModalProps) {
  useLockScroll(isOpen)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div key="bd" variants={backdropVariants} initial="hidden" animate="visible" exit="hidden"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />

          <motion.div key="panel" variants={panelVariants} initial="hidden" animate="visible" exit="hidden"
            transition={spring}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog" aria-modal="true" aria-label="Confirm removal">

            <div className="glass-card w-full max-w-sm p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </div>

              <h2 className="text-white font-bold text-lg text-center mb-1">Remove Volunteer</h2>
              <p className="text-white/50 text-sm text-center mb-6">
                Remove <span className="text-white font-medium">{volunteer?.fullName}</span> from the portal?
                This deletes their profile record and cannot be undone.
              </p>

              <div className="flex gap-3">
                <button onClick={onClose} disabled={isSubmitting} className="btn-secondary flex-1">Cancel</button>
                <button onClick={onConfirm} disabled={isSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm
                    bg-gradient-to-r from-red-500 to-rose-600 text-white
                    hover:from-red-600 hover:to-rose-700 hover:shadow-lg hover:shadow-red-500/25 hover:-translate-y-0.5
                    transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0">
                  {isSubmitting ? (
                    <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"/>Removing…</>
                  ) : 'Remove'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
