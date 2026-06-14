import {
  collection,
  getDocs,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  runTransaction,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Registration } from '../types'

const REG_COLLECTION = 'registrations'
const EVENT_COLLECTION = 'events'

// ─── Join Event ───────────────────────────────────────────────────────────────

export async function joinEvent(
  volunteerId: string,
  volunteerName: string,
  eventId: string,
  eventName: string
): Promise<{ success: boolean; reason?: 'duplicate' | 'full' | 'error' }> {
  try {
    await runTransaction(db, async (tx) => {
      const eventRef = doc(db, EVENT_COLLECTION, eventId)
      const eventSnap = await tx.get(eventRef)

      if (!eventSnap.exists()) throw new Error('event-not-found')

      const eventData = eventSnap.data()
      const joined: number = eventData.joinedVolunteers ?? 0
      const required: number = eventData.requiredVolunteers ?? 0

      if (joined >= required) throw new Error('event-full')

      tx.update(eventRef, { joinedVolunteers: joined + 1 })

      const regRef = doc(collection(db, REG_COLLECTION))
      tx.set(regRef, {
        volunteerId,
        volunteerName,
        eventId,
        eventName,
        registeredAt: serverTimestamp(),
      })
    })

    return { success: true }
  } catch (err) {
    const msg = (err as Error).message
    if (msg === 'event-full') return { success: false, reason: 'full' }
    return { success: false, reason: 'error' }
  }
}

// ─── Check Duplicate ─────────────────────────────────────────────────────────

export async function isAlreadyRegistered(
  volunteerId: string,
  eventId: string
): Promise<boolean> {
  const q = query(
    collection(db, REG_COLLECTION),
    where('volunteerId', '==', volunteerId),
    where('eventId', '==', eventId)
  )
  const snap = await getDocs(q)
  return !snap.empty
}

// ─── Get Registrations for an Event ─────────────────────────────────────────

export async function getEventRegistrations(eventId: string): Promise<Registration[]> {
  const q = query(
    collection(db, REG_COLLECTION),
    where('eventId', '==', eventId),
    orderBy('registeredAt', 'asc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Registration, 'id'>),
  }))
}

// ─── Get Registrations for current volunteer (My Registrations) ──────────────

export async function getVolunteerRegistrations(volunteerId: string): Promise<Registration[]> {
  const q = query(
    collection(db, REG_COLLECTION),
    where('volunteerId', '==', volunteerId),
    orderBy('registeredAt', 'desc')
  )
  const snap = await getDocs(q)

  const regs = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Registration, 'id'>),
  }))

  // Enrich each registration with event details (eventDate, location, status)
  const enriched = await Promise.all(
    regs.map(async (reg) => {
      try {
        const evSnap = await getDocs(
          query(collection(db, EVENT_COLLECTION), where('__name__', '==', reg.eventId))
        )
        if (!evSnap.empty) {
          const ev = evSnap.docs[0].data()
          return {
            ...reg,
            eventDate: ev.eventDate as Timestamp | undefined,
            eventLocation: ev.location as string | undefined,
            eventStatus: ev.status as Registration['eventStatus'],
          }
        }
      } catch {
        // silently skip enrichment on error
      }
      return reg
    })
  )

  return enriched
}

// ─── Format registration date ─────────────────────────────────────────────────

export function formatRegistrationDate(ts: Timestamp | undefined): string {
  if (!ts) return '—'
  return ts.toDate().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
