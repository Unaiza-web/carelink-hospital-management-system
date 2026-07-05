import { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard, Calendar, Pill, User,
  ListOrdered, Mail, Phone, Save, Upload, CheckCircle
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { uploadImage } from '../../services/uploadService'
import api from '../../services/api'

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/patient/queue', icon: ListOrdered, label: 'My Queue' },
  { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/patient/profile', icon: User, label: 'Profile' },
]

export default function PatientProfile() {
  const { user, login, token } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '', profileImage: '' })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  useEffect(() => {
    if (user) setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '', profileImage: user.profileImage || '' })
  }, [user])

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setForm(f => ({ ...f, profileImage: url }))
    } catch { setError('Image upload failed') }
    finally { setUploading(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)
    try {
      const res = await api.put('/auth/profile', form)
      login(res.data, token)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) { setError(e.response?.data?.message || 'Update failed') }
    finally { setLoading(false) }
  }

  return (
    <DashboardLayout links={patientLinks}>
      <div className="p-8 animate-fade-in">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your personal information</p>
        </div>

        <div className="max-w-2xl">

          <div className="rounded-3xl overflow-hidden shadow-sm mb-6"
            style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(14,165,233,0.08)', backdropFilter: 'blur(8px)' }}>
            <div className="h-24"
              style={{ background: 'linear-gradient(135deg, #0EA5E9 0%, #22C55E 100%)' }} />
            <div className="px-8 pb-8">
              <div className="flex items-end gap-5 -mt-10 mb-6">
                <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center border-4 border-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(34,197,94,0.1))' }}>
                  {form.profileImage
                    ? <img src={form.profileImage} alt={user?.name} className="w-full h-full object-cover" />
                    : <span className="text-2xl font-bold text-[#0EA5E9]">{user?.name?.charAt(0)}</span>
                  }
                </div>
                <div className="pb-1">
                  <h2 className="text-lg font-bold text-gray-900">{user?.name}</h2>
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold capitalize"
                    style={{ background: 'rgba(14,165,233,0.1)', color: '#0EA5E9' }}>
                    {user?.role}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <button type="button" onClick={() => fileRef.current.click()} disabled={uploading}
                  className="flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl transition-all hover:opacity-90 disabled:opacity-60"
                  style={{ background: 'rgba(14,165,233,0.08)', color: '#0EA5E9', border: '1px solid rgba(14,165,233,0.15)' }}>
                  <Upload size={15} />
                  {uploading ? 'Uploading...' : 'Change Profile Photo'}
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </div>

              {success && (
                <div className="flex items-center gap-2 text-sm font-semibold mb-4 px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(34,197,94,0.08)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.15)' }}>
                  <CheckCircle size={16} /> Profile updated successfully
                </div>
              )}
              {error && (
                <div className="text-sm mb-4 px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(239,68,68,0.06)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.12)' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {[
                  { name: 'name', label: 'Full Name', type: 'text', icon: User, placeholder: 'Your full name' },
                  { name: 'email', label: 'Email Address', type: 'email', icon: Mail, placeholder: 'your@email.com' },
                  { name: 'phone', label: 'Phone Number', type: 'text', icon: Phone, placeholder: '03001234567' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="text-xs font-bold uppercase tracking-wide mb-1.5 block" style={{ color: '#64748b' }}>{f.label}</label>
                    <div className="relative">
                      <f.icon size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type={f.type} value={form[f.name]} placeholder={f.placeholder}
                        onChange={e => setForm(prev => ({ ...prev, [f.name]: e.target.value }))}
                        className="w-full rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none transition-colors"
                        style={{ border: '2px solid rgba(14,165,233,0.12)', background: 'rgba(248,250,252,0.8)' }}
                        onFocus={e => e.target.style.borderColor = '#0EA5E9'}
                        onBlur={e => e.target.style.borderColor = 'rgba(14,165,233,0.12)'}
                        required={f.name !== 'phone'} />
                    </div>
                  </div>
                ))}

                <button type="submit" disabled={loading || uploading}
                  className="flex items-center gap-2 text-white px-7 py-3 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-60 shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)', boxShadow: '0 6px 16px rgba(14,165,233,0.3)' }}>
                  <Save size={15} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}