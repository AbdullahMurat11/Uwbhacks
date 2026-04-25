import { useState } from 'react'
import { useEmberStore } from '../store/emberStore'
import { useEmberAuth } from '../hooks/useEmberAuth'
import Layout from '../components/Layout'
import CravingInterceptor from '../components/CravingInterceptor'
import VoiceCheckin from '../components/VoiceCheckin'
import StreakCalendar from '../components/StreakCalendar'
import MilestoneBadges from '../components/MilestoneBadges'
import DailyAffirmation from '../components/DailyAffirmation'
import RecentActivity from '../components/RecentActivity'
import DailyCheckin from '../components/DailyCheckin'
import { AlertIcon, SparkleIcon, TrophyIcon, CalendarIcon } from '../components/Icons'

export default function Home() {
  const [phase, setPhase] = useState('idle')
  const { dayCount, activateCraving, setLastMoodAnalysis } = useEmberStore()
  useEmberAuth()

  const handleCravingButton = () => {
    activateCraving()
    setPhase('voice')
  }

  const handleVoiceComplete = (moodAnalysis) => {
    setLastMoodAnalysis(moodAnalysis)
    setPhase('craving')
  }

  const handleVoiceSkip = () => {
    setPhase('craving')
  }

  const handleClose = () => setPhase('idle')

  const getMotivationalText = () => {
    if (dayCount === 0) return "Every ember starts with a single spark. When you're ready."
    if (dayCount < 7) return `${7 - dayCount} more days to your first week. You're building something real.`
    if (dayCount < 30) return `${30 - dayCount} days to one month. The hardest part is already behind you.`
    return `Day ${dayCount}. You're in territory most people never reach.`
  }

  const getMilestoneEmoji = () => {
    if (dayCount >= 100) return '👑'
    if (dayCount >= 30) return '💎'
    if (dayCount >= 7) return '⚡'
    if (dayCount >= 1) return '🌱'
    return '—'
  }

  return (
    <Layout>
      <div className="flex flex-col gap-5">

        {/* Hero Streak Card */}
        <div className="relative rounded-3xl overflow-hidden glass-card glow-amber border border-amber-900/20 p-6 md:p-8 fade-in">
          {/* Background decoration */}
          <div className="absolute -right-10 -top-10 text-[200px] leading-none opacity-[0.03] select-none pointer-events-none">🔥</div>
          <div className="absolute right-10 top-10 w-32 h-32 bg-amber-500/10 rounded-full blur-[60px]" />

          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <SparkleIcon size={14} className="text-amber-500" />
              <p className="text-stone-400 text-xs uppercase tracking-[0.2em] font-medium">Current streak</p>
            </div>

            <div className="flex items-end gap-3 mb-4">
              <span className="text-7xl md:text-8xl font-black text-gradient leading-none tabular-nums tracking-tight">
                {dayCount}
              </span>
              <span className="text-stone-500 text-xl md:text-2xl mb-2 font-medium">
                {dayCount === 1 ? 'day' : 'days'}
              </span>
            </div>

            <p className="text-stone-400 text-sm md:text-base leading-relaxed mb-8 max-w-md">
              {getMotivationalText()}
            </p>

            <button
              onClick={handleCravingButton}
              className="group inline-flex items-center gap-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98] text-black font-bold text-base px-7 py-4 rounded-2xl transition-all duration-300 shadow-xl shadow-amber-500/25 btn-lift"
            >
              <AlertIcon size={20} className="text-black" />
              <span>I&apos;m having a craving</span>
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>

        <DailyAffirmation />

        <DailyCheckin />

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 fade-in" style={{ animationDelay: '0.1s' }}>
          {[
            { label: 'Day streak', value: dayCount, color: 'text-amber-400', icon: SparkleIcon, iconColor: 'text-amber-500' },
            { label: 'Days clean', value: dayCount, color: 'text-emerald-400', icon: CalendarIcon, iconColor: 'text-emerald-500' },
            { label: 'Milestone', value: getMilestoneEmoji(), color: 'text-white', icon: TrophyIcon, iconColor: 'text-violet-500' },
          ].map(({ label, value, color, icon: Icon, iconColor }) => (
            <div key={label} className="glass-card p-4 text-center card-hover">
              <div className="flex justify-center mb-2">
                <div className={`w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center`}>
                  <Icon size={14} className={iconColor} />
                </div>
              </div>
              <p className={`text-2xl md:text-3xl font-black ${color}`}>{value}</p>
              <p className="text-stone-500 text-xs mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Calendar and Milestones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 fade-in" style={{ animationDelay: '0.2s' }}>
          <StreakCalendar />
          <MilestoneBadges />
        </div>

        <RecentActivity />
      </div>

      {phase === 'voice' && (
        <VoiceCheckin
          onComplete={handleVoiceComplete}
          onSkip={handleVoiceSkip}
        />
      )}
      {phase === 'craving' && (
        <CravingInterceptor onClose={handleClose} />
      )}
    </Layout>
  )
}
