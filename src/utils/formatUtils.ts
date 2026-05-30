import type { Rarity, WeatherType, TimePeriod } from '../types/game'

export function formatTime(ts: number): string {
  const date = new Date(ts)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hours}:${minutes}`
}

export function formatWeight(g: number): string {
  if (g < 1000) {
    return `${g}g`
  }
  return `${(g / 1000).toFixed(2)}kg`
}

export function getRarityColor(rarity: string): string {
  const colors: Record<Rarity, string> = {
    common: '#ffffff',
    uncommon: '#2ecc71',
    rare: '#3498db',
    epic: '#9b59b6',
    legendary: '#f39c12',
  }
  return colors[rarity as Rarity] || '#ffffff'
}

export function getRarityStars(rarity: string): number {
  const stars: Record<Rarity, number> = {
    common: 1,
    uncommon: 2,
    rare: 3,
    epic: 4,
    legendary: 5,
  }
  return stars[rarity as Rarity] || 1
}

export function getRarityName(rarity: string): string {
  const names: Record<Rarity, string> = {
    common: '普通',
    uncommon: '优良',
    rare: '稀有',
    epic: '史诗',
    legendary: '传说',
  }
  return names[rarity as Rarity] || '未知'
}

export function getWeatherIcon(weather: string): string {
  const icons: Record<WeatherType, string> = {
    sunny: '☀️',
    cloudy: '☁️',
    rainy: '🌧️',
    stormy: '⛈️',
  }
  return icons[weather as WeatherType] || '🌤️'
}

export function getPeriodIcon(period: string): string {
  const icons: Record<TimePeriod, string> = {
    dawn: '🌅',
    day: '☀️',
    dusk: '🌇',
    night: '🌙',
  }
  return icons[period as TimePeriod] || '☀️'
}

export function getPeriodName(period: string): string {
  const names: Record<TimePeriod, string> = {
    dawn: '黎明',
    day: '白天',
    dusk: '黄昏',
    night: '夜晚',
  }
  return names[period as TimePeriod] || '未知'
}

export function getWeatherName(weather: string): string {
  const names: Record<WeatherType, string> = {
    sunny: '晴天',
    cloudy: '多云',
    rainy: '雨天',
    stormy: '暴雨',
  }
  return names[weather as WeatherType] || '未知'
}
