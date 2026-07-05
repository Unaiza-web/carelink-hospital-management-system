import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, Pill, User, ListOrdered,
  Stethoscope, Search, ArrowRight
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/queue', icon: ListOrdered, label: 'My Queue' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/patient/doctors', icon: Stethoscope, label: 'Find Doctor' },
  { to: '/patient/profile', icon: User, label: 'Profile' },
]

export default function PatientDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { fetchDoctors() }, [])

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors')
      setDoctors(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const filtered = doctors.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout links={patientLinks}>
      <div
        className="min-h-[calc(100vh-4rem)]"
        style={{ fontFamily: "'Inter', sans-serif", background: 'linear-gradient(180deg, #F7FBFA 0%, #FFFFFF 320px)' }}
      >
        <div className="px-8 py-8">

          {/* Header */}
          <div className="mb-7">
            <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-1">Directory</p>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Find a doctor</h1>
            <p className="text-gray-500 text-sm mt-1">Browse specialists and book your appointment</p>
          </div>

          {/* Search */}
          <div className="relative mb-6 max-w-md">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or specialization..."
              className="w-full border-2 border-gray-100 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#0EA5E9] bg-white transition-colors"
            />
          </div>

          {/* Doctors grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-16 text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{ background: 'linear-gradient(135deg, #E0F2FE, #DCFCE7)' }}
              >
                <Stethoscope size={24} className="text-[#0EA5E9]" />
              </div>
              <p className="text-gray-600 text-sm font-semibold">No doctors found</p>
              <p className="text-gray-400 text-xs mt-1">Try a different name or specialization</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((doc) => (
                <Link
                  key={doc._id}
                  to={`/doctors/${doc._id}`}
                  className="group relative bg-white border border-gray-200/70 rounded-2xl p-5 hover:shadow-md hover:border-transparent transition-all overflow-hidden"
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #F0F9FF 0%, #FFFFFF 55%, #F0FDF4 100%)' }}
                  />
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                      <div
                        className="w-14 h-14 rounded-2xl overflow-hidden border border-gray-100 flex items-center justify-center shrink-0"
                        style={{ background: 'linear-gradient(135deg, #E0F2FE, #DCFCE7)' }}
                      >
                        {doc.image
                          ? <img src={doc.image} alt={doc.name} className="w-full h-full object-cover" />
                          : <span className="text-xl font-bold text-[#0EA5E9]">{doc.name?.charAt(0)}</span>}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-gray-900 truncate">{doc.name}</h3>
                        <p className="text-xs text-[#0EA5E9] font-medium">{doc.specialization}</p>
                        <p className="text-xs text-gray-400">{doc.qualification}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="text-sm font-semibold text-[#22C55E]">PKR {doc.fee}</span>
                      <span className="flex items-center gap-1 text-xs font-medium text-[#0EA5E9] group-hover:gap-1.5 transition-all">
                        Book now <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}