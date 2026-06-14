import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { NGOEvent, EventFormData } from '../types'
import EventForm from './EventForm'

// ─── Shared animation config ──────────────────────────────────────────────────

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const panelVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0 },
}

const spring = { duration: 0.25, type: 'spring' as const, stiffness: 300, damping: 30 }

function useLockScroll(active: boolean) {
  useEffect(() => {
    document.body.style.overflow = active ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [active])
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────

interface EditModalProps {
  event: NGOEvent | null
  isOpen: boolean
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (data: EventFormData) => Promise<void>
}

export function EditEventModal({ event, isOpen, isSubmitting, onClose, onSubmit }: EditModalProps) {
  useLockScroll(isOpen)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          <motion.div
            key="panel"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={spring}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Edit event"
          >
            <div
              className="glass-card w-full max-w-xl p-6 shadow-2xl my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-white font-bold text-lg">Edit Event</h2>
                  <p className="text-white/50 text-sm mt-0.5 truncate max-w-xs">
                    {event?.eventName}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 flex-shrink-0"
                  aria-label="Close modal"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <EventForm
                defaultValues={event ?? undefined}
                onSubmit={onSubmit}
                onCancel={onClose}
                isSubmitting={isSubmitting}
                submitLabel="Update Event"
                isEdit
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────

interface DeleteModalProps {
  event: NGOEvent | null
  isOpen: boolean
  isSubmitting: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
}

export function DeleteEventModal({
  event,
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}: DeleteModalProps) {
  useLockScroll(isOpen)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          <motion.div
            key="panel"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={spring}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm delete event"
          >
            <div
              className="glass-card w-full max-w-sm p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>

              <h2 className="text-white font-bold text-lg text-center mb-1">Delete Event</h2>
              <p className="text-white/50 text-sm text-center mb-6">
                Are you sure you want to delete{' '}
                <span className="text-white font-medium">"{event?.eventName}"</span>? This cannot be undone.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  disabled={isSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm
                    bg-gradient-to-r from-red-500 to-rose-600 text-white
                    hover:from-red-600 hover:to-rose-700 hover:shadow-lg hover:shadow-red-500/25 hover:-translate-y-0.5
                    transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Deleting…
                    </>
                  ) : (
                    'Delete'
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
