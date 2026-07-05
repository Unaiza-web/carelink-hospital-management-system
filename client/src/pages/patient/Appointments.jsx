import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, Pill, User,
  ListOrdered, Clock, ArrowRight, Plus, Filter
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { getMyAppointments, cancelAppointment } from '../../services/appointmentService'

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/queue', icon: ListOrdered, label: 'My Queue' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/patient/profile', icon: User, label: 'Profile' },
]

const statusStyle = (s) => {
  const map = {
    pending: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: 'rgba(245,158,11,0.2)', label: 'Pending' },
    confirmed: { bg: 'rgba(14,165,233,0.1)', color: '#0EA5E9', border: 'rgba(14,165,233,0.2)', label: 'Confirmed' },
    queued: { bg: 'rgba(99,102,241,0.1)', color: '#6366f1', border: 'rgba(99,102,241,0.2)', label: 'Queued' },
    in_progress: { bg: 'rgba(34,197,94,0.1)', color: '#22C55E', border: 'rgba(34,197,94,0.2)', label: 'In Progress' },
    completed: { bg: 'rgba(156,163,175,0.1)', color: '#9ca3af', border: 'rgba(156,163,175,0.2)', label: 'Completed' },
    cancelled: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'rgba(239,68,68,0.2)', label: 'Cancelled' },
  }
  return map[s] || { bg: '#f3f4f6', color: '#6b7280', border: '#e5e7eb', label: s }
}

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'queued', label: 'Queued' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchAppointments() }, [])

  const fetchAppointments = async () => {
    try {
      const res = await getMyAppointments()
      setAppointments(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return
    try {
      await cancelAppointment(id)
      fetchAppointments()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
  }

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter)

  return (
    <DashboardLayout links={patientLinks}>
      <div className="p-8 animate-fade-in">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>
            <p className="text-gray-500 text-sm mt-1">{appointments.length} total appointments</p>
          </div>
          <Link
  to="/patient/doctors"
  className="flex items-center gap-2 text-sm font-bold text-white px-5 py-2.5 rounded-xl shadow-lg hover:opacity-90 transition-opacity"
  style={{
    background: "linear-gradient(135deg,#0EA5E9,#22C55E)",
    boxShadow: "0 6px 16px rgba(14,165,233,.3)"
  }}
>
  <Plus size={16} />
  Book New
</Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Upcoming', value: appointments.filter(a => ['pending','confirmed','queued'].includes(a.status)).length, color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)', border: 'rgba(14,165,233,0.15)' },
            { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, color: '#22C55E', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.15)' },
            { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.15)' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl p-4 text-center"
              style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <div className="text-2xl font-bold mb-0.5" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-gray-500 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key)}
              className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={filter === tab.key ? {
                background: 'linear-gradient(135deg, #0EA5E9, #22C55E)',
                color: 'white',
                boxShadow: '0 4px 12px rgba(14,165,233,0.25)'
              } : {
                background: 'rgba(255,255,255,0.85)',
                border: '1px solid rgba(14,165,233,0.12)',
                color: '#6b7280'
              }}>
              {tab.label}
              <span className="ml-1.5 opacity-60">
                {tab.key === 'all' ? appointments.length : appointments.filter(a => a.status === tab.key).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ background: 'rgba(14,165,233,0.05)' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl p-16 text-center"
            style={{ background: 'rgba(255,255,255,0.85)', border: '2px dashed rgba(14,165,233,0.12)' }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(34,197,94,0.08))' }}>
              <Calendar size={24} className="text-[#0EA5E9]" />
            </div>
            <p className="text-gray-500 text-sm font-semibold">No appointments found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((apt, i) => {
              const s = statusStyle(apt.status)
              return (
                <div key={apt._id}
                  className="rounded-2xl overflow-hidden shadow-sm animate-fade-up"
                  style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(14,165,233,0.08)', backdropFilter: 'blur(8px)', animationDelay: `${i * 0.04}s` }}>
                  <div className="h-1" style={{ background: s.color }} />
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0"
                          style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(34,197,94,0.1))' }}>
                          {apt.doctorId?.image
                            ? <img src={apt.doctorId.image} alt="" className="w-full h-full object-cover" />
                            : <span className="text-base font-bold text-[#0EA5E9]">{apt.doctorId?.name?.charAt(0)}</span>
                          }
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-gray-900">{apt.doctorId?.name}</h3>
                          <p className="text-xs font-medium mt-0.5" style={{ color: '#0EA5E9' }}>{apt.doctorId?.specialization}</p>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><Calendar size={11} />{apt.date}</span>
                            <span className="flex items-center gap-1"><Clock size={11} />{apt.time}</span>
                            <span className="font-semibold text-gray-600">PKR {apt.fee}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-xs px-3 py-1 rounded-full font-semibold"
                          style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
                          {s.label}
                        </span>
                        {['pending', 'confirmed'].includes(apt.status) && (
                          <button onClick={() => handleCancel(apt._id)}
                            className="text-xs font-medium transition-colors hover:opacity-80"
                            style={{ color: '#ef4444' }}>
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                    {apt.notes && (
                      <p className="text-xs text-gray-400 mt-3 pt-3" style={{ borderTop: '1px solid rgba(14,165,233,0.06)' }}>
                        {apt.notes}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}