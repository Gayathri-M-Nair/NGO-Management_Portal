import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import AnimatedBackground from '../components/AnimatedBackground'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="gradient-bg min-h-screen flex" style={{ position: 'relative' }}>
      {/* Decorative animated background — purely visual, zero functionality */}
      <AnimatedBackground />

      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0" style={{ position: 'relative', zIndex: 1 }}>
        <Navbar
          onMenuToggle={() => setSidebarOpen((p) => !p)}
          sidebarOpen={sidebarOpen}
        />
        <main className="flex-1 p-5 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
