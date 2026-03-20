'use client'
import { useState, useEffect } from 'react'

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'foggy' | 'windy'

export interface WeatherState {
  season: Season
  weather: Weather
  temp: number | null
  description: string
}

function getSeason(month: number): Season {
  if (month >= 2 && month <= 4) return 'spring'
  if (month >= 5 && month <= 7) return 'summer'
  if (month >= 8 && month <= 10) return 'autumn'
  return 'winter'
}

function mapWeatherCode(code: number, isDay: boolean): Weather {
  if (code === 0) return isDay ? 'sunny' : 'sunny'
  if (code <= 2) return 'cloudy'
  if (code === 3) return 'cloudy'
  if (code <= 49) return 'foggy'
  if (code <= 57) return 'rainy'
  if (code <= 67) return 'rainy'
  if (code <= 77) return 'snowy'
  if (code <= 82) return 'rainy'
  if (code <= 86) return 'snowy'
  if (code <= 99) return 'stormy'
  return 'sunny'
}

const WEATHER_DESCRIPTIONS: Record<Weather, string> = {
  sunny: 'Clear & sunny ☀️',
  cloudy: 'Partly cloudy ⛅',
  rainy: 'Rainy day 🌧️',
  stormy: 'Stormy skies ⛈️',
  snowy: 'Snowy & peaceful ❄️',
  foggy: 'Misty morning 🌫️',
  windy: 'Breezy & clear 🍃',
}

export function useWeather(): WeatherState {
  const month = new Date().getMonth() // 0-indexed
  const defaultSeason = getSeason(month)

  const [state, setState] = useState<WeatherState>({
    season: defaultSeason,
    weather: 'sunny',
    temp: null,
    description: 'Checking weather...',
  })

  useEffect(() => {
    // Try to get real weather from open-meteo (free, no key)
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords
            const res = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m&timezone=auto`
            )
            const data = await res.json()
            const cw = data.current_weather
            const isDay = cw.is_day === 1
            const weather = mapWeatherCode(cw.weathercode, isDay)
            const temp = Math.round(cw.temperature)
            setState({
              season: defaultSeason,
              weather,
              temp,
              description: WEATHER_DESCRIPTIONS[weather],
            })
          } catch {
            setState(s => ({ ...s, description: WEATHER_DESCRIPTIONS[s.weather] }))
          }
        },
        () => {
          // No geolocation — use season-based default
          const defaultWeather: Record<Season, Weather> = {
            spring: 'rainy', summer: 'sunny', autumn: 'windy', winter: 'snowy'
          }
          setState({
            season: defaultSeason,
            weather: defaultWeather[defaultSeason],
            temp: null,
            description: WEATHER_DESCRIPTIONS[defaultWeather[defaultSeason]],
          })
        }
      )
    }
  }, [])

  return state
}
