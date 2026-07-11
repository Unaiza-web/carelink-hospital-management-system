import { useState, useRef, useEffect } from 'react'
import { X, Send, Loader, AlertTriangle, Sparkles, RotateCcw } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const DISCLAIMER = "CareBot AI provides general health information only and does not replace professional medical advice."

const QUICK = [
  "I have chest pain",
  "Severe headache",
  "Skin rash problem",
  "Which doctor should I see?",
]

const WELCOME = "Hi! I'm **CareBot AI** — your personal health assistant.\n\nI can help you with:\n• Symptom guidance\n• Department recommendations\n• Appointment booking help\n• General health questions\n\nHow can I assist you today?"

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const BotIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="8" width="18" height="12" rx="3" fill="url(#botgrad)" />
    <circle cx="8.5" cy="14" r="1.5" fill="white" />
    <circle cx="15.5" cy="14" r="1.5" fill="white" />
    <rect x="10" y="17" width="4" height="1" rx="0.5" fill="white" opacity="0.7" />
    <rect x="9" y="5" width="6" height="4" rx="1.5" fill="url(#botgrad)" />
    <circle cx="12" cy="3.5" r="1.5" fill="url(#botgrad)" />
    <defs>
      <linearGradient id="botgrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
        <stop stopColor="#38BDF8" />
        <stop offset="1" stopColor="#4ADE80" />
      </linearGradient>
    </defs>
  </svg>
)

const Avatar = ({ isUser, name }) => (
  <div
    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
    style={{
      background: 'linear-gradient(135deg, #38BDF8, #4ADE80)',
      boxShadow: isUser ? 'none' : '0 4px 12px rgba(56,189,248,0.3)'
    }}
  >
    {isUser
      ? <span className="text-sm font-bold text-white">{name?.charAt(0)?.toUpperCase() || 'U'}</span>
      : <BotIcon size={20} />}
  </div>
)

const TypingDots = () => (
  <div className="flex items-center gap-1.5 py-1 px-1">
    {[0, 1, 2].map(i => (
      <div
        key={i}
        className="w-2 h-2 rounded-full bg-sky-400 animate-bounce"
        style={{ animationDelay: `${i * 0.15}s`, animationDuration: '0.8s' }}
      />
    ))}
  </div>
)

