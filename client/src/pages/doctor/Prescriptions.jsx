import { useState, useEffect } from 'react'
import { LayoutDashboard, Calendar, Pill, CalendarDays, ListOrdered, Plus, Trash2, FileText, Search } from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'

const doctorLinks = [
  { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doctor/queue', icon: ListOrdered, label: "Today's Queue" },
  { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/doctor/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/doctor/availability', icon: CalendarDays, label: 'Availability' },
]

const inputStyle = "w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none transition-colors border-2 border-sky-100 bg-white focus:border-[#0EA5E9]"
const inputStyleSmall = "rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none transition-colors border-2 border-sky-100 bg-white focus:border-[#0EA5E9]"

const medicineAccent = (i) => i % 2 === 0
  ? 'linear-gradient(120deg, #F0F9FF, #FFFFFF)'
  : 'linear-gradient(120deg, #F0FDF4, #FFFFFF)'

export default function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    patientId: '', appointmentId: '', notes: '',
    medicines: [{ name: '', dosage: '', duration: '', instructions: '' }]
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [presRes, aptRes] = await Promise.all([
        api.get('/prescriptions/doctor'),
        api.get('/appointments')
      ])
      setPrescriptions(presRes.data)
      setAppointments(aptRes.data.filter(a => a.status === 'completed'))
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const handleAppointmentSelect = (e) => {
    const apt = appointments.find(a => a._id === e.target.value)
    if (apt) setForm({ ...form, appointmentId: apt._id, patientId: apt.patientId?._id })
  }

  const addMedicine = () => setForm({ ...form, medicines: [...form.medicines, { name: '', dosage: '', duration: '', instructions: '' }] })
  const removeMedicine = (i) => setForm({ ...form, medicines: form.medicines.filter((_, idx) => idx !== i) })
  const updateMedicine = (i, field, val) => {
    const u = [...form.medicines]; u[i][field] = val; setForm({ ...form, medicines: u })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await api.post('/prescriptions', form)
      setForm({ patientId: '', appointmentId: '', notes: '', medicines: [{ name: '', dosage: '', duration: '', instructions: '' }] })
      setShowForm(false)
      fetchData()
    } catch (e) { setError(e.response?.data?.message || 'Error creating prescription') }
    finally { setSubmitting(false) }
  }

  const filtered = prescriptions.filter(p =>
    p.patientId?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout links={doctorLinks}>
      <div
        className="min-h-[calc(100vh-4rem)]"
        style={{ fontFamily: "'Inter', sans-serif", background: 'linear-gradient(160deg, #ECFEFF 0%, #F0FDF4 40%, #EFF6FF 100%)' }}
      >
        <div className="px-8 py-8">

          {/* Header */}
          <div
            className="relative overflow-hidden flex items-center justify-between flex-wrap gap-4 mb-7 rounded-3xl p-6"
            style={{ background: 'linear-gradient(120deg, #0EA5E9 0%, #06B6D4 45%, #22C55E 100%)', boxShadow: '0 10px 30px rgba(14,165,233,0.25)' }}
          >
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'radial-gradient(circle at 15% 30%, white 1.5px, transparent 1.5px), radial-gradient(circle at 85% 70%, white 1.5px, transparent 1.5px)',
                backgroundSize: '36px 36px'
              }}
            />
            <div className="relative z-10">
              <p className="text-xs font-semibold tracking-widest uppercase text-white/70 mb-1">Records</p>
              <h1 className="text-3xl font-bold text-white tracking-tight">Prescriptions</h1>
              <p className="text-white/80 text-sm mt-1">
                <span className="font-semibold">{prescriptions.length}</span> prescriptions created
              </p>
            </div>
            <button
              onClick={() => { setShowForm(!showForm); setError('') }}
              className="relative z-10 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:bg-white/30"
              style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.35)' }}
            >
              <Plus size={16} />
              {showForm ? 'Cancel' : 'New prescription'}
            </button>
          </div>

          {/* New prescription form */}
          {showForm && (
            <div className="rounded-2xl p-6 mb-6 bg-white shadow-md border border-gray-100 animate-fade-up">
              <h2
                className="text-sm font-bold text-gray-900 mb-5 pb-3 -mx-6 -mt-6 px-6 pt-6 rounded-t-2xl border-b border-gray-100"
                style={{ background: 'linear-gradient(90deg, #E0F2FE, transparent)' }}
              >
                Create prescription
              </h2>

              {error && (
                <div className="bg-red-50 text-red-500 text-xs px-4 py-3 rounded-xl mb-4 border border-red-100">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Select completed appointment</label>
                  <select onChange={handleAppointmentSelect} required className={inputStyle}>
                    <option value="">Choose appointment</option>
                    {appointments.map(apt => (
                      <option key={apt._id} value={apt._id}>{apt.patientId?.name} — {apt.date} {apt.time}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold text-gray-700">Medicines</label>
                    <button
                      type="button"
                      onClick={addMedicine}
                      className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-white transition-all hover:shadow-md"
                      style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                    >
                      <Plus size={12} /> Add medicine
                    </button>
                  </div>
                  <div className="space-y-3">
                    {form.medicines.map((med, i) => (
                      <div key={i} className="rounded-xl p-4 relative" style={{ background: medicineAccent(i) }}>
                        {form.medicines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMedicine(i)}
                            className="absolute top-3 right-3 text-gray-300 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                          <input type="text" value={med.name} onChange={e => updateMedicine(i, 'name', e.target.value)} placeholder="Medicine name" required className={inputStyleSmall} />
                          <input type="text" value={med.dosage} onChange={e => updateMedicine(i, 'dosage', e.target.value)} placeholder="Dosage" className={inputStyleSmall} />
                          <input type="text" value={med.duration} onChange={e => updateMedicine(i, 'duration', e.target.value)} placeholder="Duration" className={inputStyleSmall} />
                          <input type="text" value={med.instructions} onChange={e => updateMedicine(i, 'instructions', e.target.value)} placeholder="Instructions" className={inputStyleSmall} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Doctor notes</label>
                  <textarea
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    placeholder="Additional notes…"
                    rows={2}
                    className={`${inputStyle} resize-none`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full text-white py-3 rounded-xl text-sm font-bold transition-all hover:shadow-lg disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)', boxShadow: '0 6px 16px rgba(14,165,233,0.3)' }}
                >
                  {submitting ? 'Creating…' : 'Create prescription'}
                </button>
              </form>
            </div>
          )}

          {/* Search */}
          {prescriptions.length > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 shadow-sm w-full sm:w-72 mb-5">
              <Search size={15} className="text-gray-400 shrink-0" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by patient name…"
                className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent"
              />
            </div>
          )}

          {/* List */}
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="rounded-2xl p-16 text-center"
              style={{ background: 'linear-gradient(120deg, #F0F9FF, #F0FDF4)', border: '2px dashed #BAE6FD' }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm"
                style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
              >
                <FileText size={24} className="text-white" />
              </div>
              <p className="text-gray-700 text-sm font-semibold">
                {prescriptions.length === 0 ? 'No prescriptions yet' : 'No prescriptions match your search'}
              </p>
              {prescriptions.length === 0 && (
                <p className="text-gray-400 text-xs mt-1">Create one from a completed appointment</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((pres, i) => (
                <div
                  key={pres._id}
                  style={{ animationDelay: `${i * 0.05}s` }}
                  className="animate-fade-up bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                      >
                        {pres.patientId?.name?.charAt(0)?.toUpperCase() || 'P'}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">{pres.patientId?.name}</h3>
                        <p className="text-xs text-gray-500">{pres.patientId?.email}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(pres.date).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <span
                      className="text-xs px-3 py-1.5 rounded-full font-semibold shrink-0"
                      style={{ background: '#DCFCE7', color: '#15803D' }}
                    >
                      {pres.medicines?.length} medicine{pres.medicines?.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  {pres.notes && (
                    <p className="text-xs text-gray-500 mb-3 italic">"{pres.notes}"</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {pres.medicines?.map((med, mi) => (
                      <div
                        key={mi}
                        className="flex items-center gap-2 text-xs text-gray-700 px-3 py-2 rounded-lg"
                        style={{ background: medicineAccent(mi) }}
                      >
                        <Pill size={12} className="text-[#0EA5E9] shrink-0" />
                        <span className="font-semibold">{med.name}</span>
                        {med.dosage && <span className="text-gray-400">— {med.dosage}</span>}
                        {med.duration && <span className="text-gray-400">for {med.duration}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}