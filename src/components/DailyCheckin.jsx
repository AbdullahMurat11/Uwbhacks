import { useState, useRef, useEffect } from 'react'
import { playVoiceMessage } from '../services/elevenlabs'
import { saveCheckin, getCheckins } from '../services/voiceStorage'
import { useEmberStore } from '../store/emberStore'
import { MicIcon, WaveformIcon, CheckIcon } from './Icons'

const PROMPTS = [
  "Hey — how are you doing today?",
  "Check in with yourself. How's today feeling?",
  "Tell Ember how you're doing right now.",
  "What's on your mind today?",
]

export default function DailyCheckin() {
  const [phase, setPhase] = useState('idle')
  const [checkins, setCheckins] = useState([])
  const [latest, setLatest] = useState(null)
  const [showHistory, setShowHistory] = useState(false)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const recognitionRef = useRef(null)
  const [transcript, setTranscript] = useState('')
  const { primaryVoiceId, flaggedTriggers } = useEmberStore()

  const todayPrompt = PROMPTS[new Date().getDay() % PROMPTS.length]

  useEffect(() => {
    getCheckins().then(all => {
      setCheckins(all)
      if (all.length > 0) setLatest(all[0])
    })
  }, [])

  const startRecording = async () => {
    setPhase('recording')
    setTranscript('')
    chunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      mediaRef.current = { recorder: mr, stream }
      mr.ondataavailable = e => chunksRef.current.push(e.data)
      mr.start()
    } catch (e) {
      console.warn('Mic access denied:', e.message)
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SR) {
      const rec = new SR()
      rec.continuous = true
      rec.interimResults = false
      rec.lang = 'en-US'
      recognitionRef.current = rec
      let parts = []
      rec.onresult = e => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          parts.push(e.results[i][0].transcript)
        }
        setTranscript(parts.join(' '))
      }
      rec.start()
    }
  }

  const stopRecording = async () => {
    setPhase('thinking')
    recognitionRef.current?.stop()

    let audioBlob = null
    if (mediaRef.current) {
      const { recorder, stream } = mediaRef.current
      audioBlob = await new Promise(resolve => {
        recorder.onstop = () => resolve(new Blob(chunksRef.current, { type: 'audio/webm' }))
        recorder.stop()
        stream.getTracks().forEach(t => t.stop())
      })
    }

    const text = transcript || 'I checked in today.'

    let analysis = { mood: 'checked in', response: "Thank you for checking in. Every day you show up counts.", affirmation: "You're doing better than you think." }
    try {
      const res = await fetch('http://localhost:3001/api/gemini/daily-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text, flaggedTriggers })
      })
      if (res.ok) analysis = await res.json()
    } catch (e) {
      console.warn('Checkin analysis failed:', e.message)
    }

    const entry = {
      audioBlob,
      transcript: text,
      mood: analysis.mood,
      response: analysis.response,
      affirmation: analysis.affirmation,
      riskScore: analysis.riskScore || 0,
    }
    await saveCheckin(entry)

    try {
      await playVoiceMessage(analysis.response, primaryVoiceId)
    } catch (e) {
      console.warn('Playback failed:', e.message)
    }

    const updated = await getCheckins()
    setCheckins(updated)
    setLatest(updated[0])
    setPhase('done')
    setTimeout(() => setPhase('idle'), 3000)
  }

  const todayEntry = checkins.find(c => {
    const d = new Date(c.ts)
    return d.toDateString() === new Date().toDateString()
  })

  return (
    <div className="glass-card overflow-hidden fade-in" style={{ animationDelay: '0.05s' }}>
      <div className="p-5 pb-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-stone-300 text-sm font-medium">Daily check-in</p>
            {todayEntry && (
              <p className="text-emerald-400 text-xs mt-1 flex items-center gap-1.5">
                <CheckIcon size={12} className="text-emerald-400" />
                Done today · {todayEntry.mood}
              </p>
            )}
          </div>
          {checkins.length > 0 && (
            <button onClick={() => setShowHistory(!showHistory)}
              className="text-stone-500 hover:text-stone-300 text-xs transition-colors duration-200 px-2 py-1 rounded-lg hover:bg-white/[0.03]">
              {showHistory ? 'Hide' : `History (${checkins.length})`}
            </button>
          )}
        </div>

        {phase === 'idle' && !todayEntry && (
          <div className="flex items-center gap-4 pb-5">
            <div className="flex-1">
              <p className="text-white text-sm font-medium mb-1">{todayPrompt}</p>
              <p className="text-stone-500 text-xs">Tap and speak — Ember will respond</p>
            </div>
            <button onClick={startRecording}
              className="group w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 flex items-center justify-center hover:from-amber-500/30 hover:to-orange-500/20 transition-all duration-300 active:scale-95 shrink-0">
              <MicIcon size={22} className="text-amber-400 group-hover:scale-110 transition-transform" />
            </button>
          </div>
        )}

        {phase === 'idle' && todayEntry && (
          <div className="pb-5">
            <div className="bg-white/[0.02] rounded-xl p-4 border border-white/[0.04]">
              <p className="text-stone-300 text-sm italic mb-2">&ldquo;{todayEntry.response}&rdquo;</p>
              <p className="text-amber-400 text-xs font-medium">{todayEntry.affirmation}</p>
            </div>
          </div>
        )}

        {phase === 'recording' && (
          <div className="flex items-center gap-4 pb-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-50" />
                  <div className="relative w-2.5 h-2.5 rounded-full bg-red-500" />
                </div>
                <p className="text-white text-sm font-medium">Listening...</p>
              </div>
              {transcript && (
                <p className="text-stone-400 text-xs italic truncate">&ldquo;{transcript}&rdquo;</p>
              )}
            </div>
            <button onClick={stopRecording}
              className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center hover:bg-red-500/30 transition-all shrink-0">
              <div className="w-5 h-5 rounded-md bg-red-400" />
            </button>
          </div>
        )}

        {phase === 'thinking' && (
          <div className="flex items-center gap-3 pb-5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <WaveformIcon size={18} className="text-amber-400 animate-pulse" />
            </div>
            <p className="text-stone-400 text-sm">Ember is listening...</p>
          </div>
        )}

        {phase === 'done' && (
          <div className="pb-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckIcon size={18} className="text-emerald-400" />
            </div>
            <p className="text-emerald-400 text-sm font-medium">Check-in saved</p>
          </div>
        )}
      </div>

      {showHistory && checkins.length > 0 && (
        <div className="border-t border-white/[0.04] divide-y divide-white/[0.04] max-h-72 overflow-y-auto">
          {checkins.map((c, i) => {
            const d = new Date(c.ts)
            const isToday = d.toDateString() === new Date().toDateString()
            const audioUrl = c.audioBlob ? URL.createObjectURL(c.audioBlob) : null

            return (
              <div key={i} className="px-5 py-4 flex items-start gap-3 hover:bg-white/[0.01] transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-stone-300 text-xs font-medium">
                      {isToday ? 'Today' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                    {c.mood && (
                      <span className="text-stone-600 text-xs">· {c.mood}</span>
                    )}
                  </div>
                  {c.transcript && (
                    <p className="text-stone-500 text-xs italic truncate">&ldquo;{c.transcript}&rdquo;</p>
                  )}
                  {c.affirmation && (
                    <p className="text-amber-500/70 text-xs mt-1">{c.affirmation}</p>
                  )}
                </div>
                {audioUrl && (
                  <audio src={audioUrl} controls className="h-7 shrink-0 rounded" style={{ width: 80 }} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