export default function CareBot() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([{ role: 'assistant', content: WELCOME, time: now() }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 350)
  }, [open])

  useEffect(() => {
    const toggle = () => setOpen(o => !o)
    window.addEventListener('toggle-carebot', toggle)
    return () => window.removeEventListener('toggle-carebot', toggle)
  }, [])

  const formatMessage = (text) =>
    text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
      .replace(/•/g, '·')

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'

    const userMsg = { role: 'user', content: msg, time: now() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }))
      const res = await api.post('/chat/message', { messages: history })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply, time: now() }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please check your connection and try again.",
        time: now(),
        error: true
      }])
    } finally {
      setLoading(false)
    }
  }

  const resetChat = () => setMessages([{ role: 'assistant', content: WELCOME, time: now() }])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const handleInput = (e) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  return (
    <>
      {/* ── FAB ── */}
      <div className="fixed bottom-6 right-6 z-[9999]">
        <button
          onClick={() => setOpen(o => !o)}
          className="relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95"
          style={{
            background: open
              ? 'linear-gradient(135deg,#f87171,#ef4444)'
              : 'linear-gradient(135deg,#38BDF8,#4ADE80)',
            boxShadow: open
              ? '0 8px 28px rgba(239,68,68,0.4)'
              : '0 8px 28px rgba(56,189,248,0.45)'
          }}
        >
          {open ? <X size={26} className="text-white" /> : <BotIcon size={28} />}
          {!open && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center bg-emerald-400 ring-2 ring-white">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            </span>
          )}
        </button>

        {!open && (
          <div className="hidden sm:block absolute bottom-full right-0 mb-3 whitespace-nowrap pointer-events-none">
            <div
              className="text-xs font-semibold px-3 py-1.5 rounded-full text-white shadow-lg"
              style={{ background: 'linear-gradient(135deg,#38BDF8,#4ADE80)' }}
            >
              CareBot AI · Ask me anything
            </div>
          </div>
        )}
      </div>

      {/* ── Chat window ── */}
      {open && (
        <div
          className="fixed z-[9998]"
          style={{
            bottom: '5.5rem',
            right: '1.5rem',
            /* Wide on desktop, full-width on mobile */
            width: 'min(520px, calc(100vw - 1.5rem))',
            /* Tall — fills most of viewport */
            height: 'min(720px, calc(100vh - 7rem))',
          }}
        >
          <div
            className="w-full h-full rounded-3xl overflow-hidden bg-white flex flex-col"
            style={{
              border: '1px solid rgba(56,189,248,0.2)',
              boxShadow: '0 32px 80px rgba(56,189,248,0.18), 0 8px 24px rgba(0,0,0,0.08)'
            }}
          >

            {/* Header */}
            <div
              className="px-5 py-4 shrink-0"
              style={{ background: 'linear-gradient(135deg,#38BDF8 0%,#22C55E 100%)' }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/20 backdrop-blur-sm shrink-0">
                    <BotIcon size={26} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-white tracking-tight">CareBot AI</span>
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                        <Sparkles size={10} className="text-yellow-200" />
                        <span className="text-[10px] text-white font-bold">AI</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      <span className="text-xs text-white/80 font-medium">Online · Always here to help</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={resetChat}
                    title="New chat"
                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15 hover:bg-white/30 transition-colors"
                  >
                    <RotateCcw size={15} className="text-white" />
                  </button>
                  <button
                    onClick={() => setOpen(false)}
                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15 hover:bg-white/30 transition-colors"
                  >
                    <X size={15} className="text-white" />
                  </button>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mx-4 mt-3 px-3 py-2.5 rounded-xl flex items-start gap-2 bg-amber-50 border border-amber-100 shrink-0">
              <AlertTriangle size={13} className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-amber-700">{DISCLAIMER}</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 min-h-0">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <Avatar isUser={msg.role === 'user'} name={user?.name} />
                  <div className={`flex flex-col gap-1 max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'text-white rounded-[18px_4px_18px_18px]'
                          : `rounded-[4px_18px_18px_18px] border ${
                              msg.error
                                ? 'bg-red-50 border-red-100 text-red-700'
                                : 'bg-sky-50 border-sky-100 text-slate-700'
                            }`
                      }`}
                      style={msg.role === 'user'
                        ? { background: 'linear-gradient(135deg,#38BDF8,#4ADE80)' }
                        : undefined}
                      dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                    />
                    <span className="text-[11px] px-1 text-slate-400">{msg.time}</span>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-3">
                  <Avatar isUser={false} />
                  <div className="px-4 py-3 bg-sky-50 border border-sky-100 rounded-[4px_18px_18px_18px]">
                    <TypingDots />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick questions */}
            {messages.length <= 1 && (
              <div className="px-4 pb-3 shrink-0">
                <p className="text-[11px] font-semibold mb-2 text-slate-400 tracking-widest uppercase">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q)}
                      className="text-xs px-3 py-1.5 rounded-full font-medium bg-sky-50 border border-sky-100 text-sky-600 hover:bg-sky-100 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="px-4 pb-4 pt-2 shrink-0 border-t border-slate-100">
              <div
                className="flex gap-2 items-end p-1.5 rounded-2xl bg-slate-50 border border-sky-100 transition-colors focus-within:border-sky-400"
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={handleInput}
                  onKeyDown={handleKey}
                  placeholder="Describe your symptoms or ask a question…"
                  disabled={loading}
                  rows={1}
                  className="flex-1 bg-transparent text-sm focus:outline-none resize-none px-3 py-2.5 disabled:opacity-50 text-slate-800 placeholder:text-slate-400"
                  style={{ maxHeight: '120px', minHeight: '44px', lineHeight: '1.6' }}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  className="w-11 h-11 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40 shrink-0"
                  style={{
                    background: input.trim() && !loading
                      ? 'linear-gradient(135deg,#38BDF8,#4ADE80)'
                      : '#e2e8f0'
                  }}
                >
                  {loading
                    ? <Loader size={17} className="animate-spin text-slate-400" />
                    : <Send size={17} className={input.trim() ? 'text-white' : 'text-slate-400'} />}
                </button>
              </div>
              <p className="text-center mt-2 text-[11px] text-slate-300">
                Enter to send · Shift+Enter for new line
              </p>
            </div>

          </div>
        </div>
      )}
    </>
  )
}