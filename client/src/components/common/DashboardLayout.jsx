import Sidebar from './Sidebar'
import { useAuth } from '../../context/AuthContext'

const themes = {
  admin: {
    bg: 'linear-gradient(145deg, #f0fdf4 0%, #f8fafc 40%, #eff6ff 100%)',
  },
  doctor: {
    bg: 'linear-gradient(145deg, #f0fdf4 0%, #f8fafc 40%, #f0fdf4 100%)',
  },
  patient: {
    bg: 'linear-gradient(145deg, #eff6ff 0%, #f8fafc 40%, #f0fdf4 100%)',
  },
}

export default function DashboardLayout({ children, links }) {
  const { user } = useAuth()
  const theme = themes[user?.role] || themes.patient

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Sidebar links={links} />
      <main className="ml-64 min-h-[calc(100vh-4rem)] overflow-x-hidden">
        {children}
      </main>
    </div>
  )
}