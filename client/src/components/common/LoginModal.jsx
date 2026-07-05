import { useNavigate } from 'react-router-dom'
import { X, LogIn, UserPlus, Lock } from 'lucide-react'

export default function LoginModal({ onClose }) {
  const navigate = useNavigate()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl animate-fade-up">

        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(34,197,94,0.1))' }}>
            <Lock size={28} className="text-[#0EA5E9]" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Login Required</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Please login or create an account to book an appointment with our doctors.
          </p>
        </div>

        <div className="space-y-3">
          <button onClick={() => { navigate('/login'); onClose() }}
            className="w-full flex items-center justify-center gap-2 text-white py-3 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity shadow-lg"
            style={{ background: 'linear-gradient(135deg, #0EA5E9, #22C55E)' }}>
            <LogIn size={16} />
            Login to Your Account
          </button>
          <button onClick={() => { navigate('/register'); onClose() }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold border-2 border-gray-100 text-gray-700 hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-all">
            <UserPlus size={16} />
            Create New Account
          </button>
          <button onClick={onClose}
            className="w-full text-sm text-gray-400 hover:text-gray-600 transition-colors py-2">
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  )
}