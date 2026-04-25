import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import Activity from './pages/Activity'
import Profile from './pages/Profile'
import PeerConnect from './pages/PeerConnect'
import Support from './pages/Support'
import SupportView from './pages/SupportView'
import { FlameIcon, BrainIcon, WaveformIcon, ChainIcon, ShieldIcon, SparkleIcon } from './components/Icons'

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return (
    <div className="min-h-screen bg-[#060606] flex items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-2xl animate-pulse" />
        <FlameIcon size={48} className="text-amber-500 animate-pulse relative" />
      </div>
    </div>
  )
  return isAuthenticated ? children : <Navigate to="/auth" />
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060606] text-white flex flex-col overflow-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-[120px]" />
      </div>

      <nav className="relative flex items-center justify-between px-6 md:px-10 py-5 border-b border-white/[0.04]">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/30 blur-lg rounded-full" />
            <FlameIcon size={22} className="text-amber-500 relative" />
          </div>
          <span className="font-black text-xl tracking-tight">Ember</span>
        </div>
        <a href="/auth" className="text-sm text-stone-400 hover:text-white font-medium transition-colors duration-200 px-4 py-2 rounded-xl hover:bg-white/5">
          Sign in
        </a>
      </nav>

      <section className="relative flex-1 flex flex-col items-center justify-center text-center px-6 py-16 md:py-24 max-w-4xl mx-auto">
        <div className="fade-in">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-2 text-amber-400 text-xs font-semibold uppercase tracking-widest mb-8 backdrop-blur-sm">
            <SparkleIcon size={14} className="text-amber-400" />
            Recovery technology
          </div>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-[1.02] tracking-tight mb-6 text-balance fade-in" style={{ animationDelay: '0.1s' }}>
          A craving lasts
          <br />
          <span className="text-gradient">7 minutes.</span>
        </h1>

        <p className="text-stone-400 text-lg md:text-xl leading-relaxed mb-10 max-w-2xl text-balance fade-in" style={{ animationDelay: '0.2s' }}>
          Ember intercepts the exact moment a craving peaks with a personalized activity,
          spoken in a voice you love, backed by an unbreakable commitment on-chain.
        </p>

        <div className="glass-card px-5 py-4 mb-10 max-w-md flex gap-3 text-left fade-in" style={{ animationDelay: '0.3s' }}>
          <ShieldIcon size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <p className="text-amber-200/70 text-sm leading-relaxed">
            <span className="font-semibold text-amber-200">No password recovery.</span>{' '}
            If you forget your credentials, you will need a new account. Write them down before signing up.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center fade-in" style={{ animationDelay: '0.4s' }}>
          <a href="/auth?mode=signup"
            className="group relative bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98] text-black font-bold text-base px-8 py-4 rounded-2xl transition-all duration-300 shadow-xl shadow-amber-500/25 btn-lift">
            <span className="relative z-10 flex items-center gap-2">
              Create account
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
          </a>
          <a href="/auth" className="text-stone-400 hover:text-white text-sm font-medium transition-colors duration-200 px-5 py-4">
            Already have one? Sign in
          </a>
        </div>
        <p className="text-stone-600 text-xs mt-5 fade-in" style={{ animationDelay: '0.5s' }}>No email. No phone. 100% anonymous.</p>
      </section>

      <section className="relative max-w-5xl mx-auto px-6 pb-24 w-full">
        <div className="flex items-center gap-3 justify-center mb-10">
          <div className="h-px flex-1 max-w-20 bg-gradient-to-r from-transparent to-white/10" />
          <p className="text-stone-500 text-xs uppercase tracking-[0.2em] font-medium">How it works</p>
          <div className="h-px flex-1 max-w-20 bg-gradient-to-l from-transparent to-white/10" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Pillar
            Icon={BrainIcon}
            iconColor="text-violet-400"
            iconBg="bg-violet-500/10 border-violet-500/20"
            tag="Gemini AI"
            title="Reads what you&apos;re feeling"
            body="Speak into Ember when a craving hits. Gemini detects your emotional state and generates the exact 7-minute activity to intercept it."
            delay="0"
          />
          <Pillar
            Icon={WaveformIcon}
            iconColor="text-pink-400"
            iconBg="bg-pink-500/10 border-pink-500/20"
            tag="ElevenLabs"
            title="Speaks in a voice you love"
            body="Clone your mom's voice. Your sponsor's. Whoever keeps you grounded. Ember speaks your spark activity in that voice."
            delay="0.1"
          />
          <Pillar
            Icon={ChainIcon}
            iconColor="text-cyan-400"
            iconBg="bg-cyan-500/10 border-cyan-500/20"
            tag="Solana"
            title="Makes your promise unbreakable"
            body="Every craving survived is minted on-chain. Your streak is an immutable record on Solana devnet."
            delay="0.2"
          />
          <Pillar
            Icon={ShieldIcon}
            iconColor="text-emerald-400"
            iconBg="bg-emerald-500/10 border-emerald-500/20"
            tag="Auth0"
            title="Zero identity required"
            body="No email. No phone number. Just a username and password. Auth0 authenticates you with zero personal data required."
            delay="0.3"
          />
        </div>
      </section>

      <footer className="relative border-t border-white/[0.04] px-6 md:px-10 py-6 flex items-center justify-between text-stone-600 text-xs">
        <div className="flex items-center gap-2">
          <FlameIcon size={14} className="text-stone-600" />
          <span>Ember</span>
          <span className="text-stone-700">·</span>
          <span>UW BHacks 2026</span>
        </div>
        <span className="text-stone-700">Built in 48 hours</span>
      </footer>
    </div>
  )
}

function Pillar({ Icon, iconColor, iconBg, tag, title, body, delay = "0" }) {
  return (
    <div
      className="group glass-card p-6 flex flex-col gap-4 card-hover fade-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>
        <span className={`text-xs font-semibold uppercase tracking-widest ${iconColor}`}>{tag}</span>
      </div>
      <div>
        <h3 className="text-white font-bold text-lg mb-2 group-hover:text-amber-50 transition-colors">{title}</h3>
        <p className="text-stone-400 text-sm leading-relaxed">{body}</p>
      </div>
    </div>
  )
}

export default function App() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return (
    <div className="min-h-screen bg-[#060606] flex items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-2xl animate-pulse" />
        <FlameIcon size={48} className="text-amber-500 animate-pulse relative" />
      </div>
    </div>
  )

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to="/home" /> : <LandingPage />} />
        <Route path="/auth" element={isAuthenticated ? <Navigate to="/home" /> : <Auth />} />
        <Route path="/home"         element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/activity"     element={<ProtectedRoute><Activity /></ProtectedRoute>} />
        <Route path="/profile"      element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/connect"      element={<ProtectedRoute><PeerConnect /></ProtectedRoute>} />
        <Route path="/onboarding"   element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/support-view" element={<ProtectedRoute><Support /></ProtectedRoute>} />
        <Route path="/support/:supportCode" element={<SupportView />} />
      </Routes>
    </BrowserRouter>
  )
}
