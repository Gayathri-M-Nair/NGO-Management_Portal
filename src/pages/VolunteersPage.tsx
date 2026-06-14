import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

import PageHeader from '../components/PageHeader'
import SearchBar from '../components/SearchBar'
import VolunteerList from '../components/VolunteerList'
import { EditVolunteerModal, DeleteVolunteerModal } from '../components/VolunteerModal'

import {
  getVolunteers,
  updateVolunteerProfile,
  deleteVolunteer,
  searchVolunteers,
} from '../services/volunteerService'
import type { Volunteer } from '../types'

interface EditFields {
  fullName: string
  mobile: string
  city: string
  skills: string
}

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const [editTarget, setEditTarget]       = useState<Volunteer | null>(null)
  const [isEditSubmitting, setIsEditSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget]   = useState<Volunteer | null>(null)
  const [isDeleteSubmitting, setIsDeleteSubmitting] = useState(false)

  // ─── Load ────────────────────────────────────────────────────────────────────
  async function loadVolunteers() {
    setLoading(true)
    try {
      setVolunteers(await getVolunteers())
    } catch {
      toast.error('Failed to load volunteers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadVolunteers() }, [])

  const filtered = useMemo(
    () => searchVolunteers(volunteers, searchQuery),
    [volunteers, searchQuery]
  )

  // ─── Edit ────────────────────────────────────────────────────────────────────
  async function handleEdit(data: EditFields) {
    if (!editTarget) return
    setIsEditSubmitting(true)
    try {
      await updateVolunteerProfile(editTarget.id, data)
      toast.success(`${data.fullName} has been updated!`)
      setEditTarget(null)
      await loadVolunteers()
    } catch {
      toast.error('Failed to update volunteer.')
    } finally {
      setIsEditSubmitting(false)
    }
  }

  // ─── Delete ──────────────────────────────────────────────────────────────────
  async function handleDelete() {
    if (!deleteTarget) return
    setIsDeleteSubmitting(true)
    try {
      await deleteVolunteer(deleteTarget.id)
      toast.success(`${deleteTarget.fullName} has been removed.`)
      setDeleteTarget(null)
      await loadVolunteers()
    } catch {
      toast.error('Failed to remove volunteer.')
    } finally {
      setIsDeleteSubmitting(false)
    }
  }

  const incompleteCount = volunteers.filter(
    (v) => !v.mobile || !v.city || !v.skills
  ).length

  return (
    <div>
      <PageHeader
        title="Volunteers"
        subtitle={`${volunteers.length} registered volunteer${volunteers.length !== 1 ? 's' : ''}`}
      />

      {/* Info banner: volunteers register themselves */}
      <div className="glass-card p-4 mb-6 flex items-center gap-3 border border-indigo-500/20 bg-indigo-500/5">
        <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <p className="text-white/60 text-xs leading-relaxed">
          Volunteers join by registering at the public <span className="text-indigo-300 font-medium">/register</span> page.
          Accounts always receive <span className="text-indigo-300 font-medium">role: volunteer</span> — no manual creation needed.
          {incompleteCount > 0 && (
            <span className="ml-1 text-amber-300">
              {incompleteCount} volunteer{incompleteCount !== 1 ? 's have' : ' has'} incomplete profiles.
            </span>
          )}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        {searchQuery && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-shrink-0 text-xs text-white/50 bg-white/10 border border-white/10 px-3 py-1.5 rounded-full"
          >
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </motion.span>
        )}

        {!searchQuery && !loading && (
          <div className="flex gap-2 flex-shrink-0">
            <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
              {volunteers.filter((v) => v.mobile && v.city && v.skills).length} Active
            </span>
            {incompleteCount > 0 && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/20">
                {incompleteCount} Incomplete
              </span>
            )}
          </div>
        )}
      </div>

      {/* List */}
      <VolunteerList
        volunteers={filtered}
        loading={loading}
        searchQuery={searchQuery}
        onEdit={(v) => setEditTarget(v)}
        onDelete={(v) => setDeleteTarget(v)}
      />

      {/* Edit modal */}
      <EditVolunteerModal
        volunteer={editTarget}
        isOpen={!!editTarget}
        isSubmitting={isEditSubmitting}
        onClose={() => setEditTarget(null)}
        onSubmit={handleEdit}
      />

      {/* Delete modal */}
      <DeleteVolunteerModal
        volunteer={deleteTarget}
        isOpen={!!deleteTarget}
        isSubmitting={isDeleteSubmitting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
