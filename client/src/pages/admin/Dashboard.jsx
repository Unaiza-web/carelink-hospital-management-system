import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  Calendar,
  Building2,
  ListOrdered,
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  ArrowUpRight
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie,
  Cell, Legend, AreaChart, Area
} from 'recharts'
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

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// Chart palette pulled into the emerald/sky family so it matches the rest of the app
const COLORS = ['#10b981', '#0ea5e9', '#14b8a6', '#06b6d4', '#84cc16', '#6366f1']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-emerald-800/40 rounded-xl p-3 shadow-xl text-xs">
        <p className="font-bold text-white mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }
  return null
}

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      const [aptRes, drRes, deptRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/doctors'),
        api.get('/departments'),
      ])
      setAppointments(aptRes.data)
      setDoctors(drRes.data)
      setDepartments(deptRes.data)
      setLastUpdated(new Date())
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const today = new Date().toISOString().split('T')[0]
  const todayApts = appointments.filter(a => a.date === today)
  const uniquePatients = [...new Set(appointments.map(a => a.patientId?._id).filter(Boolean))]

  const monthlyData = months.map((month, i) => {
    const monthApts = appointments.filter(a => {
      const d = new Date(a.date)
      return d.getMonth() === i && d.getFullYear() === new Date().getFullYear()
    })
    return {
      month,
      total: monthApts.length,
      completed: monthApts.filter(a => a.status === 'completed').length,
      cancelled: monthApts.filter(a => a.status === 'cancelled').length,
      pending: monthApts.filter(a => a.status === 'pending').length,
    }
  })

  const statusData = [
    { name: 'Completed', value: appointments.filter(a => a.status === 'completed').length },
    { name: 'Pending', value: appointments.filter(a => a.status === 'pending').length },
    { name: 'Confirmed', value: appointments.filter(a => a.status === 'confirmed').length },
    { name: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length },
    { name: 'Queued', value: appointments.filter(a => a.status === 'queued').length },
  ].filter(d => d.value > 0)

  const doctorPerformance = doctors.map(doc => {
    const docApts = appointments.filter(a =>
      a.doctorId?._id === doc._id || a.doctorId === doc._id
    )
    return {
      name: doc.name?.split(' ').slice(0, 2).join(' '),
      total: docApts.length,
      completed: docApts.filter(a => a.status === 'completed').length,
    }
  }).filter(d => d.total > 0).sort((a, b) => b.total - a.total).slice(0, 6)

  const completionRate = appointments.length > 0
    ? Math.round((appointments.filter(a => a.status === 'completed').length / appointments.length) * 100)
    : 0

  // KPI cards now carry a full gradient token instead of a flat rgba tint,
  // plus a "chip" solid-color badge so each card reads as a distinct block
  // rather than four near-identical white boxes.
  const kpiCards = [
    {
      label: 'Total Appointments',
      value: appointments.length,
      sub: `${todayApts.length} today`,
      icon: Calendar,
      trend: '+12%',
      grad: 'from-emerald-50 via-white to-white',
      border: 'border-emerald-100 hover:border-emerald-300',
      chip: 'bg-emerald-500 shadow-emerald-200',
      text: 'text-emerald-700',
      pill: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Total Patients',
      value: uniquePatients.length,
      sub: 'Registered patients',
      icon: Users,
      trend: '+8%',
      grad: 'from-sky-50 via-white to-white',
      border: 'border-sky-100 hover:border-sky-300',
      chip: 'bg-sky-500 shadow-sky-200',
      text: 'text-sky-700',
      pill: 'bg-sky-100 text-sky-700',
    },
    {
      label: 'Active Doctors',
      value: doctors.length,
      sub: `${departments.length} departments`,
      icon: Stethoscope,
      trend: 'Active',
      grad: 'from-teal-50 via-white to-white',
      border: 'border-teal-100 hover:border-teal-300',
      chip: 'bg-teal-500 shadow-teal-200',
      text: 'text-teal-700',
      pill: 'bg-teal-100 text-teal-700',
    },
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      sub: `${appointments.filter(a => a.status === 'completed').length} completed`,
      icon: CheckCircle,
      trend: 'Overall',
      grad: 'from-cyan-50 via-white to-white',
      border: 'border-cyan-100 hover:border-cyan-300',
      chip: 'bg-cyan-500 shadow-cyan-200',
      text: 'text-cyan-700',
      pill: 'bg-cyan-100 text-cyan-700',
    },
  ]

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-8 animate-fade-in bg-gradient-to-b from-emerald-50/40 via-white to-white min-h-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">
                CareLink Admin
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Analytics Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1.5 font-medium">
              {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-600 font-semibold bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl shadow-sm">
              Updated: {lastUpdated.toLocaleTimeString()}
            </div>
            <button onClick={fetchData}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-sky-500 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold hover:shadow-lg hover:shadow-emerald-200 transition-all">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
              {kpiCards.map((card, i) => (
                <div key={card.label}
                  style={{ animationDelay: `${i * 0.05}s` }}
                  className={`relative overflow-hidden animate-fade-up bg-gradient-to-br ${card.grad} border-2 ${card.border} rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:shadow-slate-300/50 hover:-translate-y-1.5 transition-all duration-300`}>
                  <span className={`absolute top-0 left-0 right-0 h-1.5 ${card.chip.split(' ')[0]}`} />
                  <card.icon size={92} strokeWidth={1.5} className={`absolute -right-4 -top-2 ${card.text} opacity-[0.08]`} />
                  <div className="relative flex items-start justify-between mb-5">
                    <div className={`w-12 h-12 ${card.chip} text-white rounded-2xl flex items-center justify-center shadow-lg`}>
                      <card.icon size={22} strokeWidth={2.25} />
                    </div>
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${card.pill}`}>
                      {card.trend}
                    </span>
                  </div>
                  <div className="relative text-4xl font-extrabold text-slate-900 mb-1 tracking-tight">{card.value}</div>
                  <div className="relative text-sm font-bold text-slate-700 mb-0.5">{card.label}</div>
                  <div className="relative text-xs text-slate-400 font-medium">{card.sub}</div>
                </div>
              ))}
            </div>

            {/* Today Summary Bar */}
            <div className="bg-white border-2 border-slate-100 rounded-2xl p-5 mb-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-extrabold text-slate-800">Today's Overview</h2>
                <span className="text-xs text-slate-400 font-medium">{today}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Today', value: todayApts.length, grad: 'from-emerald-50', text: 'text-emerald-600' },
                  { label: 'Pending', value: todayApts.filter(a => a.status === 'pending').length, grad: 'from-amber-50', text: 'text-amber-600' },
                  { label: 'In Queue', value: todayApts.filter(a => ['queued', 'in_progress'].includes(a.status)).length, grad: 'from-sky-50', text: 'text-sky-600' },
                  { label: 'Completed', value: todayApts.filter(a => a.status === 'completed').length, grad: 'from-teal-50', text: 'text-teal-600' },
                ].map(s => (
                  <div key={s.label} className={`rounded-xl p-4 text-center bg-gradient-to-br ${s.grad} to-white border border-slate-100`}>
                    <div className={`text-2xl font-extrabold ${s.text}`}>{s.value}</div>
                    <div className="text-xs text-slate-500 mt-0.5 font-semibold">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

              {/* Monthly Area Chart */}
              <div className="md:col-span-2 bg-white border-2 border-slate-100 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-800">Monthly Appointments</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{new Date().getFullYear()} overview</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>Total</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block"></span>Completed</span>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="total" name="Total" stroke="#10b981" strokeWidth={2.5} fill="url(#totalGrad)" dot={{ fill: '#10b981', r: 3 }} />
                    <Area type="monotone" dataKey="completed" name="Completed" stroke="#0ea5e9" strokeWidth={2.5} fill="url(#completedGrad)" dot={{ fill: '#0ea5e9', r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Status Pie */}
              <div className="bg-white border-2 border-slate-100 rounded-2xl p-6 shadow-lg">
                <h2 className="text-sm font-extrabold text-slate-800 mb-1">Status Breakdown</h2>
                <p className="text-xs text-slate-400 mb-4">All appointments</p>
                {statusData.length === 0 ? (
                  <div className="flex items-center justify-center h-40 text-slate-300 text-sm">No data</div>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                        {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

              {/* Monthly Bar */}
              <div className="bg-white border-2 border-slate-100 rounded-2xl p-6 shadow-lg">
                <h2 className="text-sm font-extrabold text-slate-800 mb-1">Monthly Breakdown</h2>
                <p className="text-xs text-slate-400 mb-5">Completed vs Cancelled vs Pending</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="cancelled" name="Cancelled" fill="#ef4444" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Doctor Performance */}
              <div className="bg-white border-2 border-slate-100 rounded-2xl p-6 shadow-lg">
                <h2 className="text-sm font-extrabold text-slate-800 mb-1">Doctor Performance</h2>
                <p className="text-xs text-slate-400 mb-5">Total vs Completed</p>
                {doctorPerformance.length === 0 ? (
                  <div className="flex items-center justify-center h-40 text-slate-300 text-sm">No data</div>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={doctorPerformance} layout="vertical" margin={{ top: 5, right: 20, left: 50, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf9" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#6b7280' }} width={48} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="total" name="Total" fill="#10b981" radius={[0, 3, 3, 0]} />
                      <Bar dataKey="completed" name="Completed" fill="#0ea5e9" radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-6">
              {[
                { to: '/admin/queue', icon: ListOrdered, label: 'Queue Management', sub: 'Confirm appointments', grad: 'from-emerald-50', chip: 'bg-emerald-500 shadow-emerald-200', border: 'border-emerald-100 hover:border-emerald-300' },
                { to: '/admin/doctors', icon: Stethoscope, label: 'Manage Doctors', sub: `${doctors.length} registered`, grad: 'from-sky-50', chip: 'bg-sky-500 shadow-sky-200', border: 'border-sky-100 hover:border-sky-300' },
                { to: '/admin/appointments', icon: Calendar, label: 'All Appointments', sub: `${appointments.length} total`, grad: 'from-teal-50', chip: 'bg-teal-500 shadow-teal-200', border: 'border-teal-100 hover:border-teal-300' },
                { to: '/admin/patients', icon: Users, label: 'All Patients', sub: `${uniquePatients.length} registered`, grad: 'from-cyan-50', chip: 'bg-cyan-500 shadow-cyan-200', border: 'border-cyan-100 hover:border-cyan-300' },
              ].map(item => (
                <Link key={item.to} to={item.to}
                  className={`group relative overflow-hidden bg-gradient-to-br ${item.grad} via-white to-white border-2 ${item.border} rounded-2xl p-5 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}>
                  <item.icon size={70} strokeWidth={1.5} className="absolute -right-3 -top-3 text-slate-700 opacity-[0.06]" />
                  <div className="relative flex items-start justify-between mb-3">
                    <div className={`w-11 h-11 ${item.chip} text-white rounded-xl flex items-center justify-center shadow-lg`}>
                      <item.icon size={19} strokeWidth={2.25} />
                    </div>
                    <ArrowUpRight size={15} className="text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                  <div className="relative text-sm font-extrabold text-slate-800">{item.label}</div>
                  <div className="relative text-xs text-slate-400 mt-0.5">{item.sub}</div>
                </Link>
              ))}
            </div>

            {/* Recent Appointments Table */}
            <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-lg">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-sky-50">
                <h2 className="text-sm font-extrabold text-slate-800">Recent Appointments</h2>
                <Link to="/admin/appointments" className="text-xs text-emerald-700 hover:underline font-bold flex items-center gap-1">
                  View all <ArrowUpRight size={11} />
                </Link>
              </div>
              {appointments.slice(0, 8).length === 0 ? (
                <div className="text-center py-12 text-slate-300 text-sm">No appointments yet</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-bold text-slate-400">
                        <th className="text-left px-6 py-3">Patient</th>
                        <th className="text-left px-6 py-3">Doctor</th>
                        <th className="text-left px-6 py-3">Date & Time</th>
                        <th className="text-left px-6 py-3">Fee</th>
                        <th className="text-left px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {appointments.slice(0, 8).map(apt => {
                        const statusMap = {
                          pending: { bg: 'bg-amber-100', text: 'text-amber-700' },
                          confirmed: { bg: 'bg-sky-100', text: 'text-sky-700' },
                          queued: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
                          in_progress: { bg: 'bg-teal-100', text: 'text-teal-700' },
                          completed: { bg: 'bg-slate-100', text: 'text-slate-500' },
                          cancelled: { bg: 'bg-rose-100', text: 'text-rose-700' },
                        }
                        const s = statusMap[apt.status] || { bg: 'bg-slate-100', text: 'text-slate-500' }
                        return (
                          <tr key={apt._id} className="hover:bg-emerald-50/40 transition-colors">
                            <td className="px-6 py-3 text-xs font-bold text-slate-800">{apt.patientId?.name}</td>
                            <td className="px-6 py-3 text-xs text-slate-500">{apt.doctorId?.name}</td>
                            <td className="px-6 py-3 text-xs text-slate-400">{apt.date} — {apt.time}</td>
                            <td className="px-6 py-3 text-xs font-bold text-slate-700">PKR {apt.fee}</td>
                            <td className="px-6 py-3">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${s.bg} ${s.text}`}>
                                {apt.status.replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}