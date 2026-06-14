import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
  DocumentData,
} from 'firebase/firestore'
import { auth, db } from '../services/firebase'
import type { AuthContextType, UserProfile } from '../types'

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

// ─── Sanitize Firestore data ───────────────────────────────────────────────
// Trims whitespace from every string field when reading from Firestore.
// This defensively handles values like role: "admin " (trailing space)
// that can be introduced when manually editing documents in the console.

function sanitizeProfile(data: DocumentData): UserProfile {
  return {
    ...data,
    // Trim every string field that might be manually edited in Firestore
    uid:      typeof data.uid      === 'string' ? data.uid.trim()      : data.uid,
    fullName: typeof data.fullName === 'string' ? data.fullName.trim() : data.fullName,
    email:    typeof data.email    === 'string' ? data.email.trim()    : data.email,
    role:     typeof data.role     === 'string' ? data.role.trim()     : data.role,
    mobile:   typeof data.mobile   === 'string' ? data.mobile.trim()   : data.mobile,
    city:     typeof data.city     === 'string' ? data.city.trim()     : data.city,
    skills:   typeof data.skills   === 'string' ? data.skills.trim()   : data.skills,
  } as UserProfile
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading]         = useState(true)

  // ── Register — always volunteer, never admin via public path ──────────────
  async function register(fullName: string, email: string, password: string): Promise<void> {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)
    await setDoc(doc(db, 'users', user.uid), {
      uid:       user.uid,
      fullName:  fullName.trim(),
      email:     email.trim(),
      role:      'volunteer',
      createdAt: serverTimestamp(),
    })
  }

  async function login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password)
  }

  async function logout(): Promise<void> {
    await signOut(auth)
  }

  async function updateProfile(
    data: Partial<Pick<UserProfile, 'mobile' | 'city' | 'skills' | 'fullName'>>
  ): Promise<void> {
    if (!currentUser) throw new Error('Not authenticated')
    await updateDoc(doc(db, 'users', currentUser.uid), { ...data })
  }

  // ── Auth state + Firestore profile listener ───────────────────────────────
  useEffect(() => {
    let profileUnsub: (() => void) | null = null

    const authUnsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)

      // Tear down previous session's Firestore listener
      if (profileUnsub) { profileUnsub(); profileUnsub = null }

      if (!user) {
        setUserProfile(null)
        setLoading(false)
        return
      }

      // ── Eager read ─────────────────────────────────────────────────────
      // getDoc first so we have the REAL role before rendering anything.
      // Without this, loading=false fires before userProfile is set,
      // causing the app to render with isAdmin=false for admin accounts.
      try {
        const snap = await getDoc(doc(db, 'users', user.uid))
        setUserProfile(snap.exists() ? sanitizeProfile(snap.data()) : null)
      } catch {
        setUserProfile(null)
      }

      // Now safe to stop the loading gate
      setLoading(false)

      // ── Real-time listener ─────────────────────────────────────────────
      // Keeps role changes made in the Firestore console reflected
      // immediately without requiring a logout/login cycle.
      profileUnsub = onSnapshot(
        doc(db, 'users', user.uid),
        (liveSnap) => {
          setUserProfile(liveSnap.exists() ? sanitizeProfile(liveSnap.data()) : null)
        },
        () => { /* snapshot errors — keep the eagerly-loaded profile */ }
      )
    })

    return () => {
      authUnsub()
      if (profileUnsub) profileUnsub()
    }
  }, [])

  // ── Single computed role flag ─────────────────────────────────────────────
  // ONLY place in the codebase that reads userProfile.role.
  // Every component uses isAdmin from useAuth() — never userProfile.role directly.
  const isAdmin = userProfile?.role === 'admin'

  const value: AuthContextType = {
    currentUser,
    userProfile,
    loading,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
