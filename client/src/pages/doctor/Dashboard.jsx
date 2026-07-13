import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, Pill, CalendarDays,
  ListOrdered, ArrowRight, Users, CheckCircle,
  Clock, Activity, Star, Heart, Stethoscope
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const doctorLinks = [
  { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doctor/queue', icon: ListOrdered, label: "Today's Queue" },
  { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/doctor/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/doctor/availability', icon: CalendarDays, label: 'Availability' },
]

const API_BASE_URL = import.meta.env.VITE_API_URL;

// Handles both cases: full URL from cloud storage, or relative "/uploads/x.png" path
const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath
  return `${API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`
}

const statusStyle = (s) => {
  const map = {
    pending: { bg: '#FEF3C7', color: '#D97706', label: 'Pending' },
    confirmed: { bg: '#EFF6FF', color: '#2563EB', label: 'Confirmed' },
    queued: { bg: '#EDE9FE', color: '#7C3AED', label: 'Queued' },
    in_progress: { bg: '#DCFCE7', color: '#16A34A', label: 'In Progress' },
    completed: { bg: '#F3F4F6', color: '#6B7280', label: 'Completed' },
    cancelled: { bg: '#FEF2F2', color: '#DC2626', label: 'Cancelled' },
  }
  return map[s] || { bg: '#F3F4F6', color: '#6B7280', label: s }
}

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [doctorInfo, setDoctorInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [imgError, setImgError] = useState(false)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [aptRes, drRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/doctors')
      ])
      setAppointments(aptRes.data)
      const myDoc = drRes.data.find(d => d.userId === user?._id || d.userId?._id === user?._id)
      setDoctorInfo(myDoc)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const today = new Date().toISOString().split('T')[0]
  const todayApts = appointments.filter(a => a.date === today)
  const pendingApts = appointments.filter(a => a.status === 'pending')
  const completedApts = appointments.filter(a => a.status === 'completed')
  const uniquePatients = [...new Set(appointments.map(a => a.patientId?._id).filter(Boolean))]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const stats = [
    { label: "Today's Patients", value: todayApts.length, sub: 'Scheduled today', icon: Users, cardBg: 'linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 100%)', iconBg: '#BAE6FD', iconColor: '#0369A1', arrowBg: '#0EA5E9' },
    { label: 'Pending Review', value: pendingApts.length, sub: 'Awaiting confirmation', icon: Clock, cardBg: 'linear-gradient(135deg, #DCFCE7 0%, #F0FDF4 100%)', iconBg: '#BBF7D0', iconColor: '#15803D', arrowBg: '#22C55E' },
    { label: 'Total Completed', value: completedApts.length, sub: 'All time', icon: CheckCircle, cardBg: 'linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 100%)', iconBg: '#BAE6FD', iconColor: '#0369A1', arrowBg: '#0EA5E9' },
    { label: 'Total Patients', value: uniquePatients.length, sub: 'Registered', icon: Activity, cardBg: 'linear-gradient(135deg, #DCFCE7 0%, #F0FDF4 100%)', iconBg: '#BBF7D0', iconColor: '#15803D', arrowBg: '#22C55E' },
  ]

  const quickActions = [
    { to: '/doctor/queue', icon: ListOrdered, label: "Today's Queue", sub: 'Real-time patient flow' },
    { to: '/doctor/appointments', icon: Calendar, label: 'Appointments', sub: 'Manage bookings' },
    { to: '/doctor/prescriptions', icon: Pill, label: 'Prescriptions', sub: 'Create & manage' },
    { to: '/doctor/availability', icon: CalendarDays, label: 'Availability', sub: 'Set your schedule' },
  ]

  const showImage = doctorInfo?.image && !imgError

  return (
    <DashboardLayout links={doctorLinks}>
      <div
        className="min-h-[calc(100vh-4rem)]"
        style={{ fontFamily: "'Inter', sans-serif", background: 'linear-gradient(180deg, #F0F9FF 0%, #F8FAFC 260px, #FFFFFF 500px)' }}
      >
        <div className="px-8 py-8">

          {/* Hero */}
          <div
            className="relative rounded-3xl p-8 mb-8 overflow-hidden animate-fade-up"
            style={{ background: 'linear-gradient(115deg, #DCFCE7 0%, #F0FDF4 35%, #E0F2FE 100%)', boxShadow: '0 4px 20px rgba(14,165,233,0.08)' }}
          >
            <div className="absolute right-6 top-6 opacity-70 hidden md:block">
              <Stethoscope size={90} strokeWidth={1.2} style={{ color: 'rgba(14,165,233,0.35)' }} />
            </div>
            <Heart size={34} className="absolute right-16 top-20 hidden md:block" style={{ color: '#F87171', fill: '#FCA5A5' }} />
            <div className="absolute right-32 top-10 w-3 h-3 rounded-full hidden md:block" style={{ background: '#0EA5E9', opacity: 0.4 }} />
            <div className="absolute right-64 top-32 w-2 h-2 rounded-full hidden md:block" style={{ background: '#22C55E', opacity: 0.5 }} />

            <div className="relative z-10 flex items-center justify-between flex-wrap gap-6">
              <div className="flex items-center gap-5">
                <div className="relative shrink-0">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100">
                    {showImage ? (
                      <img
                        src={getImageUrl(doctorInfo.image)}
                        alt={user?.name}
                        className="w-full h-full object-cover"
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-3xl font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}
                      >
                        {user?.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white" />
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-0.5">{greeting}</p>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{user?.name}</h1>
                  <p className="text-sm text-gray-600 font-medium mt-0.5">
                    {doctorInfo?.specialization || 'Doctor'}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/80 text-gray-700 shadow-sm">
                      <Clock size={12} className="text-[#0EA5E9]" />
                      {doctorInfo?.experience || 0}+ Years Experience
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/80 text-gray-700 shadow-sm">
                      <Star size={12} className="text-amber-400 fill-amber-400" />
                      {doctorInfo?.rating || '4.8'} Rating
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/80 text-gray-700 shadow-sm">
                      <Users size={12} className="text-[#0EA5E9]" />
                      {todayApts.length} Patients Today
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/80 text-gray-700 shadow-sm">
                      <CheckCircle size={12} className="text-[#22C55E]" />
                      {completedApts.length} Completed
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className="animate-fade-up relative rounded-2xl p-5 overflow-hidden"
                style={{ background: s.cardBg, animationDelay: `${i * 0.06}s`, border: '1px solid rgba(255,255,255,0.6)' }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: s.iconBg }}>
                    <s.icon size={20} style={{ color: s.iconColor }} />
                  </div>
                  <button className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110" style={{ background: s.arrowBg }}>
                    <ArrowRight size={14} className="text-white" />
                  </button>
                </div>
                <p className="text-4xl font-bold text-gray-900 leading-none tabular-nums">{loading ? '–' : s.value}</p>
                <p className="text-sm font-semibold text-gray-800 mt-2">{s.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quickActions.map((item, i) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    style={{ background: i % 2 === 0 ? '#F0F9FF' : '#F0FDF4', animationDelay: `${i * 0.05}s` }}
                    className="animate-fade-up group flex items-center gap-3 p-4 rounded-2xl transition-all hover:shadow-md"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-white shadow-sm">
                      <item.icon size={18} className={i % 2 === 0 ? 'text-[#0EA5E9]' : 'text-[#22C55E]'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.sub}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h2 className="text-sm font-bold text-gray-900">Recent Appointments</h2>
                <Link to="/doctor/appointments" className="text-xs font-semibold text-[#0EA5E9] hover:underline flex items-center gap-1">
                  View all <ArrowRight size={11} />
                </Link>
              </div>

              {loading ? (
                <div className="p-5 space-y-3">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
                </div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-10 px-5">
                  <Calendar size={24} className="mx-auto text-gray-200 mb-2" />
                  <p className="text-gray-400 text-xs">No appointments yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {appointments.slice(0, 4).map((apt, i) => {
                    const s = statusStyle(apt.status)
                    return (
                      <div key={apt._id} style={{ animationDelay: `${i * 0.04}s` }} className="animate-fade-up flex items-center gap-3 px-5 py-3.5">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xs font-bold" style={{ background: '#EDE9FE', color: '#7C3AED' }}>
                          {apt.patientId?.name?.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 truncate">{apt.patientId?.name}</p>
                          <p className="text-xs text-gray-400">{apt.date} · {apt.time}</p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0" style={{ background: s.bg, color: s.color }}>
                          {s.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Bottom widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between shadow-sm animate-fade-up">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-3">
                  <Calendar size={13} className="text-[#0EA5E9]" /> Today's Schedule
                </p>
                <p className="text-2xl font-bold text-gray-900">{todayApts.length}</p>
                <p className="text-xs text-gray-400">Appointments</p>
                <p className="text-xs text-gray-400 mt-0.5">{todayApts.filter(a => a.status === 'completed').length} Completed</p>
              </div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#E0F2FE' }}>
                <Calendar size={22} className="text-[#0EA5E9]" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm animate-fade-up" style={{ animationDelay: '0.05s' }}>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-3">
                <Heart size={13} className="text-[#22C55E]" /> Patient Overview
              </p>
              <p className="text-2xl font-bold text-gray-900">{uniquePatients.length}</p>
              <p className="text-xs text-gray-400 mb-3">Total Patients</p>
              <div className="flex items-end gap-1 h-8">
                {[40, 65, 50, 80, 60, 90, 70].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: '#93C5FD' }} />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm animate-fade-up" style={{ animationDelay: '0.1s' }}>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-3">
                <ListOrdered size={13} className="text-[#0EA5E9]" /> Queue Status
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {appointments.filter(a => a.status === 'queued' && a.date === today).length}
              </p>
              <p className="text-xs text-gray-400 mb-1">Waiting Now</p>
              <svg viewBox="0 0 100 24" className="w-full h-6" preserveAspectRatio="none">
                <path d="M0,15 C15,5 25,20 40,12 C55,4 65,18 80,10 C90,5 95,14 100,10" fill="none" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between shadow-sm animate-fade-up" style={{ animationDelay: '0.15s' }}>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-3">
                  <Clock size={13} className="text-[#22C55E]" /> Availability
                </p>
                <p className="text-lg font-bold text-gray-900">Available</p>
                <p className="text-xs text-gray-400">Now</p>
              </div>
              <div className="w-11 h-6 rounded-full flex items-center px-0.5" style={{ background: '#22C55E' }}>
                <div className="w-5 h-5 rounded-full bg-white ml-auto shadow-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}