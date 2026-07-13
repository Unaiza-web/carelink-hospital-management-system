import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDoctorById, getAvailableSlots } from '../services/doctorService'
import { bookAppointment } from '../services/appointmentService'
import {
  Calendar, Clock, CheckCircle, BriefcaseMedical,
  GraduationCap, BadgeCheck, Wallet, UserRound
} from 'lucide-react'
import LoginModal from '../components/common/LoginModal'

const API_BASE_URL = import.meta.env.VITE_API_URL;

const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

// data-driven stat cards — avoids repeating the same JSX 3x
const StatCard = ({ icon: Icon, label, value }) => (
  <div className="rounded-2xl bg-gradient-to-br from-white to-blue-50 border border-blue-100 p-4 shadow-sm">
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center mb-3">
      <Icon size={18} className="text-white" />
    </div>
    <p className="text-xs text-slate-500">{label}</p>
    <h4 className="font-bold text-base sm:text-lg text-slate-800">{value}</h4>
  </div>
)

export default function DoctorDetail() {
  const { id } = useParams()
  const { user } = useAuth()

  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')
  const [slots, setSlots] = useState([])
  const [notes, setNotes] = useState('')
  const [booking, setBooking] = useState(false)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => { fetchDoctor() }, [id])

  const fetchDoctor = async () => {
    try {
      const res = await getDoctorById(id)
      setDoctor(res.data)
      setImgError(false)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = async (e) => {
    const date = e.target.value
    setSelectedDate(date)
    setSelectedSlot('')
    setSlotsLoading(true)
    try {
      const res = await getAvailableSlots(id, date)
      setSlots(res.data.availableSlots || [])
    } catch {
      setSlots([])
    } finally {
      setSlotsLoading(false)
    }
  }

  const handleBookClick = () => (!user ? setShowLoginModal(true) : handleBook())

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) return setError('Please select date & slot')
    setBooking(true)
    setError('')
    try {
      await bookAppointment({ doctorId: id, date: selectedDate, time: selectedSlot, notes })
      setSuccess(true)
      setSelectedSlot('')
      setNotes('')
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  const today = new Date().toISOString().split('T')[0]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50">
        <div className="text-center">
          <div className="w-11 h-11 rounded-full border-4 border-sky-400 border-t-transparent animate-spin mx-auto mb-4" />
          <h3 className="font-medium text-slate-600 text-sm">Loading doctor...</h3>
        </div>
      </div>
    )
  }

  if (!doctor) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Doctor not found</div>
  }

  const doctorImageUrl = getImageUrl(doctor.image)
  const showImage = doctorImageUrl && !imgError
  const stats = [
    { icon: BriefcaseMedical, label: 'Experience', value: `${doctor.experience} Years` },
    { icon: Wallet, label: 'Consultation Fee', value: `PKR ${doctor.fee}` },
    { icon: GraduationCap, label: 'Department', value: doctor.department?.name || 'General Medicine' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-emerald-50/40">
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-sky-100 via-cyan-50 to-emerald-100" />
        <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute -bottom-20 -right-10 w-72 h-72 rounded-full bg-emerald-200/40 blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-lg border border-white p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start">

              <div className="p-1 rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 shrink-0">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden bg-white">
                  {showImage ? (
                    <img
                      src={doctorImageUrl}
                      alt={doctor.name}
                      className="w-full h-full object-cover object-top"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-50">
                      <UserRound size={56} className="text-sky-400" />
                    </div>
                  )}
                </div>
              </div>

              <div className="text-center sm:text-left flex-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white text-xs font-semibold shadow-sm">
                  <BadgeCheck size={14} /> Verified Specialist
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-3">{doctor.name}</h1>
                <p className="text-sky-600 font-semibold mt-1">{doctor.specialization}</p>
                <p className="text-slate-500 text-sm mt-1">{doctor.qualification}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                  {stats.map((s) => <StatCard key={s.label} {...s} />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BODY ================= */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">

          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">

            <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 sm:p-7">
              <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-3">About Doctor</h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {doctor.about || 'Experienced healthcare professional dedicated to providing quality medical care and personalized treatment for every patient.'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 sm:p-7">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="text-emerald-500" size={20} />
                <h2 className="text-lg sm:text-xl font-bold text-slate-800">Available Schedule</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {doctor.availability?.filter(d => d.isAvailable).map((day) => (
                  <div key={day.day} className="rounded-xl bg-gradient-to-r from-sky-50 to-emerald-50 border border-emerald-100 p-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-slate-800 text-sm">{day.day}</h3>
                      <p className="text-xs text-slate-500">{day.startTime} - {day.endTime}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-400 flex items-center justify-center shrink-0">
                      <CheckCircle size={16} className="text-white" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: BOOKING */}
          <div>
            <div className="lg:sticky lg:top-6 bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400 p-5 sm:p-6 text-white">
                <h2 className="text-lg sm:text-xl font-bold">Book Appointment</h2>
                <p className="text-xs sm:text-sm opacity-90 mt-1">Choose your preferred date & time.</p>
              </div>

              <div className="p-5 sm:p-6">
                {!user && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
                    <p className="text-xs sm:text-sm text-amber-700 font-medium">Login is required before booking an appointment.</p>
                    <button
                      onClick={() => setShowLoginModal(true)}
                      className="mt-3 w-full bg-gradient-to-r from-sky-400 to-emerald-400 text-white py-2.5 rounded-lg font-semibold text-sm hover:opacity-90 transition"
                    >
                      Login First
                    </button>
                  </div>
                )}

                {success ? (
                  <div className="text-center py-6">
                    <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mb-4">
                      <CheckCircle size={28} className="text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-emerald-600">Appointment Booked</h3>
                    <p className="text-slate-500 text-sm mt-2">Your appointment request has been submitted successfully.</p>
                  </div>
                ) : (
                  <div className={`space-y-4 ${!user ? 'opacity-50 pointer-events-none' : ''}`}>
                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm">{error}</div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Appointment Date</label>
                      <input
                        type="date"
                        min={today}
                        value={selectedDate}
                        onChange={handleDateChange}
                        className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400"
                      />
                    </div>

                    {selectedDate && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Available Slots</label>
                        {slotsLoading ? (
                          <p className="text-slate-500 text-sm">Loading slots...</p>
                        ) : slots.length === 0 ? (
                          <p className="text-red-500 text-sm">No slots available.</p>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {slots.map((slot) => (
                              <button
                                key={slot}
                                onClick={() => setSelectedSlot(slot)}
                                className={`rounded-lg py-2.5 text-sm font-medium border transition ${
                                  selectedSlot === slot
                                    ? 'bg-gradient-to-r from-sky-400 to-emerald-400 text-white border-transparent shadow-sm'
                                    : 'bg-white text-slate-700 border-slate-300 hover:border-sky-400'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Symptoms / Notes</label>
                      <textarea
                        rows="3"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Briefly describe your symptoms..."
                        className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400"
                      />
                    </div>

                    <div className="rounded-xl bg-gradient-to-r from-sky-50 to-emerald-50 border border-emerald-100 p-4 flex justify-between items-center">
                      <span className="text-sm font-medium text-slate-600">Consultation Fee</span>
                      <span className="text-lg font-bold text-sky-600">PKR {doctor.fee}</span>
                    </div>

                    <button
                      onClick={handleBookClick}
                      disabled={booking || (user && !selectedSlot)}
                      className="w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400 hover:opacity-90 transition disabled:opacity-50"
                    >
                      {booking ? 'Booking...' : 'Confirm Appointment'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}