import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { FlameIcon, ShieldIcon, SparkleIcon } from '../components/Icons'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!username.trim() || !password) return setError('Fill in all fields.')
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim()))
      return setError('Username: 3-20 characters, letters/numbers/underscores only.')
    if (mode === 'signup') {
      if (password !== confirm) return setError('Passwords do not match.')
      if (password.length < 8) return setError('Password must be at least 8 characters.')
    }

    setLoading(true)
    try {
      if (mode === 'signup') await signup(username.trim(), password)
      else await login(username.trim(), password)
      navigate('/home')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#060606] text-white flex flex-col">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[400px] bg-orange-500/[0.03] rounded-full blur-[100px]" />
      </div>

      <nav className="relative flex items-center justify-between px-6 md:px-10 py-5 border-b border-white/[0.04]">
        <a href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/30 blur-lg rounded-full" />
            <FlameIcon size={22} className="text-amber-500 relative" />
          </div>
          <span className="font-black text-xl tracking-tight">Ember</span>
        </a>
        <button onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError('') }}
          className="text-sm text-stone-400 hover:text-white transition-colors duration-200 px-4 py-2 rounded-xl hover:bg-white/5">
          {mode === 'login' ? 'Create account' : 'Sign in instead'}
        </button>
      </nav>

      <div className="relative flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm flex flex-col gap-8 fade-in">
          {/* Header */}
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-full" />
              <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 flex items-center justify-center">
                <FlameIcon size={36} className="text-amber-400" />
              </div>
            </div>
            <h1 className="text-3xl font-black mb-2 text-balance">
              {mode === 'login' ? 'Welcome back.' : 'Begin anonymously.'}
            </h1>
            <p className="text-stone-500 text-sm">
              {mode === 'login' ? 'Sign in to continue your streak.' : 'No email. No phone. Just a username.'}
            </p>
          </div>

          {/* Warning for signup */}
          {mode === 'signup' && (
            <div className="glass-card px-5 py-4 flex gap-3 border-amber-500/20">
              <ShieldIcon size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-200/70 text-sm leading-relaxed">
                <span className="font-semibold text-amber-200">No password recovery.</span>{' '}
                If you forget your username or password, you will need a new account. Write them down somewhere safe.
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="flex items-center gap-2 text-stone-400 text-xs uppercase tracking-widest font-medium mb-2">
                <SparkleIcon size={10} className="text-stone-500" />
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="your_handle"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white placeholder-stone-600 input-focus text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-stone-400 text-xs uppercase tracking-widest font-medium mb-2">
                <SparkleIcon size={10} className="text-stone-500" />
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white placeholder-stone-600 input-focus text-sm"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className="flex items-center gap-2 text-stone-400 text-xs uppercase tracking-widest font-medium mb-2">
                  <SparkleIcon size={10} className="text-stone-500" />
                  Confirm password
                </label>
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white placeholder-stone-600 input-focus text-sm"
                />
              </div>
            )}

            {error && (
              <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-red-400 text-xs">!</span>
                </div>
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98] text-black font-bold py-4 rounded-xl transition-all duration-300 mt-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Please wait...
                </span>
              ) : (
                mode === 'login' ? 'Sign in' : 'Create account'
              )}
            </button>
          </form>

          {/* Switch mode */}
          <button onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError('') }}
            className="text-stone-600 hover:text-stone-400 text-sm transition-colors duration-200 text-center">
            {mode === 'login' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}
