import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Stethoscope, Users, Calendar,
  Building2, ListOrdered, Edit, Trash2, X,
  Save, CheckCircle, AlertTriangle
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'

const adminLinks = [
  { to: '/admin/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/queue',        icon: ListOrdered,     label: 'Queue' },
  { to: '/admin/doctors',      icon: Stethoscope,     label: 'Doctors' },
  { to: '/admin/patients',     icon: Users,           label: 'Patients' },
  { to: '/admin/appointments', icon: Calendar,        label: 'Appointments' },
  { to: '/admin/departments',  icon: Building2,       label: 'Departments' },
]

const STATUSES = ['pending','confirmed','queued','in_progress','completed','cancelled']

const statusStyle = (s) => ({
  pending:     'bg-amber-100 text-amber-800 border border-amber-200',
  confirmed:   'bg-blue-100 text-blue-800 border border-blue-200',
  queued:      'bg-emerald-100 text-emerald-800 border border-emerald-200',
  in_progress: 'bg-teal-100 text-teal-800 border border-teal-200',
  completed:   'bg-slate-100 text-slate-600 border border-slate-200',
  cancelled:   'bg-red-100 text-red-800 border border-red-200',
}[s] || 'bg-slate-100 text-slate-500')

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading]           = useState(true)
  const [filter, setFilter]             = useState('all')
  const [editApt, setEditApt]           = useState(null)
  const [deleteId, setDeleteId]         = useState(null)   // ← delete confirm state
  const [submitting, setSubmitting]     = useState(false)
  const [confirming, setConfirming]     = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await api.get('/appointments')
      setAppointments(res.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  /* ── status quick-change (confirm / complete buttons) ── */
  const handleStatusChange = async (id, status) => {
    setConfirming(id)
    try {
      await api.put(`/appointments/${id}/status`, { status })
      fetchData()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    finally { setConfirming(null) }
  }

  /* ── delete — two-step (click trash → confirm bar → api) ── */
  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.delete(`/appointments/${deleteId}`)
      setDeleteId(null)
      fetchData()
    } catch (e) { alert('Delete failed. Please try again.') }
  }

  /* ── edit modal save ── */
  const handleEditSave = async () => {
    if (!editApt) return
    setSubmitting(true)
    try {
      await api.put(`/appointments/${editApt._id}/status`, { status: editApt.status })
      setEditApt(null)
      fetchData()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    finally { setSubmitting(false) }
  }

  const filtered = filter === 'all'
    ? appointments
    : appointments.filter(a => a.status === filter)

  const deleteTarget = appointments.find(a => a._id === deleteId)

  return (
    <DashboardLayout links={adminLinks}>

      {/* ── Edit modal ── */}
      {editApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl p-7 w-full max-w-md shadow-2xl border border-emerald-100">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-900">Edit appointment</h2>
              <button onClick={() => setEditApt(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-blue-50 border border-slate-100 mb-4">
              <p className="text-xs text-slate-400 font-semibold mb-1">Patient</p>
              <p className="text-sm font-bold text-slate-900">{editApt.patientId?.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{editApt.doctorId?.name} — {editApt.date} {editApt.time}</p>
            </div>

            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Status</label>
            <select
              value={editApt.status}
              onChange={e => setEditApt(p => ({ ...p, status: e.target.value }))}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 transition-all">
              {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>

            <div className="flex gap-3 mt-5">
              <button onClick={handleEditSave} disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white py-2.5 rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all shadow-sm">
                <Save size={14} />
                {submitting ? 'Saving...' : 'Save changes'}
              </button>
              <button onClick={() => setEditApt(null)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-8 min-h-full"
        style={{ background: 'linear-gradient(160deg,#f0fdf9 0%,#eff8ff 55%,#fff 100%)' }}>

        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 bg-green-50 border border-green-100 rounded-full px-3 py-1 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-green-500 to-blue-500" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-green-700">Appointment records</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Manage appointments</h1>
          <p className="text-slate-500 text-sm mt-1">{appointments.length} total appointments</p>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {['all', ...STATUSES].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                filter === f
                  ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-500 hover:border-green-300 hover:text-green-600'
              }`}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Delete confirm bar */}
        {deleteId && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700 font-semibold">
                Delete appointment for <strong>{deleteTarget?.patientId?.name}</strong>? This cannot be undone.
              </p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={() => setDeleteId(null)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleDelete}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors">
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-white/70 rounded-2xl animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-16 text-center">
            <Calendar size={32} className="mx-auto text-slate-200 mb-3" />
            <p className="text-slate-400 text-sm">No appointments found</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full">
              <thead className="border-b border-slate-100"
                style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.05),rgba(14,165,233,0.05))' }}>
                <tr className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <th className="text-left px-5 py-3">Patient</th>
                  <th className="text-left px-5 py-3">Doctor</th>
                  <th className="text-left px-5 py-3">Date & time</th>
                  <th className="text-left px-5 py-3">Fee</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(apt => (
                  <tr key={apt._id}
                    className={`transition-colors hover:bg-green-50/40 ${deleteId === apt._id ? 'bg-red-50/40' : ''}`}>

                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                          {apt.patientId?.name?.charAt(0)}
                        </div>
                        <span className="text-sm font-semibold text-slate-800">{apt.patientId?.name}</span>
                      </div>
                    </td>

                    <td className="px-5 py-3 text-sm text-slate-500">{apt.doctorId?.name}</td>

                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-slate-700">{apt.date}</p>
                      <p className="text-xs text-slate-400">{apt.time}</p>
                    </td>

                    <td className="px-5 py-3 text-sm font-semibold text-slate-700">PKR {apt.fee}</td>

                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${statusStyle(apt.status)}`}>
                        {apt.status.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {apt.status === 'pending' && (
                          <button onClick={() => handleStatusChange(apt._id, 'confirmed')}
                            disabled={confirming === apt._id}
                            className="text-xs px-2.5 py-1.5 rounded-lg font-bold bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:opacity-90 disabled:opacity-60 transition-all flex items-center gap-1">
                            <CheckCircle size={12} />
                            {confirming === apt._id ? '...' : 'Confirm'}
                          </button>
                        )}
                        {apt.status === 'confirmed' && (
                          <button onClick={() => handleStatusChange(apt._id, 'completed')}
                            disabled={confirming === apt._id}
                            className="text-xs px-2.5 py-1.5 rounded-lg font-bold bg-gradient-to-r from-blue-500 to-sky-500 text-white hover:opacity-90 disabled:opacity-60 transition-all flex items-center gap-1">
                            <CheckCircle size={12} />
                            {confirming === apt._id ? '...' : 'Complete'}
                          </button>
                        )}
                        <button onClick={() => setEditApt(apt)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
                          <Edit size={13} />
                        </button>
                        <button onClick={() => setDeleteId(apt._id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-100 transition-colors border border-red-100">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}