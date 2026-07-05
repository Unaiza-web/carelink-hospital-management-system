import { Shield, Clock, Award, Users, Heart, CheckCircle, Sparkles } from 'lucide-react'

const team = [
  { name: 'Dr. Sarah Ahmed', role: 'Chief Medical Officer', exp: '20 years experience', photo: '' },
  { name: 'Dr. Usman Khan', role: 'Head of Cardiology', exp: '15 years experience', photo: '' },
  { name: 'Dr. Ayesha Malik', role: 'Head of Neurology', exp: '12 years experience', photo: '' },
  { name: 'Dr. Ali Hassan', role: 'Head of Orthopedics', exp: '18 years experience', photo: '' },
]
// 👆 Put each doctor's real photo URL (or an imported local image) in `photo`.
// Leave it as '' and the card automatically falls back to the icon avatar below —
// so the page never breaks even if a photo is missing.

// Values now use the same two-tone system as Departments — everything
// stays inside the emerald/sky palette instead of red/yellow/etc.
const values = [
  { icon: Heart,  title: 'Patient First',  desc: 'Every decision we make is centered around patient wellbeing and comfort.',   chip: 'bg-emerald-500 shadow-emerald-200', card: 'from-emerald-50' },
  { icon: Shield, title: 'Integrity',      desc: 'We uphold the highest standards of medical ethics and transparency.',        chip: 'bg-sky-500 shadow-sky-200',         card: 'from-sky-50'     },
  { icon: Award,  title: 'Excellence',     desc: 'We strive for excellence in every aspect of healthcare delivery.',           chip: 'bg-teal-500 shadow-teal-200',       card: 'from-teal-50'    },
  { icon: Users,  title: 'Collaboration',  desc: 'Our multidisciplinary teams work together for the best outcomes.',           chip: 'bg-cyan-500 shadow-cyan-200',       card: 'from-cyan-50'    },
]

const teamAccents = [
  { ring: 'ring-emerald-100', bg: 'bg-emerald-500', text: 'text-emerald-700' },
  { ring: 'ring-sky-100',     bg: 'bg-sky-500',     text: 'text-sky-700'     },
  { ring: 'ring-teal-100',    bg: 'bg-teal-500',    text: 'text-teal-700'    },
  { ring: 'ring-cyan-100',    bg: 'bg-cyan-500',    text: 'text-cyan-700'    },
]

// Reused signature element from Departments.jsx for visual continuity
// across the site — same pulse-line motif, same gradient.
const PulseDivider = () => (
  <div className="w-full overflow-hidden leading-none" aria-hidden="true">
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-10">
      <polyline
        points="0,30 260,30 300,30 330,6 355,54 380,30 430,30 460,18 480,42 500,30 1200,30"
        fill="none"
        stroke="url(#pulseGradientAbout)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="pulseGradientAbout" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#34d399" />
          <stop offset="70%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
    </svg>
  </div>
)

