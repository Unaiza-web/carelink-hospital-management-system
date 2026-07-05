import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Stethoscope, Users, Calendar,
  Building2, ListOrdered, Search, User, Trash2,
  Edit, Eye, X, Save, BarChart3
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

export default function AdminPatients() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' })
  const [saving, setSaving] = useState(false)
  const [viewHistory, setViewHistory] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/appointments')
      setAppointments(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const patients = Object.values(
    appointments.reduce((acc, apt) => {
      if (apt.patientId?._id && !acc[apt.patientId._id]) {
        acc[apt.patientId._id] = { ...apt.patientId, total: 0, completed: 0, last: apt.date }
      }
      if (apt.patientId?._id) {
        acc[apt.patientId._id].total++
        if (apt.status === 'completed') acc[apt.patientId._id].completed++
        if (apt.date > acc[apt.patientId._id].last) acc[apt.patientId._id].last = apt.date
      }
      return acc
    }, {})
  )

  const filtered = patients.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search)
  )

  const getPatientAppointments = (patientId) => appointments.filter(a => a.patientId?._id === patientId)

  const handleEdit = (patient) => {
    setSelectedPatient(patient)
    setEditForm({ name: patient.name || '', email: patient.email || '', phone: patient.phone || '' })
    setEditMode(true)
  }

  const handleSaveEdit = async () => {
    setSaving(true)
    try {
      await api.put(`/auth/admin/patient/${selectedPatient._id}`, editForm)
      fetchData()
      setEditMode(false)
      setSelectedPatient(null)
    } catch (e) {
      alert(e.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (patientId) => {
    if (!window.confirm('Delete this patient? This will also cancel their appointments.')) return
    try {
      await api.delete(`/auth/admin/patient/${patientId}`)
      fetchData()
    } catch (e) {
      alert(e.response?.data?.message || 'Delete failed')
    }
  }

  // Status colors kept inside the emerald/sky/teal/cyan theme —
  // same palette used across Dashboard and Queue for consistency.
  const statusColor = (s) => {
    const bgMap = {
      pending: 'bg-amber-100', confirmed: 'bg-sky-100',
      queued: 'bg-teal-100', in_progress: 'bg-emerald-100',
      completed: 'bg-slate-100', cancelled: 'bg-rose-100',
    }
    const textMap = {
      pending: 'text-amber-700', confirmed: 'text-sky-700',
      queued: 'text-teal-700', in_progress: 'text-emerald-700',
      completed: 'text-slate-500', cancelled: 'text-rose-700',
    }
    return `${bgMap[s] || 'bg-slate-100'} ${textMap[s] || 'text-slate-500'}`
  }

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-8 animate-fade-in bg-gradient-to-b from-emerald-50/40 via-white to-white min-h-full">

        {/* Edit Modal */}
        {editMode && selectedPatient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-fade-up border-2 border-emerald-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-extrabold text-slate-900">Edit Patient</h2>
                <button onClick={() => setEditMode(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { key: 'name', label: 'Full Name', type: 'text' },
                  { key: 'email', label: 'Email', type: 'email' },
                  { key: 'phone', label: 'Phone', type: 'text' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wide">{f.label}</label>
                    <input type={f.type} value={editForm[f.key]}
                      onChange={e => setEditForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-400 transition-colors" />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveEdit} disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-sky-500 text-white py-3 rounded-xl text-sm font-extrabold hover:shadow-lg hover:shadow-emerald-200 disabled:opacity-60 transition-all">
                  <Save size={15} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => setEditMode(false)}
                  className="px-5 py-3 rounded-xl text-sm font-bold border-2 border-slate-100 text-slate-600 hover:border-slate-200 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* History Modal */}
        {viewHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-fade-up max-h-[80vh] overflow-y-auto border-2 border-sky-100">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{viewHistory.name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5 font-medium">Appointment History</p>
                </div>
                <button onClick={() => setViewHistory(null)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-3">
                {getPatientAppointments(viewHistory._id).length === 0 ? (
                  <p className="text-center text-slate-400 text-sm py-8">No appointments found</p>
                ) : (
                  getPatientAppointments(viewHistory._id).map(apt => (
                    <div key={apt._id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{apt.doctorId?.name}</p>
                        <p className="text-xs text-slate-400 font-medium">{apt.date} — {apt.time}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${statusColor(apt.status)}`}>
                          {apt.status}
                        </span>
                        <p className="text-xs text-slate-400 mt-1 font-medium">PKR {apt.fee}</p>
                      </div>
                    </div>
                  ))
                )}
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
                Patient Records
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Manage Patients</h1>
            <p className="text-slate-500 text-sm mt-1.5 font-medium">{patients.length} registered patients</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search by name, email or phone..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full border-2 border-slate-100 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-emerald-400 transition-colors bg-white shadow-md" />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center">
            <User size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-slate-400 text-sm font-medium">No patients found</p>
          </div>
        ) : (
          <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-lg">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-emerald-50 to-sky-50">
                <tr className="text-xs text-slate-500 font-bold">
                  <th className="text-left px-6 py-3">Patient</th>
                  <th className="text-left px-6 py-3">Email</th>
                  <th className="text-left px-6 py-3">Phone</th>
                  <th className="text-left px-6 py-3">Appointments</th>
                  <th className="text-left px-6 py-3">Last Visit</th>
                  <th className="text-left px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((p, i) => (
                  <tr key={i} className="hover:bg-emerald-50/40 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center shrink-0 bg-gradient-to-br from-emerald-400 to-sky-500 shadow-sm">
                          {p.profileImage
                            ? <img src={p.profileImage} alt={p.name} className="w-full h-full object-cover" />
                            : <span className="text-xs font-extrabold text-white">{p.name?.charAt(0)}</span>
                          }
                        </div>
                        <span className="text-xs font-bold text-slate-800">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-500 font-medium">{p.email}</td>
                    <td className="px-6 py-3 text-xs text-slate-500 font-medium">{p.phone || '—'}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-sky-100 text-sky-700">
                          {p.total} total
                        </span>
                        <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-700">
                          {p.completed} done
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-400 font-medium">{p.last || '—'}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setViewHistory(p)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors bg-sky-100 hover:bg-sky-200">
                          <Eye size={14} className="text-sky-700" />
                        </button>
                        <button onClick={() => handleEdit(p)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors bg-emerald-100 hover:bg-emerald-200">
                          <Edit size={14} className="text-emerald-700" />
                        </button>
                        <button onClick={() => handleDelete(p._id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors bg-rose-100 hover:bg-rose-200">
                          <Trash2 size={14} className="text-rose-600" />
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