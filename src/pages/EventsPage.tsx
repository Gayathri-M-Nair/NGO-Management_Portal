import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

import PageHeader from '../components/PageHeader'
import EventSearchBar from '../components/EventSearchBar'
import EventList from '../components/EventList'
import EventForm from '../components/EventForm'
import { EditEventModal, DeleteEventModal } from '../components/EventModal'
import { useAuth } from '../context/AuthContext'

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  searchEvents,
} from '../services/eventService'
import type { NGOEvent, EventFormData, EventStatus } from '../types'

type Panel = 'none' | 'create'

const STATUS_SUMMARY_CONFIG: { status: EventStatus; badge: string }[] = [
  { status: 'Upcoming',  badge: 'bg-blue-500/20 text-blue-300 border border-blue-500/20' },
  { status: 'Ongoing',   badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' },
  { status: 'Completed', badge: 'bg-purple-500/20 text-purple-300 border border-purple-500/20' },
  { status: 'Cancelled', badge: 'bg-red-500/20 text-red-300 border border-red-500/20' },
]

export default function EventsPage() {
  const { isAdmin } = useAuth()

  const [events, setEvents]           = useState<NGOEvent[]>([])
  const [loading, setLoading]         = useState(true)
  const [panel, setPanel]             = useState<Panel>('none')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<EventStatus | 'All'>('All')

  const [editTarget, setEditTarget]         = useState<NGOEvent | null>(null)
  const [isEditSubmitting, setIsEditSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget]     = useState<NGOEvent | null>(null)
  const [isDeleteSubmitting, setIsDeleteSubmitting] = useState(false)
  const [isCreateSubmitting, setIsCreateSubmitting] = useState(false)

  // ─── Load ────────────────────────────────────────────────────────────────────
  async function loadEvents() {
    setLoading(true)
    try {
      setEvents(await getEvents())
    } catch {
      toast.error('Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadEvents() }, [])

  // ─── Filter ──────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = searchEvents(events, searchQuery)
    if (statusFilter !== 'All') result = result.filter((e) => e.status === statusFilter)
    return result
  }, [events, searchQuery, statusFilter])

  // ─── CRUD ────────────────────────────────────────────────────────────────────
  async function handleCreate(data: EventFormData) {
    setIsCreateSubmitting(true)
    try {
      await createEvent(data)
      toast.success(`"${data.eventName}" has been created!`)
      setPanel('none')
      await loadEvents()
    } catch {
      toast.error('Failed to create event.')
    } finally {
      setIsCreateSubmitting(false)
    }
  }

  async function handleEdit(data: EventFormData) {
    if (!editTarget) return
    setIsEditSubmitting(true)
    try {
      await updateEvent(editTarget.id, data)
      toast.success(`"${data.eventName}" has been updated!`)
      setEditTarget(null)
      await loadEvents()
    } catch {
      toast.error('Failed to update event.')
    } finally {
      setIsEditSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setIsDeleteSubmitting(true)
    try {
      await deleteEvent(deleteTarget.id)
      toast.success(`"${deleteTarget.eventName}" has been deleted.`)
      setDeleteTarget(null)
      await loadEvents()
    } catch {
      toast.error('Failed to delete event.')
    } finally {
      setIsDeleteSubmitting(false)
    }
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    events.forEach((e) => { counts[e.status] = (counts[e.status] ?? 0) + 1 })
    return counts
  }, [events])

  return (
    <div>
      <PageHeader
        title="Events"
        subtitle={`${events.length} total event${events.length !== 1 ? 's' : ''}`}
        action={
          isAdmin ? (
            <button
              onClick={() => setPanel(panel === 'create' ? 'none' : 'create')}
              className="btn-primary flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
              </svg>
              Create Event
            </button>
          ) : undefined
        }
      />

      {/* Create form — admin only */}
      {isAdmin && (
        <AnimatePresence>
          {panel === 'create' && (
            <motion.div
              key="create-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden mb-6"
            >
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-white font-bold text-base">Create New Event</h2>
                    <p className="text-white/50 text-sm mt-0.5">Fill in the details to schedule an event</p>
                  </div>
                  <button onClick={() => setPanel('none')}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                    aria-label="Close form">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </div>
                <EventForm
                  onSubmit={handleCreate}
                  onCancel={() => setPanel('none')}
                  isSubmitting={isCreateSubmitting}
                  submitLabel="Create Event"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Status strip */}
      {!loading && events.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {STATUS_SUMMARY_CONFIG.map(({ status, badge }) => (
            <span key={status} className={`text-xs font-medium px-3 py-1.5 rounded-full ${badge}`}>
              {statusCounts[status] ?? 0} {status}
            </span>
          ))}
        </div>
      )}

      {/* Search + filter */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <EventSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
            />
          </div>
          {(searchQuery || statusFilter !== 'All') && !loading && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-shrink-0 text-xs text-white/50 bg-white/10 border border-white/10 px-3 py-1.5 rounded-full whitespace-nowrap"
            >
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </motion.span>
          )}
        </div>
      </div>

      {/* Event grid */}
      <EventList
        events={filtered}
        loading={loading}
        searchQuery={searchQuery}
        onEdit={(e) => isAdmin && setEditTarget(e)}
        onDelete={(e) => isAdmin && setDeleteTarget(e)}
        onAddFirst={() => isAdmin && setPanel('create')}
        onJoined={loadEvents}
      />

      {/* Edit modal — admin only */}
      {isAdmin && (
        <>
          <EditEventModal
            event={editTarget}
            isOpen={!!editTarget}
            isSubmitting={isEditSubmitting}
            onClose={() => setEditTarget(null)}
            onSubmit={handleEdit}
          />
          <DeleteEventModal
            event={deleteTarget}
            isOpen={!!deleteTarget}
            isSubmitting={isDeleteSubmitting}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  )
}
