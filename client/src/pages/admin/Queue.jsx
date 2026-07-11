import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Stethoscope, Users, Calendar,
  Building2, ListOrdered, CheckCircle, Clock,
  User, RefreshCw, CalendarClock
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { connectSocket, joinRoom } from '../../services/socketService'
import api from '../../services/api'

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/queue', icon: ListOrdered, label: 'Queue' },
  { to: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
  { to: '/admin/patients', icon: Users, label: 'Patients' },
  { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/admin/departments', icon: Building2, label: 'Departments' },
]

const getToday = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// Single source of truth for status styling — used on badges everywhere
// so "pending" always looks like "pending" no matter which list it's in.
const STATUS_STYLES = {
  pending:     { badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',   dot: 'bg-amber-500' },
  confirmed:   { badge: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',         dot: 'bg-sky-500' },
  queued:      { badge: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200',      dot: 'bg-teal-500' },
  in_progress: { badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200', dot: 'bg-indigo-500' },
  completed:   { badge: 'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200',  dot: 'bg-slate-400' },
  cancelled:   { badge: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200',      dot: 'bg-rose-500' },
}
const statusStyle = (s) => STATUS_STYLES[s] || { badge: 'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200', dot: 'bg-slate-400' }
const statusLabel = (s) => s === 'in_progress' ? 'With doctor' : s.charAt(0).toUpperCase() + s.slice(1)

function StatusBadge({ status }) {
  const st = statusStyle(status)
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${st.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
      {statusLabel(status)}
    </span>
  )
}

function Avatar({ name }) {
  return (
    <div className="w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center shrink-0">
      <span className="text-sm font-semibold text-white">{name?.charAt(0)?.toUpperCase() || <User size={16} />}</span>
    </div>
  )
}

export default function AdminQueue() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(null)
  const today = getToday()

  useEffect(() => {
    fetchAppointments()
    const socket = connectSocket()
    joinRoom('admin_room')
    socket.on('queue_updated', () => fetchAppointments())
    return () => socket.off('queue_updated')
  }, [])

  const fetchAppointments = async () => {
    setLoading(true)
    try {
      const res = await api.get('/appointments')
      setAppointments(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const handleConfirm = async (id) => {
    setConfirming(id)
    try {
      await api.put(`/queue/${id}/confirm`)
      fetchAppointments()
    } catch (e) { alert(e.response?.data?.message || 'Error confirming') }
    finally { setConfirming(null) }
  }

  const todayApts = appointments.filter(a => a.date === today)
  const pendingToday = todayApts.filter(a => a.status === 'pending')
  const activeQueue = todayApts.filter(a => ['queued', 'in_progress', 'completed'].includes(a.status))
  const futureApts = appointments.filter(a => a.date > today && a.status === 'pending')

  const queueStats = [
    { label: 'Pending',     value: pendingToday.length,                                      icon: Clock,       accent: 'bg-amber-100 text-amber-700' },
    { label: 'In queue',    value: activeQueue.filter(a => a.status === 'queued').length,      icon: ListOrdered, accent: 'bg-teal-100 text-teal-700' },
    { label: 'With doctor', value: activeQueue.filter(a => a.status === 'in_progress').length, icon: Stethoscope, accent: 'bg-indigo-100 text-indigo-700' },
    { label: 'Completed',   value: activeQueue.filter(a => a.status === 'completed').length,   icon: CheckCircle, accent: 'bg-emerald-100 text-emerald-700' },
  ]

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-6 md:p-8 bg-gradient-to-br from-sky-50 via-white to-emerald-50 min-h-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-teal-700 mb-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide">Live queue</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Queue management</h1>
            <p className="text-sm text-slate-500 mt-1">
              {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button onClick={fetchAppointments}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-sky-500 to-emerald-500 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-emerald-200 transition-all self-start md:self-auto">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {queueStats.map(s => (
            <div key={s.label} className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm">
              <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${s.accent}`}>
                <s.icon size={19} />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 leading-none">{s.value}</div>
                <div className="text-xs text-slate-500 font-medium mt-1.5">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Pending confirmation */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Pending confirmation — today</h2>
            {pendingToday.length > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                {pendingToday.length}
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => <div key={i} className="h-20 bg-white border border-slate-200 rounded-xl animate-pulse" />)}
            </div>
          ) : pendingToday.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
              <Clock size={24} className="mx-auto text-slate-300 mb-2" />
              <p className="text-slate-400 text-sm">No pending appointments for today</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingToday.map((apt) => (
                <div key={apt._id}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <Avatar name={apt.patientId?.name} />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{apt.patientId?.name}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                          <span className="flex items-center gap-1"><Stethoscope size={12} />{apt.doctorId?.name}</span>
                          <span className="flex items-center gap-1"><Clock size={12} />{apt.time}</span>
                          <span className="font-semibold text-slate-700">PKR {apt.fee}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pl-[52px] sm:pl-0">
                      <StatusBadge status={apt.status} />
                      <button onClick={() => handleConfirm(apt._id)} disabled={confirming === apt._id}
                        className="flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-60 whitespace-nowrap">
                        <CheckCircle size={13} />
                        {confirming === apt._id ? 'Confirming…' : 'Confirm & queue'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active queue table */}
        {activeQueue.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Active queue — today</h2>
              <span className="bg-sky-100 text-sky-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                {activeQueue.filter(a => a.status !== 'completed').length} remaining
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
                    <th className="text-left px-5 py-3 w-16">#</th>
                    <th className="text-left px-5 py-3">Patient</th>
                    <th className="text-left px-5 py-3">Doctor</th>
                    <th className="text-left px-5 py-3">Time</th>
                    <th className="text-left px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeQueue.map(apt => (
                    <tr key={apt._id} className={apt.status === 'in_progress' ? 'bg-indigo-50/40' : 'hover:bg-slate-50'}>
                      <td className="px-5 py-3.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                          apt.status === 'in_progress' ? 'bg-indigo-600 text-white' :
                          apt.status === 'completed' ? 'bg-slate-100 text-slate-400' : 'bg-teal-100 text-teal-700'
                        }`}>{apt.queueNumber}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-teal-600 flex items-center justify-center shrink-0">
                            <span className="text-[11px] font-semibold text-white">{apt.patientId?.name?.charAt(0)}</span>
                          </div>
                          <span className="text-sm font-semibold text-slate-800">{apt.patientId?.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-600">{apt.doctorId?.name}</td>
                      <td className="px-5 py-3.5 text-sm text-slate-500">{apt.time}</td>
                      <td className="px-5 py-3.5"><StatusBadge status={apt.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Future appointments */}
        {futureApts.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Upcoming — future dates</h2>
              <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-semibold">{futureApts.length}</span>
            </div>
            <div className="space-y-2.5">
              {futureApts.map((apt) => (
                <div key={apt._id}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                        <CalendarClock size={17} className="text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{apt.patientId?.name}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                          <span>{apt.doctorId?.name}</span>
                          <span className="font-semibold text-slate-700">{apt.date}</span>
                          <span>{apt.time}</span>
                          <span className="font-semibold text-slate-700">PKR {apt.fee}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pl-[52px] sm:pl-0">
                      <StatusBadge status={apt.status} />
                      <button onClick={() => handleConfirm(apt._id)} disabled={confirming === apt._id}
                        className="flex items-center gap-1.5 bg-sky-600 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-sky-700 transition-colors disabled:opacity-60 whitespace-nowrap">
                        <CheckCircle size={13} />
                        {confirming === apt._id ? 'Confirming…' : 'Confirm'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {!loading && todayApts.length === 0 && futureApts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ListOrdered size={24} className="text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm font-medium">No appointments found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}