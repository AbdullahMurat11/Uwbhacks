import { useMemo } from 'react'
import { SparkleIcon } from './Icons'

const QUOTES = [
  "Every craving you outlast makes the next one shorter.",
  "You are not your urges. You are what you do after them.",
  "The discomfort you feel right now is proof you're changing.",
  "A craving is just a wave. You don't have to swim in it.",
  "Recovery isn't linear. Every day you try counts.",
  "You've survived 100% of your worst moments so far.",
  "Strength isn't the absence of struggle. It's continuing anyway.",
  "One moment. One breath. One choice. That's all it takes.",
  "Your brain is literally rewiring itself right now.",
  "The hardest part of any craving is the first minute.",
  "You're not fighting addiction. You're building a new self.",
  "The version of you that quits hasn't met today's version yet.",
]

export default function DailyAffirmation() {
  const quote = useMemo(() => QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length], [])

  return (
    <div className="relative overflow-hidden rounded-2xl glass-card px-5 py-5 fade-in">
      {/* Gradient accent */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />

      <div className="flex items-start gap-4 pl-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
          <SparkleIcon size={18} className="text-amber-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-stone-500 text-xs uppercase tracking-widest font-medium mb-2">Today&apos;s truth</p>
          <p className="text-stone-200 text-sm md:text-base leading-relaxed italic text-balance">
            &ldquo;{quote}&rdquo;
          </p>
        </div>
      </div>
    </div>
  )
}
