import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  collection, onSnapshot, query, orderBy, limit,
  where, Timestamp,
} from 'firebase/firestore'
import { db } from '../services/firebase'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'
import VolunteerProfileForm from '../components/VolunteerProfileForm'

// ─── Shared stat card ─────────────────────────────────────────────────────────

interface StatCardProps {
  title: string
  value: number
  subtitle: string
  icon: React.ReactNode
  gradient: string
  glowColor: string
  loading: boolean
}

function StatCard({ title, value, subtitle, icon, gradient, glowColor, loading }: StatCardProps) {
  return (
    <div className={`glass-card p-6 transition-all duration-300 ${glowColor}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-2xl ${gradient} flex items-center justify-center shadow-lg flex-shrink-0`}
          style={{ boxShadow: 'inherit' }}>
          {icon}
        </div>
        <span className="flex items-center gap-1.5 text-xs text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full">
          <span className="live-dot"/>
          Live
        </span>
      </div>
      <div>
        {loading
          ? <div className="h-9 w-14 skeleton mb-1"/>
          : <p className="text-3xl font-bold text-white mb-1 tabular-nums">{value}</p>
        }
        <p className="text-white/90 font-medium text-sm">{title}</p>
        <p className="text-white/40 text-xs mt-1">{subtitle}</p>
      </div>
    </div>
  )
}

// ─── Activity helpers ─────────────────────────────────────────────────────────

interface ActivityItem {
  id: string
  type: 'register' | 'event' | 'enrollment'
  label: string
  name: string
  time: Date
}

const ACTIVITY_COLORS: Record<ActivityItem['type'], string> = {
  register:   'bg-violet-400',
  event:      'bg-pink-400',
  enrollment: 'bg-cyan-400',
}

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000)
  if (s < 60)  return 'just now'
  const m = Math.floor(s / 60)
  if (m < 60)  return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24)  return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

