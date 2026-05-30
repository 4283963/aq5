import type { WeatherType, TimePeriod } from './gameStore.js'
import { getWeather, getGameMinutes } from './gameStore.js'

const WEATHER_WEIGHTS: { weather: WeatherType; weight: number }[] = [
  { weather: 'sunny', weight: 40 },
  { weather: 'cloudy', weight: 30 },
  { weather: 'rainy', weight: 20 },
  { weather: 'stormy', weight: 10 },
]

export function rollWeather(): WeatherType {
  const total = WEATHER_WEIGHTS.reduce((sum, w) => sum + w.weight, 0)
  let roll = Math.random() * total
  for (const { weather, weight } of WEATHER_WEIGHTS) {
    roll -= weight
    if (roll <= 0) return weather
  }
  return 'sunny'
}

export function getTimePeriod(): TimePeriod {
  const minutes = getGameMinutes()
  const hour = minutes / 60
  if (hour >= 5 && hour < 7) return 'dawn'
  if (hour >= 7 && hour < 17) return 'day'
  if (hour >= 17 && hour < 19) return 'dusk'
  return 'night'
}

export function getFishingTimeBonus(): number {
  const period = getTimePeriod()
  switch (period) {
    case 'dawn': return 0.15
    case 'night': return 0.10
    case 'dusk': return 0.05
    case 'day': return 0
  }
}

export function getFishingWeatherBonus(): number {
  const weather = getWeather()
  switch (weather.type) {
    case 'stormy': return 0.30
    case 'rainy': return 0.20
    case 'cloudy': return 0.05
    case 'sunny': return 0
  }
}
