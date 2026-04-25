import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { useEmberStore } from '../store/emberStore'
import Layout from '../components/Layout'
import VoicePicker from '../components/VoicePicker'
import { SparkleIcon, CheckIcon } from '../components/Icons'

const ADDICTION_OPTIONS = [
  { label: 'Nicotine',     emoji: '🚬' },
  { label: 'Alcohol',      emoji: '🍺' },
  { label: 'Cannabis',     emoji: '🌿' },
  { label: 'Gambling',     emoji: '🎰' },
  { label: 'Social media', emoji: '📱' },
  { label: 'Gaming',       emoji: '🎮' },
  { label: 'Opioids',      emoji: '💊' },
  { label: 'Food',         emoji: '🍔' },
  { label: 'Shopping',     emoji: '🛍️' },
  { label: 'Other',        emoji: '•'  },
]

const SPARK_INTERESTS = [
  'Drawing', 'Poetry', 'Origami', 'Coding', 'Languages', 'Magic tricks',
  'Photography', 'Music', 'Astronomy', 'History', 'Philosophy', 'Puzzles',
  'Cooking new things', 'Gardening', 'Writing', 'Chess',
]

export default function Profile() {
  const { user: authUser, logout } = useAuth()
  const { user, setUser, setFlaggedTriggers } = useEmberStore()

  const [addictions, setAddictions] = useState([])
  const [wantToTry, setWantToTry] = useState([])
  const [customTry, setCustomTry] = useState('')
  const [hobbies, setHobbies] = useState('')
  const [heavyTopics, setHeavyTopics] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!user) return
    setAddictions(user.addiction_type ? user.addiction_type.split(',').map(s => s.trim()).filter(Boolean) : [])
  }, [user])

  const toggle = (list, setList, val) =>
    setList(prev => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val])

  const addCustom = () => {
    const t = customTry.trim()
    if (t && !wantToTry.includes(t)) { setWantToTry(p => [...p, t]); setCustomTry('') }
  }

  const handleSave = async () => {
    if (!authUser?.sub) return
    setSaving(true)
    const heavyArr = heavyTopics.split(',').map(s => s.trim()).filter(Boolean)

    const { data } = await supabase.from('users')
      .update({ addiction_type: addictions.join(', ') })
      .eq('auth0_id', authUser.sub).select().single()
    if (data) setUser(data)

    if (heavyArr.length && user?.id) {
      await supabase.from('flagged_triggers')
        .upsert(heavyArr.map(topic => ({ user_id: user.id, topic, reason: 'user_set' })), { onConflict: 'user_id,topic' })
      setFlaggedTriggers(heavyArr)
    }
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const copySupport = () => {
    if (user?.support_code)
      navigator.clipboard.writeText(`${window.location.origin}/support/${user.support_code}`)
  }

  return (
    <Layout>
      <div className="max-w-2xl flex flex-col gap-10">
        {/* Header */}
        <div className="fade-in">
          <h1 className="text-3xl md:text-4xl font-black mb-2 text-balance">Profile</h1>
          <p className="text-stone-500 text-sm md:text-base">Everything stays private. We use this to personalise your sparks.</p>
          {authUser?.username && (
            <p className="text-stone-600 text-sm mt-2">
              Signed in as <span className="text-stone-400 font-medium">{authUser.username}</span>
            </p>
          )}
        </div>

        <Section title="What are you working on?" sub="Select all that apply." delay="0.05">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ADDICTION_OPTIONS.map(({ label, emoji }) => (
              <button key={label} onClick={() => toggle(addictions, setAddictions, label)}
                className={`group flex items-center gap-2.5 p-3.5 rounded-xl border text-sm font-medium transition-all duration-200 text-left
                  ${addictions.includes(label)
                    ? 'border-amber-500/40 bg-gradient-to-r from-amber-500/15 to-amber-500/5 text-amber-300'
                    : 'border-white/[0.06] bg-white/[0.02] text-stone-400 hover:border-white/[0.12] hover:text-white hover:bg-white/[0.04]'}`}>
                <span className="text-lg group-hover:scale-110 transition-transform">{emoji}</span>
                {label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="What have you always wanted to try?" sub="These become your Spark activities." delay="0.1">
          <div className="flex flex-wrap gap-2 mb-4">
            {SPARK_INTERESTS.map(item => (
              <button key={item} onClick={() => toggle(wantToTry, setWantToTry, item)}
                className={`px-3.5 py-2 rounded-full border text-sm transition-all duration-200
                  ${wantToTry.includes(item)
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-white/[0.06] text-stone-500 hover:border-white/[0.12] hover:text-white'}`}>
                {item}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={customTry} onChange={e => setCustomTry(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCustom()}
              placeholder="Add your own..."
              className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-stone-600 input-focus" />
            <button onClick={addCustom}
              className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] px-5 py-3 rounded-xl text-sm font-medium text-white transition-all duration-200">
              Add
            </button>
          </div>
          {wantToTry.filter(i => !SPARK_INTERESTS.includes(i)).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {wantToTry.filter(i => !SPARK_INTERESTS.includes(i)).map(item => (
                <span key={item} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-amber-500/40 bg-amber-500/15 text-amber-300 text-sm">
                  {item}
                  <button onClick={() => toggle(wantToTry, setWantToTry, item)}
                    className="text-amber-400 hover:text-amber-200 transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}
        </Section>

        <Section title="Current hobbies" sub="We use these to understand your world." delay="0.15">
          <textarea value={hobbies} onChange={e => setHobbies(e.target.value)}
            placeholder="e.g. hiking, cooking, reading thrillers, football..."
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-4 text-white placeholder-stone-600 resize-none h-24 text-sm input-focus" />
        </Section>

        <Section title="Topics that feel heavy" sub="Ember will never bring these up. Separate with commas." delay="0.2">
          <textarea value={heavyTopics} onChange={e => setHeavyTopics(e.target.value)}
            placeholder="e.g. cooking (reminds me of someone), bars, casinos..."
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-4 text-white placeholder-stone-600 resize-none h-24 text-sm input-focus" />
        </Section>

        <Section title="Companion voice" sub="Who speaks to you when you need it most." delay="0.25">
          <VoicePicker />
        </Section>

        {user?.support_code && (
          <Section title="Support circle" sub="Share with someone you trust." delay="0.3">
            <div className="flex items-center justify-between gap-4 glass-card px-4 py-3.5">
              <span className="text-amber-400 text-sm font-mono truncate">{window.location.origin}/support/{user.support_code}</span>
              <button onClick={copySupport}
                className="text-stone-400 hover:text-white text-sm shrink-0 font-medium px-3 py-1.5 rounded-lg hover:bg-white/[0.05] transition-all duration-200">
                Copy
              </button>
            </div>
          </Section>
        )}

        <button onClick={handleSave} disabled={saving}
          className={`w-full font-bold py-4 rounded-xl transition-all duration-300 text-base flex items-center justify-center gap-2
            ${saved
              ? 'bg-emerald-500 text-white'
              : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black shadow-lg shadow-amber-500/20'
            } disabled:opacity-50`}>
          {saved ? (
            <>
              <CheckIcon size={18} className="text-white" />
              Saved
            </>
          ) : saving ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving...
            </>
          ) : (
            'Save profile'
          )}
        </button>

        <button onClick={logout}
          className="text-stone-600 hover:text-stone-400 text-sm text-center transition-colors duration-200 pb-8">
          Sign out
        </button>
      </div>
    </Layout>
  )
}

function Section({ title, sub, children, delay = "0" }) {
  return (
    <div className="fade-in" style={{ animationDelay: `${delay}s` }}>
      <div className="flex items-center gap-2 mb-1">
        <SparkleIcon size={12} className="text-amber-500" />
        <h2 className="text-white font-semibold text-lg">{title}</h2>
      </div>
      {sub && <p className="text-stone-500 text-sm mb-4">{sub}</p>}
      {children}
    </div>
  )
}
