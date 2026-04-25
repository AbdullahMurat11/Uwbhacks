import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useEmberStore } from '../store/emberStore'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { HomeIcon, ActivityIcon, PersonIcon, HeartIcon, FlameIcon, SparkleIcon } from './Icons'

const NAV = [
  { to: '/home',     Icon: HomeIcon,     label: 'Home'    },
  { to: '/activity', Icon: ActivityIcon, label: 'Activity'},
  { to: '/connect',  Icon: HeartIcon,    label: 'Connect' },
  { to: '/profile',  Icon: PersonIcon,   label: 'Profile' },
]

export default function Layout({ children }) {
  const { logout, user } = useAuth()
  const { dayCount } = useEmberStore()

  return (
    <div className="min-h-screen bg-[#060606] text-white flex">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-1/4 w-[600px] h-[600px] bg-amber-500/[0.03] rounded-full blur-[150px]" />
        <div className="absolute bottom-20 right-1/4 w-[500px] h-[500px] bg-orange-500/[0.02] rounded-full blur-[120px]" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-white/[0.04] px-4 py-6 fixed h-full bg-[#060606]/80 backdrop-blur-xl z-30">
        <div className="flex items-center gap-2.5 px-3 mb-10">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/30 blur-lg rounded-full" />
            <FlameIcon size={24} className="text-amber-500 relative" />
          </div>
          <span className="font-black text-xl tracking-tight">Ember</span>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map(({ to, Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-gradient-to-r from-amber-500/15 to-amber-500/5 text-amber-400 border border-amber-500/20'
                  : 'text-stone-500 hover:text-white hover:bg-white/[0.04] border border-transparent'}`}>
              {({ isActive }) => (
                <>
                  <Icon size={18} className={`transition-colors ${isActive ? 'text-amber-400' : 'text-stone-500 group-hover:text-stone-300'}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-1 flex flex-col gap-3">
          {user?.username && (
            <div className="px-3 py-2">
              <p className="text-stone-600 text-xs">Signed in as</p>
              <p className="text-stone-300 text-sm font-medium truncate">{user.username}</p>
            </div>
          )}

          {/* Streak Card */}
          <div className="relative overflow-hidden px-4 py-4 rounded-xl glass-card glow-amber">
            <div className="absolute -right-4 -top-4 text-6xl opacity-10 pointer-events-none">🔥</div>
            <div className="flex items-center gap-2 mb-1">
              <SparkleIcon size={12} className="text-amber-500" />
              <p className="text-stone-500 text-xs font-medium">Current Streak</p>
            </div>
            <p className="text-amber-400 font-black text-3xl leading-none">
              {dayCount}
              <span className="text-stone-600 text-sm font-normal ml-1.5">{dayCount === 1 ? 'day' : 'days'}</span>
            </p>
          </div>

          <WalletMultiButton style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            fontSize: '12px',
            width: '100%',
            justifyContent: 'center',
            borderRadius: '12px',
            padding: '10px 16px',
            fontWeight: '500',
          }} />

          <button onClick={logout}
            className="text-stone-600 hover:text-stone-400 text-xs py-2 transition-colors duration-200 text-center hover:bg-white/[0.02] rounded-lg">
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#060606]/90 backdrop-blur-xl border-b border-white/[0.04] px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/30 blur-md rounded-full" />
            <FlameIcon size={20} className="text-amber-500 relative" />
          </div>
          <span className="font-black text-lg">Ember</span>
        </div>
        <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1.5">
          <span className="text-amber-400 font-bold text-sm">{dayCount}</span>
          <span className="text-amber-500/60 text-xs">days</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-[68px] md:pt-0 pb-24 md:pb-0 min-h-screen relative z-10">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#060606]/90 backdrop-blur-xl border-t border-white/[0.04]">
        <div className="grid grid-cols-4 px-2 py-1">
          {NAV.map(({ to, Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex flex-col items-center py-3 gap-1 text-[10px] font-medium transition-all duration-200
                ${isActive ? 'text-amber-400' : 'text-stone-600 active:text-stone-400'}`}>
              {({ isActive }) => (
                <>
                  <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-amber-500/10' : ''}`}>
                    <Icon size={20} className={isActive ? 'text-amber-400' : 'text-stone-500'} />
                  </div>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
        {/* Safe area for iPhone */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </div>
  )
}
