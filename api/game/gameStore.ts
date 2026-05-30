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
  emoji: string
  minWeight: number
  maxWeight: number
  baseCatchRate: number
}

export interface CaughtFish {
  fishId: string
  fishName: string
  rarity: Rarity
  weight: number
  value: number
  caughtAt: number
}

export interface Player {
  id: string
  name: string
  color: string
  x: number
  y: number
  direction: Direction
  isFishing: boolean
  inventory: CaughtFish[]
  experience: number
  roomId: string | null
}

export interface Room {
  id: string
  name: string
}

export const PLAYER_COLORS = [
  '#e74c3c', '#3498db', '#2ecc71', '#f39c12',
  '#9b59b6', '#1abc9c', '#e67e22', '#e91e63',
]

export const DEFAULT_ROOMS: Room[] = [
  { id: 'room1', name: '翡翠湖' },
  { id: 'room2', name: '珊瑚海湾' },
  { id: 'room3', name: '迷雾沼泽' },
]

const players = new Map<string, Player>()
const rooms = new Map<string, Room>()
const roomPlayers = new Map<string, Set<string>>()
let weather: WeatherType = 'sunny'
let gameMinutes = 360
let colorIndex = 0

for (const room of DEFAULT_ROOMS) {
  rooms.set(room.id, room)
  roomPlayers.set(room.id, new Set())
}

export function addPlayer(id: string, name: string): Player {
  const color = PLAYER_COLORS[colorIndex % PLAYER_COLORS.length]
  colorIndex++
  const player: Player = {
    id,
    name,
    color,
    x: 400,
    y: 300,
    direction: 'down',
    isFishing: false,
    inventory: [],
    experience: 0,
    roomId: null,
  }
  players.set(id, player)
  return player
}

export function removePlayer(id: string): Player | undefined {
  const player = players.get(id)
  if (!player) return undefined
  if (player.roomId) {
    const rp = roomPlayers.get(player.roomId)
    if (rp) rp.delete(id)
  }
  players.delete(id)
  return player
}

export function getPlayer(id: string): Player | undefined {
  return players.get(id)
}

export function updatePlayer(id: string, updates: Partial<Player>): Player | undefined {
  const player = players.get(id)
  if (!player) return undefined
  Object.assign(player, updates)
  return player
}

export function joinRoom(playerId: string, roomId: string): boolean {
  const player = players.get(playerId)
  const room = rooms.get(roomId)
  if (!player || !room) return false
  if (player.roomId) {
    const rp = roomPlayers.get(player.roomId)
    if (rp) rp.delete(playerId)
  }
  player.roomId = roomId
  const rp = roomPlayers.get(roomId)
  if (rp) rp.add(playerId)
  return true
}

export function leaveRoom(playerId: string): string | null {
  const player = players.get(playerId)
  if (!player || !player.roomId) return null
  const roomId = player.roomId
  const rp = roomPlayers.get(roomId)
  if (rp) rp.delete(playerId)
  player.roomId = null
  return roomId
}

export function getRoomPlayers(roomId: string): Player[] {
  const rp = roomPlayers.get(roomId)
  if (!rp) return []
  return [...rp].map(id => players.get(id)!).filter(Boolean)
}

export function getAllRooms(): (Room & { playerCount: number })[] {
  return [...rooms.values()].map(room => ({
    ...room,
    playerCount: roomPlayers.get(room.id)?.size ?? 0,
  }))
}

export function getWeather(): Weather {
  return { type: weather, intensity: 1 }
}

export function setWeather(w: WeatherType): void {
  weather = w
}

export function getGameMinutes(): number {
  return gameMinutes
}

export function addGameMinutes(m: number): void {
  gameMinutes = (gameMinutes + m) % 1440
}

export function getGameTime(): { hour: number; minute: number } {
  return {
    hour: Math.floor(gameMinutes / 60),
    minute: gameMinutes % 60,
  }
}

let fishRushActive = false

export function isFishRushActive(): boolean {
  return fishRushActive
}

export function setFishRushActive(active: boolean): void {
  fishRushActive = active
}
