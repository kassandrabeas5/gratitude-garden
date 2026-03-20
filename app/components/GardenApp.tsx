'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { PlantSVG, PlantType, GrowthStage, Butterfly, Sparkle, Cloud, Seed, Snowflake, FallingLeaf } from './PlantSVGs'
import { useWeather, Season, Weather } from '../hooks/useWeather'

// ── TYPES ─────────────────────────────────────────────────────
interface Entry {
  id: string
  date: string
  text: string
  plantType: PlantType
  plantedAt: { x: number; y: number }
  mood: string
}

// ── CONSTANTS ─────────────────────────────────────────────────
const BASE_PLANT_TYPES: PlantType[] = ['tulip','daisy','sunflower','mushroom','clover','rose','lavender','berry']

const MILESTONE_PLANTS: { streak: number; type: PlantType; name: string; desc: string; emoji: string }[] = [
  { streak: 3,  type: 'moonflower',     name: 'Moonflower',      desc: '3-day streak — blooms only by starlight', emoji: '🌙' },
  { streak: 7,  type: 'goldenSunburst', name: 'Golden Sunburst', desc: '7-day streak — radiates pure joy',         emoji: '✨' },
  { streak: 14, type: 'crystalSnowdrop',name: 'Crystal Snowdrop',desc: '14-day streak — as rare as a blizzard',   emoji: '❄️' },
  { streak: 30, type: 'rainbowBloom',   name: 'Rainbow Bloom',   desc: '30-day streak — a true garden legend',    emoji: '🌈' },
]

const MOOD_OPTIONS = [
  { emoji: '🌟', label: 'Joyful',    color: '#f0c840' },
  { emoji: '🌸', label: 'Peaceful',  color: '#e8a0b0' },
  { emoji: '🌿', label: 'Grateful',  color: '#8faa8b' },
  { emoji: '🦋', label: 'Hopeful',   color: '#a8b8e8' },
  { emoji: '🍃', label: 'Cozy',      color: '#c8d8a0' },
  { emoji: '✨', label: 'Inspired',  color: '#f8d060' },
]

const PLANT_NAMES: Record<PlantType, string> = {
  tulip: 'a Tulip', daisy: 'a Daisy', sunflower: 'a Sunflower',
  mushroom: 'a Magic Mushroom', clover: 'a Lucky Clover', rose: 'a Rose',
  lavender: 'Lavender', berry: 'Berry Blossoms',
  moonflower: 'a Moonflower 🌙', goldenSunburst: 'a Golden Sunburst ✨',
  crystalSnowdrop: 'a Crystal Snowdrop ❄️', rainbowBloom: 'a Rainbow Bloom 🌈',
}

const PROMPTS = [
  "What made you smile today? 🌸",
  "Who are you thankful for right now? 🤍",
  "What small joy brightened your day? ✨",
  "What gift did today bring you? 🎁",
  "What are you looking forward to? 🌟",
  "What beauty did you notice today? 🦋",
  "What moment felt like magic? 🌙",
  "What are you proud of today? 🌻",
  "What gave you energy today? 🌿",
  "What simple pleasure did you enjoy? 🍵",
]

// ── HELPERS ───────────────────────────────────────────────────
function getTodayString() { return new Date().toISOString().split('T')[0] }

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function formatShortDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function calcStreak(entries: Entry[], todayStr: string): number {
  if (entries.length === 0) return 0
  let streak = 0
  const today = new Date(todayStr)
  for (let i = 0; i < 365; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i)
    const ds = d.toISOString().split('T')[0]
    if (entries.some(e => e.date === ds)) streak++
    else break
  }
  return streak
}

// How old is a plant in days (for growth stage)
function getGrowthStage(plantDate: string, todayStr: string): GrowthStage {
  const planted = new Date(plantDate + 'T12:00:00')
  const today = new Date(todayStr + 'T12:00:00')
  const days = Math.floor((today.getTime() - planted.getTime()) / 86400000)
  if (days === 0) return 'bud'
  if (days <= 2) return 'bloom'
  return 'bloom'
}

// Mood streaks for stats
function getMoodFrequency(entries: Entry[]) {
  const counts: Record<string, number> = {}
  entries.forEach(e => { counts[e.mood] = (counts[e.mood] || 0) + 1 })
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
}

function getWeeklyEntries(entries: Entry[]): { week: string; count: number }[] {
  const weeks: Record<string, number> = {}
  entries.forEach(e => {
    const d = new Date(e.date + 'T12:00:00')
    const weekStart = new Date(d)
    weekStart.setDate(d.getDate() - d.getDay())
    const key = weekStart.toISOString().split('T')[0]
    weeks[key] = (weeks[key] || 0) + 1
  })
  return Object.entries(weeks).sort((a,b)=>a[0].localeCompare(b[0])).slice(-8).map(([k,v])=>({week:k,count:v}))
}

// ── WEATHER PARTICLE COMPONENTS ───────────────────────────────
const RainDrop: React.FC<{ id: number }> = ({ id }) => {
  const left = (id * 41 + 7) % 100
  const delay = (id * 0.3) % 3
  const dur = 0.8 + (id * 0.1) % 0.6
  return (
    <div style={{
      position: 'fixed', left: `${left}%`, top: '-10px',
      width: '2px', height: '12px',
      background: 'linear-gradient(180deg, transparent, rgba(120,170,220,0.6))',
      borderRadius: '2px',
      animation: `rain-fall ${dur}s ${delay}s linear infinite`,
      pointerEvents: 'none', zIndex: 1,
    }}/>
  )
}

const SnowFlakeParticle: React.FC<{ id: number }> = ({ id }) => {
  const left = (id * 37 + 13) % 100
  const delay = (id * 0.8) % 5
  const size = 6 + (id * 3) % 10
  return (
    <div style={{
      position: 'fixed', left: `${left}%`, top: '-20px',
      animation: `snow-fall ${5 + (id*0.4)%4}s ${delay}s linear infinite`,
      pointerEvents: 'none', zIndex: 1, opacity: 0.8,
    }}>
      <Snowflake size={size} />
    </div>
  )
}

const AutumnLeaf: React.FC<{ id: number }> = ({ id }) => {
  const left = (id * 43 + 9) % 100
  const colors = ['#e8a040', '#d86820', '#e8c040', '#c84820', '#d0a030']
  return (
    <div style={{
      position: 'fixed', left: `${left}%`, top: '-20px',
      animation: `leaf-drift ${6+(id*0.5)%5}s ${(id*0.7)%4}s linear infinite`,
      pointerEvents: 'none', zIndex: 1,
    }}>
      <FallingLeaf size={12+(id*4)%12} color={colors[id % colors.length]} />
    </div>
  )
}

