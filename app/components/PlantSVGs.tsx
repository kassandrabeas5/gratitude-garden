'use client'
import React from 'react'

export type PlantType = 'tulip' | 'daisy' | 'sunflower' | 'mushroom' | 'clover' | 'rose' | 'lavender' | 'berry'
  | 'moonflower' | 'goldenSunburst' | 'crystalSnowdrop' | 'rainbowBloom'

export type GrowthStage = 'seed' | 'sprout' | 'bud' | 'bloom'

interface PlantProps {
  type: PlantType
  size?: number
  animated?: boolean
  className?: string
  stage?: GrowthStage
}

// Seed stage SVG
const SeedStage: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 0.5} height={size * 0.6} viewBox="0 0 30 36" fill="none">
    <ellipse cx="15" cy="22" rx="9" ry="11" fill="#c8a060"/>
    <ellipse cx="15" cy="22" rx="7" ry="9" fill="#d4b070"/>
    <path d="M15 11 Q12 7 13 3 Q17 5 15 11" fill="#8aaa6a"/>
    <path d="M15 11 Q18 7 17 3 Q13 5 15 11" fill="#7a9a5a"/>
    {/* tiny soil mound */}
    <ellipse cx="15" cy="32" rx="11" ry="4" fill="#b89060" opacity="0.4"/>
  </svg>
)

// Sprout stage SVG
const SproutStage: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 0.6} height={size * 0.8} viewBox="0 0 36 48" fill="none">
    <path d="M18 46 Q17 34 18 22" stroke="#6b9e5e" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M18 34 Q10 28 8 20 Q16 21 18 32" fill="#8fba82" opacity="0.9"/>
    <path d="M18 28 Q26 24 28 16 Q20 17 18 27" fill="#7aaa6e" opacity="0.8"/>
    <circle cx="18" cy="20" r="5" fill="#a8c890" opacity="0.8"/>
    <ellipse cx="15" cy="46" rx="10" ry="3" fill="#b89060" opacity="0.3"/>
  </svg>
)

// Bud stage SVG
const BudStage: React.FC<{ size: number; color?: string }> = ({ size, color = '#e8a0b0' }) => (
  <svg width={size * 0.8} height={size} viewBox="0 0 48 60" fill="none">
    <path d="M24 58 Q23 44 24 30" stroke="#6b9e5e" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M24 46 Q15 42 13 34 Q21 34 24 44" fill="#8fba82"/>
    <path d="M24 38 Q33 35 35 27 Q27 27 24 37" fill="#7aaa6e" opacity="0.8"/>
    {/* bud - closed flower */}
    <ellipse cx="24" cy="22" rx="9" ry="12" fill={color} opacity="0.9"/>
    <ellipse cx="19" cy="24" rx="7" ry="9" fill={color} opacity="0.75"/>
    <ellipse cx="29" cy="24" rx="7" ry="9" fill={color} opacity="0.75"/>
    <ellipse cx="24" cy="14" rx="6" ry="7" fill={color}/>
    <ellipse cx="15" cy="46" rx="11" ry="3" fill="#b89060" opacity="0.25"/>
  </svg>
)

