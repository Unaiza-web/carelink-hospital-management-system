import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  Calendar,
  Building2,
  ListOrdered,
  Clock,
  CheckCircle,
  RefreshCw,
  ArrowUpRight
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie,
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
// One restrained palette reused across every chart, card and badge on this page.
const COLORS = ['#0f766e', '#0284c7', '#6366f1', '#f59e0b', '#e11d48', '#64748b']

const STATUS_STYLES = {
  pending:     'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
  confirmed:   'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
  queued:      'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200',
  in_progress: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200',
  completed:   'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200',
  cancelled:   'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200',
}
const statusBadge = (s) => STATUS_STYLES[s] || 'bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-lg text-xs">
        <p className="font-semibold text-slate-800 mb-1.5">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }
  return null
}

// Shared card chrome so every panel on the page reads as part of one system.
function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-xl p-6 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between mb-5">
          <div>
            {title && <h2 className="text-sm font-bold text-slate-800">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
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

  const kpiCards = [
    {
      label: 'Total appointments',
      value: appointments.length,
      sub: `${todayApts.length} today`,
      icon: Calendar,
      accent: 'bg-teal-100 text-teal-700',
    },
    {
      label: 'Total patients',
      value: uniquePatients.length,
      sub: 'Registered patients',
      icon: Users,
      accent: 'bg-sky-100 text-sky-700',
    },
    {
      label: 'Active doctors',
      value: doctors.length,
      sub: `${departments.length} departments`,
      icon: Stethoscope,
      accent: 'bg-indigo-100 text-indigo-700',
    },
    {
      label: 'Completion rate',
      value: `${completionRate}%`,
      sub: `${appointments.filter(a => a.status === 'completed').length} completed`,
      icon: CheckCircle,
      accent: 'bg-emerald-100 text-emerald-700',
    },
  ]

  const todaySummary = [
    { label: 'Total today', value: todayApts.length },
    { label: 'Pending', value: todayApts.filter(a => a.status === 'pending').length },
    { label: 'In queue', value: todayApts.filter(a => ['queued', 'in_progress'].includes(a.status)).length },
    { label: 'Completed', value: todayApts.filter(a => a.status === 'completed').length },
  ]

  const quickLinks = [
    { to: '/admin/queue', icon: ListOrdered, label: 'Queue management', sub: 'Confirm appointments', accent: 'bg-teal-100 text-teal-700' },
    { to: '/admin/doctors', icon: Stethoscope, label: 'Manage doctors', sub: `${doctors.length} registered`, accent: 'bg-sky-100 text-sky-700' },
    { to: '/admin/appointments', icon: Calendar, label: 'All appointments', sub: `${appointments.length} total`, accent: 'bg-indigo-100 text-indigo-700' },
    { to: '/admin/patients', icon: Users, label: 'All patients', sub: `${uniquePatients.length} registered`, accent: 'bg-emerald-100 text-emerald-700' },
  ]

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-6 md:p-8 bg-slate-50 min-h-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-teal-700 mb-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide">CareLink admin</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Analytics dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">
              {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-500 font-medium bg-white border border-slate-200 px-3 py-2 rounded-lg">
              Updated {lastUpdated.toLocaleTimeString()}
            </div>
            <button onClick={fetchData}
              className="flex items-center gap-2 bg-teal-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-teal-800 transition-colors shadow-sm">
              <RefreshCw size={15} /> Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {kpiCards.map((card) => (
                <div key={card.label} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.accent}`}>
                      <card.icon size={18} strokeWidth={2.25} />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 tracking-tight">{card.value}</div>
                  <div className="text-sm font-semibold text-slate-700 mt-1">{card.label}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{card.sub}</div>
                </div>
              ))}
            </div>

            {/* Today Summary Bar */}
            <Panel title="Today's overview" subtitle={today} className="mb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {todaySummary.map(s => (
                  <div key={s.label} className="rounded-lg p-4 text-center bg-slate-50 border border-slate-100">
                    <div className="text-xl font-bold text-slate-900">{s.value}</div>
                    <div className="text-xs text-slate-500 mt-1 font-medium">{s.label}</div>
                  </div>
                ))}
              </div>
            </Panel>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

              <Panel
                title="Monthly appointments"
                subtitle={`${new Date().getFullYear()} overview`}
                action={
                  <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-600 inline-block" />Total</span>
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-500 inline-block" />Completed</span>
                  </div>
                }
                className="md:col-span-2"
              >
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f766e" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="total" name="Total" stroke="#0f766e" strokeWidth={2} fill="url(#totalGrad)" dot={{ fill: '#0f766e', r: 3 }} />
                    <Area type="monotone" dataKey="completed" name="Completed" stroke="#0284c7" strokeWidth={2} fill="url(#completedGrad)" dot={{ fill: '#0284c7', r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Status breakdown" subtitle="All appointments">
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
              </Panel>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">

              <Panel title="Monthly breakdown" subtitle="Completed vs cancelled vs pending">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Bar dataKey="completed" name="Completed" fill="#0f766e" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="cancelled" name="Cancelled" fill="#e11d48" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Doctor performance" subtitle="Total vs completed">
                {doctorPerformance.length === 0 ? (
                  <div className="flex items-center justify-center h-40 text-slate-300 text-sm">No data</div>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={doctorPerformance} layout="vertical" margin={{ top: 5, right: 20, left: 50, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={48} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="total" name="Total" fill="#0f766e" radius={[0, 3, 3, 0]} />
                      <Bar dataKey="completed" name="Completed" fill="#0284c7" radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Panel>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {quickLinks.map(item => (
                <Link key={item.to} to={item.to}
                  className="group bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.accent}`}>
                      <item.icon size={18} strokeWidth={2.25} />
                    </div>
                    <ArrowUpRight size={15} className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                  <div className="text-sm font-bold text-slate-800">{item.label}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.sub}</div>
                </Link>
              ))}
            </div>

            {/* Recent Appointments Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-800">Recent appointments</h2>
                <Link to="/admin/appointments" className="text-xs text-teal-700 hover:underline font-semibold flex items-center gap-1">
                  View all <ArrowUpRight size={11} />
                </Link>
              </div>
              {appointments.slice(0, 8).length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">No appointments yet</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        <th className="text-left px-6 py-3">Patient</th>
                        <th className="text-left px-6 py-3">Doctor</th>
                        <th className="text-left px-6 py-3">Date & time</th>
                        <th className="text-left px-6 py-3">Fee</th>
                        <th className="text-left px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appointments.slice(0, 8).map(apt => (
                        <tr key={apt._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3.5 text-sm font-semibold text-slate-800">{apt.patientId?.name}</td>
                          <td className="px-6 py-3.5 text-sm text-slate-500">{apt.doctorId?.name}</td>
                          <td className="px-6 py-3.5 text-xs text-slate-400">{apt.date} · {apt.time}</td>
                          <td className="px-6 py-3.5 text-sm font-semibold text-slate-700">PKR {apt.fee}</td>
                          <td className="px-6 py-3.5">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${statusBadge(apt.status)}`}>
                              {apt.status.replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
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