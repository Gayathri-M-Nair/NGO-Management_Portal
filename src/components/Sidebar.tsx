import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    forAdmin: true,
    forVolunteer: true,
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Volunteers',
    path: '/volunteers',
    forAdmin: true,
    forVolunteer: false,
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    label: 'Events',
    path: '/events',
    forAdmin: true,
    forVolunteer: true,
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: 'My Registrations',
    path: '/my-registrations',
    forAdmin: false,
    forVolunteer: true,
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
  },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { logout, isAdmin, userProfile } = useAuth()

  async function handleLogout() {
    try {
      await logout()
      toast.success('Logged out successfully')
    } catch {
      toast.error('Failed to log out')
    }
  }

  // ── Single source of truth for role display ──────────────────────────────
  // isAdmin is computed in AuthContext as userProfile?.role === 'admin'
  // and is only set AFTER the Firestore document has been eagerly read.
  // Never read userProfile.role directly here — always use isAdmin.
  const roleLabel      = isAdmin ? 'Admin'      : 'Volunteer'

  const visibleItems = NAV_ITEMS.filter((item) =>
    isAdmin ? item.forAdmin : item.forVolunteer
  )

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 z-30
          backdrop-blur-2xl border-r border-white/[0.06]
          flex flex-col transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
        style={{ background: 'linear-gradient(180deg, rgba(13,15,43,0.95) 0%, rgba(8,11,30,0.98) 100%)' }}
        aria-label="Sidebar navigation"
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight tracking-wide">NGO Portal</p>
              <p className="text-white/35 text-xs mt-0.5">Management System</p>
            </div>
          </div>
        </div>

        {/* Role badge + name */}
        <div className="px-5 py-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              isAdmin ? 'badge-admin' : 'badge-volunteer'
            }`}>
              {isAdmin ? '⚙' : '🙋'} {roleLabel}
            </span>
            <span className="text-white/40 text-xs truncate">{userProfile?.fullName}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-white/25 text-xs font-semibold uppercase tracking-widest px-3 mb-3">
            {isAdmin ? 'Admin Menu' : 'My Menu'}
          </p>
          {visibleItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'nav-active'
                    : 'text-white/55 hover:text-white hover:bg-white/[0.07]'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/[0.06]">
          {/* Subtle NGO decorative motif */}
          <div className="flex justify-center mb-3 opacity-25 select-none pointer-events-none">
            <svg width="56" height="32" viewBox="0 0 56 32" fill="none" className="ngo-heart-glow">
              {/* Two figures holding hands with a heart */}
              <circle cx="10" cy="8"  r="4" fill="#a855f7"/>
              <path d="M 4 28 Q 10 16 16 28" fill="#a855f7"/>
              <circle cx="46" cy="8"  r="4" fill="#06b6d4"/>
              <path d="M 40 28 Q 46 16 52 28" fill="#06b6d4"/>
              <path d="M 16 20 Q 28 12 40 20" stroke="#ec4899" strokeWidth="1.5" fill="none"/>
              <path d="M 24 14 C 24 11 28 9 28 12 C 28 9 32 11 32 14 C 32 17 28 20 28 20 C 28 20 24 17 24 14Z"
                fill="#ec4899"/>
            </svg>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/50
              hover:text-red-300 hover:bg-red-500/10 hover:border hover:border-red-500/20
              w-full transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}
