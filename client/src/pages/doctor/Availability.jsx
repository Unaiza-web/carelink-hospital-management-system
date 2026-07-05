import { useState, useEffect } from 'react'
import { LayoutDashboard, Calendar, Pill, CalendarDays, ListOrdered, Save, Clock } from 'lucide-react'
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

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function DoctorAvailability() {
  const { user } = useAuth()
  const [doctorId, setDoctorId] = useState(null)
  const [availability, setAvailability] = useState(
    days.map(day => ({ day, startTime: '09:00', endTime: '17:00', isAvailable: false }))
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => { fetchDoctor() }, [])

  const fetchDoctor = async () => {
    try {
      const res = await api.get('/doctors')
      const myDoctor = res.data.find(d => d.userId === user?._id || d.userId?._id === user?._id)
      if (myDoctor) {
        setDoctorId(myDoctor._id)
        if (myDoctor.availability?.length > 0) {
          const merged = days.map(day => {
            const found = myDoctor.availability.find(a => a.day === day)
            return found || { day, startTime: '09:00', endTime: '17:00', isAvailable: false }
          })
          setAvailability(merged)
        }
      }
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const toggleDay = (i) => {
    const u = [...availability]; u[i].isAvailable = !u[i].isAvailable; setAvailability(u)
  }
  const updateTime = (i, field, val) => {
    const u = [...availability]; u[i][field] = val; setAvailability(u)
  }

  const handleSave = async () => {
    if (!doctorId) return
    setSaving(true)
    setSuccess(false)
    try {
      await api.put(`/doctors/${doctorId}/availability`, { availability })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) { alert('Error saving availability') }
    finally { setSaving(false) }
  }

  if (loading) return (
    <DashboardLayout links={doctorLinks}>
      <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout links={doctorLinks}>
      <div className="p-8 animate-fade-in max-w-3xl">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Availability</h1>
            <p className="text-gray-500 text-sm mt-1">Set your working days and hours</p>
          </div>
          <button onClick={handleSave} disabled={saving || !doctorId}
            className="flex items-center gap-2 bg-gradient-to-r from-[#22C55E] to-[#16A34A] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-60 shadow-lg shadow-green-100">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {success && <div className="bg-green-50 text-[#22C55E] text-sm px-4 py-3 rounded-xl mb-5 border border-green-100">Availability saved successfully</div>}
        {!doctorId && <div className="bg-yellow-50 text-yellow-600 text-sm px-4 py-3 rounded-xl mb-5 border border-yellow-100">Doctor profile not found</div>}

        <div className="space-y-3">
          {availability.map((item, i) => (
            <div key={item.day} className={`bg-white border-2 rounded-2xl p-5 transition-all ${item.isAvailable ? 'border-[#22C55E]' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleDay(i)} className={`w-11 h-6 rounded-full transition-colors relative ${item.isAvailable ? 'bg-[#22C55E]' : 'bg-gray-200'}`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${item.isAvailable ? 'left-5' : 'left-0.5'}`} />
                  </button>
                  <span className={`text-sm font-semibold ${item.isAvailable ? 'text-gray-900' : 'text-gray-400'}`}>{item.day}</span>
                </div>
                {item.isAvailable ? (
                  <div className="flex items-center gap-3">
                    <Clock size={14} className="text-gray-400" />
                    <input type="time" value={item.startTime} onChange={e => updateTime(i, 'startTime', e.target.value)}
                      className="border-2 border-gray-100 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-[#22C55E]" />
                    <span className="text-gray-400 text-xs">to</span>
                    <input type="time" value={item.endTime} onChange={e => updateTime(i, 'endTime', e.target.value)}
                      className="border-2 border-gray-100 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-[#22C55E]" />
                  </div>
                ) : (
                  <span className="text-xs text-gray-400 font-medium">Off</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-100 rounded-2xl p-4">
          <p className="text-xs text-[#0EA5E9] font-bold mb-1">Slot Duration</p>
          <p className="text-xs text-blue-500">
            Each appointment is 30 minutes. The system automatically generates slots and blocks booked times.
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}