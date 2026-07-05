import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Calendar, Pill, CalendarDays,
  ListOrdered, Clock, Search, CheckCircle, XCircle, MoreVertical
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'

const doctorLinks = [
  { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doctor/queue', icon: ListOrdered, label: "Today's Queue" },
  { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/doctor/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/doctor/availability', icon: CalendarDays, label: 'Availability' },
]

const TABS = ['all', 'pending', 'confirmed', 'queued', 'in_progress', 'completed', 'cancelled']

const statusStyle = (s) => {
  const map = {
    pending: { bg: '#FEF3C7', color: '#D97706', dot: '#F59E0B', label: 'Pending' },
    confirmed: { bg: '#EFF6FF', color: '#2563EB', dot: '#3B82F6', label: 'Confirmed' },
    queued: { bg: '#EDE9FE', color: '#7C3AED', dot: '#8B5CF6', label: 'Queued' },
    in_progress: { bg: '#DCFCE7', color: '#15803D', dot: '#22C55E', label: 'In Progress' },
    completed: { bg: '#F3F4F6', color: '#6B7280', dot: '#9CA3AF', label: 'Completed' },
    cancelled: { bg: '#FEF2F2', color: '#DC2626', dot: '#EF4444', label: 'Cancelled' },
  }
  return map[s] || { bg: '#F3F4F6', color: '#6B7280', dot: '#9CA3AF', label: s }
}

const avatarPalette = ['#0EA5E9', '#22C55E', '#8B5CF6', '#F59E0B', '#EC4899', '#0891B2']
const avatarColor = (name) => {
  const idx = (name?.charCodeAt(0) || 0) % avatarPalette.length
  return avatarPalette[idx]
}

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => { fetchAppointments() }, [])

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments')
      setAppointments(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const handleStatus = async (id, status) => {
    setUpdatingId(id)
    try {
      await api.put(`/appointments/${id}/status`, { status })
      await fetchAppointments()
    } catch (e) {
      alert(e.response?.data?.message || 'Error updating status')
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = appointments
    .filter(a => filter === 'all' || a.status === filter)
    .filter(a => a.patientId?.name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const summaryStats = [
    { label: 'Total', value: appointments.length, icon: Calendar, cardBg: 'linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 100%)', iconBg: '#BAE6FD', iconColor: '#0369A1' },
    { label: 'Pending', value: appointments.filter(a => a.status === 'pending').length, icon: Clock, cardBg: 'linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)', iconBg: '#FDE68A', iconColor: '#B45309' },
    { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, icon: CheckCircle, cardBg: 'linear-gradient(135deg, #DCFCE7 0%, #F0FDF4 100%)', iconBg: '#BBF7D0', iconColor: '#15803D' },
    { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, icon: XCircle, cardBg: 'linear-gradient(135deg, #FEE2E2 0%, #FEF2F2 100%)', iconBg: '#FECACA', iconColor: '#B91C1C' },
  ]

  return (
    <DashboardLayout links={doctorLinks}>
      <div
        className="min-h-[calc(100vh-4rem)]"
        style={{ fontFamily: "'Inter', sans-serif", background: 'linear-gradient(180deg, #F7FBFA 0%, #FFFFFF 320px)' }}
      >
        <div className="px-8 py-8">

          {/* Header */}
          <div className="flex items-start justify-between flex-wrap gap-4 mb-7">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-1">Schedule</p>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Appointments</h1>
              <p className="text-gray-500 text-sm mt-1">
                <span className="font-semibold text-gray-700">{appointments.length}</span> total appointments
              </p>
            </div>

            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 shadow-sm w-full sm:w-72">
              <Search size={15} className="text-gray-400 shrink-0" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search patient…"
                className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
            {summaryStats.map((s, i) => (
              <div
                key={s.label}
                className="animate-fade-up rounded-2xl p-5"
                style={{ background: s.cardBg, animationDelay: `${i * 0.05}s`, border: '1px solid rgba(255,255,255,0.6)' }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: s.iconBg }}>
                  <s.icon size={18} style={{ color: s.iconColor }} />
                </div>
                <p className="text-3xl font-bold text-gray-900 leading-none tabular-nums">{loading ? '–' : s.value}</p>
                <p className="text-xs font-semibold text-gray-600 mt-2">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {TABS.map(t => {
              const count = t === 'all' ? appointments.length : appointments.filter(a => a.status === t).length
              const active = filter === t
              return (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all"
                  style={
                    active
                      ? { background: 'linear-gradient(135deg, #0EA5E9, #22C55E)', color: '#fff', boxShadow: '0 4px 12px rgba(14,165,233,0.25)' }
                      : { background: '#fff', border: '1px solid #E2E8F0', color: '#64748B' }
                  }
                >
                  {t.replace('_', ' ')}
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                    style={active ? { background: 'rgba(255,255,255,0.25)' } : { background: '#F1F5F9' }}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* List */}
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-2xl animate-pulse bg-gray-100" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-16 text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{ background: 'linear-gradient(135deg, #E0F2FE, #DCFCE7)' }}
              >
                <Calendar size={24} className="text-[#0EA5E9]" />
              </div>
              <p className="text-gray-600 text-sm font-semibold">No appointments found</p>
              <p className="text-gray-400 text-xs mt-1">Try a different filter or search term</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((apt, i) => {
                const s = statusStyle(apt.status)
                const color = avatarColor(apt.patientId?.name)
                return (
                  <div
                    key={apt._id}
                    style={{ animationDelay: `${i * 0.04}s` }}
                    className="animate-fade-up group bg-white rounded-2xl border border-gray-200/70 overflow-hidden hover:shadow-md hover:border-transparent transition-all"
                  >
                    <div className="h-1" style={{ background: s.dot }} />
                    <div className="flex items-center gap-4 p-5 flex-wrap sm:flex-nowrap">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-base font-bold text-white"
                        style={{ background: `linear-gradient(135deg, ${color}, ${color}CC)` }}
                      >
                        {apt.patientId?.name?.charAt(0)?.toUpperCase() || 'P'}
                      </div>

                      <div className="flex-1 min-w-[180px]">
                        <h3 className="text-sm font-bold text-gray-900">{apt.patientId?.name || 'Patient'}</h3>
                        <p className="text-xs text-gray-400">{apt.patientId?.email}</p>
                        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} className="text-gray-400" />
                            {new Date(apt.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={11} className="text-gray-400" />
                            {apt.time}
                          </span>
                          <span className="font-semibold text-[#22C55E]">PKR {apt.fee}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                          style={{ background: s.bg, color: s.color }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
                          {s.label}
                        </span>

                        {apt.status === 'pending' && (
                          <button
                            onClick={() => handleStatus(apt._id, 'confirmed')}
                            disabled={updatingId === apt._id}
                            className="text-xs font-semibold px-3 py-1.5 rounded-xl text-white transition-all hover:shadow-sm disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                          >
                            {updatingId === apt._id ? 'Confirming…' : 'Confirm'}
                          </button>
                        )}

                        {apt.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatus(apt._id, 'completed')}
                            disabled={updatingId === apt._id}
                            className="text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors disabled:opacity-50"
                            style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}
                          >
                            {updatingId === apt._id ? 'Updating…' : 'Mark complete'}
                          </button>
                        )}

                        {['pending', 'confirmed'].includes(apt.status) && (
                          <button
                            onClick={() => handleStatus(apt._id, 'cancelled')}
                            disabled={updatingId === apt._id}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Cancel appointment"
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}