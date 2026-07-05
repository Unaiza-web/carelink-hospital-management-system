import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Calendar, Pill, User,
  ListOrdered, Clock, CheckCircle, Bell
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { connectSocket, joinRoom } from '../../services/socketService'
import api from '../../services/api'

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/queue', icon: ListOrdered, label: 'My Queue' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/patient/profile', icon: User, label: 'Profile' },
]

const getToday = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
}

export default function PatientQueueStatus() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
    const socket = connectSocket()
    joinRoom(`patient_${user?._id}`)
    socket.on('queue_updated', (data) => {
      if (data.type === 'YOUR_TURN') setNotification(data)
      fetchAppointments()
    })
    return () => socket.off('queue_updated')
  }, [])

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/my')
      setAppointments(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const today = getToday()
  const todayQueue = appointments.filter(
    a => a.date === today && ['queued', 'in_progress', 'completed'].includes(a.status)
  )

  return (
    <DashboardLayout links={patientLinks}>
      <div className="p-8 animate-fade-in">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Queue Status</h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {notification && (
          <div className="mb-6 p-5 rounded-2xl animate-fade-up flex items-center gap-4"
            style={{ background: 'linear-gradient(135deg, #22C55E, #0EA5E9)', boxShadow: '0 12px 32px rgba(34,197,94,0.3)' }}>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
              <Bell size={22} className="text-white" />
            </div>
            <div>
              <p className="text-base font-bold text-white">It's your turn now!</p>
              <p className="text-sm text-white/75 mt-0.5">Please proceed to the doctor's room immediately</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-48 rounded-3xl animate-pulse" style={{ background: 'rgba(14,165,233,0.05)' }} />
            ))}
          </div>
        ) : todayQueue.length === 0 ? (
          <div className="rounded-3xl p-16 text-center"
            style={{ background: 'rgba(255,255,255,0.85)', border: '2px dashed rgba(14,165,233,0.12)', backdropFilter: 'blur(8px)' }}>
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(34,197,94,0.08))' }}>
              <ListOrdered size={32} className="text-[#0EA5E9]" />
            </div>
            <p className="text-gray-600 text-base font-semibold mb-2">No active queue today</p>
            <p className="text-gray-400 text-sm">Your token will appear here once admin confirms your appointment</p>
          </div>
        ) : (
          <div className="space-y-5">
            {todayQueue.map(apt => {
              const isNow = apt.status === 'in_progress'
              const isDone = apt.status === 'completed'
              const isWaiting = apt.status === 'queued'

              return (
                <div key={apt._id} className="rounded-3xl overflow-hidden shadow-xl animate-fade-up"
                  style={isNow ? {
                    background: 'linear-gradient(135deg, #0EA5E9 0%, #22C55E 100%)',
                    boxShadow: '0 20px 48px rgba(14,165,233,0.35)'
                  } : {
                    background: 'rgba(255,255,255,0.9)',
                    border: isDone ? '1px solid rgba(34,197,94,0.2)' : '1px solid rgba(245,158,11,0.2)',
                    backdropFilter: 'blur(8px)'
                  }}>
                  <div className="p-8">

                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${isNow ? 'text-white/60' : 'text-gray-400'}`}>
                          Queue Token
                        </p>
                        <div className="flex items-baseline gap-4">
                          <span className={`font-black ${isNow ? 'text-white' : 'text-gray-900'}`}
                            style={{ fontSize: '72px', lineHeight: 1 }}>
                            #{apt.queueNumber}
                          </span>
                          <div className="flex flex-col gap-2">
                            <span className="px-3 py-1.5 rounded-full text-xs font-bold"
                              style={isNow ? {
                                background: 'rgba(255,255,255,0.2)',
                                color: 'white'
                              } : isDone ? {
                                background: 'rgba(34,197,94,0.1)',
                                color: '#22C55E',
                                border: '1px solid rgba(34,197,94,0.2)'
                              } : {
                                background: 'rgba(245,158,11,0.1)',
                                color: '#f59e0b',
                                border: '1px solid rgba(245,158,11,0.2)'
                              }}>
                              {isNow ? 'YOUR TURN NOW' : isDone ? 'Completed' : 'Waiting'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={isNow ? { background: 'rgba(255,255,255,0.2)' } : { background: isDone ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)' }}>
                        {isDone
                          ? <CheckCircle size={26} className="text-[#22C55E]" />
                          : isNow
                          ? <Bell size={26} className="text-white" />
                          : <Clock size={26} className="text-yellow-500" />
                        }
                      </div>
                    </div>

                    <div className={`text-sm font-bold mb-0.5 ${isNow ? 'text-white' : 'text-gray-800'}`}>
                      {apt.doctorId?.name}
                    </div>
                    <div className={`text-xs ${isNow ? 'text-white/60' : 'text-gray-400'}`}>
                      {apt.doctorId?.specialization} · Appointment at {apt.time}
                    </div>

                    {isNow && (
                      <div className="mt-6 p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.15)' }}>
                        <p className="text-white font-semibold text-sm">
                          Please proceed to the doctor's room now. Your consultation is about to begin.
                        </p>
                      </div>
                    )}

                    {isWaiting && (
                      <div className="mt-6 p-4 rounded-2xl" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
                        <div className="flex items-center gap-2">
                          <Clock size={15} className="text-yellow-500 shrink-0" />
                          <p className="text-sm text-yellow-700 font-medium">
                            Please stay nearby. You will be called when it's your turn.
                          </p>
                        </div>
                      </div>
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