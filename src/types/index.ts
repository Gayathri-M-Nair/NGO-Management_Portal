import { Timestamp } from 'firebase/firestore'

export interface UserProfile {
  uid: string
  fullName: string
  email: string
  mobile?: string
  city?: string
  skills?: string
  role: 'volunteer' | 'admin'
  createdAt: Timestamp
}

export interface AuthContextType {
  currentUser: import('firebase/auth').User | null
  userProfile: UserProfile | null
  loading: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: Partial<Pick<UserProfile, 'mobile' | 'city' | 'skills' | 'fullName'>>) => Promise<void>
}

export interface StatCard {
  title: string
  value: string | number
  icon: string
  color: string
  change?: string
  changeType?: 'up' | 'down' | 'neutral'
}

// ─── Volunteer (now sourced from users collection, role === 'volunteer') ───────

export interface Volunteer {
  id: string
  fullName: string
  email: string
  mobile?: string
  city?: string
  skills?: string
  role: 'volunteer' | 'admin'
  createdAt: Timestamp
}

export type VolunteerProfileUpdate = Pick<UserProfile, 'mobile' | 'city' | 'skills'>

// ─── Event ────────────────────────────────────────────────────────────────────

export type EventStatus = 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled'

export interface NGOEvent {
  id: string
  eventName: string
  description: string
  eventDate: Timestamp
  location: string
  requiredVolunteers: number
  joinedVolunteers: number
  status: EventStatus
  createdAt: Timestamp
}

export type EventFormData = {
  eventName: string
  description: string
  eventDate: string
  location: string
  requiredVolunteers: number
  status: EventStatus
}

// ─── Registration ─────────────────────────────────────────────────────────────

export interface Registration {
  id: string
  volunteerId: string
  volunteerName: string
  eventId: string
  eventName: string
  eventDate?: Timestamp
  eventLocation?: string
  eventStatus?: EventStatus
  registeredAt: Timestamp
}
