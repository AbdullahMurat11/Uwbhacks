import { useEmberStore } from '../store/emberStore'
import { TrophyIcon } from './Icons'

const MILESTONES = [
  { days: 1,   emoji: '🌱', label: 'First Spark',  color: 'text-emerald-400', bg: 'from-emerald-500/20 to-emerald-500/5', border: 'border-emerald-500/30' },
  { days: 3,   emoji: '🔥', label: '3-Day Flame',  color: 'text-amber-400',   bg: 'from-amber-500/20 to-amber-500/5', border: 'border-amber-500/30' },
  { days: 7,   emoji: '⚡', label: 'One Week',     color: 'text-yellow-400',  bg: 'from-yellow-500/20 to-yellow-500/5', border: 'border-yellow-500/30' },
  { days: 14,  emoji: '🌙', label: 'Two Weeks',    color: 'text-blue-400',    bg: 'from-blue-500/20 to-blue-500/5', border: 'border-blue-500/30' },
  { days: 30,  emoji: '💎', label: 'One Month',    color: 'text-cyan-400',    bg: 'from-cyan-500/20 to-cyan-500/5', border: 'border-cyan-500/30' },
  { days: 100, emoji: '👑', label: '100 Days',     color: 'text-violet-400',  bg: 'from-violet-500/20 to-violet-500/5', border: 'border-violet-500/30' },
]

export default function MilestoneBadges() {
  const { dayCount } = useEmberStore()
  const next = MILESTONES.find(m => dayCount < m.days)

  return (
    <div className="glass-card p-5 card-hover">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
          <TrophyIcon size={14} className="text-violet-400" />
        </div>
        <p className="text-stone-300 text-sm font-medium">Milestones</p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
        {MILESTONES.map(m => {
          const earned = dayCount >= m.days
          return (
            <div key={m.days}
              className={`relative flex flex-col items-center gap-1 p-3 rounded-xl border transition-all duration-300 overflow-hidden
                ${earned
                  ? `bg-gradient-to-br ${m.bg} ${m.border}`
                  : 'bg-white/[0.02] border-white/[0.04] opacity-40 grayscale'}`}>
              {earned && (
                <div className="absolute inset-0 shimmer" />
              )}
              <span className="text-xl relative">{m.emoji}</span>
              <p className={`text-[10px] font-semibold text-center leading-tight relative ${earned ? m.color : 'text-stone-500'}`}>
                {m.label}
              </p>
              <p className="text-stone-600 text-[10px] relative">Day {m.days}</p>
            </div>
          )
        })}
      </div>

      {next && (
        <div className="pt-4 border-t border-white/[0.04]">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-stone-400 flex items-center gap-1.5">
              Next: <span className="text-base -mt-0.5">{next.emoji}</span> {next.label}
            </span>
            <span className="text-stone-500 font-medium">{dayCount}/{next.days}</span>
          </div>
          <div className="h-2 bg-white/[0.03] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.min((dayCount / next.days) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
