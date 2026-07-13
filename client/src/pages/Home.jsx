import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Shield, Calendar, FileText, Pill,
  Lock, Smartphone, Star, CheckCircle, Phone, Mail,
  MapPin, Users, Stethoscope, Building2, Clock,
  ChevronRight, HeartPulse, BadgeCheck, Zap, Sparkles
} from 'lucide-react'
import api from '../services/api'
import heroDoctorImg from '../assets/hero-doctor.png'

const API_BASE_URL = import.meta.env.VITE_API_URL;

const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath
  return `${API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`
}

const useInView = (threshold = 0.1) => {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, inView]
}

// Animated count-up hook — triggers once the number enters view
const useCountUp = (target, inView, duration = 1400) => {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!inView) return
    let start = null
    const numericTarget = typeof target === 'number' ? target : parseInt(target) || 0
    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.floor(eased * numericTarget))
      if (progress < 1) requestAnimationFrame(step)
      else setValue(numericTarget)
    }
    requestAnimationFrame(step)
  }, [inView, target, duration])
  return value
}

const features = [
  { icon: BadgeCheck, title: 'Verified Doctors', desc: 'All professionals are certified and thoroughly background-checked before joining.' },
  { icon: Zap,        title: 'Instant Booking',  desc: 'Confirm your appointment in under two minutes, around the clock.' },
  { icon: FileText,   title: 'Medical Records',  desc: 'Your complete health history stored securely in one place.' },
  { icon: Pill,       title: 'Digital Prescriptions', desc: 'Receive and manage prescriptions online without the paperwork.' },
  { icon: Lock,       title: 'Secure Platform',  desc: 'End-to-end encrypted data with industry-standard privacy controls.' },
  { icon: Smartphone, title: 'Mobile Friendly',  desc: 'Full access from any device — desktop, tablet, or phone.' },
]

const steps = [
  { icon: Stethoscope, num: '01', title: 'Find a Doctor',      desc: 'Search by specialty or name' },
  { icon: Calendar,    num: '02', title: 'Choose a Slot',      desc: 'Pick from available times' },
  { icon: CheckCircle, num: '03', title: 'Book Appointment',   desc: 'Confirm your booking instantly' },
  { icon: HeartPulse,  num: '04', title: 'Get Consultation',   desc: 'In-clinic or video visit' },
]

const deptAccents = [
  { bg: 'bg-sky-50',    border: 'border-sky-100',    text: 'text-sky-500',    glow: 'hover:shadow-sky-200/60',    gradTo: 'to-sky-100'    },
  { bg: 'bg-emerald-50',border: 'border-emerald-100',text: 'text-emerald-500',glow: 'hover:shadow-emerald-200/60',gradTo: 'to-emerald-100'},
  { bg: 'bg-violet-50', border: 'border-violet-100', text: 'text-violet-500', glow: 'hover:shadow-violet-200/60', gradTo: 'to-violet-100' },
  { bg: 'bg-rose-50',   border: 'border-rose-100',   text: 'text-rose-500',   glow: 'hover:shadow-rose-200/60',   gradTo: 'to-rose-100'   },
  { bg: 'bg-amber-50',  border: 'border-amber-100',  text: 'text-amber-500',  glow: 'hover:shadow-amber-200/60',  gradTo: 'to-amber-100'  },
  { bg: 'bg-teal-50',   border: 'border-teal-100',   text: 'text-teal-500',   glow: 'hover:shadow-teal-200/60',   gradTo: 'to-teal-100'   },
  { bg: 'bg-indigo-50', border: 'border-indigo-100', text: 'text-indigo-500', glow: 'hover:shadow-indigo-200/60', gradTo: 'to-indigo-100' },
  { bg: 'bg-cyan-50',   border: 'border-cyan-100',   text: 'text-cyan-500',   glow: 'hover:shadow-cyan-200/60',   gradTo: 'to-cyan-100'   },
]

