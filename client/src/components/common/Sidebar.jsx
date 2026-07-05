import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LogOut, MessageCircle } from 'lucide-react'

// Each role gets its own accent so the portal you're in is instantly obvious —
// this also makes cross-role link mistakes (like a patient link pointing to /admin/..)
// visually obvious immediately.
const roleTheme = {
  admin: {
    from: '#2563EB', to: '#0EA5E9',
    badge: 'bg-blue-100 text-blue-700',
    ring: 'from-blue-400 to-sky-400',
  },
  doctor: {
    from: '#0D9488', to: '#22C55E',
    badge: 'bg-emerald-100 text-emerald-700',
    ring: 'from-emerald-400 to-teal-400',
  },
  patient: {
    from: '#0EA5E9', to: '#22C55E',
    badge: 'bg-cyan-100 text-cyan-700',
    ring: 'from-sky-400 to-emerald-400',
  },
}

export default function Sidebar({ links, onOpenChat }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const theme = roleTheme[user?.role] || roleTheme.patient
  const activeGradient = `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`

  const handleChatClick = () => {
    if (onOpenChat) onOpenChat()
    else window.dispatchEvent(new CustomEvent('toggle-carebot'))
  }

  return (
    <aside
      className="sidebar-in w-64 fixed left-0 top-16 z-40 flex flex-col shadow-2xl bg-gradient-to-b from-sky-50 to-emerald-50 border-r border-blue-100"
      style={{ height: 'calc(100vh - 4rem)' }}
    >
      <style>{`
        @keyframes sidebarIn { from { opacity:0; transform: translateX(-16px);} to { opacity:1; transform: translateX(0);} }
        @keyframes fadeUp { from { opacity:0; transform: translateY(8px);} to { opacity:1; transform: translateY(0);} }
        @keyframes ringPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(14,165,233,0.35);} 50% { box-shadow: 0 0 0 6px rgba(14,165,233,0);} }
        @keyframes shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        .sidebar-in { animation: sidebarIn 0.35s ease-out; }
        .nav-item { animation: fadeUp 0.35s ease-out both; }
        .avatar-ring { animation: ringPulse 2.4s ease-in-out infinite; }
        .logo-shimmer {
          background: linear-gradient(90deg, #0EA5E9, #22C55E, #0EA5E9);
          background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: shimmer 3s linear infinite;
        }
        .chat-bounce:hover svg { animation: fadeUp 0.3s ease; }
      `}</style>

      {/* Logo */}
      <div className="px-6 py-6 border-b border-blue-100">
        <Link to="/" className="text-2xl font-extrabold tracking-tight logo-shimmer">
          CareLink
        </Link>
        <p className="text-xs mt-1 capitalize text-slate-500">{user?.role} Portal</p>
      </div>

      {/* User — prominent card */}
      <div className="mx-4 mt-4 p-4 rounded-2xl bg-white shadow-sm border border-blue-100">
        <div className="flex items-center gap-3">
          <div
            className={`avatar-ring w-12 h-12 rounded-full overflow-hidden flex items-center justify-center shrink-0 bg-gradient-to-br ${theme.ring}`}
          >
            {user?.profileImage ? (
              <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold text-lg">{user?.name?.charAt(0)?.toUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
            {user?.email && <p className="text-[11px] text-slate-400 truncate">{user.email}</p>}
            <span className={`inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full capitalize font-medium ${theme.badge}`}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
        {links.map((link, i) => {
          const active = location.pathname === link.to
          return (
            <Link
              key={link.to}
              to={link.to}
              className="nav-item flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:translate-x-1"
              style={{
                animationDelay: `${i * 45}ms`,
                background: active ? activeGradient : 'transparent',
                color: active ? '#fff' : '#334155',
                boxShadow: active ? '0 8px 20px rgba(14,165,233,0.25)' : 'none',
              }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'rgba(14,165,233,0.08)' }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent' }}
            >
              <link.icon size={18} />
              <span>{link.label}</span>
              {active && <span className="ml-auto w-2 h-2 rounded-full bg-white" />}
            </Link>
          )
        })}
      </nav>

      {/* CareBot launcher */}
      <div className="px-4 pb-2">
        <button
          onClick={handleChatClick}
          className="chat-bounce w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-sky-400 to-emerald-400 shadow-md hover:opacity-90 hover:scale-[1.02] transition-all duration-200"
        >
          <MessageCircle size={18} />
          Ask CareBot
        </button>
      </div>

      {/* Logout */}
      <div className="px-4 py-4 border-t border-blue-100">
        <button
          onClick={() => { logout(); navigate('/') }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 transition-all duration-200 hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}