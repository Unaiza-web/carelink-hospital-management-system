import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Stethoscope, Users, Calendar,
  Building2, ListOrdered, CheckCircle, Clock,
  User, RefreshCw, AlertCircle, BarChart3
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

  // Status colors pulled into the emerald/sky/teal/cyan theme —
  // purple/red-heavy defaults removed to match the rest of the app.
  const statusColor = (s) => {
    const map = {
      pending: 'bg-amber-50 text-amber-600 border border-amber-100',
      confirmed: 'bg-sky-50 text-sky-600 border border-sky-100',
      queued: 'bg-teal-50 text-teal-600 border border-teal-100',
      in_progress: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      completed: 'bg-slate-100 text-slate-500 border border-slate-200',
      cancelled: 'bg-rose-50 text-rose-500 border border-rose-100',
    }
    return map[s] || 'bg-slate-50 text-slate-500'
  }

  const todayApts = appointments.filter(a => a.date === today)
  const pendingToday = todayApts.filter(a => a.status === 'pending')
  const activeQueue = todayApts.filter(a => ['queued', 'in_progress', 'completed'].includes(a.status))
  const futureApts = appointments.filter(a => a.date > today && a.status === 'pending')

  // Each stat now carries a full gradient + chip token so the cards read
  // as solid, premium blocks instead of a thin colored border on white.
  const queueStats = [
    { label: 'Pending',     value: pendingToday.length,                                          grad: 'from-amber-50',   chip: 'bg-amber-500 shadow-amber-200',     text: 'text-amber-700',   border: 'border-amber-100 hover:border-amber-300'     },
    { label: 'In Queue',    value: activeQueue.filter(a => a.status === 'queued').length,          grad: 'from-teal-50',    chip: 'bg-teal-500 shadow-teal-200',       text: 'text-teal-700',    border: 'border-teal-100 hover:border-teal-300'       },
    { label: 'In Progress', value: activeQueue.filter(a => a.status === 'in_progress').length,     grad: 'from-sky-50',     chip: 'bg-sky-500 shadow-sky-200',         text: 'text-sky-700',     border: 'border-sky-100 hover:border-sky-300'         },
    { label: 'Completed',   value: activeQueue.filter(a => a.status === 'completed').length,       grad: 'from-emerald-50', chip: 'bg-emerald-500 shadow-emerald-200', text: 'text-emerald-700', border: 'border-emerald-100 hover:border-emerald-300' },
  ]

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-8 animate-fade-in bg-gradient-to-b from-emerald-50/40 via-white to-white min-h-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">
                Live Queue
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Queue Management</h1>
            <p className="text-slate-500 text-sm mt-1.5 font-medium">
              {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button onClick={fetchAppointments}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-sky-500 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold hover:shadow-lg hover:shadow-emerald-200 transition-all self-start md:self-auto">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Info banner */}
       

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
          {queueStats.map(s => (
            <div key={s.label} className={`relative overflow-hidden bg-gradient-to-br ${s.grad} via-white to-white border-2 ${s.border} rounded-2xl p-6 text-center shadow-lg hover:shadow-2xl hover:shadow-slate-300/50 hover:-translate-y-1.5 transition-all duration-300`}>
              <span className={`absolute top-0 left-0 right-0 h-1.5 ${s.chip.split(' ')[0]}`} />
              <div className={`text-4xl font-extrabold ${s.text} tracking-tight`}>{s.value}</div>
              <div className="text-xs text-slate-500 font-bold mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Pending confirmation */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2.5 h-2.5 bg-amber-400 rounded-full"></span>
            <h2 className="text-base font-extrabold text-slate-800">Pending Confirmation — Today</h2>
            {pendingToday.length > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs px-2.5 py-0.5 rounded-full font-bold">
                {pendingToday.length} waiting
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : pendingToday.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center">
              <Clock size={28} className="mx-auto text-slate-200 mb-2" />
              <p className="text-slate-400 text-sm font-medium">No pending appointments for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingToday.map((apt, i) => (
                <div key={apt._id} style={{ animationDelay: `${i * 0.05}s` }}
                  className="animate-fade-up bg-gradient-to-br from-amber-50/60 via-white to-white border-2 border-amber-100 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-sky-500 rounded-xl flex items-center justify-center shadow-md shrink-0">
                        <User size={19} className="text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{apt.patientId?.name}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                          <span className="flex items-center gap-1 font-medium"><Stethoscope size={11} />{apt.doctorId?.name}</span>
                          <span className="flex items-center gap-1 font-medium"><Clock size={11} />{apt.time}</span>
                          <span className="font-bold text-slate-600">PKR {apt.fee}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-3 py-1.5 rounded-full font-bold ${statusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                      <button onClick={() => handleConfirm(apt._id)} disabled={confirming === apt._id}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold hover:shadow-lg hover:shadow-emerald-200 transition-all disabled:opacity-60">
                        <CheckCircle size={13} />
                        {confirming === apt._id ? 'Confirming...' : 'Confirm & Queue'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active queue table */}
        {activeQueue.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 bg-sky-500 rounded-full animate-pulse"></span>
              <h2 className="text-base font-extrabold text-slate-800">Active Queue — Today</h2>
              <span className="bg-sky-100 text-sky-700 text-xs px-2.5 py-0.5 rounded-full font-bold">
                {activeQueue.filter(a => a.status !== 'completed').length} remaining
              </span>
            </div>
            <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-lg">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-emerald-50 to-sky-50">
                  <tr className="text-xs text-slate-500 font-bold">
                    <th className="text-left px-6 py-3">#</th>
                    <th className="text-left px-6 py-3">Patient</th>
                    <th className="text-left px-6 py-3">Doctor</th>
                    <th className="text-left px-6 py-3">Time</th>
                    <th className="text-left px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {activeQueue.map(apt => (
                    <tr key={apt._id} className={`transition-colors ${apt.status === 'in_progress' ? 'bg-sky-50/50' : 'hover:bg-emerald-50/40'}`}>
                      <td className="px-6 py-4">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold ${
                          apt.status === 'in_progress' ? 'bg-sky-500 text-white' :
                          apt.status === 'completed' ? 'bg-slate-100 text-slate-400' : 'bg-teal-100 text-teal-700'
                        }`}>{apt.queueNumber}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-gradient-to-br from-emerald-400 to-sky-500 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-xs font-extrabold text-white">{apt.patientId?.name?.charAt(0)}</span>
                          </div>
                          <span className="text-xs font-bold text-slate-800">{apt.patientId?.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-medium">{apt.doctorId?.name}</td>
                      <td className="px-6 py-4 text-xs text-slate-400 font-medium">{apt.time}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${statusColor(apt.status)}`}>
                          {apt.status === 'in_progress' ? 'With Doctor' : apt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Future appointments */}
        {futureApts.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 bg-slate-300 rounded-full"></span>
              <h2 className="text-base font-extrabold text-slate-800">Upcoming — Future Dates</h2>
              <span className="bg-slate-100 text-slate-500 text-xs px-2.5 py-0.5 rounded-full font-bold">{futureApts.length}</span>
            </div>
            <div className="space-y-3">
              {futureApts.map((apt, i) => (
                <div key={apt._id} style={{ animationDelay: `${i * 0.04}s` }}
                  className="animate-fade-up bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shrink-0">
                        <User size={18} className="text-slate-300" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{apt.patientId?.name}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                          <span className="font-medium">{apt.doctorId?.name}</span>
                          <span className="font-bold text-slate-600">{apt.date}</span>
                          <span className="font-medium">{apt.time}</span>
                          <span className="font-bold text-slate-600">PKR {apt.fee}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-3 py-1.5 rounded-full font-bold ${statusColor(apt.status)}`}>{apt.status}</span>
                      <button onClick={() => handleConfirm(apt._id)} disabled={confirming === apt._id}
                        className="flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold hover:bg-sky-600 transition-colors disabled:opacity-60 shadow-md shadow-sky-200">
                        <CheckCircle size={13} />
                        {confirming === apt._id ? 'Confirming...' : 'Confirm'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && todayApts.length === 0 && futureApts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-slate-100 shadow-sm">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-50 to-sky-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ListOrdered size={28} className="text-slate-300" />
            </div>
            <p className="text-slate-400 text-sm font-medium">No appointments found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}