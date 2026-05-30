export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'stormy'

export type TimePeriod = 'dawn' | 'day' | 'dusk' | 'night'

export type Direction = 'up' | 'down' | 'left' | 'right'

export interface Weather {
  type: WeatherType
  intensity: number
}

export interface GameTime {
  hour: number
  minute: number
  period: TimePeriod
}

export interface Fish {
  id: string
  name: string
  rarity: Rarity
  description: string
  minWeight: number
  maxWeight: number
  emoji: string
  baseCatchRate: number
}

export interface CaughtFish {
  recordId: string
  fish: Fish
  weight: number
  caughtAt: number
  weather: WeatherType
  gameHour: number
}

export interface Player {
  playerId: string
  nickname: string
  x: number
  y: number
  direction: Direction
  isFishing: boolean
  color: string
}

export interface FishingResult {
  success: boolean
  playerId: string
  fish?: Fish
  weight?: number
  weather: Weather
  gameTime: GameTime
}

export interface RoomInfo {
  roomId: string
  name: string
  playerCount: number
  maxPlayers: number
}

export interface FishRushEvent {
  duration: number
}
