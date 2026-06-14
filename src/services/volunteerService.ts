import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Volunteer } from '../types'

// Volunteers are now users with role === 'volunteer' in the 'users' collection.
// The old separate 'volunteers' collection is no longer written to.

const COLLECTION = 'users'

// ─── Read All Volunteers ──────────────────────────────────────────────────────

export async function getVolunteers(): Promise<Volunteer[]> {
  // Query only by role — avoids the composite index requirement that
  // Firestore imposes when combining where() + orderBy() on different fields.
  // Sorting is done client-side after fetch.
  const q = query(
    collection(db, COLLECTION),
    where('role', '==', 'volunteer')
  )
  const snap = await getDocs(q)
  const volunteers = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Volunteer, 'id'>),
  }))

  // Sort newest-first client-side (safe — small collection)
  return volunteers.sort((a, b) => {
    const tA = a.createdAt?.toMillis() ?? 0
    const tB = b.createdAt?.toMillis() ?? 0
    return tB - tA
  })
}

// ─── Update Volunteer Profile (admin only in UI) ──────────────────────────────

export async function updateVolunteerProfile(
  id: string,
  data: Partial<Pick<Volunteer, 'mobile' | 'city' | 'skills' | 'fullName'>>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { ...data })
}

// ─── Delete (deactivate) Volunteer ───────────────────────────────────────────
// Hard-deletes the user document. In production you'd want to set a
// status field instead; kept as delete to match Phase 2-4 behaviour.

export async function deleteVolunteer(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}

// ─── Client-side search ───────────────────────────────────────────────────────

export function searchVolunteers(volunteers: Volunteer[], searchQuery: string): Volunteer[] {
  const q = searchQuery.toLowerCase().trim()
  if (!q) return volunteers
  return volunteers.filter(
    (v) =>
      v.fullName.toLowerCase().includes(q) ||
      (v.city ?? '').toLowerCase().includes(q) ||
      (v.skills ?? '').toLowerCase().includes(q)
  )
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatVolunteerDate(ts: Timestamp | undefined): string {
  if (!ts) return '—'
  return ts.toDate().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function isProfileComplete(v: Partial<Volunteer>): boolean {
  return !!(v.mobile && v.city && v.skills)
}