function AdminDashboard() {
  const navigate = useNavigate()

  const [totalVolunteers,  setTotalVolunteers]  = useState<number | null>(null)
  const [totalEvents,      setTotalEvents]      = useState<number | null>(null)
  const [upcomingEvents,   setUpcomingEvents]   = useState<number | null>(null)
  const [activeVolunteers, setActiveVolunteers] = useState<number | null>(null)

  const [activity, setActivity]             = useState<ActivityItem[]>([])
  const [activityLoading, setActivityLoading] = useState(true)
  const [engagementMetrics, setEngagementMetrics] = useState({ enrollmentRate: 0, completionRate: 0, fillRate: 0 })

  useEffect(() => {
    const u1 = onSnapshot(query(collection(db, 'users'), where('role', '==', 'volunteer')),
      (s) => setTotalVolunteers(s.size), () => setTotalVolunteers(0))

    const u2 = onSnapshot(query(collection(db, 'events')),
      (s) => {
        const docs = s.docs.map((d) => d.data())
        setTotalEvents(docs.length)
        setUpcomingEvents(docs.filter((e) => e.status === 'Upcoming').length)
        if (docs.length > 0) {
          const req = docs.reduce((a, e) => a + (Number(e.requiredVolunteers) || 0), 0)
          const joi = docs.reduce((a, e) => a + (Number(e.joinedVolunteers)   || 0), 0)
          const com = docs.filter((e) => e.status === 'Completed').length
          const any = docs.filter((e) => (Number(e.joinedVolunteers) || 0) > 0).length
          setEngagementMetrics({
            enrollmentRate: req > 0 ? Math.round((joi / req) * 100) : 0,
            completionRate: Math.round((com / docs.length) * 100),
            fillRate:       Math.round((any / docs.length) * 100),
          })
        }
      }, () => { setTotalEvents(0); setUpcomingEvents(0) })

    const u3 = onSnapshot(query(collection(db, 'registrations')),
      (s) => {
        const ids = new Set(s.docs.map((d) => d.data().volunteerId as string))
        setActiveVolunteers(ids.size)
      }, () => setActiveVolunteers(0))

    return () => { u1(); u2(); u3() }
  }, [])

  // Activity feed
  useEffect(() => {
    const all: ActivityItem[] = []
    let done = 0
    const SOURCES = 3
    function merge(items: ActivityItem[]) {
      all.push(...items)
      done++
      if (done === SOURCES) {
        setActivity([...all].sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 8))
        setActivityLoading(false)
      }
    }
    const uV = onSnapshot(query(collection(db, 'users'), where('role', '==', 'volunteer'), orderBy('createdAt', 'desc'), limit(5)),
      (s) => merge(s.docs.map((d) => ({ id: d.id, type: 'register' as const, label: 'Volunteer registered', name: d.data().fullName ?? 'Unknown', time: (d.data().createdAt as Timestamp)?.toDate() ?? new Date(0) }))),
      () => merge([]))
    const uE = onSnapshot(query(collection(db, 'events'), orderBy('createdAt', 'desc'), limit(5)),
      (s) => merge(s.docs.map((d) => ({ id: d.id, type: 'event' as const, label: 'Event created', name: d.data().eventName ?? 'Unknown', time: (d.data().createdAt as Timestamp)?.toDate() ?? new Date(0) }))),
      () => merge([]))
    const uR = onSnapshot(query(collection(db, 'registrations'), orderBy('registeredAt', 'desc'), limit(5)),
      (s) => merge(s.docs.map((d) => ({ id: d.id, type: 'enrollment' as const, label: 'Joined event', name: `${d.data().volunteerName ?? 'Someone'} → ${d.data().eventName ?? 'an event'}`, time: (d.data().registeredAt as Timestamp)?.toDate() ?? new Date(0) }))),
      () => merge([]))
    return () => { uV(); uE(); uR() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const statsLoading = totalVolunteers === null || totalEvents === null || activeVolunteers === null

  const stats: StatCardProps[] = [
    { title: 'Total Volunteers', value: totalVolunteers ?? 0, subtitle: 'Registered members',
      gradient: 'bg-gradient-to-br from-violet-400 to-purple-600',
      glowColor: 'stat-card-purple', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg> },
    { title: 'Total Events', value: totalEvents ?? 0, subtitle: 'All time events',
      gradient: 'bg-gradient-to-br from-pink-400 to-rose-600',
      glowColor: 'stat-card-pink', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg> },
    { title: 'Upcoming Events', value: upcomingEvents ?? 0, subtitle: 'Scheduled & open',
      gradient: 'bg-gradient-to-br from-cyan-400 to-teal-600',
      glowColor: 'stat-card-cyan', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> },
    { title: 'Active Volunteers', value: activeVolunteers ?? 0, subtitle: 'Enrolled in events',
      gradient: 'bg-gradient-to-br from-orange-400 to-amber-600',
      glowColor: 'stat-card-orange', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> },
  ]

  const engBars = [
    { label: 'Enrollment Rate', value: engagementMetrics.enrollmentRate, color: 'from-violet-400 to-purple-500' },
    { label: 'Completion Rate', value: engagementMetrics.completionRate, color: 'from-cyan-400 to-teal-500'    },
    { label: 'Fill Rate',       value: engagementMetrics.fillRate,        color: 'from-pink-400 to-rose-500'   },
  ]

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Activity feed */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-semibold text-base">Recent Activity</h2>
            <div className="flex gap-2">
              <button onClick={() => navigate('/volunteers')} className="text-indigo-300 text-xs hover:text-indigo-200 px-2.5 py-1 rounded-lg hover:bg-white/10 transition-colors">Volunteers</button>
              <button onClick={() => navigate('/events')}    className="text-indigo-300 text-xs hover:text-indigo-200 px-2.5 py-1 rounded-lg hover:bg-white/10 transition-colors">Events</button>
            </div>
          </div>
          {activityLoading ? (
            <div className="flex items-center justify-center py-10"><LoadingSpinner size="md"/></div>
          ) : activity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-white/40 text-sm">No activity yet</p>
              <p className="text-white/25 text-xs mt-1">Add volunteers and events to see activity here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activity.map((item) => (
                <div key={item.id + item.type} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full ${ACTIVITY_COLORS[item.type]} mt-2 flex-shrink-0`}/>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/80 text-sm">{item.label} <span className="text-white font-medium">— {item.name}</span></p>
                    <p className="text-white/40 text-xs mt-0.5">{timeAgo(item.time)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Engagement + quick actions */}
        <div className="glass-card p-6 flex flex-col">
          <h2 className="text-white font-semibold text-base mb-5">Event Engagement</h2>
          {statsLoading ? (
            <div className="flex-1 flex items-center justify-center"><LoadingSpinner size="md"/></div>
          ) : (
            <div className="space-y-5">
              {engBars.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-white/70">{b.label}</span>
                    <span className="text-white font-semibold tabular-nums">{b.value}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${b.color} transition-all duration-700`} style={{ width: `${b.value}%` }}/>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!statsLoading && (
            <div className="mt-5 pt-4 border-t border-white/[0.07] grid grid-cols-2 gap-2">
              {[
                { label: 'Volunteers', value: totalVolunteers ?? 0, color: 'rgba(168,85,247,0.15)',  border: 'rgba(168,85,247,0.25)' },
                { label: 'Events',     value: totalEvents     ?? 0, color: 'rgba(236,72,153,0.15)',  border: 'rgba(236,72,153,0.25)' },
                { label: 'Upcoming',   value: upcomingEvents  ?? 0, color: 'rgba(6,182,212,0.15)',   border: 'rgba(6,182,212,0.25)'  },
                { label: 'Active',     value: activeVolunteers?? 0, color: 'rgba(249,115,22,0.15)',  border: 'rgba(249,115,22,0.25)' },
              ].map((c) => (
                <div key={c.label} className="rounded-xl p-3 text-center transition-all duration-200 hover:scale-105"
                  style={{ background: c.color, border: `1px solid ${c.border}` }}>
                  <p className="text-white font-bold text-xl tabular-nums">{c.value}</p>
                  <p className="text-white/50 text-xs mt-0.5">{c.label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
            <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-3">Quick Actions</p>
            <button onClick={() => navigate('/volunteers')} className="btn-primary w-full text-sm py-2">Manage Volunteers</button>
            <button onClick={() => navigate('/events')}    className="btn-secondary w-full text-sm py-2">Manage Events</button>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Volunteer Dashboard ──────────────────────────────────────────────────────

function VolunteerDashboard() {
  const { currentUser, userProfile } = useAuth()
  const navigate = useNavigate()
  const profileComplete = !!(userProfile?.mobile && userProfile?.city && userProfile?.skills)

  const [myRegsCount,      setMyRegsCount]      = useState<number | null>(null)
  const [upcomingJoined,   setUpcomingJoined]   = useState<number | null>(null)
  const [totalEvents,      setTotalEvents]      = useState<number | null>(null)
  const [upcomingEvents,   setUpcomingEvents]   = useState<number | null>(null)

  useEffect(() => {
    if (!currentUser) return
    const u1 = onSnapshot(
      query(collection(db, 'registrations'), where('volunteerId', '==', currentUser.uid)),
      (s) => {
        setMyRegsCount(s.size)
        setUpcomingJoined(s.docs.filter((d) => d.data().eventStatus === 'Upcoming').length)
      }, () => { setMyRegsCount(0); setUpcomingJoined(0) }
    )
    const u2 = onSnapshot(query(collection(db, 'events')),
      (s) => {
        const docs = s.docs.map((d) => d.data())
        setTotalEvents(docs.length)
        setUpcomingEvents(docs.filter((e) => e.status === 'Upcoming').length)
      }, () => { setTotalEvents(0); setUpcomingEvents(0) }
    )
    return () => { u1(); u2() }
  }, [currentUser])

  const statsLoading = myRegsCount === null || totalEvents === null

  const stats: StatCardProps[] = [
    { title: 'Events Joined',   value: myRegsCount    ?? 0, subtitle: 'Your total registrations',
      gradient: 'bg-gradient-to-br from-violet-400 to-purple-600',
      glowColor: 'stat-card-purple', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 8h3m-3 4h3m-6-4h.01M9 16h.01"/></svg> },
    { title: 'Upcoming (Mine)', value: upcomingJoined ?? 0, subtitle: 'Registered & upcoming',
      gradient: 'bg-gradient-to-br from-cyan-400 to-teal-600',
      glowColor: 'stat-card-cyan', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> },
    { title: 'Total Events',    value: totalEvents    ?? 0, subtitle: 'All NGO events',
      gradient: 'bg-gradient-to-br from-pink-400 to-rose-600',
      glowColor: 'stat-card-pink', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg> },
    { title: 'Open to Join',    value: upcomingEvents ?? 0, subtitle: 'Upcoming events available',
      gradient: 'bg-gradient-to-br from-orange-400 to-amber-600',
      glowColor: 'stat-card-orange', loading: statsLoading,
      icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/></svg> },
  ]

  return (
    <>
      {/* Profile completion prompt */}
      {!profileComplete && <VolunteerProfileForm />}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Quick actions */}
        <div className="glass-card p-6">
          <h2 className="text-white font-semibold text-base mb-5">What would you like to do?</h2>
          <div className="space-y-3">
            <button onClick={() => navigate('/events')} className="btn-primary w-full flex items-center gap-3 py-3 px-4 text-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              Browse & Join Events
            </button>
            <button onClick={() => navigate('/my-registrations')} className="btn-secondary w-full flex items-center gap-3 py-3 px-4 text-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
              </svg>
              View My Registrations
            </button>
          </div>
        </div>

        {/* Profile summary */}
        <div className="glass-card p-6">
          <h2 className="text-white font-semibold text-base mb-4">My Profile</h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center text-white text-lg font-bold flex-shrink-0 shadow-md">
              {userProfile?.fullName?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) ?? 'V'}
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-sm truncate">{userProfile?.fullName}</p>
              <p className="text-white/50 text-xs truncate">{userProfile?.email}</p>
              <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
                Volunteer
              </span>
            </div>
          </div>
          <div className="space-y-2 text-xs">
            {userProfile?.mobile && (
              <div className="flex items-center gap-2 text-white/60">
                <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                {userProfile.mobile}
              </div>
            )}
            {userProfile?.city && (
              <div className="flex items-center gap-2 text-white/60">
                <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                {userProfile.city}
              </div>
            )}
            {userProfile?.skills && (
              <div className="flex flex-wrap gap-1 mt-2">
                {userProfile.skills.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5).map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/20">{s}</span>
                ))}
              </div>
            )}
          </div>
          {!profileComplete && (
            <p className="text-amber-400/80 text-xs mt-3">
              ⚠ Complete your profile above to appear fully in volunteer listings.
            </p>
          )}
        </div>
      </div>
    </>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { userProfile, isAdmin } = useAuth()

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${userProfile?.fullName?.split(' ')[0] ?? 'there'} 👋`}
        subtitle={isAdmin
          ? "Here's your NGO overview — all stats are live from Firestore."
          : 'Browse events, track your registrations and keep your profile up to date.'}
      />
      {isAdmin ? <AdminDashboard /> : <VolunteerDashboard />}
    </div>
  )
}
