import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, Pill, User,
  ListOrdered, Clock, CheckCircle, XCircle,
  ArrowRight, Stethoscope, Bell
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { getMyAppointments } from '../../services/appointmentService'

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/queue', icon: ListOrdered, label: 'My Queue' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/patient/doctors', icon: Stethoscope, label: 'Find Doctor' },
  { to: '/patient/profile', icon: User, label: 'Profile' },
]

const statusStyle = (s) => {
  const map = {
    pending: { bg: '#FEF3C7', color: '#D97706', border: '#FDE68A' },
    confirmed: { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' },
    queued: { bg: '#EDE9FE', color: '#7C3AED', border: '#DDD6FE' },
    in_progress: { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
    completed: { bg: '#F3F4F6', color: '#6B7280', border: '#E5E7EB' },
    cancelled: { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
  }
  return map[s] || { bg: '#F3F4F6', color: '#6B7280', border: '#E5E7EB' }
}

export default function PatientDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAppointments() }, [])

  const fetchAppointments = async () => {
    try {
      const res = await getMyAppointments()
      setAppointments(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const today = new Date().toISOString().split('T')[0]
  const todayApts = appointments.filter(a => a.date === today)
  const queuedApts = appointments.filter(a => ['queued', 'in_progress'].includes(a.status) && a.date === today)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const vitals = [
    { label: 'Total visits', value: appointments.length, sub: 'all time', icon: Calendar, color: '#0EA5E9' },
    { label: 'Today', value: todayApts.length, sub: todayApts.length === 0 ? 'nothing scheduled' : 'scheduled', icon: Clock, color: '#F59E0B' },
    { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, sub: 'closed out', icon: CheckCircle, color: '#22C55E' },
    { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, sub: 'didn\u2019t happen', icon: XCircle, color: '#EF4444' },
  ]

  const quickLinks = [
    { to: '/patient/doctors', icon: Stethoscope, label: 'Find a doctor', sub: 'Search & book' },
    { to: '/patient/appointments', icon: Calendar, label: 'Appointments', sub: 'All your bookings' },
    { to: '/patient/queue', icon: ListOrdered, label: 'My queue', sub: 'Live token status' },
    { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions', sub: 'Your medicines' },
  ]

  return (
    <DashboardLayout links={patientLinks}>
      <div
        className="min-h-[calc(100vh-4rem)]"
        style={{ fontFamily: "'Inter', sans-serif", background: 'linear-gradient(180deg, #F7FBFA 0%, #FFFFFF 320px)' }}
      >
        <div className="px-8 py-8 animate-fade-in">

          {/* Header */}
          <div className="mb-7">
            <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-1">
              {new Date().toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
              {greeting}, {user?.name?.split(' ')[0] || 'there'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">Here's your health overview for today</p>
          </div>

          {/* Queue alert — kept, this is genuinely useful */}
          {queuedApts.length > 0 && (
            <Link
              to="/patient/queue"
              className="flex items-center justify-between mb-6 p-4 rounded-2xl animate-fade-up hover:shadow-md transition-shadow"
              style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                  <Bell size={18} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">You're in queue today</p>
                  <p className="text-xs text-white/80">
                    Token #{queuedApts[0]?.queueNumber} — {queuedApts[0]?.status === 'in_progress' ? 'Your turn now' : 'Waiting'}
                  </p>
                </div>
              </div>
              <ArrowRight size={18} className="text-white shrink-0" />
            </Link>
          )}

          {/* Vitals — calm, data-forward, one consistent gradient wash */}
          <div
            className="relative rounded-2xl border border-gray-200/70 mb-8 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
            style={{ background: 'linear-gradient(120deg, #F0F9FF 0%, #FFFFFF 45%, #F0FDF4 100%)' }}
          >
            <div className="grid grid-cols-2 md:grid-cols-4">
              {vitals.map((v, i) => (
                <div key={v.label} className={`px-6 py-6 ${i !== 0 ? 'border-l border-gray-100' : ''}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${v.color}15` }}>
                      <v.icon size={13} style={{ color: v.color }} />
                    </div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{v.label}</p>
                  </div>
                  <p className="text-5xl font-bold text-gray-900 leading-none tabular-nums">
                    {loading ? '–' : v.value}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">{v.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group relative flex items-center justify-between rounded-xl p-4 border border-gray-200/70 bg-white hover:shadow-md hover:border-transparent transition-all overflow-hidden"
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #F0F9FF 0%, #FFFFFF 55%, #F0FDF4 100%)' }}
                />
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #E0F2FE, #DCFCE7)' }}>
                    <item.icon size={16} className="text-[#0EA5E9]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.sub}</p>
                  </div>
                </div>
                <ArrowRight size={14} className="relative z-10 text-gray-300 group-hover:text-[#0EA5E9] group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>

          {/* Recent appointments */}
          <div className="bg-white rounded-2xl border border-gray-200/70 overflow-hidden shadow-sm">
            <div
              className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
              style={{ background: 'linear-gradient(90deg, #F0F9FF 0%, #FFFFFF 100%)' }}
            >
              <h2 className="text-base font-bold text-gray-900">Recent appointments</h2>
              <Link to="/patient/appointments" className="text-sm font-medium text-[#0EA5E9] hover:underline flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-14 px-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: 'linear-gradient(135deg, #E0F2FE, #DCFCE7)' }}>
                  <Calendar size={22} className="text-[#0EA5E9]" />
                </div>
                <p className="text-gray-800 text-sm font-semibold mb-1">Nothing on the calendar yet</p>
                <p className="text-gray-400 text-xs mb-5">Find a specialist and book your first visit.</p>
                <Link
                  to="/patient/doctors"
                  className="inline-block text-sm font-semibold text-white px-6 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                  style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                >
                  Find a doctor
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {appointments.slice(0, 5).map(apt => {
                  const s = statusStyle(apt.status)
                  return (
                    <div key={apt._id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/60 transition-colors">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shrink-0"
                          style={{ background: 'linear-gradient(135deg, #E0F2FE, #DCFCE7)' }}
                        >
                          {apt.doctorId?.image
                            ? <img src={apt.doctorId.image} alt="" className="w-full h-full object-cover" />
                            : <span className="text-sm font-bold text-[#0EA5E9]">{apt.doctorId?.name?.charAt(0)}</span>}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{apt.doctorId?.name}</p>
                          <p className="text-xs text-gray-400">{apt.doctorId?.specialization} · {apt.date} {apt.time}</p>
                        </div>
                      </div>
                      <span
                        className="text-xs px-3 py-1 rounded-full font-semibold"
                        style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
                      >
                        {apt.status.replace('_', ' ')}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}