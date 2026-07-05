import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Calendar, Pill, CalendarDays, ListOrdered,
  ChevronRight, Clock, CheckCircle, Stethoscope,
  Plus, Trash2, Save, Phone, Mail, FlaskConical, AlertCircle, Play
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { connectSocket, joinRoom } from '../../services/socketService'
import api from '../../services/api'

const doctorLinks = [
  { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doctor/queue', icon: ListOrdered, label: "Today's Queue" },
  { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/doctor/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/doctor/availability', icon: CalendarDays, label: 'Availability' },
]

const getCurrentTime = () => {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

const inputStyle = "w-full rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none transition-colors border-2 border-sky-100 bg-white focus:border-[#0EA5E9]"
const inputStyleSmall = "rounded-lg px-3 py-2 text-xs text-gray-800 focus:outline-none transition-colors border-2 border-sky-100 bg-white focus:border-[#0EA5E9]"

export default function DoctorQueue() {
  const { user } = useAuth()
  const [doctorId, setDoctorId] = useState(null)
  const [doctorInfo, setDoctorInfo] = useState(null)
  const [queue, setQueue] = useState([])
  const [currentPatient, setCurrentPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [isWorkingHours, setIsWorkingHours] = useState(true)
  const [workingMsg, setWorkingMsg] = useState('')
  const [selectingPatient, setSelectingPatient] = useState(false)  // NEW

  const [record, setRecord] = useState({
    diagnosis: '', doctorNotes: '', labTests: '',
    medicines: [{ name: '', dosage: '', duration: '', instructions: '' }]
  })

  const checkWorkingHours = useCallback((doctor) => {
    if (!doctor?.availability) return true
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    const currentTime = getCurrentTime()
    const todayAvail = doctor.availability.find(a => a.day === today && a.isAvailable)
    if (!todayAvail) { setIsWorkingHours(false); setWorkingMsg(`Today (${today}) is a day off`); return false }
    if (currentTime < todayAvail.startTime) { setIsWorkingHours(false); setWorkingMsg(`Clinic opens at ${todayAvail.startTime}`); return false }
    if (currentTime > todayAvail.endTime) { setIsWorkingHours(false); setWorkingMsg(`Clinic hours ended at ${todayAvail.endTime}`); return false }
    setIsWorkingHours(true); setWorkingMsg(''); return true
  }, [])

  useEffect(() => { initDoctor() }, [])

  useEffect(() => {
    if (doctorInfo && doctorId) {
      const interval = setInterval(() => {
        checkWorkingHours(doctorInfo)
        fetchQueue(doctorId)
      }, 60000)
      return () => clearInterval(interval)
    }
  }, [doctorInfo, doctorId, checkWorkingHours])

  const initDoctor = async () => {
    try {
      const res = await api.get('/doctors')
      const myDoc = res.data.find(d => d.userId === user?._id || d.userId?._id === user?._id)
      if (myDoc) {
        setDoctorId(myDoc._id)
        setDoctorInfo(myDoc)
        checkWorkingHours(myDoc)
        await fetchQueue(myDoc._id)
        const socket = connectSocket()
        joinRoom(`doctor_${myDoc._id}`)
        socket.on('queue_updated', (data) => {
          fetchQueue(myDoc._id)
          if (data.type === 'NEXT_PATIENT' && data.currentPatient) { setCurrentPatient(data.currentPatient); resetRecord(data.currentPatient) }
          if (data.type === 'QUEUE_EMPTY') setCurrentPatient(null)
        })
      }
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const fetchQueue = async (docId) => {
    try {
      const res = await api.get(`/queue/${docId}`)
      const q = res.data
      const currentTime = getCurrentTime()
      const validQueue = q.filter(apt => apt.status === 'completed' || apt.status === 'in_progress' || apt.time >= currentTime)
      setQueue(validQueue)
      const inProgress = validQueue.find(a => a.status === 'in_progress')
      if (inProgress) { setCurrentPatient(inProgress); resetRecord(inProgress) }
    } catch (e) { console.log(e) }
  }

  const resetRecord = (apt) => {
    setRecord({ diagnosis: apt?.diagnosis || '', doctorNotes: apt?.doctorNotes || '', labTests: apt?.labTests || '', medicines: [{ name: '', dosage: '', duration: '', instructions: '' }] })
    setSaveSuccess(false)
  }

  const handleNext = async () => {
    if (!currentPatient) return
    try { await api.put(`/queue/${currentPatient._id}/next`); await fetchQueue(doctorId) }
    catch (e) { alert('Error moving to next patient') }
  }

  // NEW: Doctor starts the queue themselves (calls first waiting patient)
  const handleStartQueue = async () => {
    const firstWaiting = queue.find(a => a.status === 'queued')
    if (!firstWaiting) return
    setSelectingPatient(true)
    try {
      await api.put(`/queue/${firstWaiting._id}/start`)
      setCurrentPatient(firstWaiting)
      resetRecord(firstWaiting)
      await fetchQueue(doctorId)
    } catch (e) {
      // Fallback: if no dedicated /start endpoint, try /next on a dummy or set locally
      try {
        await api.put(`/queue/${firstWaiting._id}/record`, { status: 'in_progress' })
        setCurrentPatient(firstWaiting)
        resetRecord(firstWaiting)
        await fetchQueue(doctorId)
      } catch (e2) {
        alert('Could not start queue. Please check API.')
      }
    } finally { setSelectingPatient(false) }
  }

  // NEW: Doctor clicks any waiting patient to see their prescription panel
  const handleSelectPatient = async (apt) => {
    if (apt.status === 'completed') return
    if (apt.status === 'in_progress') { setCurrentPatient(apt); resetRecord(apt); return }
    setSelectingPatient(true)
    try {
      await api.put(`/queue/${apt._id}/start`)
      setCurrentPatient(apt)
      resetRecord(apt)
      await fetchQueue(doctorId)
    } catch (e) {
      // Fallback: show locally even if API has no /start
      setCurrentPatient(apt)
      resetRecord(apt)
    } finally { setSelectingPatient(false) }
  }

  const handleSaveRecord = async (andNext = false) => {
    if (!currentPatient) return
    setSaving(true); setSaveSuccess(false)
    try {
      const filteredMeds = record.medicines.filter(m => m.name.trim() !== '')
      await api.put(`/queue/${currentPatient._id}/record`, { diagnosis: record.diagnosis, doctorNotes: record.doctorNotes, labTests: record.labTests, medicines: filteredMeds })
      setSaveSuccess(true)
      if (andNext) await handleNext()
      else setTimeout(() => setSaveSuccess(false), 3000)
    } catch (e) { alert('Error saving record') }
    finally { setSaving(false) }
  }

  const addMedicine = () => setRecord({ ...record, medicines: [...record.medicines, { name: '', dosage: '', duration: '', instructions: '' }] })
  const removeMedicine = (i) => setRecord({ ...record, medicines: record.medicines.filter((_, idx) => idx !== i) })
  const updateMedicine = (i, field, val) => { const u = [...record.medicines]; u[i][field] = val; setRecord({ ...record, medicines: u }) }

  if (loading) return (
    <DashboardLayout links={doctorLinks}>
      <div className="p-8 flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#0EA5E9] border-t-transparent animate-spin mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Loading queue…</p>
        </div>
      </div>
    </DashboardLayout>
  )

  const remainingCount = queue.filter(q => q.status !== 'completed').length
  const hasWaiting = queue.some(a => a.status === 'queued')

  return (
    <DashboardLayout links={doctorLinks}>
      <div
        className="min-h-[calc(100vh-4rem)]"
        style={{ fontFamily: "'Inter', sans-serif", background: 'linear-gradient(160deg, #ECFEFF 0%, #F0FDF4 40%, #EFF6FF 100%)' }}
      >
        <div className="px-8 py-8">

          {/* Header */}
          <div
            className="relative overflow-hidden flex items-start justify-between flex-wrap gap-4 mb-7 rounded-3xl p-6"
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
              <p className="text-xs font-semibold tracking-widest uppercase text-white/70 mb-1">Live queue</p>
              <h1 className="text-3xl font-bold text-white tracking-tight">Today's Queue</h1>
              <p className="text-white/80 text-sm mt-1">
                {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/95 shadow-sm">
              <span className={`w-2 h-2 rounded-full ${isWorkingHours ? 'bg-green-500 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-gray-700">
                {isWorkingHours ? `${remainingCount} patient${remainingCount !== 1 ? 's' : ''} remaining` : workingMsg}
              </span>
            </div>
          </div>

          {!isWorkingHours && (
            <div className="mb-6 p-4 rounded-2xl flex items-center gap-3" style={{ background: 'linear-gradient(120deg, #FEF3C7, #FFFBEB)', border: '1px solid #FDE68A' }}>
              <AlertCircle size={16} className="text-amber-500 shrink-0" />
              <p className="text-sm text-amber-700 font-medium">{workingMsg} — Queue inactive outside working hours</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left: queue list */}
            <div className="lg:col-span-1 space-y-4">

              {queue.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Waiting', value: queue.filter(q => q.status === 'queued').length, grad: 'linear-gradient(135deg, #FDE68A, #FEF3C7)', color: '#92400E' },
                    { label: 'Active', value: queue.filter(q => q.status === 'in_progress').length, grad: 'linear-gradient(135deg, #BAE6FD, #E0F2FE)', color: '#075985' },
                    { label: 'Done', value: queue.filter(q => q.status === 'completed').length, grad: 'linear-gradient(135deg, #BBF7D0, #DCFCE7)', color: '#166534' },
                  ].map(s => (
                    <div key={s.label} className="rounded-2xl p-3 text-center shadow-sm" style={{ background: s.grad }}>
                      <div className="text-2xl font-bold tabular-nums" style={{ color: s.color }}>{s.value}</div>
                      <div className="text-xs font-semibold mt-0.5" style={{ color: s.color, opacity: 0.75 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl overflow-hidden bg-white shadow-md border border-gray-100">
                <div
                  className="px-5 py-4 flex items-center justify-between"
                  style={{ background: 'linear-gradient(90deg, #E0F2FE, #F0FDF4)' }}
                >
                  <h2 className="text-sm font-bold text-gray-900">Queue list</h2>
                  {/* NEW: hint text */}
                  {hasWaiting && (
                    <span className="text-xs text-sky-500 font-medium">Tap patient to call</span>
                  )}
                </div>
                <div className="p-3">
                  {queue.length === 0 ? (
                    <div className="text-center py-10">
                      <Clock size={28} className="mx-auto text-gray-200 mb-2" />
                      <p className="text-xs text-gray-400">No queue today</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {queue.map(apt => (
                        <div
                          key={apt._id}
                          // NEW: clickable for queued patients
                          onClick={() => apt.status !== 'completed' && handleSelectPatient(apt)}
                          className={`flex items-center gap-3 p-3 rounded-xl transition-all shadow-sm
                            ${apt.status === 'queued' ? 'cursor-pointer hover:scale-[1.02] hover:shadow-md' : ''}
                            ${apt.status === 'completed' ? 'cursor-default' : ''}
                            ${apt.status === 'in_progress' ? 'cursor-pointer' : ''}
                          `}
                          style={
                            apt.status === 'in_progress'
                              ? { background: 'linear-gradient(120deg, #0EA5E9, #22C55E)', color: 'white' }
                              : apt.status === 'completed'
                                ? { background: '#F3F4F6', opacity: 0.7 }
                                : { background: 'linear-gradient(120deg, #FEF3C7, #FFFBEB)' }
                          }
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                            style={
                              apt.status === 'in_progress'
                                ? { background: 'rgba(255,255,255,0.25)', color: 'white' }
                                : apt.status === 'completed'
                                  ? { background: '#E5E7EB', color: '#9CA3AF' }
                                  : { background: '#FDE68A', color: '#92400E' }
                            }
                          >
                            {apt.queueNumber}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-semibold truncate ${apt.status === 'in_progress' ? 'text-white' : 'text-gray-900'}`}>
                              {apt.patientId?.name}
                            </p>
                            <p className={`text-xs ${apt.status === 'in_progress' ? 'text-white/70' : 'text-gray-400'}`}>{apt.time}</p>
                          </div>
                          {/* NEW: Play icon on hover for waiting patients */}
                          <span
                            className="text-xs font-bold shrink-0 flex items-center gap-1"
                            style={{ color: apt.status === 'in_progress' ? 'white' : apt.status === 'completed' ? '#9CA3AF' : '#92400E' }}
                          >
                            {apt.status === 'in_progress' ? 'Now'
                              : apt.status === 'completed' ? 'Done'
                              : <><Play size={11} fill="currentColor" /> Call</>}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: current patient + record */}
            <div className="lg:col-span-2">
              {!currentPatient ? (
                <div
                  className="rounded-2xl p-16 text-center"
                  style={{ background: 'linear-gradient(120deg, #F0F9FF, #F0FDF4)', border: '2px dashed #BAE6FD' }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                  >
                    <Stethoscope size={28} className="text-white" />
                  </div>
                  <p className="text-gray-700 text-sm font-semibold mb-1">No patient in progress</p>
                  <p className="text-gray-400 text-xs mb-6">
                    {isWorkingHours
                      ? hasWaiting
                        ? 'Click a patient from the queue, or start from the first one below'
                        : 'No patients waiting right now'
                      : workingMsg}
                  </p>

                  {/* NEW: Start Queue button */}
                  {isWorkingHours && hasWaiting && (
                    <button
                      onClick={handleStartQueue}
                      disabled={selectingPatient}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition-all hover:shadow-lg disabled:opacity-60"
                      style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)', boxShadow: '0 6px 20px rgba(14,165,233,0.35)' }}
                    >
                      <Play size={16} fill="white" />
                      {selectingPatient ? 'Starting…' : 'Start Queue'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4 animate-fade-up">

                  {/* Current patient banner */}
                  <div
                    className="relative overflow-hidden rounded-2xl p-6"
                    style={{ background: 'linear-gradient(120deg, #0EA5E9 0%, #06B6D4 50%, #22C55E 100%)', boxShadow: '0 12px 30px rgba(14,165,233,0.3)' }}
                  >
                    <div
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: 'radial-gradient(circle at 20% 40%, white 1.5px, transparent 1.5px), radial-gradient(circle at 80% 80%, white 1.5px, transparent 1.5px)',
                        backgroundSize: '32px 32px'
                      }}
                    />
                    <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center bg-white/25 backdrop-blur-sm shrink-0 shadow-sm">
                          {currentPatient.patientId?.profileImage
                            ? <img src={currentPatient.patientId.profileImage} alt="" className="w-full h-full object-cover" />
                            : <span className="text-2xl font-bold text-white">{currentPatient.patientId?.name?.charAt(0)}</span>
                          }
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h2 className="text-lg font-bold text-white">{currentPatient.patientId?.name}</h2>
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/25 text-white backdrop-blur-sm">
                              Token #{currentPatient.queueNumber}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-white/80 flex-wrap">
                            {currentPatient.patientId?.email && (
                              <span className="flex items-center gap-1"><Mail size={11} />{currentPatient.patientId.email}</span>
                            )}
                            {currentPatient.patientId?.phone && (
                              <span className="flex items-center gap-1"><Phone size={11} />{currentPatient.patientId.phone}</span>
                            )}
                          </div>
                          <p className="text-xs text-white/70 mt-1">Appointment: {currentPatient.time}</p>
                        </div>
                      </div>
                      <button
                        onClick={handleNext}
                        className="flex items-center gap-2 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:bg-white/30"
                        style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)' }}
                      >
                        Next patient <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Visit record */}
                  <div className="rounded-2xl p-6 bg-white shadow-md border border-gray-100">
                    <h3
                      className="text-sm font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100 -mx-6 -mt-6 px-6 pt-6 rounded-t-2xl"
                      style={{ background: 'linear-gradient(90deg, #E0F2FE, transparent)' }}
                    >
                      Today's visit record
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wide mb-1.5 block text-gray-500">Diagnosis</label>
                        <input
                          type="text"
                          value={record.diagnosis}
                          onChange={e => setRecord({ ...record, diagnosis: e.target.value })}
                          placeholder="e.g. Hypertension, Viral Fever"
                          className={inputStyle}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wide mb-1.5 block text-gray-500">Clinical notes</label>
                        <textarea
                          value={record.doctorNotes}
                          onChange={e => setRecord({ ...record, doctorNotes: e.target.value })}
                          placeholder="Symptoms, history, examination findings…"
                          rows={3}
                          className={`${inputStyle} resize-none`}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wide mb-1.5 flex items-center gap-1.5 text-gray-500">
                          <FlaskConical size={12} /> Lab tests
                        </label>
                        <textarea
                          value={record.labTests}
                          onChange={e => setRecord({ ...record, labTests: e.target.value })}
                          placeholder="e.g. CBC, Blood Sugar, X-Ray"
                          rows={2}
                          className={`${inputStyle} resize-none`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Prescription */}
                  <div className="rounded-2xl p-6 bg-white shadow-md border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-gray-900">Prescription</h3>
                      <button
                        onClick={addMedicine}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-white transition-all hover:shadow-md"
                        style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                      >
                        <Plus size={13} /> Add medicine
                      </button>
                    </div>
                    <div className="space-y-3">
                      {record.medicines.map((med, i) => (
                        <div
                          key={i}
                          className="rounded-xl p-4 relative"
                          style={{ background: i % 2 === 0 ? 'linear-gradient(120deg, #F0F9FF, #FFFFFF)' : 'linear-gradient(120deg, #F0FDF4, #FFFFFF)' }}
                        >
                          {record.medicines.length > 1 && (
                            <button
                              onClick={() => removeMedicine(i)}
                              className="absolute top-3 right-3 text-gray-300 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <div className="grid grid-cols-2 gap-3">
                            {[['name', 'Medicine name'], ['dosage', 'Dosage'], ['duration', 'Duration'], ['instructions', 'Instructions']].map(([key, placeholder]) => (
                              <input
                                key={key}
                                type="text"
                                value={med[key]}
                                onChange={e => updateMedicine(i, key, e.target.value)}
                                placeholder={placeholder}
                                className={inputStyleSmall}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 mt-5 pt-4 flex-wrap border-t border-gray-100">
                      <button
                        onClick={() => handleSaveRecord(false)}
                        disabled={saving}
                        className="flex items-center gap-2 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-lg disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)', boxShadow: '0 6px 16px rgba(34,197,94,0.3)' }}
                      >
                        <Save size={15} />
                        {saving ? 'Saving…' : 'Save record'}
                      </button>
                      <button
                        onClick={() => handleSaveRecord(true)}
                        disabled={saving}
                        className="flex items-center gap-2 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-lg disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, #0EA5E9, #0284C7)', boxShadow: '0 6px 16px rgba(14,165,233,0.3)' }}
                      >
                        Save & next <ChevronRight size={15} />
                      </button>
                      {saveSuccess && (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] animate-fade-up">
                          <CheckCircle size={14} /> Record saved
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}