export const PlantSVG: React.FC<PlantProps> = ({ type, size = 80, animated = true, className = '', stage = 'bloom' }) => {
  const animClass = animated ? 'animate-sway' : ''

  if (stage === 'seed') return <SeedStage size={size} />
  if (stage === 'sprout') return <SproutStage size={size} />
  if (stage === 'bud') {
    const budColors: Partial<Record<PlantType, string>> = {
      tulip: '#e8a0b0', rose: '#d05878', lavender: '#a888d8', daisy: '#f8e880',
      sunflower: '#f0c030', mushroom: '#e8604a', clover: '#6aaa5a', berry: '#9858c8',
      moonflower: '#c8b8f0', goldenSunburst: '#f8d040', crystalSnowdrop: '#a8d8f8', rainbowBloom: '#f8a0c8'
    }
    return <BudStage size={size} color={budColors[type] || '#e8a0b0'} />
  }

  // Full bloom
  const isRare = ['moonflower','goldenSunburst','crystalSnowdrop','rainbowBloom'].includes(type)
  const glowClass = isRare ? 'animate-glow' : ''

  const plants: Record<PlantType, React.ReactElement> = {
    tulip: (
      <svg width={size} height={size*1.3} viewBox="0 0 60 78" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 75 Q28 55 30 40" stroke="#6b9e5e" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 58 Q18 52 16 44 Q24 44 30 52" fill="#8fba82" opacity="0.9"/>
        <path d="M30 50 Q42 46 44 38 Q36 38 30 48" fill="#7aaa6e" opacity="0.8"/>
        <ellipse cx="30" cy="28" rx="10" ry="14" fill="#e8a0b0" opacity="0.9"/>
        <ellipse cx="22" cy="30" rx="8" ry="12" fill="#f0b8c0" opacity="0.85"/>
        <ellipse cx="38" cy="30" rx="8" ry="12" fill="#e098a8" opacity="0.85"/>
        <ellipse cx="26" cy="20" rx="3" ry="5" fill="white" opacity="0.3"/>
        <circle cx="27" cy="28" r="1.2" fill="#c06880"/>
        <circle cx="33" cy="28" r="1.2" fill="#c06880"/>
        <path d="M27 32 Q30 34.5 33 32" stroke="#c06880" strokeWidth="1" strokeLinecap="round" fill="none"/>
        <circle cx="24" cy="31" r="2" fill="#f8a0b0" opacity="0.4"/>
        <circle cx="36" cy="31" r="2" fill="#f8a0b0" opacity="0.4"/>
      </svg>
    ),
    daisy: (
      <svg width={size} height={size*1.2} viewBox="0 0 60 72" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 70 Q29 50 30 35" stroke="#6b9e5e" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 55 Q20 50 18 42 Q26 43 30 52" fill="#8fba82"/>
        {[0,45,90,135,180,225,270,315].map((angle, i) => (
          <ellipse key={i} cx={30+14*Math.cos((angle-90)*Math.PI/180)} cy={25+14*Math.sin((angle-90)*Math.PI/180)}
            rx="5" ry="9" fill={i%2===0?"#fdf0c8":"#f8e4a0"}
            transform={`rotate(${angle},${30+14*Math.cos((angle-90)*Math.PI/180)},${25+14*Math.sin((angle-90)*Math.PI/180)})`} opacity="0.95"/>
        ))}
        <circle cx="30" cy="25" r="9" fill="#f0c840"/>
        <circle cx="30" cy="25" r="7" fill="#e8b830"/>
        <circle cx="27.5" cy="23.5" r="1.2" fill="#7a5820"/>
        <circle cx="32.5" cy="23.5" r="1.2" fill="#7a5820"/>
        <path d="M27.5 27 Q30 29 32.5 27" stroke="#7a5820" strokeWidth="1" strokeLinecap="round" fill="none"/>
        <circle cx="25.5" cy="25.5" r="1.5" fill="#f8a050" opacity="0.4"/>
        <circle cx="34.5" cy="25.5" r="1.5" fill="#f8a050" opacity="0.4"/>
      </svg>
    ),
    sunflower: (
      <svg width={size} height={size*1.4} viewBox="0 0 60 84" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 82 Q28 60 30 42" stroke="#5a8a50" strokeWidth="3" strokeLinecap="round"/>
        <path d="M30 65 Q18 58 15 48 Q24 48 30 60" fill="#7aaa6e"/>
        <path d="M30 55 Q42 50 45 40 Q36 40 30 53" fill="#8fba7a"/>
        {[0,30,60,90,120,150,180,210,240,270,300,330].map((angle,i)=>(
          <ellipse key={i} cx={30+17*Math.cos((angle-90)*Math.PI/180)} cy={28+17*Math.sin((angle-90)*Math.PI/180)}
            rx="4.5" ry="10" fill={i%2===0?"#f8d040":"#f0c030"}
            transform={`rotate(${angle},${30+17*Math.cos((angle-90)*Math.PI/180)},${28+17*Math.sin((angle-90)*Math.PI/180)})`} opacity="0.9"/>
        ))}
        <circle cx="30" cy="28" r="12" fill="#6b4020"/>
        <circle cx="30" cy="28" r="10" fill="#7a4828"/>
        {[0,60,120,180,240,300].map((a,i)=>(
          <circle key={i} cx={30+5*Math.cos(a*Math.PI/180)} cy={28+5*Math.sin(a*Math.PI/180)} r="1.2" fill="#5a3818" opacity="0.6"/>
        ))}
        <circle cx="27" cy="26" r="1.3" fill="#f8d090"/>
        <circle cx="33" cy="26" r="1.3" fill="#f8d090"/>
        <path d="M27 30 Q30 32.5 33 30" stroke="#f0c070" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      </svg>
    ),
    mushroom: (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none" className={`${animated?'animate-bounce-gentle':''} ${className}`}>
        <path d="M22 55 Q20 42 22 36 Q30 32 38 36 Q40 42 38 55" fill="#f5e8d8"/>
        <path d="M24 36 Q30 34 36 36" stroke="#e8d5c0" strokeWidth="1"/>
        <ellipse cx="30" cy="32" rx="22" ry="8" fill="#e8604a"/>
        <path d="M8 32 Q10 16 30 12 Q50 16 52 32" fill="#e8604a"/>
        <path d="M8 32 Q10 15 30 11 Q50 15 52 32" fill="#d84a38"/>
        <circle cx="22" cy="22" r="4.5" fill="white" opacity="0.85"/>
        <circle cx="38" cy="20" r="3.5" fill="white" opacity="0.85"/>
        <circle cx="30" cy="28" r="3" fill="white" opacity="0.8"/>
        <circle cx="14" cy="28" r="2.5" fill="white" opacity="0.7"/>
        <circle cx="46" cy="27" r="2.5" fill="white" opacity="0.7"/>
        <circle cx="27" cy="45" r="1.2" fill="#b89878"/>
        <circle cx="33" cy="45" r="1.2" fill="#b89878"/>
        <path d="M27 49 Q30 51 33 49" stroke="#b89878" strokeWidth="1" strokeLinecap="round" fill="none"/>
        <circle cx="25" cy="47" r="1.5" fill="#f8a0a0" opacity="0.4"/>
        <circle cx="35" cy="47" r="1.5" fill="#f8a0a0" opacity="0.4"/>
      </svg>
    ),
    clover: (
      <svg width={size} height={size} viewBox="0 0 60 60" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 58 Q29 46 30 38" stroke="#5a8a50" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 48 Q20 46 18 40 Q26 39 30 47" fill="#7aaa6e"/>
        <circle cx="30" cy="28" r="8" fill="#6aaa5a" opacity="0.9"/>
        <circle cx="20" cy="22" r="8" fill="#7aba6a" opacity="0.85"/>
        <circle cx="40" cy="22" r="8" fill="#7aba6a" opacity="0.85"/>
        <circle cx="30" cy="14" r="8" fill="#7aba6a" opacity="0.85"/>
        <circle cx="17" cy="20" r="2.5" fill="white" opacity="0.2"/>
        <circle cx="43" cy="20" r="2.5" fill="white" opacity="0.2"/>
        <circle cx="27" cy="12" r="2.5" fill="white" opacity="0.2"/>
        <circle cx="27" cy="27" r="2.5" fill="white" opacity="0.2"/>
        <circle cx="30" cy="21" r="5" fill="#5a9a4a"/>
        <circle cx="28.5" cy="20" r="0.9" fill="#3a7030"/>
        <circle cx="31.5" cy="20" r="0.9" fill="#3a7030"/>
        <path d="M28.5 22.5 Q30 23.5 31.5 22.5" stroke="#3a7030" strokeWidth="0.8" strokeLinecap="round" fill="none"/>
        <path d="M44 10 L44.8 12 L47 12.8 L44.8 13.6 L44 15.6 L43.2 13.6 L41 12.8 L43.2 12 Z" fill="#f0d840" opacity="0.9" className="animate-shimmer"/>
      </svg>
    ),
    rose: (
      <svg width={size} height={size*1.3} viewBox="0 0 60 78" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 76 Q29 56 30 42" stroke="#5a8040" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 65 L24 61" stroke="#5a8040" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M30 55 L36 50" stroke="#5a8040" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M30 60 Q20 55 17 46 Q26 46 30 58" fill="#7aaa5a"/>
        <circle cx="30" cy="28" r="13" fill="#c84868"/>
        <ellipse cx="30" cy="22" rx="10" ry="12" fill="#d85878"/>
        <ellipse cx="22" cy="28" rx="9" ry="10" fill="#e06888"/>
        <ellipse cx="38" cy="28" rx="9" ry="10" fill="#e06888"/>
        <ellipse cx="30" cy="34" rx="11" ry="8" fill="#d05878"/>
        <ellipse cx="30" cy="24" rx="7" ry="9" fill="#e87898"/>
        <ellipse cx="25" cy="26" rx="5" ry="7" fill="#f08898"/>
        <ellipse cx="35" cy="26" rx="5" ry="7" fill="#f08898"/>
        <circle cx="30" cy="24" r="5" fill="#f8a0b0"/>
        <circle cx="28" cy="23" r="1" fill="#c05878"/>
        <circle cx="32" cy="23" r="1" fill="#c05878"/>
        <path d="M28 26 Q30 27.5 32 26" stroke="#c05878" strokeWidth="0.9" strokeLinecap="round" fill="none"/>
        <circle cx="26.5" cy="25" r="1.5" fill="#f8b0c0" opacity="0.5"/>
        <circle cx="33.5" cy="25" r="1.5" fill="#f8b0c0" opacity="0.5"/>
      </svg>
    ),
    lavender: (
      <svg width={size} height={size*1.4} viewBox="0 0 60 84" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 82 Q28 62 30 45" stroke="#6b8a60" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 68 Q20 64 18 56 Q26 56 30 66" fill="#8aaa7a"/>
        <path d="M30 60 Q40 56 42 48 Q34 48 30 58" fill="#7a9a6a"/>
        {[-6,-3,0,3,6].map((x,i)=>(
          <g key={i}>
            <ellipse cx={30+x} cy={18+Math.abs(x)*1.5} rx="3.5" ry="5.5" fill={i%2===0?"#a888d8":"#b898e0"} opacity="0.9"/>
            <ellipse cx={30+x} cy={28+Math.abs(x)*1.5} rx="3" ry="4.5" fill={i%2===0?"#b898e0":"#c8a8e8"} opacity="0.85"/>
            <ellipse cx={30+x} cy={37+Math.abs(x)*1.5} rx="2.5" ry="4" fill="#c8a8e8" opacity="0.7"/>
          </g>
        ))}
        <path d="M15 20 L15.6 22 L17.6 22.6 L15.6 23.2 L15 25.2 L14.4 23.2 L12.4 22.6 L14.4 22 Z" fill="#d8b8f0" opacity="0.8" className="animate-shimmer"/>
        <path d="M46 25 L46.5 27 L48.5 27.5 L46.5 28 L46 30 L45.5 28 L43.5 27.5 L45.5 27 Z" fill="#d8b8f0" opacity="0.7" className="animate-shimmer" style={{animationDelay:'1s'}}/>
      </svg>
    ),
    berry: (
      <svg width={size} height={size*1.1} viewBox="0 0 60 66" fill="none" className={`${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 64 Q29 50 30 38" stroke="#5a8040" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 55 Q20 51 18 43 Q26 43 30 53" fill="#7aaa5a"/>
        <circle cx="30" cy="20" r="9" fill="#8848b8"/>
        <circle cx="20" cy="26" r="8" fill="#9858c8"/>
        <circle cx="40" cy="26" r="8" fill="#9858c8"/>
        <circle cx="24" cy="14" r="7" fill="#a868d8"/>
        <circle cx="36" cy="14" r="7" fill="#a868d8"/>
        <circle cx="27" cy="17" r="2.5" fill="white" opacity="0.3"/>
        <circle cx="17" cy="23" r="2" fill="white" opacity="0.25"/>
        <circle cx="37" cy="23" r="2" fill="white" opacity="0.25"/>
        <path d="M30 11 Q30 8 32 6" stroke="#5a8040" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M24 7 Q24 4 26 2" stroke="#5a8040" strokeWidth="1.2" strokeLinecap="round"/>
        <path d="M36 7 Q36 4 34 2" stroke="#5a8040" strokeWidth="1.2" strokeLinecap="round"/>
        <path d="M30 8 Q24 4 22 0 Q28 2 30 8" fill="#6aaa5a" opacity="0.8"/>
        <path d="M30 8 Q36 4 38 0 Q32 2 30 8" fill="#7aba6a" opacity="0.8"/>
      </svg>
    ),

    // ── RARE MILESTONE PLANTS ──────────────────────────────────
    moonflower: (
      // 3-day streak: glowing moon-purple night flower
      <svg width={size} height={size*1.4} viewBox="0 0 60 84" fill="none" className={`${glowClass} ${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8d0ff" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#8848c8" stopOpacity="0"/>
          </radialGradient>
        </defs>
        {/* stem */}
        <path d="M30 82 Q28 62 30 45" stroke="#4a6a80" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 68 Q20 62 18 54 Q26 54 30 66" fill="#6a9ab0"/>
        {/* glow aura */}
        <circle cx="30" cy="25" r="22" fill="url(#moonGlow)"/>
        {/* petals - elongated & silvery */}
        {[0,40,80,120,160,200,240,280,320].map((angle,i)=>(
          <ellipse key={i}
            cx={30+18*Math.cos((angle-90)*Math.PI/180)} cy={25+18*Math.sin((angle-90)*Math.PI/180)}
            rx="4" ry="11"
            fill={i%2===0?"#c8b0f0":"#d8c8ff"}
            transform={`rotate(${angle},${30+18*Math.cos((angle-90)*Math.PI/180)},${25+18*Math.sin((angle-90)*Math.PI/180)})`}
            opacity="0.9"/>
        ))}
        {/* center */}
        <circle cx="30" cy="25" r="10" fill="#7838b8"/>
        <circle cx="30" cy="25" r="8" fill="#9050d0"/>
        {/* crescent moon in center */}
        <path d="M28 20 Q22 25 28 30 Q24 27 24 25 Q24 22 28 20Z" fill="#f0e8ff" opacity="0.6"/>
        {/* stars */}
        {[[20,14],[40,16],[16,32],[44,28]].map(([x,y],i)=>(
          <path key={i} d={`M${x} ${y} L${x+1} ${y+3} L${x+4} ${y+3} L${x+1.5} ${y+5} L${x+2.5} ${y+8} L${x} ${y+6} L${x-2.5} ${y+8} L${x-1.5} ${y+5} L${x-4} ${y+3} L${x-1} ${y+3}Z`}
            fill="#f0e060" opacity={0.7-(i*0.1)} transform={`scale(0.5) translate(${x},${y})`}/>
        ))}
        {/* sparkle dots */}
        {[[14,18],[46,20],[12,30],[48,32]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="1.5" fill="#f8f0ff" opacity="0.9" className="animate-shimmer" style={{animationDelay:`${i*0.4}s`}}/>
        ))}
      </svg>
    ),

    goldenSunburst: (
      // 7-day streak: radiant golden flower
      <svg width={size} height={size*1.4} viewBox="0 0 60 84" fill="none" className={`${glowClass} ${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <defs>
          <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8c0" stopOpacity="0.9"/>
            <stop offset="100%" stopColor="#f8a800" stopOpacity="0"/>
          </radialGradient>
        </defs>
        <path d="M30 82 Q28 60 30 44" stroke="#7a6820" strokeWidth="3" strokeLinecap="round"/>
        <path d="M30 65 Q18 59 15 49 Q24 49 30 62" fill="#c8a840"/>
        <path d="M30 56 Q42 51 45 41 Q36 41 30 55" fill="#d0b048"/>
        {/* glow */}
        <circle cx="30" cy="26" r="24" fill="url(#goldGlow)"/>
        {/* outer rays */}
        {[0,22.5,45,67.5,90,112.5,135,157.5,180,202.5,225,247.5,270,292.5,315,337.5].map((angle,i)=>(
          <ellipse key={i}
            cx={30+20*Math.cos((angle-90)*Math.PI/180)} cy={26+20*Math.sin((angle-90)*Math.PI/180)}
            rx="2.5" ry="7"
            fill={i%2===0?"#f8d040":"#f0b820"}
            transform={`rotate(${angle},${30+20*Math.cos((angle-90)*Math.PI/180)},${26+20*Math.sin((angle-90)*Math.PI/180)})`}
            opacity="0.85"/>
        ))}
        {/* inner petals */}
        {[0,45,90,135,180,225,270,315].map((angle,i)=>(
          <ellipse key={i}
            cx={30+11*Math.cos((angle-90)*Math.PI/180)} cy={26+11*Math.sin((angle-90)*Math.PI/180)}
            rx="5" ry="8"
            fill={i%2===0?"#f8d860":"#fce080"}
            transform={`rotate(${angle},${30+11*Math.cos((angle-90)*Math.PI/180)},${26+11*Math.sin((angle-90)*Math.PI/180)})`}
            opacity="0.95"/>
        ))}
        {/* center */}
        <circle cx="30" cy="26" r="9" fill="#f8a800"/>
        <circle cx="30" cy="26" r="7" fill="#e89000"/>
        <circle cx="28" cy="25" r="1.3" fill="#7a5000"/>
        <circle cx="32" cy="25" r="1.3" fill="#7a5000"/>
        <path d="M28 28.5 Q30 30.5 32 28.5" stroke="#7a5000" strokeWidth="1.1" strokeLinecap="round" fill="none"/>
        {/* crown dots */}
        {[0,60,120,180,240,300].map((a,i)=>(
          <circle key={i} cx={30+6*Math.cos(a*Math.PI/180)} cy={26+6*Math.sin(a*Math.PI/180)} r="1" fill="#7a5000" opacity="0.5"/>
        ))}
      </svg>
    ),

    crystalSnowdrop: (
      // 14-day streak: icy crystalline flower
      <svg width={size} height={size*1.4} viewBox="0 0 60 84" fill="none" className={`${glowClass} ${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <defs>
          <radialGradient id="iceGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8f8ff" stopOpacity="0.9"/>
            <stop offset="100%" stopColor="#80c8f8" stopOpacity="0"/>
          </radialGradient>
        </defs>
        <path d="M30 82 Q29 62 30 44" stroke="#6090a8" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M30 68 Q20 62 18 54 Q26 54 30 66" fill="#a0c8d8"/>
        <path d="M30 60 Q40 56 42 48 Q34 48 30 58" fill="#90b8c8"/>
        {/* ice glow */}
        <circle cx="30" cy="25" r="22" fill="url(#iceGlow)"/>
        {/* snowflake-like petals */}
        {[0,30,60,90,120,150,180,210,240,270,300,330].map((angle,i)=>(
          <ellipse key={i}
            cx={30+16*Math.cos((angle-90)*Math.PI/180)} cy={25+16*Math.sin((angle-90)*Math.PI/180)}
            rx="3" ry="9"
            fill={i%3===0?"#e8f8ff":i%3===1?"#c8eeff":"#a8d8f8"}
            transform={`rotate(${angle},${30+16*Math.cos((angle-90)*Math.PI/180)},${25+16*Math.sin((angle-90)*Math.PI/180)})`}
            opacity="0.85"/>
        ))}
        {/* crystal center */}
        <circle cx="30" cy="25" r="10" fill="#c0e8f8"/>
        <circle cx="30" cy="25" r="8" fill="#a8d8f0"/>
        {/* snowflake cross in center */}
        <line x1="30" y1="18" x2="30" y2="32" stroke="white" strokeWidth="1.5" opacity="0.7"/>
        <line x1="23" y1="25" x2="37" y2="25" stroke="white" strokeWidth="1.5" opacity="0.7"/>
        <line x1="25" y1="20" x2="35" y2="30" stroke="white" strokeWidth="1" opacity="0.5"/>
        <line x1="35" y1="20" x2="25" y2="30" stroke="white" strokeWidth="1" opacity="0.5"/>
        {/* ice sparkles */}
        {[[15,12],[45,15],[12,28],[48,30],[22,38],[38,36]].map(([x,y],i)=>(
          <path key={i} d={`M${x} ${y-3} L${x} ${y+3} M${x-3} ${y} L${x+3} ${y}`}
            stroke="#c8f0ff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8"
            className="animate-shimmer" style={{animationDelay:`${i*0.3}s`}}/>
        ))}
      </svg>
    ),

    rainbowBloom: (
      // 30-day streak: magical rainbow flower
      <svg width={size} height={size*1.4} viewBox="0 0 60 84" fill="none" className={`animate-rainbow ${animClass} ${className}`} style={{transformOrigin:'bottom center'}}>
        <path d="M30 82 Q28 62 30 44" stroke="#5a8040" strokeWidth="3" strokeLinecap="round"/>
        <path d="M30 68 Q20 62 18 54 Q26 54 30 66" fill="#8aaa6a"/>
        <path d="M30 60 Q40 56 42 48 Q34 48 30 58" fill="#7a9a5a"/>
        {/* rainbow petals - each a different hue */}
        {[
          {angle:0,   fill:'#ff8888'}, {angle:45,  fill:'#ffb060'},
          {angle:90,  fill:'#f8e040'}, {angle:135, fill:'#80e080'},
          {angle:180, fill:'#60c8f0'}, {angle:225, fill:'#9090f8'},
          {angle:270, fill:'#e070e0'}, {angle:315, fill:'#ff90b8'},
        ].map(({angle,fill},i)=>(
          <ellipse key={i}
            cx={30+16*Math.cos((angle-90)*Math.PI/180)} cy={26+16*Math.sin((angle-90)*Math.PI/180)}
            rx="6" ry="13"
            fill={fill}
            transform={`rotate(${angle},${30+16*Math.cos((angle-90)*Math.PI/180)},${26+16*Math.sin((angle-90)*Math.PI/180)})`}
            opacity="0.9"/>
        ))}
        {/* white center */}
        <circle cx="30" cy="26" r="10" fill="white" opacity="0.95"/>
        <circle cx="30" cy="26" r="8" fill="#f8f0ff"/>
        {/* rainbow center face */}
        <circle cx="28" cy="25" r="1.3" fill="#9060c0"/>
        <circle cx="32" cy="25" r="1.3" fill="#9060c0"/>
        <path d="M28 28.5 Q30 30.5 32 28.5" stroke="#9060c0" strokeWidth="1.1" strokeLinecap="round" fill="none"/>
        <circle cx="26" cy="27" r="2" fill="#ffb0c8" opacity="0.5"/>
        <circle cx="34" cy="27" r="2" fill="#ffb0c8" opacity="0.5"/>
        {/* sparkle ring */}
        {[0,45,90,135,180,225,270,315].map((a,i)=>(
          <circle key={i} cx={30+22*Math.cos((a-90)*Math.PI/180)} cy={26+22*Math.sin((a-90)*Math.PI/180)}
            r="2" fill={['#ff8888','#ffb060','#f8e040','#80e080','#60c8f0','#9090f8','#e070e0','#ff90b8'][i]}
            className="animate-shimmer" style={{animationDelay:`${i*0.2}s`}}/>
        ))}
      </svg>
    ),
  }

  return plants[type]
}

// ── DECORATIVE ELEMENTS ───────────────────────────
export const Butterfly: React.FC<{size?:number;color?:string;className?:string}> = ({size=30,color='#f0b8c0',className=''}) => (
  <svg width={size} height={size*.8} viewBox="0 0 40 32" fill="none" className={className}>
    <ellipse cx="12" cy="12" rx="12" ry="9" fill={color} opacity="0.8" transform="rotate(-20 12 12)"/>
    <ellipse cx="28" cy="12" rx="12" ry="9" fill={color} opacity="0.8" transform="rotate(20 28 12)"/>
    <ellipse cx="10" cy="22" rx="10" ry="7" fill={color} opacity="0.7" transform="rotate(20 10 22)"/>
    <ellipse cx="30" cy="22" rx="10" ry="7" fill={color} opacity="0.7" transform="rotate(-20 30 22)"/>
    <path d="M20 8 Q20 16 20 26" stroke="#8a6840" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M20 6 Q17 4 16 2" stroke="#8a6840" strokeWidth="1" strokeLinecap="round"/>
    <path d="M20 6 Q23 4 24 2" stroke="#8a6840" strokeWidth="1" strokeLinecap="round"/>
  </svg>
)

export const Sparkle: React.FC<{size?:number;color?:string;className?:string}> = ({size=14,color='#f8d860',className=''}) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className}>
    <path d="M10 0 L11 9 L20 10 L11 11 L10 20 L9 11 L0 10 L9 9 Z" fill={color}/>
  </svg>
)

export const Seed: React.FC<{size?:number;className?:string}> = ({size=24,className=''}) => (
  <svg width={size} height={size} viewBox="0 0 30 30" fill="none" className={className}>
    <ellipse cx="15" cy="17" rx="8" ry="10" fill="#a87840"/>
    <ellipse cx="15" cy="17" rx="6" ry="8" fill="#c89050"/>
    <path d="M15 7 Q12 4 13 1 Q16 3 15 7" fill="#8aaa6a"/>
    <path d="M15 7 Q18 4 17 1 Q14 3 15 7" fill="#7a9a5a"/>
  </svg>
)

export const Cloud: React.FC<{size?:number;className?:string}> = ({size=60,className=''}) => (
  <svg width={size} height={size*.6} viewBox="0 0 80 48" fill="none" className={className}>
    <circle cx="25" cy="28" r="18" fill="white" opacity="0.7"/>
    <circle cx="45" cy="24" r="20" fill="white" opacity="0.75"/>
    <circle cx="62" cy="30" r="15" fill="white" opacity="0.7"/>
    <rect x="10" y="32" width="58" height="10" rx="5" fill="white" opacity="0.7"/>
  </svg>
)

// Snowflake for winter
export const Snowflake: React.FC<{size?:number;className?:string}> = ({size=16,className=''}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <line x1="12" y1="2" x2="12" y2="22" stroke="#c8e8f8" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="2" y1="12" x2="22" y2="12" stroke="#c8e8f8" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="5" y1="5" x2="19" y2="19" stroke="#c8e8f8" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="19" y1="5" x2="5" y2="19" stroke="#c8e8f8" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="2" fill="#e8f8ff"/>
  </svg>
)

// Leaf for autumn wind
export const FallingLeaf: React.FC<{size?:number;color?:string;className?:string}> = ({size=18,color='#e8a040',className=''}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2 Q20 6 20 14 Q20 20 12 22 Q4 20 4 14 Q4 6 12 2Z" fill={color} opacity="0.85"/>
    <path d="M12 2 Q12 12 12 22" stroke={color} strokeWidth="1" opacity="0.4" strokeLinecap="round"/>
    <path d="M12 10 Q16 10 18 14" stroke={color} strokeWidth="0.8" opacity="0.4" strokeLinecap="round" fill="none"/>
    <path d="M12 14 Q8 14 6 18" stroke={color} strokeWidth="0.8" opacity="0.4" strokeLinecap="round" fill="none"/>
  </svg>
)
