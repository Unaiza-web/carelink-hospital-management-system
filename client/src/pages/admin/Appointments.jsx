import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Stethoscope, Users, Calendar,
  Building2, ListOrdered, CheckCircle, XCircle,
  Plus, Edit, Trash2, X, Save, BarChart3
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/queue', icon: ListOrdered, label: 'Queue' },
  { to: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
  { to: '/admin/patients', icon: Users, label: 'Patients' },
  { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/admin/departments', icon: Building2, label: 'Departments' },
]

const STATUSES = ['pending', 'confirmed', 'queued', 'in_progress', 'completed', 'cancelled']

const emptyForm = { patientName: '', patientEmail: '', doctorId: '', date: '', time: '', fee: '', notes: '' }

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editApt, setEditApt] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [confirming, setConfirming] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [aptRes, drRes] = await Promise.all([api.get('/appointments'), api.get('/doctors')])
      setAppointments(aptRes.data)
      setDoctors(drRes.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const handleStatusChange = async (id, status) => {
    setConfirming(id)
    try {
      await api.put(`/appointments/${id}/status`, { status })
      fetchData()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    finally { setConfirming(null) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return
    try {
      await api.delete(`/appointments/${id}`)
      fetchData()
    } catch (e) { alert('Delete failed') }
  }

  const handleEditStatus = async () => {
    if (!editApt) return
    setSubmitting(true)
    try {
      await api.put(`/appointments/${editApt._id}/status`, { status: editApt.status })
      setEditApt(null)
      fetchData()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    finally { setSubmitting(false) }
  }

  // Status colors kept inside the emerald/sky/teal/cyan theme —
  // matches Dashboard, Queue, and Patients for a consistent admin panel.
  const statusStyle = (s) => {
    const map = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700' },
      confirmed: { bg: 'bg-sky-100', text: 'text-sky-700' },
      queued: { bg: 'bg-teal-100', text: 'text-teal-700' },
      in_progress: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
      completed: { bg: 'bg-slate-100', text: 'text-slate-500' },
      cancelled: { bg: 'bg-rose-100', text: 'text-rose-700' },
    }
    return map[s] || { bg: 'bg-slate-100', text: 'text-slate-500' }
  }

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter)
  const today = new Date().toISOString().split('T')[0]

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-8 animate-fade-in bg-gradient-to-b from-emerald-50/40 via-white to-white min-h-full">

        {/* Edit Modal */}
        {editApt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-fade-up border-2 border-emerald-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-extrabold text-slate-900">Edit Appointment</h2>
                <button onClick={() => setEditApt(null)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-sky-50 border border-slate-100">
                  <p className="text-xs text-slate-500 mb-1 font-semibold">Patient</p>
                  <p className="text-sm font-extrabold text-slate-900">{editApt.patientId?.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5 font-medium">{editApt.doctorId?.name} — {editApt.date} {editApt.time}</p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">Status</label>
                  <select value={editApt.status}
                    onChange={e => setEditApt(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-400 transition-colors">
                    {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={handleEditStatus} disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-sky-500 text-white py-3 rounded-xl text-sm font-extrabold hover:shadow-lg hover:shadow-emerald-200 disabled:opacity-60 transition-all">
                  <Save size={15} />
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => setEditApt(null)}
                  className="px-5 py-3 rounded-xl text-sm font-bold border-2 border-slate-100 text-slate-600 hover:border-slate-200 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">
                Appointment Records
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Manage Appointments</h1>
            <p className="text-slate-500 text-sm mt-1.5 font-medium">{appointments.length} total appointments</p>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', ...STATUSES].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                filter === f
                  ? 'text-white shadow-md shadow-emerald-200 bg-gradient-to-r from-emerald-500 to-sky-500'
                  : 'bg-white border-2 border-slate-100 text-slate-500 hover:border-emerald-300 hover:text-emerald-600'
              }`}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-slate-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center">
            <Calendar size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-slate-400 text-sm font-medium">No appointments found</p>
          </div>
        ) : (
          <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-lg">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-emerald-50 to-sky-50">
                <tr className="text-xs text-slate-500 font-bold">
                  <th className="text-left px-5 py-3">Patient</th>
                  <th className="text-left px-5 py-3">Doctor</th>
                  <th className="text-left px-5 py-3">Date & Time</th>
                  <th className="text-left px-5 py-3">Fee</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(apt => {
                  const s = statusStyle(apt.status)
                  return (
                    <tr key={apt._id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="px-5 py-3 text-xs font-bold text-slate-800">{apt.patientId?.name}</td>
                      <td className="px-5 py-3 text-xs text-slate-500 font-medium">{apt.doctorId?.name}</td>
                      <td className="px-5 py-3 text-xs text-slate-400 font-medium">{apt.date} — {apt.time}</td>
                      <td className="px-5 py-3 text-xs font-bold text-slate-700">PKR {apt.fee}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${s.bg} ${s.text}`}>
                          {apt.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          {apt.status === 'pending' && (
                            <button onClick={() => handleStatusChange(apt._id, 'confirmed')}
                              disabled={confirming === apt._id}
                              className="text-xs px-2.5 py-1 rounded-lg font-bold bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors disabled:opacity-60">
                              Confirm
                            </button>
                          )}
                          {apt.status === 'confirmed' && (
                            <button onClick={() => handleStatusChange(apt._id, 'completed')}
                              disabled={confirming === apt._id}
                              className="text-xs px-2.5 py-1 rounded-lg font-bold bg-sky-100 text-sky-700 hover:bg-sky-200 transition-colors disabled:opacity-60">
                              Complete
                            </button>
                          )}
                          <button onClick={() => setEditApt(apt)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center bg-teal-100 hover:bg-teal-200 transition-colors">
                            <Edit size={12} className="text-teal-700" />
                          </button>
                          <button onClick={() => handleDelete(apt._id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center bg-rose-100 hover:bg-rose-200 transition-colors">
                            <Trash2 size={12} className="text-rose-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}