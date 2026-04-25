import { useEffect, useState } from 'react'
import { useEmberStore } from '../store/emberStore'
import { getCravingHistory } from '../lib/supabase'
import { CalendarIcon } from './Icons'

export default function StreakCalendar() {
  const { user } = useEmberStore()
  const [days, setDays] = useState([])

  useEffect(() => {
    if (!user?.id) return
    getCravingHistory(user.id, 100).then(history => {
      const today = new Date()
      const grid = Array.from({ length: 28 }, (_, i) => {
        const d = new Date(today)
        d.setDate(today.getDate() - (27 - i))
        const dateStr = d.toISOString().split('T')[0]
        const events = history.filter(e => e.triggered_at?.startsWith(dateStr))
        return {
          date: d,
          label: ['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()],
          status: events.some(e => e.survived) ? 'survived'
                : events.some(e => !e.survived) ? 'relapsed' : 'empty',
          isToday: dateStr === today.toISOString().split('T')[0],
        }
      })
      setDays(grid)
    })
  }, [user])

  const weeks = Array.from({ length: 4 }, (_, i) => days.slice(i * 7, i * 7 + 7))

  return (
    <div className="glass-card p-5 card-hover">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
          <CalendarIcon size={14} className="text-cyan-400" />
        </div>
        <p className="text-stone-300 text-sm font-medium">28-day heatmap</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-7 gap-1 mb-1">
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(l => (
            <p key={l} className="text-center text-stone-600 text-[10px] font-medium">{l}</p>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((d, di) => (
              <div key={di}
                title={`${d.date.toDateString()} — ${d.status}`}
                className={`aspect-square rounded-md transition-all duration-200 ${
                  d.status === 'survived' ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-sm shadow-amber-500/20' :
                  d.status === 'relapsed' ? 'bg-stone-700' : 'bg-white/[0.03]'
                } ${d.isToday ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-[#0f0f0f]' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/[0.04]">
        {[
          { cls: 'bg-gradient-to-br from-amber-400 to-orange-500', label: 'Survived' },
          { cls: 'bg-stone-700', label: 'Reset' },
          { cls: 'bg-white/[0.03]', label: 'Quiet' },
        ].map(({ cls, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-sm ${cls}`} />
            <span className="text-stone-500 text-xs">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
