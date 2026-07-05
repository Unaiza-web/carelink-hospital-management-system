import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart, Brain, Bone, Smile, Baby, Flower2, Ear, Eye,
  Stethoscope, Syringe, Pill, Activity, Microscope,
  Thermometer, ClipboardPlus, HeartPulse, Bandage, Scan,
  ArrowRight, AlertCircle, Building2, RefreshCw
} from 'lucide-react'
import api from '../services/api'

// Known department names still get their exact, purpose-picked icon.
// Anything the admin adds later that isn't in this list falls through
// to the hash-based pool below instead of a single repeated fallback.
const knownDeptIcons = {
  Cardiology:    Heart,
  Neurology:     Brain,
  Orthopedics:   Bone,
  Dermatology:   Smile,
  Pediatrics:    Baby,
  Gynecology:    Flower2,
  Dentistry:     Smile,
  ENT:           Ear,
  Ophthalmology: Eye,
}

// Pool used for any department name we don't explicitly recognize.
// Kept generic/medical so a brand-new department never looks out of place.
const iconPool = [
  Stethoscope, Syringe, Pill, Activity, Microscope,
  Thermometer, ClipboardPlus, HeartPulse, Bandage, Scan,
]

// Palette stays inside the green/blue/white theme but with enough
// steps that departments don't visually collide as the list grows.
const accents = [
  { card: 'bg-gradient-to-br from-emerald-50 via-white to-white border-emerald-100 hover:border-emerald-300', chip: 'bg-emerald-500 shadow-emerald-200', text: 'text-emerald-700', bar: 'bg-emerald-400' },
  { card: 'bg-gradient-to-br from-sky-50 via-white to-white border-sky-100 hover:border-sky-300',         chip: 'bg-sky-500 shadow-sky-200',         text: 'text-sky-700',         bar: 'bg-sky-400'   },
  { card: 'bg-gradient-to-br from-teal-50 via-white to-white border-teal-100 hover:border-teal-300',       chip: 'bg-teal-500 shadow-teal-200',       text: 'text-teal-700',       bar: 'bg-teal-400'   },
  { card: 'bg-gradient-to-br from-cyan-50 via-white to-white border-cyan-100 hover:border-cyan-300',       chip: 'bg-cyan-500 shadow-cyan-200',       text: 'text-cyan-700',       bar: 'bg-cyan-400'   },
  { card: 'bg-gradient-to-br from-lime-50 via-white to-white border-lime-100 hover:border-lime-300',       chip: 'bg-lime-500 shadow-lime-200',       text: 'text-lime-700',       bar: 'bg-lime-400'   },
  { card: 'bg-gradient-to-br from-blue-50 via-white to-white border-blue-100 hover:border-blue-300',       chip: 'bg-blue-500 shadow-blue-200',       text: 'text-blue-700',       bar: 'bg-blue-400'   },
]

// Simple deterministic string hash — same department name always
// resolves to the same icon + color, but different names spread out
// across the pool instead of clumping on one default.
const hashString = (str = '') => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const getDeptIcon = (name) => {
  if (knownDeptIcons[name]) return knownDeptIcons[name]
  return iconPool[hashString(name) % iconPool.length]
}

const getDeptAccent = (name, index) => {
  // Blend the name hash with the render index so the very first
  // load (before any custom names) still alternates cleanly.
  const seed = name ? hashString(name) : index
  return accents[seed % accents.length]
}



// Signature element: a simple EKG / heartbeat trace used as a
// section divider. Drawn once, reused small inside empty/error states.
const PulseDivider = () => (
  <div className="w-full overflow-hidden leading-none" aria-hidden="true">
    <svg
      viewBox="0 0 1200 60"
      preserveAspectRatio="none"
      className="w-full h-10"
    >
      <polyline
        points="0,30 260,30 300,30 330,6 355,54 380,30 430,30 460,18 480,42 500,30 1200,30"
        fill="none"
        stroke="url(#pulseGradient)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="pulseGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#34d399" />
          <stop offset="70%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
    </svg>
  </div>
)