const FallingPetal: React.FC<{ id: number }> = ({ id }) => {
  const left = (id * 37 + 11) % 100
  const colors = ['#f8c8d8','#f0d8a8','#d8e8c8','#c8d8f0','#e8c8f0']
  return (
    <div style={{
      position: 'fixed', left: `${left}%`, top: '-20px',
      width: '10px', height: '14px',
      backgroundColor: colors[id % colors.length],
      borderRadius: '50% 50% 50% 0', transform: 'rotate(45deg)',
      opacity: 0.6,
      animation: `petal-fall ${6+(id*0.3)%4}s ${(id*0.7)%4}s linear infinite`,
      pointerEvents: 'none', zIndex: 1,
    }}/>
  )
}

// ── SEASON CONFIGS ────────────────────────────────────────────
const SEASON_CONFIG: Record<Season, {
  skyTop: string; skyBottom: string; groundTop: string; groundMid: string; groundBot: string;
  label: string; emoji: string;
}> = {
  spring: {
    skyTop: '#c8e8f8', skyBottom: '#d8eefc',
    groundTop: '#b8d898', groundMid: '#a0c080', groundBot: '#8aaa68',
    label: 'Spring', emoji: '🌸',
  },
  summer: {
    skyTop: '#a8d8f0', skyBottom: '#c0e4f8',
    groundTop: '#98c878', groundMid: '#80b060', groundBot: '#68a048',
    label: 'Summer', emoji: '☀️',
  },
  autumn: {
    skyTop: '#e0c8a0', skyBottom: '#e8d4b0',
    groundTop: '#c8a858', groundMid: '#b89040', groundBot: '#a07830',
    label: 'Autumn', emoji: '🍂',
  },
  winter: {
    skyTop: '#c8d8e8', skyBottom: '#d8e8f0',
    groundTop: '#dce8f0', groundMid: '#c8d8e8', groundBot: '#b8c8d8',
    label: 'Winter', emoji: '❄️',
  },
}

const WEATHER_OVERLAYS: Record<Weather, { bg: string; label: string }> = {
  sunny:  { bg: 'rgba(255,240,160,0.08)', label: '☀️ Sunny' },
  cloudy: { bg: 'rgba(200,200,200,0.15)', label: '⛅ Cloudy' },
  rainy:  { bg: 'rgba(80,120,180,0.12)',  label: '🌧️ Rainy' },
  stormy: { bg: 'rgba(60,60,100,0.2)',    label: '⛈️ Stormy' },
  snowy:  { bg: 'rgba(200,230,255,0.15)', label: '❄️ Snowy' },
  foggy:  { bg: 'rgba(200,200,200,0.25)', label: '🌫️ Foggy' },
  windy:  { bg: 'rgba(180,210,230,0.1)',  label: '🍃 Windy' },
}

