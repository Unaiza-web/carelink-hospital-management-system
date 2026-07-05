import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Calendar, Pill, User,
  ListOrdered, FileText, Printer, FlaskConical
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/queue', icon: ListOrdered, label: 'My Queue' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/patient/profile', icon: User, label: 'Profile' },
]

function PrescriptionCard({ pres }) {
  const handlePrint = () => {
    const win = window.open('', '', 'width=800,height=600')
    win.document.write(`
      <html><head><title>Prescription — CareLink</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 40px; color: #1f2937; background: white; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 20px; border-bottom: 3px solid #0EA5E9; margin-bottom: 28px; }
        .logo { font-size: 24px; font-weight: 900; }
        .logo .c1 { color: #0EA5E9; }
        .logo .c2 { color: #22C55E; }
        .tagline { font-size: 11px; color: #9ca3af; margin-top: 3px; }
        .doctor-info { text-align: right; font-size: 12px; color: #6b7280; }
        .doctor-info strong { color: #1f2937; font-size: 14px; display: block; margin-bottom: 2px; }
        .rx-label { font-size: 48px; color: #0EA5E9; font-weight: 900; opacity: 0.15; position: absolute; top: 120px; left: 40px; }
        .patient-box { background: #f0f9ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 16px 20px; margin-bottom: 28px; }
        .patient-box .label { font-size: 10px; color: #0EA5E9; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
        .patient-box .name { font-size: 16px; font-weight: 700; color: #1f2937; }
        .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; margin-bottom: 12px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
        thead tr { background: linear-gradient(135deg, #0EA5E9, #22C55E); }
        th { padding: 10px 14px; text-align: left; font-size: 11px; font-weight: 700; color: white; }
        td { padding: 10px 14px; font-size: 12px; border-bottom: 1px solid #f3f4f6; }
        tr:nth-child(even) td { background: #f9fafb; }
        .notes-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 14px 18px; margin-bottom: 40px; }
        .footer { display: flex; justify-content: space-between; align-items: flex-end; padding-top: 20px; border-top: 1px solid #e5e7eb; }
        .footer-text { font-size: 11px; color: #9ca3af; }
        .sig-area { text-align: right; }
        .sig-line { width: 160px; border-top: 1px solid #374151; margin-bottom: 6px; }
        .sig-text { font-size: 11px; color: #6b7280; }
      </style></head>
      <body>
      <div class="header">
        <div>
          <div class="logo"><span class="c1">Care</span><span class="c2">Link</span></div>
          <div class="tagline">Your Health, Our Priority</div>
        </div>
        <div class="doctor-info">
          <strong>${pres.doctorId?.name || ''}</strong>
          ${pres.doctorId?.specialization || ''}<br/>
          ${pres.doctorId?.qualification || ''}
        </div>
      </div>
      <div class="patient-box">
        <div class="label">Patient</div>
        <div class="name">${pres.patientId?.name || ''}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:4px;">
          Date: ${new Date(pres.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>
      <div class="section-title">Rx — Medicines</div>
      <table>
        <thead>
          <tr>
            <th>#</th><th>Medicine</th><th>Dosage</th><th>Duration</th><th>Instructions</th>
          </tr>
        </thead>
        <tbody>
          ${pres.medicines?.map((m, i) => `
            <tr>
              <td>${i+1}</td>
              <td><strong>${m.name}</strong></td>
              <td>${m.dosage || '—'}</td>
              <td>${m.duration || '—'}</td>
              <td>${m.instructions || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${pres.notes ? `<div class="notes-box"><div class="section-title" style="margin-bottom:6px;">Doctor's Notes</div><div style="font-size:13px;color:#374151;">${pres.notes}</div></div>` : ''}
      <div class="footer">
        <div class="footer-text">CareLink Healthcare System · carelink.pk</div>
        <div class="sig-area">
          <div class="sig-line"></div>
          <div class="sig-text">Doctor's Signature</div>
        </div>
      </div>
      </body></html>
    `)
    win.document.close()
    setTimeout(() => win.print(), 500)
  }

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm animate-fade-up"
      style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(14,165,233,0.08)', backdropFilter: 'blur(8px)' }}>
      <div className="h-1" style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }} />
      <div className="p-6">
        <div className="flex items-start justify-between mb-5 pb-5" style={{ borderBottom: '1px solid rgba(14,165,233,0.06)' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(34,197,94,0.1))' }}>
              <FileText size={20} className="text-[#0EA5E9]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">{pres.doctorId?.name}</h3>
              <p className="text-xs font-medium mt-0.5" style={{ color: '#0EA5E9' }}>{pres.doctorId?.specialization}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(pres.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
          <button onClick={handlePrint}
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl transition-all hover:opacity-80"
            style={{ background: 'rgba(14,165,233,0.08)', color: '#0EA5E9', border: '1px solid rgba(14,165,233,0.15)' }}>
            <Printer size={13} /> Print
          </button>
        </div>

        <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#6b7280' }}>Prescribed Medicines</p>
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(14,165,233,0.08)' }}>
          <table className="w-full">
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(34,197,94,0.08))' }}>
                {['#', 'Medicine', 'Dosage', 'Duration', 'Instructions'].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-bold" style={{ color: '#0EA5E9' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pres.medicines?.map((med, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? 'white' : 'rgba(248,250,252,0.8)', borderTop: '1px solid rgba(14,165,233,0.04)' }}>
                  <td className="px-4 py-2.5 text-xs text-gray-400">{i+1}</td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-900">{med.name}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{med.dosage || '—'}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{med.duration || '—'}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{med.instructions || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pres.notes && (
          <div className="mt-4 p-4 rounded-xl"
            style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.12)' }}>
            <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#22C55E' }}>Doctor's Notes</p>
            <p className="text-xs text-gray-600 leading-relaxed">{pres.notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchPrescriptions() }, [])

  const fetchPrescriptions = async () => {
    try {
      const res = await api.get('/prescriptions/my')
      setPrescriptions(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  return (
    <DashboardLayout links={patientLinks}>
      <div className="p-8 animate-fade-in">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Prescriptions</h1>
          <p className="text-gray-500 text-sm mt-1">{prescriptions.length} prescriptions on record</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-52 rounded-2xl animate-pulse" style={{ background: 'rgba(14,165,233,0.05)' }} />
            ))}
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="rounded-2xl p-16 text-center"
            style={{ background: 'rgba(255,255,255,0.85)', border: '2px dashed rgba(14,165,233,0.12)', backdropFilter: 'blur(8px)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(34,197,94,0.08))' }}>
              <Pill size={26} className="text-[#0EA5E9]" />
            </div>
            <p className="text-gray-500 text-sm font-semibold mb-1">No prescriptions yet</p>
            <p className="text-gray-400 text-xs">Prescriptions will appear here after your consultation</p>
          </div>
        ) : (
          <div className="space-y-5">
            {prescriptions.map(pres => <PrescriptionCard key={pres._id} pres={pres} />)}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}