const Departments = () => {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)

  useEffect(() => { fetchDepartments() }, [])

  const fetchDepartments = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/departments')
      // Use real data directly — no fallback, no dummy
      setDepartments(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      console.error('Departments fetch error:', err)
      setError(err?.response?.data?.message || 'Could not load departments. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <div className="relative bg-gradient-to-b from-emerald-50 via-sky-50 to-white px-6 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-white border border-emerald-100 rounded-full px-4 py-1.5 mb-5 shadow-sm">
          <Stethoscope size={13} className="text-emerald-600" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
            Our Specializations
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 mb-4 tracking-tight">
          Medical <span className="text-emerald-600">Departments</span>
        </h1>
        <p className="text-slate-500 text-base max-w-lg mx-auto leading-relaxed">
          Every department here is staffed by specialists ready to see you —
          find the right one and book a doctor in a few clicks.
        </p>
      </div>

      <PulseDivider />

      <div className="max-w-7xl mx-auto px-6 py-14">

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl h-48 border border-slate-100 overflow-hidden relative"
              >
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-emerald-50 via-white to-sky-50" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
            <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center ring-4 ring-rose-50/50">
              <AlertCircle size={28} className="text-rose-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-1">Something went wrong</p>
              <p className="text-sm text-slate-400 max-w-xs">{error}</p>
            </div>
            <button
              onClick={fetchDepartments}
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-5 py-2.5 rounded-xl hover:bg-emerald-100 transition-colors"
            >
              <RefreshCw size={13} /> Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && departments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center gap-3">
            <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center ring-4 ring-sky-50/50">
              <Building2 size={28} className="text-sky-400" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No departments yet</p>
            <p className="text-sm text-slate-400 max-w-xs">
              Departments will appear here as soon as they're added.
            </p>
          </div>
        )}

        {/* Real data grid */}
        {!loading && !error && departments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments.map((dept, i) => {
              const Icon   = getDeptIcon(dept.name)
              const accent = getDeptAccent(dept.name, i)
              return (
                <div
                  key={dept._id}
                  className={`group relative border-2 ${accent.card} rounded-2xl p-6 pt-7 flex flex-col overflow-hidden
                    shadow-md hover:shadow-2xl hover:shadow-slate-300/50 hover:-translate-y-1.5
                    transition-all duration-300`}
                >
                  {/* oversized ghost icon in the corner — depth + visual weight */}
                  <Icon
                    size={96}
                    strokeWidth={1.5}
                    className={`absolute -right-4 -top-4 ${accent.text} opacity-[0.07] group-hover:opacity-[0.12] group-hover:scale-110 transition-all duration-300 pointer-events-none`}
                  />

                  {/* bottom accent bar, always visible */}
                  <span className={`absolute bottom-0 left-0 right-0 h-1.5 ${accent.bar}`} />

                  <div className={`relative w-14 h-14 ${accent.chip} text-white rounded-2xl flex items-center justify-center mb-5 shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                    <Icon size={26} strokeWidth={2.25} />
                  </div>

                  <h3 className="relative text-lg font-extrabold text-slate-800 mb-2 tracking-tight">
                    {dept.name}
                  </h3>
                  <p className="relative text-sm text-slate-500 leading-relaxed mb-7 flex-1">
                    {dept.description}
                  </p>

                  <Link
                    to={`/doctors?department=${encodeURIComponent(dept.name)}`}
                    className={`relative inline-flex items-center gap-1.5 text-sm ${accent.text} font-extrabold group-hover:gap-2.5 transition-all`}
                  >
                    View Doctors <ArrowRight size={15} strokeWidth={2.5} />
                  </Link>
                </div>
              )
            })}
          </div>
        )}

      </div>
    </div>
  )
}

export default Departments