const About = () => {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-b from-emerald-50 via-sky-50 to-white px-6 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-white border border-emerald-100 rounded-full px-4 py-1.5 mb-5 shadow-sm">
          <Sparkles size={13} className="text-emerald-600" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
            Who We Are
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 mb-4 tracking-tight">
          About <span className="text-emerald-600">Care</span><span className="text-sky-600">Link</span>
        </h1>
        <p className="text-slate-500 text-base max-w-xl mx-auto leading-relaxed">
          Connecting patients with trusted healthcare professionals to deliver
          quality medical care, anytime and anywhere.
        </p>
      </div>

      <PulseDivider />

      {/* ── Mission & Vision ── */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-white border-2 border-emerald-100 rounded-2xl p-8 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <Clock size={110} strokeWidth={1.5} className="absolute -right-5 -top-5 text-emerald-700 opacity-[0.06]" />
            <div className="relative w-14 h-14 bg-emerald-500 text-white rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-emerald-200">
              <Clock size={24} strokeWidth={2.25} />
            </div>
            <h2 className="relative text-xl font-extrabold text-slate-800 mb-3">Our Mission</h2>
            <p className="relative text-slate-500 text-sm leading-relaxed">
              To make quality healthcare accessible to everyone by connecting patients
              with verified healthcare professionals through a seamless digital platform.
              We believe that distance and logistics should never be a barrier to receiving
              proper medical care.
            </p>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-white border-2 border-sky-100 rounded-2xl p-8 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <Award size={110} strokeWidth={1.5} className="absolute -right-5 -top-5 text-sky-700 opacity-[0.06]" />
            <div className="relative w-14 h-14 bg-sky-500 text-white rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-sky-200">
              <Award size={24} strokeWidth={2.25} />
            </div>
            <h2 className="relative text-xl font-extrabold text-slate-800 mb-3">Our Vision</h2>
            <p className="relative text-slate-500 text-sm leading-relaxed">
              To become the most trusted digital healthcare platform in the region,
              where every patient receives personalized care and every doctor can
              manage their practice efficiently — all in one place.
            </p>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="bg-gradient-to-r from-emerald-500 to-sky-500 px-6 py-14">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
          {[
            { num: '50,000+', label: 'Patients Served' },
            { num: '500+',    label: 'Verified Doctors' },
            { num: '25+',     label: 'Departments' },
            { num: '98%',     label: 'Satisfaction Rate' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-4xl font-extrabold mb-1 tracking-tight">{s.num}</div>
              <div className="text-sm opacity-90 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Values ── */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">Our Values</h2>
          <p className="text-slate-500 text-sm">The principles that guide everything we do</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v) => (
            <div
              key={v.title}
              className={`relative overflow-hidden bg-gradient-to-br ${v.card} via-white to-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
            >
              <v.icon size={90} strokeWidth={1.5} className="absolute -right-4 -top-4 text-slate-700 opacity-[0.05]" />
              <div className={`relative w-12 h-12 ${v.chip} text-white rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                <v.icon size={20} strokeWidth={2.25} />
              </div>
              <h3 className="relative text-base font-bold text-slate-800 mb-2">{v.title}</h3>
              <p className="relative text-sm text-slate-500 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Why Us ── */}
      <div className="bg-gradient-to-br from-emerald-50/60 via-sky-50/40 to-white px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800 mb-4 tracking-tight">
                Why choose CareLink?
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                We combine technology with compassionate care to give patients
                the best healthcare experience possible.
              </p>
              <div className="space-y-3">
                {[
                  'All doctors are verified and certified professionals',
                  'Book appointments in under 2 minutes',
                  'Secure and encrypted patient data',
                  'Digital prescriptions and medical records',
                  'Available 24/7 for emergency support',
                  'Seamless online and in-clinic consultations',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3 bg-white border border-slate-100 rounded-xl px-4 py-3 shadow-sm">
                    <CheckCircle size={17} className="text-emerald-500 mt-0.5 shrink-0" strokeWidth={2.25} />
                    <span className="text-sm text-slate-600 font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative bg-gradient-to-br from-emerald-500 to-sky-500 rounded-2xl h-80 flex items-center justify-center shadow-xl shadow-emerald-100 overflow-hidden">
              <Shield size={220} strokeWidth={1} className="absolute -right-10 -bottom-10 text-white opacity-10" />
              <div className="relative text-center text-white px-8">
                <div className="w-16 h-16 bg-white/15 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield size={30} strokeWidth={2} />
                </div>
                <p className="text-xl font-extrabold">Trusted Healthcare</p>
                <p className="text-sm opacity-85 mt-2">Your health, our priority</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Team ── */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">Our Leadership Team</h2>
          <p className="text-slate-500 text-sm">Experienced professionals leading the way</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {team.map((member, i) => {
            const accent = teamAccents[i % teamAccents.length]
            return (
              <div
                key={member.name}
                className="bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl p-6 text-center shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`relative w-16 h-16 rounded-full mx-auto mb-4 shadow-lg ring-4 ${accent.ring} overflow-hidden ${member.photo ? '' : accent.bg}`}>
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add(accent.bg) }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Users size={26} className="text-white" strokeWidth={2.25} />
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-800 mb-1">{member.name}</h3>
                <p className={`text-xs font-semibold mb-1 ${accent.text}`}>{member.role}</p>
                <p className="text-xs text-slate-400">{member.exp}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 px-6 py-10 text-center">
        <div className="text-xl font-extrabold mb-2">
          <span className="text-emerald-400">Care</span>
          <span className="text-sky-400">Link</span>
        </div>
        <p className="text-sm mb-4">Your health, our priority.</p>
        <div className="flex justify-center gap-6 text-xs">
          <a href="#" className="hover:text-white transition-colors">About</a>
          <a href="#" className="hover:text-white transition-colors">Contact</a>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
        <p className="text-xs mt-4">© 2025 CareLink. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default About