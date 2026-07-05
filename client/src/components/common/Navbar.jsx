import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LogOut } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin/dashboard'
    if (user?.role === 'doctor') return '/doctor/dashboard'
    return '/patient/dashboard'
  }

  const isActive = (path) => location.pathname === path

  if (user) {
    return (
      <nav
        className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/50 shadow-lg"
        style={{
          background:
            'linear-gradient(90deg, rgba(240,249,255,0.96), rgba(236,253,245,0.96), rgba(255,255,255,0.96))',
        }}
      >
        <div className="w-full px-8 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight"
          >
            <span className="text-sky-500">Care</span>
            <span className="text-emerald-500">Link</span>
          </Link>

          {/* Right */}
          <div className="flex items-center gap-3">

            <Link
              to={getDashboardLink()}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                location.pathname.includes('dashboard')
                  ? 'bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow-lg'
                  : 'bg-white/70 text-gray-700 hover:bg-white hover:text-sky-500 shadow'
              }`}
            >
              Dashboard
            </Link>

            <span
              className={`capitalize px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                user.role === 'admin'
                  ? 'bg-violet-100 text-violet-700'
                  : user.role === 'doctor'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-sky-100 text-sky-700'
              }`}
            >
              {user.role}
            </span>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-all shadow-sm"
            >
              <LogOut size={15} />
              Logout
            </button>

          </div>
        </div>
      </nav>
    )
  }

  const publicLinks = [
    { to: '/', label: 'Home' },
    { to: '/doctors', label: 'Doctors' },
    { to: '/departments', label: 'Departments' },
    { to: '/about', label: 'About' },
  ]
    return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/50 shadow-lg"
      style={{
        background:
          'linear-gradient(90deg, rgba(240,249,255,0.96), rgba(236,253,245,0.96), rgba(255,255,255,0.96))',
      }}
    >
      <div className="w-full px-8 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-extrabold tracking-tight"
        >
          <span className="text-sky-500">Care</span>
          <span className="text-emerald-500">Link</span>
        </Link>

        {/* Center Links */}
        <div className="hidden lg:flex items-center gap-2 bg-white/60 backdrop-blur-md rounded-2xl px-2 py-2 shadow-md">
          {publicLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                isActive(link.to)
                  ? 'bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow-lg'
                  : 'text-gray-700 hover:bg-white hover:text-sky-500'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Buttons */}
        <div className="flex items-center gap-3">

          <Link
            to="/login"
            className={`px-5 py-2 rounded-xl font-semibold transition-all duration-300 shadow-sm ${
              isActive('/login')
                ? 'bg-sky-100 text-sky-600 border border-sky-200'
                : 'bg-white text-gray-700 hover:bg-sky-50'
            }`}
          >
            Login
          </Link>

          <Link
            to="/register"
            className="px-5 py-2 rounded-xl font-semibold text-white bg-gradient-to-r from-sky-500 to-emerald-500 hover:shadow-lg transition-all duration-300"
          >
            Register
          </Link>

        </div>

      </div>
    </nav>
  )
}