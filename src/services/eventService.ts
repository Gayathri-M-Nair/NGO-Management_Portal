import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { NGOEvent, EventFormData, EventStatus } from '../types'

const COLLECTION = 'events'

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Convert a YYYY-MM-DD string from an <input type="date"> into a Firestore Timestamp */
function dateStringToTimestamp(dateStr: string): Timestamp {
  return Timestamp.fromDate(new Date(dateStr))
}

/** Format a Firestore Timestamp for display */
export function formatEventDate(ts: Timestamp | undefined): string {
  if (!ts) return '—'
  return ts.toDate().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/** Convert a Firestore Timestamp back to YYYY-MM-DD for <input type="date"> */
export function timestampToDateInput(ts: Timestamp | undefined): string {
  if (!ts) return ''
  const d = ts.toDate()
  return d.toISOString().split('T')[0]
}

// ─── Create ──────────────────────────────────────────────────────────────────

export async function createEvent(data: EventFormData): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    eventName: data.eventName,
    description: data.description,
    eventDate: dateStringToTimestamp(data.eventDate),
    location: data.location,
    requiredVolunteers: Number(data.requiredVolunteers),
    joinedVolunteers: 0,
    status: 'Upcoming' as EventStatus,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

// ─── Read All ────────────────────────────────────────────────────────────────

export async function getEvents(): Promise<NGOEvent[]> {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...(docSnap.data() as Omit<NGOEvent, 'id'>),
  }))
}

// ─── Update ──────────────────────────────────────────────────────────────────

export async function updateEvent(
  id: string,
  data: Partial<EventFormData>
): Promise<void> {
  const payload: Record<string, unknown> = {}

  if (data.eventName !== undefined) payload.eventName = data.eventName
  if (data.description !== undefined) payload.description = data.description
  if (data.location !== undefined) payload.location = data.location
  if (data.status !== undefined) payload.status = data.status
  if (data.requiredVolunteers !== undefined) payload.requiredVolunteers = Number(data.requiredVolunteers)

  // Convert date string → Timestamp
  if (data.eventDate) {
    payload.eventDate = Timestamp.fromDate(new Date(data.eventDate))
  }

  await updateDoc(doc(db, COLLECTION, id), payload)
}

// ─── Delete ──────────────────────────────────────────────────────────────────

export async function deleteEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}

// ─── Search (client-side) ────────────────────────────────────────────────────

export function searchEvents(events: NGOEvent[], searchQuery: string): NGOEvent[] {
  const q = searchQuery.toLowerCase().trim()
  if (!q) return events
  return events.filter(
    (e) =>
      e.eventName.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      e.status.toLowerCase().includes(q)
  )
}