// ── MAIN APP ──────────────────────────────────────────────────
export default function GardenApp() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [view, setView] = useState<'journal' | 'garden' | 'stats'>('journal')
  const [journalText, setJournalText] = useState('')
  const [selectedMood, setSelectedMood] = useState('')
  const [isPlanting, setIsPlanting] = useState(false)
  const [justPlanted, setJustPlanted] = useState<PlantType | null>(null)
  const [hoveredPlant, setHoveredPlant] = useState<string | null>(null)
  const [promptIndex, setPromptIndex] = useState(0)
  const [showCelebration, setShowCelebration] = useState(false)
  const [milestoneUnlocked, setMilestoneUnlocked] = useState<typeof MILESTONE_PLANTS[0] | null>(null)
  const [showMilestone, setShowMilestone] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { season, weather, temp, description: weatherDesc } = useWeather()
  const sc = SEASON_CONFIG[season]
  const wo = WEATHER_OVERLAYS[weather]

  const todayStr = getTodayString()
  const hasEntryToday = entries.some(e => e.date === todayStr)
  const todayEntry = entries.find(e => e.date === todayStr)
  const streakDays = useMemo(() => calcStreak(entries, todayStr), [entries, todayStr])
  const totalDays = entries.length
  const moodFreq = useMemo(() => getMoodFrequency(entries), [entries])
  const weeklyData = useMemo(() => getWeeklyEntries(entries), [entries])
  const maxWeekly = Math.max(...weeklyData.map(w => w.count), 1)

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('gratitude-garden-entries')
      if (saved) setEntries(JSON.parse(saved))
    } catch {}
    setPromptIndex(Math.floor(Math.random() * PROMPTS.length))
  }, [])

  // Save to localStorage
  useEffect(() => {
    if (entries.length > 0) {
      try { localStorage.setItem('gratitude-garden-entries', JSON.stringify(entries)) } catch {}
    }
  }, [entries])

  // Apply season to body
  useEffect(() => {
    document.body.setAttribute('data-season', season)
  }, [season])

  // Check for milestone unlocks
  function checkMilestone(newStreak: number): typeof MILESTONE_PLANTS[0] | null {
    return MILESTONE_PLANTS.find(m => m.streak === newStreak) || null
  }

  const handlePlant = () => {
    if (!journalText.trim() || !selectedMood) return
    const newIndex = entries.length

    // Determine plant type — check for milestone first
    const projectedStreak = hasEntryToday ? streakDays : streakDays + 1
    const milestone = !hasEntryToday ? checkMilestone(projectedStreak) : null
    const plantType: PlantType = milestone
      ? milestone.type
      : BASE_PLANT_TYPES[newIndex % BASE_PLANT_TYPES.length]

    // Position
    const row = Math.floor(newIndex / 5)
    const col = newIndex % 5
    const baseX = 8 + col * 18
    const baseY = 55 + row * 22
    const jitterX = (newIndex * 7) % 8 - 4
    const jitterY = (newIndex * 11) % 6 - 3

    const newEntry: Entry = {
      id: Date.now().toString(),
      date: todayStr,
      text: journalText.trim(),
      plantType,
      mood: selectedMood,
      plantedAt: {
        x: Math.max(5, Math.min(92, baseX + jitterX)),
        y: Math.max(45, Math.min(88, baseY + jitterY)),
      },
    }

    setIsPlanting(true)
    setTimeout(() => {
      setEntries(prev => [...prev, newEntry])
      setJustPlanted(plantType)
      setIsPlanting(false)
      setShowCelebration(true)
      setJournalText('')
      setSelectedMood('')

      if (milestone) {
        setTimeout(() => {
          setShowCelebration(false)
          setMilestoneUnlocked(milestone)
          setShowMilestone(true)
          setTimeout(() => { setShowMilestone(false); setMilestoneUnlocked(null); setView('garden') }, 4000)
        }, 2200)
      } else {
        setTimeout(() => { setShowCelebration(false); setJustPlanted(null); setView('garden') }, 2500)
      }
    }, 800)
  }

  // Weather particles
  const weatherParticles = useMemo(() => {
    if (weather === 'rainy' || weather === 'stormy') return Array.from({length:28},(_,i)=>i)
    if (weather === 'snowy') return Array.from({length:20},(_,i)=>i)
    if (weather === 'windy') return Array.from({length:12},(_,i)=>i)
    if (season === 'spring' || season === 'summer') return Array.from({length:8},(_,i)=>i)
    if (season === 'autumn') return Array.from({length:14},(_,i)=>i)
    if (season === 'winter') return Array.from({length:12},(_,i)=>i)
    return Array.from({length:6},(_,i)=>i)
  }, [weather, season])

  // ── RENDER ─────────────────────────────────────────────────
  return (
    <div style={{ minHeight:'100vh', background:`var(--bg, var(--cream))`, position:'relative', overflow:'hidden' }}>

      {/* Weather particles */}
      {(weather==='rainy'||weather==='stormy') && weatherParticles.map(i=><RainDrop key={i} id={i}/>)}
      {weather==='snowy' && weatherParticles.map(i=><SnowFlakeParticle key={i} id={i}/>)}
      {weather==='windy' && weatherParticles.map(i=><AutumnLeaf key={i} id={i}/>)}
      {(season==='spring'||season==='summer') && weather!=='rainy' && weather!=='stormy' && weather!=='snowy' &&
        weatherParticles.map(i=><FallingPetal key={i} id={i}/>)}
      {season==='autumn' && weather!=='rainy' && weatherParticles.map(i=><AutumnLeaf key={i} id={i}/>)}
      {season==='winter' && weather!=='snowy' && weatherParticles.map(i=><SnowFlakeParticle key={i} id={i}/>)}

      {/* Stormy lightning */}
      {weather==='stormy' && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(255,255,200,0.4)',
          animation:'lightning-flash 8s ease-in-out infinite', pointerEvents:'none', zIndex:2,
        }}/>
      )}

      {/* Fog overlay */}
      {weather==='foggy' && (
        <div style={{
          position:'fixed', inset:0,
          background:'linear-gradient(180deg, rgba(200,210,220,0.3) 0%, rgba(200,210,220,0.1) 60%, transparent 100%)',
          animation:'fog-drift 12s ease-in-out infinite', pointerEvents:'none', zIndex:2,
        }}/>
      )}

      {/* ── HEADER ── */}
      <header style={{ padding:'18px 24px 0', position:'relative', zIndex:10 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', maxWidth:'520px', margin:'0 auto' }}>
          <div>
            <h1 style={{ fontFamily:"'Dancing Script', cursive", fontSize:'26px', color:'var(--sage-dark)', lineHeight:1 }}>
              Gratitude Garden
            </h1>
            <p style={{ fontSize:'10px', color:'var(--text-light)', letterSpacing:'0.05em', marginTop:'2px' }}>
              🌱 one seed at a time &nbsp;·&nbsp;
              <span style={{ color:'var(--sage)' }}>{sc.emoji} {sc.label}</span>
              {weatherDesc && <span style={{ color:'var(--text-light)' }}> · {weatherDesc}{temp!==null?` ${temp}°`:''}</span>}
            </p>
          </div>
          <div style={{ display:'flex', gap:'8px' }}>
            {[
              { val: totalDays, label: 'PLANTS', color: 'rgba(143,170,139,0.15)', border: 'rgba(143,170,139,0.3)', textColor: 'var(--sage-dark)' },
              { val: streakDays, label: 'STREAK', color: 'rgba(212,168,75,0.15)', border: 'rgba(212,168,75,0.3)', textColor: 'var(--golden)' },
            ].map(s => (
              <div key={s.label} style={{ background:s.color, borderRadius:'14px', padding:'5px 10px', textAlign:'center', border:`1.5px solid ${s.border}` }}>
                <div style={{ fontFamily:"'Dancing Script'", fontSize:'18px', color:s.textColor, lineHeight:1 }}>{s.val}</div>
                <div style={{ fontSize:'8px', color:'var(--text-light)', fontWeight:700, letterSpacing:'0.05em' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tab switcher — 3 tabs */}
        <div style={{ display:'flex', maxWidth:'520px', margin:'14px auto 0', background:'rgba(255,255,255,0.6)', borderRadius:'18px', padding:'3px', border:'1.5px solid rgba(143,170,139,0.2)', backdropFilter:'blur(8px)' }}>
          {(['journal','garden','stats'] as const).map(tab => (
            <button key={tab} onClick={()=>setView(tab)} style={{
              flex:1, padding:'8px 4px', borderRadius:'14px', border:'none', cursor:'pointer',
              fontFamily:"'Nunito', sans-serif", fontWeight:700, fontSize:'12px',
              transition:'all 0.3s cubic-bezier(.34,1.56,.64,1)',
              background: view===tab ? 'var(--sage-dark)' : 'transparent',
              color: view===tab ? 'white' : 'var(--text-medium)',
              boxShadow: view===tab ? '0 4px 12px rgba(92,122,88,0.3)' : 'none',
            }}>
              {tab==='journal' ? '📖 Today' : tab==='garden' ? '🌿 Garden' : '📊 Stats'}
            </button>
          ))}
        </div>

        {/* Next milestone teaser */}
        {!hasEntryToday && (() => {
          const next = MILESTONE_PLANTS.find(m => m.streak > streakDays)
          if (!next) return null
          const daysLeft = next.streak - streakDays
          return (
            <div style={{ maxWidth:'520px', margin:'10px auto 0', background:'rgba(212,168,75,0.1)', border:'1.5px solid rgba(212,168,75,0.25)', borderRadius:'14px', padding:'8px 14px', display:'flex', alignItems:'center', gap:'10px' }}>
              <span style={{ fontSize:'18px' }}>{next.emoji}</span>
              <p style={{ fontSize:'11px', color:'var(--text-medium)', fontWeight:600 }}>
                {daysLeft === 1 ? <><strong style={{color:'var(--golden)'}}>Tomorrow</strong> unlocks the {next.name}!</> : <><strong style={{color:'var(--golden)'}}>{daysLeft} more days</strong> to unlock the {next.name}</>}
              </p>
            </div>
          )
        })()}
      </header>

      {/* ── JOURNAL VIEW ── */}
      {view==='journal' && (
        <main style={{ maxWidth:'520px', margin:'0 auto', padding:'16px 20px 40px' }}>
          {hasEntryToday ? (
            <div className="animate-fade-in" style={{ textAlign:'center', padding:'16px 0' }}>
              <div style={{ background:'linear-gradient(135deg,rgba(255,255,255,.9),rgba(255,248,240,.9))', borderRadius:'24px', padding:'24px 20px', border:'2px solid rgba(143,170,139,.3)', boxShadow:'0 8px 32px rgba(143,170,139,.15)', position:'relative', overflow:'hidden', marginBottom:'16px' }}>
                <div style={{ position:'absolute', top:'-20px', right:'-20px', width:'100px', height:'100px', background:'radial-gradient(circle,rgba(143,170,139,.15),transparent)', borderRadius:'50%' }}/>
                <div style={{ marginBottom:'12px' }}><PlantSVG type={todayEntry!.plantType} size={80} animated={true} /></div>
                <div style={{ background:'rgba(143,170,139,.12)', borderRadius:'14px', padding:'6px 14px', display:'inline-block', marginBottom:'12px' }}>
                  <span style={{ fontSize:'11px', fontWeight:700, color:'var(--sage-dark)', letterSpacing:'.05em' }}>
                    ✅ YOU PLANTED {PLANT_NAMES[todayEntry!.plantType].toUpperCase()} TODAY!
                  </span>
                </div>
                <p style={{ fontFamily:"'Lora',serif", fontSize:'14px', color:'var(--text-dark)', lineHeight:1.7, fontStyle:'italic', marginBottom:'12px' }}>
                  "{todayEntry!.text}"
                </p>
                <div style={{ fontSize:'11px', color:'var(--text-light)', fontWeight:600 }}>
                  {MOOD_OPTIONS.find(m=>m.label===todayEntry!.mood)?.emoji} {todayEntry!.mood} · {formatDate(todayEntry!.date)}
                </div>
              </div>
              <p style={{ fontFamily:"'Lora',serif", fontSize:'13px', color:'var(--text-medium)', fontStyle:'italic', marginBottom:'16px' }}>
                Come back tomorrow to plant another seed 🌙
              </p>
              <div style={{ display:'flex', gap:'10px', justifyContent:'center' }}>
                <button onClick={()=>setView('garden')} style={{ background:'var(--sage-dark)', color:'white', border:'none', borderRadius:'18px', padding:'12px 24px', fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'13px', cursor:'pointer', boxShadow:'0 6px 20px rgba(92,122,88,.35)' }}>
                  🌿 Visit Garden
                </button>
                <button onClick={()=>setView('stats')} style={{ background:'rgba(212,168,75,.2)', color:'var(--golden)', border:'1.5px solid rgba(212,168,75,.3)', borderRadius:'18px', padding:'12px 24px', fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'13px', cursor:'pointer' }}>
                  📊 Stats
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-fade-in">
              <div style={{ textAlign:'center', marginBottom:'16px' }}>
                <p style={{ fontSize:'11px', fontWeight:700, letterSpacing:'.1em', color:'var(--text-light)', textTransform:'uppercase', marginBottom:'3px' }}>{formatDate(todayStr)}</p>
                <h2 style={{ fontFamily:"'Dancing Script',cursive", fontSize:'24px', color:'var(--text-dark)' }}>What are you grateful for?</h2>
              </div>

              {/* Prompt */}
              <div style={{ background:'linear-gradient(135deg,rgba(168,201,216,.2),rgba(184,212,180,.2))', borderRadius:'18px', padding:'14px 18px', marginBottom:'14px', border:'1.5px solid rgba(168,201,216,.3)', display:'flex', alignItems:'center', gap:'10px' }}>
                <span style={{ fontSize:'20px', flexShrink:0 }}>🌸</span>
                <p style={{ fontFamily:"'Lora',serif", fontSize:'13px', color:'var(--text-medium)', fontStyle:'italic', lineHeight:1.5, flex:1 }}>{PROMPTS[promptIndex]}</p>
                <button onClick={()=>setPromptIndex(p=>(p+1)%PROMPTS.length)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'15px', opacity:.6 }} title="New prompt">🔄</button>
              </div>

              {/* Textarea */}
              <div style={{ position:'relative', marginBottom:'14px' }}>
                <textarea ref={textareaRef} value={journalText} onChange={e=>setJournalText(e.target.value)}
                  placeholder="Write your gratitude here... even a few words plant a seed 🌱"
                  rows={5} maxLength={500}
                  style={{ width:'100%', padding:'16px 18px', borderRadius:'18px', border:'2px solid rgba(143,170,139,.3)', background:'rgba(255,255,255,.85)', fontFamily:"'Lora',serif", fontSize:'14px', lineHeight:1.7, color:'var(--text-dark)', resize:'none', outline:'none', transition:'border-color .3s,box-shadow .3s', boxShadow:'0 4px 16px rgba(143,170,139,.1)' }}
                  onFocus={e=>{ e.currentTarget.style.borderColor='var(--sage)'; e.currentTarget.style.boxShadow='0 4px 20px rgba(143,170,139,.25)' }}
                  onBlur={e=>{ e.currentTarget.style.borderColor='rgba(143,170,139,.3)'; e.currentTarget.style.boxShadow='0 4px 16px rgba(143,170,139,.1)' }}
                />
                <div style={{ position:'absolute', bottom:'10px', right:'14px', fontSize:'10px', color:'var(--text-light)' }}>{journalText.length}/500</div>
              </div>

              {/* Mood */}
              <div style={{ marginBottom:'16px' }}>
                <p style={{ fontSize:'11px', fontWeight:700, letterSpacing:'.08em', color:'var(--text-light)', textTransform:'uppercase', marginBottom:'8px' }}>How does this make you feel?</p>
                <div style={{ display:'flex', gap:'7px', flexWrap:'wrap' }}>
                  {MOOD_OPTIONS.map(mood => (
                    <button key={mood.label} onClick={()=>setSelectedMood(mood.label)} style={{
                      padding:'7px 12px', borderRadius:'18px',
                      border:`2px solid ${selectedMood===mood.label?mood.color:'rgba(0,0,0,.08)'}`,
                      background: selectedMood===mood.label ? mood.color+'30' : 'rgba(255,255,255,.7)',
                      color: selectedMood===mood.label ? 'var(--text-dark)' : 'var(--text-medium)',
                      fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'12px', cursor:'pointer',
                      transition:'all .25s cubic-bezier(.34,1.56,.64,1)',
                      transform: selectedMood===mood.label ? 'scale(1.08)' : 'scale(1)',
                    }}>
                      {mood.emoji} {mood.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Plant button */}
              <button onClick={handlePlant} disabled={!journalText.trim()||!selectedMood||isPlanting} style={{
                width:'100%', padding:'16px', borderRadius:'22px', border:'none',
                background: journalText.trim()&&selectedMood ? 'linear-gradient(135deg,var(--sage-dark),#4a7048)' : 'rgba(0,0,0,.1)',
                color: journalText.trim()&&selectedMood ? 'white' : 'var(--text-light)',
                fontFamily:"'Nunito',sans-serif", fontWeight:800, fontSize:'15px',
                cursor: journalText.trim()&&selectedMood ? 'pointer' : 'not-allowed',
                boxShadow: journalText.trim()&&selectedMood ? '0 8px 28px rgba(92,122,88,.4)' : 'none',
                transition:'all .3s cubic-bezier(.34,1.56,.64,1)',
                transform: isPlanting ? 'scale(.97)' : 'scale(1)',
              }}>
                {isPlanting ? '🌱 Planting your seed...' : '🌱 Plant My Gratitude Seed'}
              </button>
              <p style={{ textAlign:'center', marginTop:'10px', fontSize:'11px', color:'var(--text-light)', fontStyle:'italic', opacity:.6 }}>
                Each entry grows a unique plant in your garden ✨
              </p>
            </div>
          )}
        </main>
      )}

      {/* ── GARDEN VIEW ── */}
      {view==='garden' && (
        <main style={{ maxWidth:'520px', margin:'0 auto', padding:'14px 16px 40px', position:'relative' }}>
          {entries.length===0 ? (
            <div className="animate-fade-in" style={{ textAlign:'center', padding:'40px 20px' }}>
              <div className="animate-bounce-gentle" style={{ display:'inline-block', marginBottom:'16px' }}><Seed size={56}/></div>
              <h3 style={{ fontFamily:"'Dancing Script',cursive", fontSize:'24px', color:'var(--text-dark)', marginBottom:'10px' }}>Your garden awaits! 🌿</h3>
              <p style={{ fontFamily:"'Lora',serif", fontSize:'13px', color:'var(--text-medium)', fontStyle:'italic', lineHeight:1.7, marginBottom:'20px' }}>
                Write your first gratitude entry to plant your first seed.
              </p>
              <button onClick={()=>setView('journal')} style={{ background:'var(--sage-dark)', color:'white', border:'none', borderRadius:'18px', padding:'12px 26px', fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'13px', cursor:'pointer', boxShadow:'0 6px 20px rgba(92,122,88,.35)' }}>
                📖 Write Today's Entry →
              </button>
            </div>
          ) : (
            <>
              {/* Garden scene */}
              <div style={{ position:'relative', width:'100%', paddingBottom:'120%', borderRadius:'24px', overflow:'hidden', border:'2.5px solid rgba(143,170,139,.4)', boxShadow:'0 12px 40px rgba(143,170,139,.2)' }}>
                {/* Sky */}
                <div style={{ position:'absolute', top:0, left:0, right:0, height:'40%', background:`linear-gradient(180deg, ${sc.skyTop} 0%, ${sc.skyBottom} 100%)` }}/>

                {/* Weather overlay */}
                <div style={{ position:'absolute', inset:0, background:wo.bg, zIndex:3, pointerEvents:'none' }}/>

                {/* Sun (spring/summer) or Moon glow (winter) */}
                {(season==='spring'||season==='summer') && weather!=='rainy'&&weather!=='stormy'&&weather!=='cloudy' && (
                  <div className="animate-pulse-soft" style={{ position:'absolute', top:'5%', right:'8%', width:'44px', height:'44px', background:'radial-gradient(circle,#fde68a,#f9b940)', borderRadius:'50%', boxShadow:'0 0 20px rgba(249,185,64,.5)' }}/>
                )}
                {season==='winter' && (
                  <div style={{ position:'absolute', top:'4%', right:'8%', width:'38px', height:'38px', background:'radial-gradient(circle,#e8f4ff,#c8d8f0)', borderRadius:'50%', boxShadow:'0 0 24px rgba(200,216,240,.7)' }}/>
                )}
                {season==='autumn' && (
                  <div style={{ position:'absolute', top:'5%', right:'10%', width:'38px', height:'38px', background:'radial-gradient(circle,#f8c860,#e8a020)', borderRadius:'50%', opacity:.8 }}/>
                )}

                {/* Clouds */}
                {weather!=='snowy' && (
                  <>
                    <div className="animate-float" style={{ position:'absolute', top:'5%', left:'4%', animationDuration:'9s' }}><Cloud size={64}/></div>
                    <div className="animate-float" style={{ position:'absolute', top:'10%', left:'42%', animationDuration:'12s', animationDelay:'2s' }}><Cloud size={44}/></div>
                  </>
                )}

                {/* Snow clouds */}
                {(weather==='snowy'||season==='winter') && (
                  <div className="animate-float" style={{ position:'absolute', top:'4%', left:'10%', animationDuration:'8s' }}>
                    <svg width="80" height="40" viewBox="0 0 80 40" fill="none">
                      <ellipse cx="25" cy="25" rx="20" ry="14" fill="#d0d8e8" opacity="0.8"/>
                      <ellipse cx="48" cy="20" rx="22" ry="16" fill="#c8d4e4" opacity="0.85"/>
                      <ellipse cx="66" cy="26" rx="16" ry="12" fill="#d0d8e8" opacity="0.8"/>
                    </svg>
                  </div>
                )}

                {/* Ground hills */}
                <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'52%', background:`linear-gradient(180deg, ${sc.groundTop} 0%, ${sc.groundMid} 40%, ${sc.groundBot} 100%)` }}/>
                <svg style={{ position:'absolute', top:'43%', left:0, width:'100%' }} viewBox="0 0 400 80" preserveAspectRatio="none">
                  <path d={`M0 40 Q100 0 200 30 Q300 60 400 20 L400 80 L0 80 Z`} fill={sc.groundTop}/>
                  <path d={`M0 60 Q80 40 160 55 Q240 70 320 45 Q360 35 400 50 L400 80 L0 80 Z`} fill={sc.groundMid}/>
                </svg>

                {/* Snow ground cover in winter */}
                {(season==='winter'||weather==='snowy') && (
                  <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'15%', background:'linear-gradient(180deg,rgba(240,248,255,.7),rgba(220,240,255,.9))', borderRadius:'50% 50% 0 0 / 20px' }}/>
                )}

                {/* Butterflies (spring/summer only) */}
                {(season==='spring'||season==='summer') && weather!=='rainy'&&weather!=='stormy' && (
                  <>
                    <div className="animate-float" style={{ position:'absolute', top:'22%', right:'14%', animationDuration:'5s' }}><Butterfly size={22} color="#f0b8c0"/></div>
                    <div className="animate-float" style={{ position:'absolute', top:'32%', left:'22%', animationDuration:'7s', animationDelay:'1.5s' }}><Butterfly size={16} color="#c8d8f0"/></div>
                  </>
                )}

                {/* Sparkles */}
                {weather==='sunny' && [
                  { top:'8%',left:'24%',delay:'0s' },
                  { top:'14%',right:'28%',delay:'.8s' },
                  { top:'26%',left:'60%',delay:'1.6s' },
                ].map((pos,i)=>(
                  <div key={i} className="animate-shimmer" style={{ position:'absolute',...pos, animationDelay:pos.delay }}>
                    <Sparkle size={12} color="#f8e870"/>
                  </div>
                ))}

                {/* PLANTS */}
                {entries.map((entry, index) => {
                  const stage = getGrowthStage(entry.date, todayStr)
                  return (
                    <div key={entry.id}
                      className="animate-grow-in"
                      style={{
                        position:'absolute',
                        left:`${entry.plantedAt.x}%`,
                        top:`${entry.plantedAt.y}%`,
                        transform: hoveredPlant===entry.id ? 'translateX(-50%) translateY(-100%) scale(1.18)' : 'translateX(-50%) translateY(-100%)',
                        cursor:'pointer',
                        zIndex: hoveredPlant===entry.id ? 20 : 10+index,
                        transition:'transform .3s cubic-bezier(.34,1.56,.64,1)',
                        animationDelay:`${index*.08}s`,
                      }}
                      onMouseEnter={()=>setHoveredPlant(entry.id)}
                      onMouseLeave={()=>setHoveredPlant(null)}
                      onClick={()=>setHoveredPlant(hoveredPlant===entry.id ? null : entry.id)}
                    >
                      <PlantSVG type={entry.plantType} size={50} animated={true} stage={stage}/>

                      {/* Tooltip */}
                      {hoveredPlant===entry.id && (
                        <div className="animate-fade-in" style={{ position:'absolute', bottom:'108%', left:'50%', transform:'translateX(-50%)', background:'rgba(255,252,245,.97)', borderRadius:'14px', padding:'10px 12px', width:'170px', boxShadow:'0 8px 24px rgba(0,0,0,.15)', border:'1.5px solid rgba(143,170,139,.3)', zIndex:100 }}>
                          <p style={{ fontSize:'10px', fontWeight:700, color:'var(--sage-dark)', letterSpacing:'.05em', marginBottom:'5px', textTransform:'uppercase' }}>{formatDate(entry.date)}</p>
                          <p style={{ fontFamily:"'Lora',serif", fontSize:'11px', color:'var(--text-dark)', fontStyle:'italic', lineHeight:1.5, marginBottom:'5px' }}>
                            "{entry.text.length>75 ? entry.text.slice(0,75)+'…' : entry.text}"
                          </p>
                          <span style={{ fontSize:'10px', color:'var(--text-light)', fontWeight:600 }}>
                            {MOOD_OPTIONS.find(m=>m.label===entry.mood)?.emoji} {entry.mood}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Today's empty seed spot */}
                {!hasEntryToday && (
                  <div className="animate-bounce-gentle" onClick={()=>setView('journal')}
                    style={{ position:'absolute', left:`${8+(entries.length%5)*18}%`, top:`${55+Math.floor(entries.length/5)*22}%`, transform:'translateX(-50%) translateY(-50%)', cursor:'pointer', zIndex:15 }}>
                    <div style={{ background:'rgba(255,255,255,.8)', borderRadius:'50%', width:'42px', height:'42px', display:'flex', alignItems:'center', justifyContent:'center', border:'2px dashed var(--sage)', boxShadow:'0 4px 12px rgba(143,170,139,.3)' }}>
                      <Seed size={20}/>
                    </div>
                    <div style={{ position:'absolute', top:'110%', left:'50%', transform:'translateX(-50%)', fontSize:'9px', fontWeight:700, color:'var(--sage-dark)', whiteSpace:'nowrap', letterSpacing:'.04em' }}>
                      Plant today! ✨
                    </div>
                  </div>
                )}
              </div>

              {/* Milestone badges row */}
              <div style={{ marginTop:'16px', display:'flex', gap:'8px', overflowX:'auto', paddingBottom:'4px' }}>
                {MILESTONE_PLANTS.map(m => {
                  const unlocked = entries.some(e => e.plantType === m.type)
                  return (
                    <div key={m.type} style={{ flexShrink:0, background: unlocked ? 'rgba(212,168,75,.15)' : 'rgba(0,0,0,.04)', borderRadius:'14px', padding:'8px 12px', border:`1.5px solid ${unlocked?'rgba(212,168,75,.4)':'rgba(0,0,0,.08)'}`, textAlign:'center', opacity: unlocked ? 1 : 0.45, minWidth:'90px' }}>
                      <div style={{ fontSize:'22px', marginBottom:'2px', filter: unlocked ? 'none' : 'grayscale(1)' }}>{m.emoji}</div>
                      <div style={{ fontSize:'9px', fontWeight:700, color: unlocked ? 'var(--golden)' : 'var(--text-light)', letterSpacing:'.04em' }}>{m.name}</div>
                      <div style={{ fontSize:'9px', color:'var(--text-light)' }}>{m.streak}-day streak</div>
                    </div>
                  )
                })}
              </div>

              {/* Recent entries */}
              <div style={{ marginTop:'18px' }}>
                <h3 style={{ fontFamily:"'Dancing Script',cursive", fontSize:'20px', color:'var(--text-dark)', marginBottom:'10px' }}>Garden Journal 📖</h3>
                <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                  {[...entries].reverse().slice(0,6).map(entry => (
                    <div key={entry.id} style={{ background:'rgba(255,255,255,.8)', borderRadius:'16px', padding:'12px 14px', border:'1.5px solid rgba(143,170,139,.2)', display:'flex', gap:'12px', alignItems:'flex-start', boxShadow:'0 2px 10px rgba(143,170,139,.08)' }}>
                      <div style={{ flexShrink:0 }}><PlantSVG type={entry.plantType} size={36} animated={false}/></div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'3px' }}>
                          <span style={{ fontSize:'10px', fontWeight:700, color:'var(--sage-dark)', letterSpacing:'.04em' }}>{formatDate(entry.date)}</span>
                          <span style={{ fontSize:'11px' }}>{MOOD_OPTIONS.find(m=>m.label===entry.mood)?.emoji}</span>
                        </div>
                        <p style={{ fontFamily:"'Lora',serif", fontSize:'12px', color:'var(--text-dark)', fontStyle:'italic', lineHeight:1.5 }}>"{entry.text}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </main>
      )}

      {/* ── STATS VIEW ── */}
      {view==='stats' && (
        <main style={{ maxWidth:'520px', margin:'0 auto', padding:'16px 20px 40px' }}>
          <div className="animate-fade-in">
            <h2 style={{ fontFamily:"'Dancing Script',cursive", fontSize:'26px', color:'var(--text-dark)', marginBottom:'18px', textAlign:'center' }}>Your Garden Story 🌿</h2>

            {entries.length===0 ? (
              <p style={{ textAlign:'center', color:'var(--text-light)', fontStyle:'italic', fontFamily:"'Lora',serif" }}>Start writing to see your stats bloom here!</p>
            ) : (
              <>
                {/* Summary cards */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'10px', marginBottom:'20px' }}>
                  {[
                    { label:'Total Plants', val:totalDays, emoji:'🌱', color:'rgba(143,170,139,.15)' },
                    { label:'Current Streak', val:`${streakDays}d`, emoji:'🔥', color:'rgba(212,168,75,.15)' },
                    { label:'Best Mood', val: moodFreq[0]?MOOD_OPTIONS.find(m=>m.label===moodFreq[0][0])?.emoji||'🌟':'—', emoji:'', color:'rgba(232,160,168,.15)' },
                  ].map(c => (
                    <div key={c.label} style={{ background:c.color, borderRadius:'16px', padding:'12px 8px', textAlign:'center', border:'1.5px solid rgba(0,0,0,.06)' }}>
                      <div style={{ fontFamily:"'Dancing Script'", fontSize:'24px', color:'var(--text-dark)', lineHeight:1 }}>{c.val}</div>
                      <div style={{ fontSize:'9px', color:'var(--text-light)', fontWeight:700, letterSpacing:'.05em', marginTop:'2px' }}>{c.label}</div>
                    </div>
                  ))}
                </div>

                {/* Weekly activity chart */}
                {weeklyData.length > 0 && (
                  <div style={{ background:'rgba(255,255,255,.8)', borderRadius:'20px', padding:'16px', border:'1.5px solid rgba(143,170,139,.2)', marginBottom:'16px' }}>
                    <h4 style={{ fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'12px', color:'var(--text-medium)', letterSpacing:'.06em', textTransform:'uppercase', marginBottom:'12px' }}>Weekly Entries</h4>
                    <div style={{ display:'flex', alignItems:'flex-end', gap:'6px', height:'80px' }}>
                      {weeklyData.map((w,i) => (
                        <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'4px' }}>
                          <div style={{ width:'100%', background:'var(--sage-light)', borderRadius:'6px 6px 0 0', height:`${(w.count/maxWeekly)*64}px`, minHeight:'4px', transition:'height .4s ease' }}/>
                          <span style={{ fontSize:'8px', color:'var(--text-light)', fontWeight:600 }}>{w.count}</span>
                          <span style={{ fontSize:'7px', color:'var(--text-light)', opacity:.6 }}>W{i+1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mood breakdown */}
                {moodFreq.length > 0 && (
                  <div style={{ background:'rgba(255,255,255,.8)', borderRadius:'20px', padding:'16px', border:'1.5px solid rgba(143,170,139,.2)', marginBottom:'16px' }}>
                    <h4 style={{ fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'12px', color:'var(--text-medium)', letterSpacing:'.06em', textTransform:'uppercase', marginBottom:'12px' }}>Mood Palette</h4>
                    <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                      {moodFreq.map(([mood, count]) => {
                        const mo = MOOD_OPTIONS.find(m=>m.label===mood)
                        const pct = Math.round((count/totalDays)*100)
                        return (
                          <div key={mood} style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                            <span style={{ fontSize:'16px', flexShrink:0 }}>{mo?.emoji}</span>
                            <div style={{ flex:1 }}>
                              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'3px' }}>
                                <span style={{ fontSize:'11px', fontWeight:700, color:'var(--text-dark)' }}>{mood}</span>
                                <span style={{ fontSize:'11px', color:'var(--text-light)' }}>{count}x · {pct}%</span>
                              </div>
                              <div style={{ height:'6px', background:'rgba(0,0,0,.06)', borderRadius:'4px', overflow:'hidden' }}>
                                <div style={{ height:'100%', width:`${pct}%`, background:mo?.color||'var(--sage-light)', borderRadius:'4px', transition:'width .6s ease' }}/>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Milestones progress */}
                <div style={{ background:'rgba(255,255,255,.8)', borderRadius:'20px', padding:'16px', border:'1.5px solid rgba(143,170,139,.2)', marginBottom:'16px' }}>
                  <h4 style={{ fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'12px', color:'var(--text-medium)', letterSpacing:'.06em', textTransform:'uppercase', marginBottom:'12px' }}>Rare Plants Progress</h4>
                  <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                    {MILESTONE_PLANTS.map(m => {
                      const unlocked = entries.some(e => e.plantType === m.type)
                      const progress = Math.min(streakDays, m.streak)
                      const pct = Math.round((progress/m.streak)*100)
                      return (
                        <div key={m.type}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                              <span style={{ fontSize:'16px', filter: unlocked?'none':'grayscale(1)' }}>{m.emoji}</span>
                              <span style={{ fontSize:'11px', fontWeight:700, color: unlocked?'var(--golden)':'var(--text-dark)' }}>{m.name}</span>
                              {unlocked && <span style={{ fontSize:'9px', background:'rgba(212,168,75,.2)', color:'var(--golden)', padding:'1px 6px', borderRadius:'8px', fontWeight:700 }}>UNLOCKED</span>}
                            </div>
                            <span style={{ fontSize:'10px', color:'var(--text-light)' }}>{streakDays}/{m.streak} days</span>
                          </div>
                          <div style={{ height:'6px', background:'rgba(0,0,0,.06)', borderRadius:'4px', overflow:'hidden' }}>
                            <div style={{ height:'100%', width:`${pct}%`, background: unlocked?'linear-gradient(90deg,var(--golden),#f8e060)':'var(--sage-light)', borderRadius:'4px', transition:'width .6s ease' }}/>
                          </div>
                          <p style={{ fontSize:'9px', color:'var(--text-light)', marginTop:'2px' }}>{m.desc}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Calendar heatmap - last 30 days */}
                <div style={{ background:'rgba(255,255,255,.8)', borderRadius:'20px', padding:'16px', border:'1.5px solid rgba(143,170,139,.2)' }}>
                  <h4 style={{ fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:'12px', color:'var(--text-medium)', letterSpacing:'.06em', textTransform:'uppercase', marginBottom:'12px' }}>Last 30 Days</h4>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>
                    {Array.from({length:30},(_,i)=>{
                      const d = new Date(todayStr+'T12:00:00'); d.setDate(d.getDate()-29+i)
                      const ds = d.toISOString().split('T')[0]
                      const hasEntry = entries.some(e=>e.date===ds)
                      const isToday = ds===todayStr
                      return (
                        <div key={ds} title={formatShortDate(ds)} style={{
                          width:'28px', height:'28px', borderRadius:'8px',
                          background: hasEntry ? 'var(--sage-dark)' : 'rgba(0,0,0,.05)',
                          border: isToday ? '2px solid var(--sage)' : '2px solid transparent',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:'9px', color: hasEntry?'white':'var(--text-light)',
                          fontWeight:700, cursor:'default', transition:'transform .2s',
                        }}>
                          {d.getDate()}
                        </div>
                      )
                    })}
                  </div>
                  <p style={{ fontSize:'10px', color:'var(--text-light)', marginTop:'8px', fontStyle:'italic' }}>
                    🟢 Green = gratitude planted
                  </p>
                </div>
              </>
            )}
          </div>
        </main>
      )}

      {/* ── PLANTING CELEBRATION ── */}
      {showCelebration && justPlanted && (
        <div style={{ position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, background:'rgba(253,246,236,.92)', backdropFilter:'blur(4px)' }}>
          <div className="animate-bloom" style={{ textAlign:'center', padding:'36px' }}>
            <div className="animate-bounce-gentle" style={{ display:'inline-block', marginBottom:'14px' }}>
              <PlantSVG type={justPlanted} size={110} animated={false}/>
            </div>
            <h2 style={{ fontFamily:"'Dancing Script',cursive", fontSize:'32px', color:'var(--sage-dark)', marginBottom:'8px' }}>A seed is planted! 🌱</h2>
            <p style={{ fontFamily:"'Lora',serif", fontSize:'15px', color:'var(--text-medium)', fontStyle:'italic' }}>You grew {PLANT_NAMES[justPlanted]} ✨</p>
            {[0,1,2,3,4,5,6,7].map(i=>(
              <div key={i} className="animate-shimmer" style={{ position:'absolute', top:`${30+40*Math.sin(i*Math.PI/4)}%`, left:`${50+35*Math.cos(i*Math.PI/4)}%`, animationDelay:`${i*.15}s` }}>
                <Sparkle size={16+(i%3)*4} color={['#f8d860','#f8a0b0','#a8c9d8','#c8d8a0'][i%4]}/>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MILESTONE UNLOCK OVERLAY ── */}
      {showMilestone && milestoneUnlocked && (
        <div style={{ position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, background:'rgba(20,10,40,.85)', backdropFilter:'blur(6px)' }}>
          <div className="animate-bloom" style={{ textAlign:'center', padding:'40px 32px', background:'linear-gradient(135deg,rgba(40,20,80,.9),rgba(80,40,120,.9))', borderRadius:'32px', border:'2px solid rgba(212,168,75,.4)', maxWidth:'320px' }}>
            {/* Stars burst */}
            {[0,1,2,3,4,5,6,7].map(i=>(
              <div key={i} className="animate-shimmer" style={{ position:'absolute', top:`${50+38*Math.sin(i*Math.PI/4)}%`, left:`${50+38*Math.cos(i*Math.PI/4)}%`, transform:'translate(-50%,-50%)', animationDelay:`${i*.18}s` }}>
                <Sparkle size={20+(i%3)*6} color={['#f8d860','#f0c040','#fff0a0','#f8e880'][i%4]}/>
              </div>
            ))}
            <div style={{ fontSize:'48px', marginBottom:'12px' }}>{milestoneUnlocked.emoji}</div>
            <div style={{ fontFamily:"'Nunito',sans-serif", fontSize:'10px', fontWeight:800, letterSpacing:'.15em', color:'rgba(212,168,75,.8)', textTransform:'uppercase', marginBottom:'8px' }}>
              Rare Plant Unlocked!
            </div>
            <h2 style={{ fontFamily:"'Dancing Script',cursive", fontSize:'32px', color:'white', marginBottom:'10px' }}>
              {milestoneUnlocked.name}
            </h2>
            <div className="animate-glow" style={{ display:'inline-block', margin:'8px 0 14px' }}>
              <PlantSVG type={milestoneUnlocked.type} size={90} animated={false}/>
            </div>
            <p style={{ fontFamily:"'Lora',serif", fontSize:'13px', color:'rgba(255,255,255,.75)', fontStyle:'italic', lineHeight:1.6 }}>
              {milestoneUnlocked.desc}
            </p>
            <div style={{ marginTop:'14px', background:'rgba(212,168,75,.15)', borderRadius:'12px', padding:'8px 16px', display:'inline-block', border:'1px solid rgba(212,168,75,.3)' }}>
              <span style={{ fontSize:'12px', color:'rgba(212,168,75,.9)', fontWeight:700 }}>🔥 {milestoneUnlocked.streak}-day streak achieved!</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
