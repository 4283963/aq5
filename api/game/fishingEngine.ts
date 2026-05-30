import type { Rarity, CaughtFish, Fish, Weather, GameTime } from './gameStore.js'
import { getPlayer, updatePlayer, getWeather, getGameTime, isFishRushActive } from './gameStore.js'
import { getRandomFish } from './fishDatabase.js'
import { getFishingTimeBonus, getFishingWeatherBonus, getTimePeriod } from './weatherSystem.js'

const RARITY_WEIGHTS: { rarity: Rarity; weight: number }[] = [
  { rarity: 'common', weight: 60 },
  { rarity: 'uncommon', weight: 25 },
  { rarity: 'rare', weight: 10 },
  { rarity: 'epic', weight: 4 },
  { rarity: 'legendary', weight: 1 },
]

const BASE_SUCCESS_RATE = 0.4
const MIN_WAIT_MS = 3000
const MAX_WAIT_MS = 8000
const RARITY_XP: Record<Rarity, number> = {
  common: 10,
  uncommon: 25,
  rare: 50,
  epic: 100,
  legendary: 250,
}

const fishingTimers = new Map<string, ReturnType<typeof setTimeout>>()

function rollRarity(): Rarity {
  let weights = RARITY_WEIGHTS
  if (isFishRushActive()) {
    weights = RARITY_WEIGHTS.map(r => ({
      rarity: r.rarity,
      weight: r.rarity === 'legendary' ? r.weight * 5 : r.weight
    }))
  }
  const total = weights.reduce((sum, r) => sum + r.weight, 0)
  let roll = Math.random() * total
  for (const { rarity, weight } of weights) {
    roll -= weight
    if (roll <= 0) return rarity
  }
  return 'common'
}

function getWaitTime(): number {
  return MIN_WAIT_MS + Math.random() * (MAX_WAIT_MS - MIN_WAIT_MS)
}

export interface FishingResult {
  success: boolean
  fish?: Fish
  weight?: number
  weather: Weather
  gameTime: GameTime
}

export function startFishing(
  playerId: string,
  callback: (result: FishingResult) => void
): boolean {
  const player = getPlayer(playerId)
  if (!player || player.isFishing) return false

  updatePlayer(playerId, { isFishing: true })

  const waitTime = getWaitTime()
  const timer = setTimeout(() => {
    const successRate = Math.min(
      BASE_SUCCESS_RATE + getFishingTimeBonus() + getFishingWeatherBonus(),
      0.95
    )
    const success = Math.random() < successRate

    if (success) {
      const rarity = rollRarity()
      const fish = getRandomFish(rarity)
      const weight = fish.minWeight + Math.random() * (fish.maxWeight - fish.minWeight)
      const weightRatio = weight / fish.maxWeight
      const value = Math.round(fish.baseCatchRate * weightRatio)
      const caughtFish: CaughtFish = {
        fishId: fish.id,
        fishName: fish.name,
        rarity: fish.rarity,
        weight: Math.round(weight * 10) / 10,
        value,
        caughtAt: Date.now(),
      }
      const xp = RARITY_XP[rarity]
      const p = getPlayer(playerId)
      if (p) {
        updatePlayer(playerId, {
          inventory: [...p.inventory, caughtFish],
          experience: p.experience + xp,
          isFishing: false,
        })
      } else {
        updatePlayer(playerId, { isFishing: false })
      }
      fishingTimers.delete(playerId)
      const time = getGameTime()
      const period = getTimePeriod()
      callback({
        success: true,
        fish: { ...fish },
        weight: Math.round(weight * 10) / 10,
        weather: getWeather(),
        gameTime: { ...time, period },
      })
    } else {
      updatePlayer(playerId, { isFishing: false })
      fishingTimers.delete(playerId)
      const time = getGameTime()
      const period = getTimePeriod()
      callback({
        success: false,
        weather: getWeather(),
        gameTime: { ...time, period },
      })
    }
  }, waitTime)

  fishingTimers.set(playerId, timer)
  return true
}

export function stopFishing(playerId: string): boolean {
  const timer = fishingTimers.get(playerId)
  if (!timer) return false
  clearTimeout(timer)
  fishingTimers.delete(playerId)
  updatePlayer(playerId, { isFishing: false })
  return true
}
