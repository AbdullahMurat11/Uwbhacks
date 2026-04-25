import { useState, useEffect, useRef } from 'react'
import { useEmberStore } from '../store/emberStore'
import { getSocket, disconnectSocket } from '../services/socket'
import Layout from '../components/Layout'
import { MicIcon, WaveformIcon, HeartIcon, AlertIcon, CheckIcon, SparkleIcon } from '../components/Icons'

const PHASE = {
  IDLE: 'idle',
  WAITING: 'waiting',
  CONNECTED: 'connected',
  ENDED: 'ended',
}

export default function PeerConnect() {
  const { username } = useEmberStore()
  const [phase, setPhase] = useState(PHASE.IDLE)
  const [roomId, setRoomId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [endReason, setEndReason] = useState('')
  const [modWarning, setModWarning] = useState('')
  const [isRecording, setIsRecording] = useState(false)

  const socketRef = useRef(null)
  const messagesEndRef = useRef(null)
  const mediaRef = useRef(null)
  const mySocketId = useRef(null)

  useEffect(() => {
    const sock = getSocket()
    socketRef.current = sock
    mySocketId.current = sock.id

    sock.on('connect', () => { mySocketId.current = sock.id })
    sock.on('peer:waiting', () => setPhase(PHASE.WAITING))
    sock.on('peer:cancelled', () => setPhase(PHASE.IDLE))

    sock.on('peer:matched', ({ roomId: rid }) => {
      setRoomId(rid)
      setPhase(PHASE.CONNECTED)
      setMessages([{ system: true, text: 'Connected with someone going through recovery too. You\'re both anonymous. Be kind.' }])
    })

    sock.on('peer:receive', ({ from, text, ts }) => {
      const mine = from === mySocketId.current
      setMessages(m => [...m, { mine, text, ts }])
    })

    sock.on('peer:audio', ({ audioBase64, mimeType }) => {
      try {
        const binary = atob(audioBase64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
        const blob = new Blob([bytes], { type: mimeType })
        const url = URL.createObjectURL(blob)
        const audio = new Audio(url)
        audio.onended = () => URL.revokeObjectURL(url)
        audio.play().catch(() => {})
        setMessages(m => [...m, { mine: false, audio: url, ts: Date.now() }])
      } catch {}
    })

    sock.on('peer:moderated', ({ reason }) => {
      setModWarning(reason || 'Message blocked by moderation.')
      setTimeout(() => setModWarning(''), 4000)
    })

    sock.on('peer:ended', ({ reason }) => {
      setEndReason(reason || 'Session ended.')
      setPhase(PHASE.ENDED)
      setRoomId(null)
    })

    return () => {
      sock.off('peer:waiting')
      sock.off('peer:cancelled')
      sock.off('peer:matched')
      sock.off('peer:receive')
      sock.off('peer:audio')
      sock.off('peer:moderated')
      sock.off('peer:ended')
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const findPeer = () => {
    socketRef.current?.emit('peer:find', { username: username || 'Anonymous' })
    setPhase(PHASE.WAITING)
    setMessages([])
    setEndReason('')
    setModWarning('')
  }

  const cancelWait = () => {
    socketRef.current?.emit('peer:cancel')
  }

  const sendMessage = (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || !roomId) return
    setInput('')
    socketRef.current?.emit('peer:message', { roomId, text })
  }

  const endSession = () => {
    if (roomId) socketRef.current?.emit('peer:end', { roomId })
    setPhase(PHASE.ENDED)
    setEndReason('You ended the session.')
  }

  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      const chunks = []
      mr.ondataavailable = e => chunks.push(e.data)
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const reader = new FileReader()
        reader.onloadend = () => {
          const b64 = reader.result.split(',')[1]
          socketRef.current?.emit('peer:audio', { roomId, audioBase64: b64, mimeType: 'audio/webm' })
          const url = URL.createObjectURL(blob)
          setMessages(m => [...m, { mine: true, audio: url, ts: Date.now() }])
        }
        reader.readAsDataURL(blob)
        setIsRecording(false)
      }
      mediaRef.current = mr
      mr.start()
      setIsRecording(true)
    } catch {
      setModWarning('Microphone access denied.')
    }
  }

  const stopVoice = () => {
    mediaRef.current?.stop()
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6 max-w-xl">

        <div className="fade-in">
          <h1 className="text-3xl md:text-4xl font-black mb-2 text-balance">Peer Connect</h1>
          <p className="text-stone-500 text-sm md:text-base">Talk anonymously with someone in recovery right now.</p>
        </div>

        {/* IDLE */}
        {phase === PHASE.IDLE && (
          <div className="glass-card p-8 flex flex-col items-center gap-6 text-center fade-in glow-emerald">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-center">
                <HeartIcon size={40} className="text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-white text-xl font-bold mb-2">You&apos;re not alone in this.</h2>
              <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
                Connect with someone else fighting the same battle right now.
                Both of you stay completely anonymous. Text or voice — your choice.
              </p>
            </div>
            <div className="glass-card p-4 w-full text-left">
              <div className="flex items-center gap-2 mb-3">
                <SparkleIcon size={12} className="text-stone-500" />
                <p className="text-stone-400 text-xs uppercase tracking-widest font-medium">Community rules</p>
              </div>
              <ul className="text-stone-500 text-xs space-y-1.5">
                <li className="flex items-start gap-2">
                  <span className="text-stone-600">·</span>
                  Stay anonymous — no real names, numbers, or addresses
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-stone-600">·</span>
                  Be kind — you&apos;re both going through something hard
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-stone-600">·</span>
                  Either of you can end the session at any time
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-stone-600">·</span>
                  Gemini monitors for safety — violations end the chat
                </li>
              </ul>
            </div>
            <button onClick={findPeer}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] text-white font-bold py-4 rounded-2xl transition-all duration-300 shadow-lg shadow-emerald-500/20 btn-lift">
              Find someone to talk to
            </button>
          </div>
        )}

        {/* WAITING */}
        {phase === PHASE.WAITING && (
          <div className="glass-card p-10 flex flex-col items-center gap-6 text-center fade-in">
            <div className="relative">
              <div className="pulse-ring" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-center">
                <WaveformIcon size={40} className="text-emerald-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h2 className="text-white font-bold text-lg mb-2">Looking for someone...</h2>
              <p className="text-stone-500 text-sm">You&apos;ll be matched with whoever else is waiting right now.</p>
            </div>
            <button onClick={cancelWait}
              className="text-stone-600 hover:text-stone-400 text-sm transition-colors duration-200 px-4 py-2 rounded-lg hover:bg-white/[0.03]">
              Cancel
            </button>
          </div>
        )}

        {/* CONNECTED */}
        {phase === PHASE.CONNECTED && (
          <div className="flex flex-col gap-3 fade-in">
            {/* Header bar */}
            <div className="flex items-center justify-between glass-card border-emerald-500/20 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-30" />
                  <div className="relative w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-emerald-400 text-sm font-medium">Anonymous peer connected</span>
              </div>
              <button onClick={endSession}
                className="text-stone-600 hover:text-red-400 text-xs transition-colors duration-200 font-medium px-3 py-1.5 rounded-lg hover:bg-red-500/10">
                End session
              </button>
            </div>

            {/* Moderation warning */}
            {modWarning && (
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 slide-up">
                <AlertIcon size={16} className="text-red-400 shrink-0" />
                <p className="text-red-300 text-sm">{modWarning}</p>
              </div>
            )}

            {/* Message area */}
            <div className="glass-card p-4 min-h-[320px] max-h-[420px] overflow-y-auto flex flex-col gap-2.5">
              {messages.map((msg, i) => {
                if (msg.system) {
                  return (
                    <div key={i} className="text-center py-3">
                      <span className="text-stone-600 text-xs bg-white/[0.03] px-4 py-1.5 rounded-full">{msg.text}</span>
                    </div>
                  )
                }
                if (msg.audio) {
                  return (
                    <div key={i} className={`flex ${msg.mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`rounded-2xl px-4 py-3 max-w-[80%] ${
                        msg.mine
                          ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/10 border border-amber-500/30'
                          : 'bg-white/[0.03] border border-white/[0.06]'
                      }`}>
                        <p className="text-stone-500 text-xs mb-2">{msg.mine ? 'You' : 'Peer'} · voice</p>
                        <audio src={msg.audio} controls className="h-8" />
                      </div>
                    </div>
                  )
                }
                return (
                  <div key={i} className={`flex ${msg.mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`rounded-2xl px-4 py-3 max-w-[80%] text-sm leading-relaxed
                      ${msg.mine
                        ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/10 border border-amber-500/30 text-amber-50'
                        : 'bg-white/[0.03] border border-white/[0.06] text-stone-200'}`}>
                      {msg.text}
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input row */}
            <form onSubmit={sendMessage} className="flex gap-2">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Say something..."
                className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white placeholder-stone-600 input-focus text-sm"
              />
              <button type="submit"
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold px-5 py-3.5 rounded-xl transition-all duration-200 disabled:opacity-40"
                disabled={!input.trim()}>
                Send
              </button>
              <button
                type="button"
                onMouseDown={startVoice}
                onMouseUp={stopVoice}
                onTouchStart={startVoice}
                onTouchEnd={stopVoice}
                className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0
                  ${isRecording
                    ? 'bg-red-500/20 border-2 border-red-500/50'
                    : 'bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12]'}`}>
                <MicIcon size={18} className={isRecording ? 'text-red-400' : 'text-stone-400'} />
              </button>
            </form>
            <p className="text-stone-700 text-xs text-center">Hold mic button to send a voice message</p>
          </div>
        )}

        {/* ENDED */}
        {phase === PHASE.ENDED && (
          <div className="glass-card p-8 flex flex-col items-center gap-6 text-center fade-in">
            <div className="w-20 h-20 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
              <CheckIcon size={32} className="text-stone-400" />
            </div>
            <div>
              <h2 className="text-white text-xl font-bold mb-2">Session over.</h2>
              <p className="text-stone-400 text-sm">{endReason}</p>
            </div>
            <div className="glass-card border-amber-500/20 p-5 w-full text-left">
              <p className="text-stone-300 text-sm leading-relaxed">
                Reaching out takes strength. Whatever was shared here, it mattered.
              </p>
            </div>
            <button onClick={findPeer}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold py-4 rounded-2xl transition-all duration-300 shadow-lg shadow-emerald-500/20">
              Talk to someone else
            </button>
            <button onClick={() => setPhase(PHASE.IDLE)}
              className="text-stone-600 hover:text-stone-400 text-sm transition-colors duration-200">
              Back to waiting room
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
