import { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  Calendar,
  Building2,
  ListOrdered,
  Plus,
  Trash2,
  Pencil,
  Upload,
  User,
  Eye,
  EyeOff,
  Copy,
  CheckCircle
} from 'lucide-react'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'
import { uploadImage } from '../../services/uploadService'
const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/queue', icon: ListOrdered, label: 'Queue' },
  { to: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
  { to: '/admin/patients', icon: Users, label: 'Patients' },
  { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/admin/departments', icon: Building2, label: 'Departments' },
]

const emptyForm = {
  name: '', email: '', phone: '', password: '',
  qualification: '', specialization: '', department: '',
  experience: '', fee: '', about: '', image: ''
}

// expanded list — add/remove as needed
const specializations = [
  'General Physician', 'Cardiologist', 'Neurologist', 'Neurosurgeon',
  'Orthopedic Surgeon', 'General Surgeon', 'Dermatologist', 'Pediatrician',
  'Gynecologist', 'Dentist', 'ENT Specialist', 'Psychiatrist', 'Psychologist',
  'Urologist', 'Ophthalmologist', 'Nephrologist', 'Pulmonologist',
  'Gastroenterologist', 'Endocrinologist', 'Rheumatologist', 'Oncologist',
  'Hematologist', 'Anesthesiologist', 'Radiologist', 'Pathologist',
  'Family Medicine', 'Physiotherapist', 'Nutritionist / Dietitian',
  'Allergist / Immunologist', 'Neonatologist',
]

// (department list removed — departments now come from the /departments API,
// since the backend stores department as a reference to the Departments collection)

const OTHER_VALUE = '__other__'

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [specChoice, setSpecChoice] = useState('') // dropdown value, or OTHER_VALUE
  const [depChoice, setDepChoice] = useState('') // department _id, or OTHER_VALUE
  const [newDepartmentName, setNewDepartmentName] = useState('') // used when depChoice === OTHER_VALUE
  const [creatingDept, setCreatingDept] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [createdCredentials, setCreatedCredentials] = useState(null)
  const [copied, setCopied] = useState(false)
  const [editingId, setEditingId] = useState(null) // null = add mode, id = edit mode
  const fileRef = useRef()

  const isEditing = Boolean(editingId)

  useEffect(() => {
    fetchDoctors()
    fetchDepartments()
  }, [])

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors')
      setDoctors(res.data)
    } catch (e) { console.log(e) }
    finally { setLoading(false) }
  }

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments')
      setDepartments(res.data)
    } catch (e) { console.log(e) }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await uploadImage(file)
      setForm(f => ({ ...f, image: url }))
    } catch (e) {
      setError('Image upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  // dropdown change: either pick a known specialization, or switch to free-text mode
  const handleSpecChoiceChange = (value) => {
    setSpecChoice(value)
    if (value === OTHER_VALUE) {
      setForm(f => ({ ...f, specialization: '' }))
    } else {
      setForm(f => ({ ...f, specialization: value }))
    }
  }

  // dropdown change: either pick a real department (_id), or switch to free-text "create new" mode
  const handleDepChoiceChange = (value) => {
    setDepChoice(value)
    setNewDepartmentName('')
    if (value === OTHER_VALUE) {
      setForm(f => ({ ...f, department: '' }))
    } else {
      setForm(f => ({ ...f, department: value }))
    }
  }

  const resetForm = () => {
    setForm(emptyForm)
    setSpecChoice('')
    setDepChoice('')
    setNewDepartmentName('')
    setEditingId(null)
    setShowPassword(false)
  }

  const openAddForm = () => {
    resetForm()
    setShowForm(true)
    setError('')
    setCreatedCredentials(null)
  }

  const closeForm = () => {
    setShowForm(false)
    resetForm()
    setError('')
  }

  // Prefill form with an existing doctor's data and switch to edit mode
  const handleEditClick = (doc) => {
    setEditingId(doc._id)
    const depId = typeof doc.department === 'object' ? doc.department?._id : doc.department
    setForm({
      name: doc.name || '',
      email: doc.email || '',
      phone: doc.phone || '',
      password: '', // left blank — only sent if admin types a new one
      qualification: doc.qualification || '',
      specialization: doc.specialization || '',
      department: depId || '',
      experience: doc.experience ?? '',
      fee: doc.fee ?? '',
      about: doc.about || '',
      image: doc.image || ''
    })
    // if the doctor's specialization matches a known option, select it, else "Other"
    setSpecChoice(
      specializations.includes(doc.specialization) ? doc.specialization : (doc.specialization ? OTHER_VALUE : '')
    )
    // if the doctor's department exists in our fetched list, select it, else "Other"
    setDepChoice(depId && departments.some(d => d._id === depId) ? depId : (depId ? OTHER_VALUE : ''))
    setNewDepartmentName('')
    setError('')
    setCreatedCredentials(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setCreatedCredentials(null)
    try {
      // If admin picked "Other" and typed a new department name, create it first
      // so we can send a real department _id (backend expects a reference, not free text).
      let payload = { ...form }
      if (depChoice === OTHER_VALUE) {
        const name = newDepartmentName.trim()
        if (!name) {
          setError('Please type a department name.')
          setSubmitting(false)
          return
        }
        setCreatingDept(true)
        const depRes = await api.post('/departments', { name })
        setCreatingDept(false)
        const newDeptId = depRes.data?._id || depRes.data?.department?._id
        payload.department = newDeptId
        fetchDepartments() // refresh list so it shows up next time
      }

      if (isEditing) {
        // don't send an empty password on update
        if (!payload.password) delete payload.password
        await api.put(`/doctors/${editingId}`, payload)
        resetForm()
        setShowForm(false)
        fetchDoctors()
      } else {
        const res = await api.post('/doctors', payload)
        setCreatedCredentials({
          email: form.email,
          password: form.password,
          name: form.name
        })
        resetForm()
        setShowForm(false)
        fetchDoctors()
      }
    } catch (e) {
      setCreatingDept(false)
      setError(e.response?.data?.message || (isEditing ? 'Error updating doctor' : 'Error adding doctor'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return
    try {
      await api.delete(`/doctors/${id}`)
      fetchDoctors()
    } catch (e) { alert('Error deleting doctor') }
  }

  const copyCredentials = () => {
    if (!createdCredentials) return
    const text = `CareLink Doctor Login\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nLogin at: http://localhost:5173/login`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <DashboardLayout links={adminLinks}>
      <div className="p-8 animate-fade-in">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Doctors</h1>
            <p className="text-gray-500 text-sm mt-1">{doctors.length} doctors registered</p>
          </div>
          <button
            onClick={() => (showForm ? closeForm() : openAddForm())}
            className="flex items-center gap-2 bg-gradient-to-r from-[#0EA5E9] to-[#22C55E] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-blue-100"
          >
            <Plus size={16} />
            {showForm ? 'Cancel' : 'Add Doctor'}
          </button>
        </div>

        {createdCredentials && (
          <div className="bg-green-50 border border-green-100 rounded-2xl p-5 mb-6 animate-fade-up">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} className="text-[#22C55E]" />
                  <p className="text-sm font-bold text-green-800">
                    {createdCredentials.name} added successfully!
                  </p>
                </div>
                <p className="text-xs text-green-600 mb-3">
                  Share these login credentials with the doctor:
                </p>
                <div className="bg-white rounded-xl p-4 border border-green-100 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-20">Email:</span>
                    <span className="text-xs font-mono font-semibold text-gray-800">{createdCredentials.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-20">Password:</span>
                    <span className="text-xs font-mono font-semibold text-gray-800">{createdCredentials.password}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-20">Login URL:</span>
                    <span className="text-xs font-mono text-[#0EA5E9]">localhost:5173/login</span>
                  </div>
                </div>
              </div>
              <button
                onClick={copyCredentials}
                className="flex items-center gap-1.5 text-xs text-[#0EA5E9] border border-blue-100 px-3 py-1.5 rounded-xl hover:bg-blue-50 transition-colors ml-4 shrink-0"
              >
                {copied ? <><CheckCircle size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
              </button>
            </div>
          </div>
        )}

        {showForm && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-6 shadow-sm animate-fade-up">
            <h2 className="text-sm font-bold text-gray-900 mb-1">
              {isEditing ? 'Edit Doctor' : 'Add New Doctor'}
            </h2>
            <p className="text-xs text-gray-400 mb-5">
              {isEditing
                ? 'Update this doctor\'s details. Leave password blank to keep it unchanged.'
                : 'Create a doctor account. Share the email and password with the doctor so they can log in.'}
            </p>

            {error && (
              <div className="bg-red-50 text-red-500 text-xs px-4 py-3 rounded-xl mb-4 border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="mb-5">
                <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-wide">Profile Photo</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-green-50 border-2 border-dashed border-gray-200 flex items-center justify-center shrink-0">
                    {form.image
                      ? <img src={form.image} alt="preview" className="w-full h-full object-cover" />
                      : <User size={24} className="text-gray-300" />
                    }
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileRef.current.click()}
                      disabled={uploading}
                      className="flex items-center gap-2 border-2 border-gray-100 text-gray-600 px-4 py-2 rounded-xl text-xs font-medium hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-colors disabled:opacity-60"
                    >
                      <Upload size={13} />
                      {uploading ? 'Uploading...' : 'Upload Photo'}
                    </button>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG — max 5MB</p>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </div>
                </div>
              </div>

              <div className="bg-[#EFF6FF] border border-blue-100 rounded-xl p-4 mb-5">
                <p className="text-xs font-bold text-[#0EA5E9] mb-3 uppercase tracking-wide">
                  Login Credentials
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Email (Login ID)</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="dr.ahmed@carelink.pk"
                      required
                      disabled={isEditing}
                      className="w-full border-2 border-blue-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] bg-white transition-colors disabled:bg-gray-50 disabled:text-gray-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">
                      Password {isEditing && <span className="text-gray-400 font-normal normal-case">(leave blank to keep current)</span>}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                        placeholder={isEditing ? 'Leave blank to keep unchanged' : 'Min 6 characters'}
                        required={!isEditing}
                        minLength={6}
                        className="w-full border-2 border-blue-100 rounded-xl px-3 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#0EA5E9] bg-white transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Full Name</label>
                  <input type="text" value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Dr. Ahmed Khan" required
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Phone</label>
                  <input type="text" value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="03001234567"
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Qualification</label>
                  <input type="text" value={form.qualification}
                    onChange={e => setForm(f => ({ ...f, qualification: e.target.value }))}
                    placeholder="MBBS, FCPS" required
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors" />
                </div>

                {/* Department — real departments from the Departments module, + "Other" to create a new one */}
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Department</label>
                  <select
                    value={depChoice}
                    onChange={e => handleDepChoiceChange(e.target.value)}
                    required={depChoice !== OTHER_VALUE}
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors bg-white"
                  >
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    <option value={OTHER_VALUE}>Other (add new department)</option>
                  </select>

                  {depChoice === OTHER_VALUE && (
                    <input
                      type="text"
                      value={newDepartmentName}
                      onChange={e => setNewDepartmentName(e.target.value)}
                      placeholder="Type new department name"
                      required
                      autoFocus
                      className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors mt-2"
                    />
                  )}
                  {depChoice === OTHER_VALUE && (
                    <p className="text-xs text-gray-400 mt-1">
                      {creatingDept ? 'Creating department...' : 'This will be added to your Departments list.'}
                    </p>
                  )}
                </div>

                {/* Specialization — dropdown + "Other" free-text fallback */}
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Specialization</label>
                  <select
                    value={specChoice}
                    onChange={e => handleSpecChoiceChange(e.target.value)}
                    required={specChoice !== OTHER_VALUE}
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors bg-white"
                  >
                    <option value="">Select specialization</option>
                    {specializations.map(s => <option key={s} value={s}>{s}</option>)}
                    <option value={OTHER_VALUE}>Other (type manually)</option>
                  </select>

                  {specChoice === OTHER_VALUE && (
                    <input
                      type="text"
                      value={form.specialization}
                      onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))}
                      placeholder="Type specialization"
                      required
                      autoFocus
                      className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors mt-2"
                    />
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Experience (years)</label>
                  <input type="number" value={form.experience}
                    onChange={e => setForm(f => ({ ...f, experience: e.target.value }))}
                    placeholder="10" required min="0"
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">Consultation Fee (PKR)</label>
                  <input type="number" value={form.fee}
                    onChange={e => setForm(f => ({ ...f, fee: e.target.value }))}
                    placeholder="1500" required min="0"
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors" />
                </div>
              </div>

              <div className="mb-5">
                <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wide">About Doctor</label>
                <textarea value={form.about}
                  onChange={e => setForm(f => ({ ...f, about: e.target.value }))}
                  placeholder="Brief description about expertise and experience..."
                  rows={3}
                  className="w-full border-2 border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5E9] transition-colors resize-none" />
              </div>

              <div className="flex gap-3">
                {isEditing && (
                  <button type="button" onClick={closeForm}
                    className="flex-1 border-2 border-gray-100 text-gray-500 py-3 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                )}
                <button type="submit" disabled={submitting || uploading}
                  className="flex-1 bg-gradient-to-r from-[#0EA5E9] to-[#22C55E] text-white py-3 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-60 shadow-lg shadow-blue-100">
                  {submitting
                    ? (isEditing ? 'Saving Changes...' : 'Creating Account...')
                    : (isEditing ? 'Save Changes' : 'Add Doctor & Create Account')}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-100 rounded-2xl p-16 text-center">
            <Stethoscope size={36} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400 text-sm font-medium">No doctors added yet</p>
            <p className="text-gray-300 text-xs mt-1">Click "Add Doctor" to create doctor accounts</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doctors.map((doc, i) => (
              <div key={doc._id} style={{ animationDelay: `${i * 0.05}s` }}
                className="animate-fade-up bg-white border border-gray-100 rounded-2xl p-5 card-hover">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-green-50 border border-gray-100 flex items-center justify-center shrink-0">
                      {doc.image
                        ? <img src={doc.image} alt={doc.name} className="w-full h-full object-cover" />
                        : <span className="text-xl font-bold text-[#0EA5E9]">{doc.name?.charAt(0)}</span>
                      }
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{doc.name}</h3>
                      <p className="text-xs text-[#0EA5E9] font-medium">{doc.specialization}</p>
                      <p className="text-xs text-gray-400">{doc.qualification}</p>
                      {doc.department && (
                        <p className="text-xs text-gray-400">
                          {typeof doc.department === 'object' ? doc.department.name : doc.department}
                        </p>
                      )}
                      <div className="flex gap-3 mt-1.5 text-xs text-gray-500">
                        <span>{doc.experience} yrs exp</span>
                        <span className="font-semibold text-[#22C55E]">PKR {doc.fee}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleEditClick(doc)}
                      className="text-gray-300 hover:text-[#0EA5E9] transition-colors p-1">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDelete(doc._id)}
                      className="text-gray-200 hover:text-red-400 transition-colors p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}