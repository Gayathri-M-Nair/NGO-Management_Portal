import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

interface NavbarProps {
  onMenuToggle: () => void
  sidebarOpen: boolean
}

export default function Navbar({ onMenuToggle, sidebarOpen }: NavbarProps) {
  const { currentUser, userProfile, isAdmin, logout } = useAuth()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  async function handleLogout() {
    try {
      await logout()
      toast.success('Logged out successfully')
    } catch {
      toast.error('Failed to log out')
    }
  }

  const roleLabel      = isAdmin ? 'Admin' : 'Volunteer'
  const roleBadgeClass = isAdmin ? 'badge-admin' : 'badge-volunteer'

  const initials = userProfile?.fullName
    ? userProfile.fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : currentUser?.email?.[0]?.toUpperCase() ?? 'U'

  return (
    <header
      className="border-b border-white/[0.06] px-4 py-3 flex items-center justify-between sticky top-0 z-30"
      style={{
        background: 'linear-gradient(180deg, rgba(8,11,30,0.92) 0%, rgba(8,11,30,0.85) 100%)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Left — hamburger + brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          className="text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/[0.07] lg:hidden"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {sidebarOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
            }
          </svg>
        </button>

        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              boxShadow: '0 0 14px rgba(99,102,241,0.45)',
            }}
          >
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </div>
          <span className="text-white font-semibold text-sm hidden sm:block tracking-wide">NGO Portal</span>
        </div>
      </div>

      {/* Right — user menu */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen((p) => !p)}
          className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-all duration-200 hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08]"
          aria-haspopup="true"
          aria-expanded={dropdownOpen}
        >
          {/* Avatar */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              boxShadow: '0 0 12px rgba(99,102,241,0.4)',
            }}
          >
            {initials}
          </div>

          {/* Name + role badge */}
          <div className="text-left hidden sm:block">
            <p className="text-white text-sm font-medium leading-tight">
              {userProfile?.fullName ?? 'User'}
            </p>
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full mt-0.5 inline-block ${roleBadgeClass}`}>
              {roleLabel}
            </span>
          </div>

          <svg
            className={`w-4 h-4 text-white/40 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
          </svg>
        </button>

        {dropdownOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)}/>
            <div className="absolute right-0 mt-2 w-52 glass-card-dark z-20 overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06]">
                <p className="text-white text-sm font-semibold truncate">{userProfile?.fullName ?? 'User'}</p>
                <p className="text-white/40 text-xs truncate mt-0.5">{currentUser?.email}</p>
                <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${roleBadgeClass}`}>
                  {roleLabel}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-white/60 hover:text-red-300 hover:bg-red-500/10 transition-colors text-sm flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                </svg>
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}