export default function Home() {
  const navigate = useNavigate()
  const [doctors,     setDoctors]     = useState([])
  const [departments, setDepartments] = useState([])
  const [stats,       setStats]       = useState({ doctors: 0, patients: 0, departments: 0 })
  const [loading,     setLoading]     = useState(true)

  const [heroRef,  heroInView]  = useInView()
  const [deptRef,  deptInView]  = useInView()
  const [docRef,   docInView]   = useInView()
  const [stepsRef, stepsInView] = useInView(0.2)
  const [featRef,  featInView]  = useInView()
  const [statsRef, statsInView] = useInView(0.4)

  const doctorCount  = useCountUp(stats.doctors, statsInView)
  const patientCount = useCountUp(stats.patients, statsInView)
  const deptCount    = useCountUp(stats.departments, statsInView)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [dr, dep] = await Promise.all([
        api.get('/doctors'),
        api.get('/departments'),
      ])
      setDoctors(dr.data.slice(0, 3))
      setDepartments(dep.data)
      setStats({
        doctors:     dr.data.length,
        patients:    dr.data.length > 0 ? dr.data.length * 15 : 0,
        departments: dep.data.length,
      })
    } catch (e) {
      console.log(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gradient-to-b from-sky-50 via-white to-emerald-50/40 overflow-x-hidden">

      {/* Global keyframes for this page's motion */}
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -30px) scale(1.05); }
        }
        @keyframes floatSlower {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, 25px) scale(1.08); }
        }
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes gentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes drawLine {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes ringPulse {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5); }
          70% { box-shadow: 0 0 0 14px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
        @keyframes shine {
          0% { transform: translateX(-120%) skewX(-15deg); }
          100% { transform: translateX(220%) skewX(-15deg); }
        }
        .blob-a { animation: floatSlow 9s ease-in-out infinite; }
        .blob-b { animation: floatSlower 11s ease-in-out infinite; }
        .text-shimmer {
          background-size: 200% auto;
          animation: shimmer 4s linear infinite;
        }
        .bob { animation: gentleBob 4s ease-in-out infinite; }
        .bob-delay { animation: gentleBob 4s ease-in-out infinite; animation-delay: 1.2s; }
        .line-draw { transform-origin: left; animation: drawLine 1.2s ease forwards; }
        .ring-pulse { animation: ringPulse 2.2s infinite; }
        .shine-btn { position: relative; overflow: hidden; }
        .shine-btn::after {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 40%; height: 100%;
          background: linear-gradient(120deg, transparent, rgba(255,255,255,0.55), transparent);
          transform: translateX(-120%) skewX(-15deg);
        }
        .shine-btn:hover::after { animation: shine 0.9s ease forwards; }
        .tilt-card { transition: transform 0.35s ease, box-shadow 0.35s ease; }
        .tilt-card:hover { transform: translateY(-6px) rotate(-0.4deg) scale(1.02); }
        .grad-border {
          position: relative;
          background: linear-gradient(white, white) padding-box,
                      linear-gradient(135deg, #38bdf8, #34d399) border-box;
          border: 2px solid transparent;
        }
      `}</style>

      {/* ───────────── HERO ───────────── */}
      <section ref={heroRef} className="relative bg-gradient-to-br from-white via-sky-50/60 to-emerald-50/50 px-6 pt-16 pb-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="blob-a absolute top-[-120px] right-[-120px] w-[520px] h-[520px] rounded-full bg-gradient-to-br from-sky-200/60 to-emerald-100/40 blur-3xl" />
          <div className="blob-b absolute bottom-[-80px] left-[-80px] w-80 h-80 rounded-full bg-gradient-to-tr from-emerald-100/60 to-sky-100/40 blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-40 h-40 rounded-full bg-sky-100/30 blur-2xl blob-a" />
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-14 items-center relative z-10">

          <div className={heroInView ? 'animate-fade-up' : 'opacity-0'}>
            <span className="inline-flex items-center gap-2 text-sky-600 text-xs font-semibold px-4 py-1.5 rounded-full bg-sky-50 border border-sky-200 mb-6 shadow-sm">
              <Shield size={12} className="animate-pulse" />
              Pakistan's Trusted Healthcare Platform
              <Sparkles size={11} className="text-emerald-500" />
            </span>

            <h1 className="text-5xl font-extrabold text-gray-900 leading-[1.15] tracking-tight mb-5">
              Your Health,<br />
              <span
                className="text-shimmer text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-emerald-400 to-sky-500"
              >
                Our Priority
              </span>
            </h1>

            <p className="text-gray-500 text-[15px] leading-relaxed mb-9 max-w-md">
              Book appointments with verified healthcare professionals, manage
              your medical records, and receive quality care — anywhere, anytime.
            </p>

            <div className="flex flex-wrap gap-3 mb-12">
              <Link
                to="/doctors"
                className="shine-btn inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-7 py-3.5 rounded-xl text-sm font-semibold transition-all hover:shadow-xl hover:shadow-sky-300/50 hover:-translate-y-0.5 shadow-md shadow-sky-200"
              >
                <Calendar size={15} />
                Book Appointment
              </Link>
              <Link
                to="/doctors"
                className="shine-btn inline-flex items-center gap-2 border-2 border-emerald-400 text-emerald-600 hover:bg-emerald-50 hover:shadow-lg hover:shadow-emerald-100 px-7 py-3.5 rounded-xl text-sm font-semibold transition-all hover:-translate-y-0.5"
              >
                <Stethoscope size={15} />
                Find Doctors
              </Link>
            </div>

            <div ref={statsRef} className="flex gap-10 flex-wrap">
              {[
                { icon: Stethoscope, val: doctorCount,                         label: 'Doctors'     },
                { icon: Users,       val: patientCount > 0 ? `${patientCount}+` : '0', label: 'Patients'    },
                { icon: Building2,   val: deptCount,                          label: 'Departments' },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3 group cursor-default">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:bg-sky-100">
                    <s.icon size={16} className="text-sky-500" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-gray-900 leading-none tabular-nums">{s.val}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`relative ${heroInView ? 'animate-fade-up' : 'opacity-0'}`} style={{ animationDelay: '0.15s' }}>
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-sky-200/60 ring-1 ring-sky-100 group">
              <img
                src={heroDoctorImg}
                alt="CareLink Healthcare"
                className="w-full h-[460px] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sky-900/20 to-transparent" />
            </div>

            <div className="bob absolute -left-5 top-10 bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-xl border border-sky-100 flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center ring-pulse">
                <CheckCircle size={16} className="text-emerald-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-800">
                  {stats.doctors} {stats.doctors === 1 ? 'Doctor' : 'Doctors'} Available
                </p>
                <p className="text-[11px] text-gray-400">Online now</p>
              </div>
            </div>

            <div className="bob-delay absolute -right-5 bottom-10 bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-xl border border-sky-100 flex items-center gap-3">
              <div className="w-8 h-8 bg-sky-50 rounded-lg flex items-center justify-center">
                <Clock size={16} className="text-sky-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-800">Instant Booking</p>
                <p className="text-[11px] text-gray-400">Book in 2 minutes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── DEPARTMENTS ───────────── */}
      <section ref={deptRef} className="px-6 py-20 bg-gradient-to-b from-sky-100/70 via-emerald-50/50 to-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-60">
          <div className="blob-a absolute top-10 left-10 w-64 h-64 rounded-full bg-sky-200/40 blur-3xl" />
          <div className="blob-b absolute bottom-10 right-10 w-64 h-64 rounded-full bg-emerald-200/40 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className={`text-center mb-12 ${deptInView ? 'animate-fade-up' : 'opacity-0'}`}>
            <p className="text-sky-500 text-xs font-bold uppercase tracking-widest mb-2">Specializations</p>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Browse by Department</h2>
            <p className="text-gray-400 text-sm">Tap any department to find the right specialist</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-36 animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : departments.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Building2 size={40} className="mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No departments found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {departments.map((dept, i) => {
                const accent = deptAccents[i % deptAccents.length]
                return (
                  <button
                    key={dept._id}
                    onClick={() => navigate(`/doctors?department=${encodeURIComponent(dept.name)}`)}
                    style={{ animationDelay: `${i * 0.06}s` }}
                    className={`tilt-card relative ${deptInView ? 'animate-fade-up' : 'opacity-0'} bg-gradient-to-br from-white ${accent.gradTo} border-2 ${accent.border} rounded-2xl p-5 text-left overflow-hidden hover:shadow-xl ${accent.glow} transition-shadow duration-200 group`}
                  >
                    {/* soft glow blob inside card, reveals on hover */}
                    <div className={`absolute -top-6 -right-6 w-20 h-20 rounded-full ${accent.bg} blur-2xl opacity-0 group-hover:opacity-80 transition-opacity duration-300`} />

                    <div className={`relative w-11 h-11 ${accent.bg} ${accent.text} rounded-xl flex items-center justify-center mb-3 text-base font-bold border ${accent.border} shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}>
                      {dept.name?.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="relative text-sm font-semibold text-gray-900 mb-1">{dept.name}</h3>
                    <p className="relative text-xs text-gray-400 line-clamp-2">{dept.description}</p>
                    <div className={`relative flex items-center gap-1 mt-3 text-xs ${accent.text} font-semibold opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1`}>
                      View Doctors <ChevronRight size={11} />
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ───────────── DOCTORS ───────────── */}
      <section ref={docRef} className="px-6 py-20 bg-gradient-to-b from-white via-emerald-50/40 to-sky-50/50 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-50">
          <div className="blob-b absolute top-20 right-0 w-72 h-72 rounded-full bg-emerald-100/50 blur-3xl" />
          <div className="blob-a absolute bottom-0 left-10 w-72 h-72 rounded-full bg-sky-100/50 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className={`text-center mb-12 ${docInView ? 'animate-fade-up' : 'opacity-0'}`}>
            <p className="text-emerald-500 text-xs font-bold uppercase tracking-widest mb-2">Our Team</p>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Meet Our Doctors</h2>
            <p className="text-gray-400 text-sm">Experienced professionals dedicated to your care</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-50 rounded-2xl h-72 animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Stethoscope size={40} className="mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No doctors registered yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {doctors.map((doc, i) => (
                <div
                  key={doc._id}
                  style={{ animationDelay: `${i * 0.1}s` }}
                  className={`tilt-card relative ${docInView ? 'animate-fade-up' : 'opacity-0'} bg-white/80 backdrop-blur-sm border border-white rounded-2xl overflow-hidden group shadow-md shadow-sky-100/50 hover:shadow-2xl hover:shadow-emerald-200/50 transition-all duration-300`}
                >
                  {/* subtle gradient frame that glows on hover */}
                  <div className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-sky-200 transition-colors duration-300" />

                  <div className="h-1.5 bg-gradient-to-r from-sky-400 via-emerald-400 to-sky-400 bg-[length:200%_auto] group-hover:animate-[shimmer_1.5s_linear_infinite]" />

                  {/* floating rating badge */}
                  <span className="absolute top-5 right-5 flex items-center gap-1 bg-amber-50 border border-amber-100 text-amber-600 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {doc.rating || '4.8'}
                  </span>

                  <div className="p-6 pt-7">
                    <div className="flex items-center gap-4 mb-5">
                      <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-sky-50 to-emerald-50 border-2 border-white ring-2 ring-sky-100 flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105">
                        {doc.image
                          ? <img src={getImageUrl(doc.image)} alt={doc.name} className="w-full h-full object-cover" />
                          : <span className="text-2xl font-bold text-sky-500">{doc.name?.charAt(0)}</span>
                        }
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">{doc.name}</h3>
                        <p className="text-xs text-sky-500 font-semibold mt-0.5">{doc.specialization}</p>
                        <p className="text-xs text-gray-400">{doc.qualification}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500 py-3 border-y border-gray-100 mb-5 bg-gradient-to-r from-sky-50/40 to-emerald-50/40 -mx-2 px-2 rounded-lg">
                      <span className="flex items-center gap-1.5">
                        <Clock size={12} className="text-sky-400" />
                        {doc.experience} yrs exp
                      </span>
                      <span className="font-bold text-emerald-600">PKR {doc.fee}</span>
                    </div>

                    <Link
                      to={`/doctors/${doc._id}`}
                      className="shine-btn flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-semibold border-2 border-sky-400 text-sky-500 group-hover:bg-gradient-to-r group-hover:from-sky-500 group-hover:to-emerald-500 group-hover:text-white group-hover:border-transparent transition-all duration-300"
                    >
                      Book Appointment <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className={`text-center mt-10 ${docInView ? 'animate-fade-up' : 'opacity-0'}`} style={{ animationDelay: '0.35s' }}>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 border-2 border-gray-200 text-gray-600 px-8 py-3 rounded-xl text-sm font-semibold hover:border-sky-400 hover:text-sky-500 hover:shadow-md transition-all"
            >
              View All Doctors <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── HOW IT WORKS ───────────── */}
      <section ref={stepsRef} className="px-6 py-20 bg-gradient-to-br from-sky-500 via-sky-400 to-emerald-400 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="blob-a absolute top-0 right-0 w-72 h-72 rounded-full bg-white blur-3xl" />
          <div className="blob-b absolute bottom-0 left-0 w-72 h-72 rounded-full bg-white blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className={`text-center mb-14 ${stepsInView ? 'animate-fade-up' : 'opacity-0'}`}>
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-2">Process</p>
            <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
            <p className="text-white/70 text-sm">Book an appointment in 4 simple steps</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
            {steps.map((step, i) => (
              <div
                key={i}
                style={{ animationDelay: `${i * 0.1}s` }}
                className={`${stepsInView ? 'animate-fade-up' : 'opacity-0'} relative text-center group`}
              >
                {i < steps.length - 1 && (
                  <div
                    style={{ animationDelay: `${0.3 + i * 0.15}s` }}
                    className={`line-draw hidden md:block absolute top-7 left-[calc(50%+28px)] right-[-50%] h-px bg-white/40 ${stepsInView ? '' : 'scale-x-0'}`}
                  />
                )}
                <div className="w-14 h-14 bg-white/20 border-2 border-white/40 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:bg-white/30">
                  <step.icon size={22} className="text-white" />
                </div>
                <p className="text-white/50 text-[10px] font-bold tracking-widest mb-1">{step.num}</p>
                <h3 className="text-sm font-bold text-white mb-1">{step.title}</h3>
                <p className="text-xs text-white/60">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── FEATURES ───────────── */}
      <section ref={featRef} className="px-6 py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className={`text-center mb-12 ${featInView ? 'animate-fade-up' : 'opacity-0'}`}>
            <p className="text-sky-500 text-xs font-bold uppercase tracking-widest mb-2">Benefits</p>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Why Choose CareLink?</h2>
            <p className="text-gray-400 text-sm">Everything you need for better healthcare in one place</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div
                key={f.title}
                style={{ animationDelay: `${i * 0.08}s` }}
                className={`tilt-card ${featInView ? 'animate-fade-up' : 'opacity-0'} bg-white border border-gray-100 rounded-2xl p-6 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-100 transition-all duration-200 group`}
              >
                <div className="w-11 h-11 bg-sky-50 group-hover:bg-gradient-to-br group-hover:from-sky-500 group-hover:to-emerald-400 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:rotate-[8deg] group-hover:scale-110">
                  <f.icon size={20} className="text-sky-500 group-hover:text-white transition-colors duration-200" />
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative bg-gradient-to-br from-sky-500 to-emerald-400 rounded-3xl p-12 shadow-2xl shadow-sky-200/50 overflow-hidden group">
            <div
              className="absolute inset-0 opacity-10 transition-opacity duration-500 group-hover:opacity-20"
              style={{
                backgroundImage: 'radial-gradient(circle at 20% 30%, white 1.5px, transparent 1.5px), radial-gradient(circle at 80% 70%, white 1.5px, transparent 1.5px)',
                backgroundSize: '32px 32px'
              }}
            />
            <div className="blob-a absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                Ready to take control<br />of your health?
              </h2>
              <p className="text-white/80 text-sm mb-8 max-w-md mx-auto">
                Join patients across Pakistan who trust CareLink for fast, verified, and affordable care.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link
                  to="/register"
                  className="shine-btn bg-white text-sky-600 px-8 py-3 rounded-xl text-sm font-bold hover:bg-sky-50 transition-all hover:shadow-xl hover:-translate-y-0.5 shadow-lg"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/doctors"
                  className="border-2 border-white/40 text-white px-8 py-3 rounded-xl text-sm font-semibold hover:bg-white/10 hover:border-white/70 transition-all"
                >
                  Browse Doctors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── FOOTER ───────────── */}
      <footer className="bg-gray-950 text-gray-400 px-6 py-14">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div>
            <div className="text-2xl font-bold mb-4">
              <span className="text-sky-400">Care</span>
              <span className="text-emerald-400">Link</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-5">
              Pakistan's trusted digital healthcare platform connecting patients with verified professionals.
            </p>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-sky-500 hover:scale-110 transition-all cursor-pointer text-xs text-white font-bold">f</div>
              <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-sky-500 hover:scale-110 transition-all cursor-pointer text-xs text-white font-bold">in</div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-gray-200 mb-4 uppercase tracking-wider">Platform</p>
            <div className="space-y-2.5">
              <Link to="/doctors"     className="block text-xs text-gray-500 hover:text-sky-400 transition-colors">Find Doctors</Link>
              <Link to="/departments" className="block text-xs text-gray-500 hover:text-sky-400 transition-colors">Departments</Link>
              <Link to="/about"       className="block text-xs text-gray-500 hover:text-sky-400 transition-colors">About Us</Link>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-gray-200 mb-4 uppercase tracking-wider">Account</p>
            <div className="space-y-2.5">
              <Link to="/login"    className="block text-xs text-gray-500 hover:text-sky-400 transition-colors">Login</Link>
              <Link to="/register" className="block text-xs text-gray-500 hover:text-sky-400 transition-colors">Register as Patient</Link>
              <Link to="/register" className="block text-xs text-gray-500 hover:text-sky-400 transition-colors">Register as Doctor</Link>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-gray-200 mb-4 uppercase tracking-wider">Contact</p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-gray-500"><Mail    size={12} /> support@carelink.pk</div>
              <div className="flex items-center gap-2 text-xs text-gray-500"><Phone   size={12} /> +92 300 000 0000</div>
              <div className="flex items-center gap-2 text-xs text-gray-500"><MapPin  size={12} /> Karachi, Pakistan</div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">© 2026 CareLink. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-gray-600">
            <span className="hover:text-gray-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-gray-400 cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  )
}