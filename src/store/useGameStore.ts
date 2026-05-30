import { create } from 'zustand'
import type {
  Player,
  GameTime,
  Weather,
  CaughtFish,
  Fish,
  Rarity,
  WeatherType,
} from '../types/game'

const allFishTypes: Fish[] = [
  { id: 'fish_01', name: '鲫鱼', rarity: 'common' as Rarity, description: '最常见的淡水鱼，容易上钩', minWeight: 10, maxWeight: 25, emoji: '🐟', baseCatchRate: 0.85 },
  { id: 'fish_02', name: '草鱼', rarity: 'common' as Rarity, description: '喜欢吃水草的温顺鱼类', minWeight: 15, maxWeight: 35, emoji: '🐠', baseCatchRate: 0.82 },
  { id: 'fish_03', name: '鲤鱼', rarity: 'common' as Rarity, description: '适应性极强的淡水鱼', minWeight: 12, maxWeight: 30, emoji: '🎏', baseCatchRate: 0.88 },
  { id: 'fish_04', name: '鲢鱼', rarity: 'common' as Rarity, description: '群居的中上层鱼类', minWeight: 15, maxWeight: 40, emoji: '🐟', baseCatchRate: 0.80 },

  { id: 'fish_05', name: '鲈鱼', rarity: 'uncommon' as Rarity, description: '肉质鲜美的淡水鱼', minWeight: 20, maxWeight: 45, emoji: '🐟', baseCatchRate: 0.55 },
  { id: 'fish_06', name: '鳜鱼', rarity: 'uncommon' as Rarity, description: '桃花流水鳜鱼肥', minWeight: 18, maxWeight: 40, emoji: '🐠', baseCatchRate: 0.52 },
  { id: 'fish_07', name: '黑鱼', rarity: 'uncommon' as Rarity, description: '凶猛的淡水掠食者', minWeight: 25, maxWeight: 55, emoji: '🐡', baseCatchRate: 0.48 },
  { id: 'fish_08', name: '鲶鱼', rarity: 'uncommon' as Rarity, description: '夜行性的底栖鱼类', minWeight: 20, maxWeight: 60, emoji: '�', baseCatchRate: 0.50 },

  { id: 'fish_09', name: '金龙鱼', rarity: 'rare' as Rarity, description: '鳞片闪烁金光的珍稀鱼种', minWeight: 30, maxWeight: 65, emoji: '🐉', baseCatchRate: 0.30 },
  { id: 'fish_10', name: '中华鲟', rarity: 'rare' as Rarity, description: '古老的活化石鱼类', minWeight: 50, maxWeight: 120, emoji: '�', baseCatchRate: 0.25 },
  { id: 'fish_11', name: '鳗鱼', rarity: 'rare' as Rarity, description: '神秘的洄游鱼类', minWeight: 25, maxWeight: 70, emoji: '🐍', baseCatchRate: 0.32 },
  { id: 'fish_12', name: '石斑鱼', rarity: 'rare' as Rarity, description: '珊瑚礁中的隐士', minWeight: 30, maxWeight: 75, emoji: '🐠', baseCatchRate: 0.28 },

  { id: 'fish_13', name: '蓝鳍金枪鱼', rarity: 'epic' as Rarity, description: '海洋中的速度之王', minWeight: 80, maxWeight: 200, emoji: '�', baseCatchRate: 0.12 },
  { id: 'fish_14', name: '剑鱼', rarity: 'epic' as Rarity, description: '长吻如剑的深海猎手', minWeight: 100, maxWeight: 250, emoji: '⚔️', baseCatchRate: 0.10 },
  { id: 'fish_15', name: '龙鱼', rarity: 'epic' as Rarity, description: '传说中的水中龙王后裔', minWeight: 40, maxWeight: 90, emoji: '🐲', baseCatchRate: 0.13 },
  { id: 'fish_16', name: '锦鲤王', rarity: 'epic' as Rarity, description: '带来好运的巨型锦鲤', minWeight: 35, maxWeight: 80, emoji: '�', baseCatchRate: 0.15 },

  { id: 'fish_17', name: '美人鱼', rarity: 'legendary' as Rarity, description: '传说中的海洋精灵化身', minWeight: 60, maxWeight: 150, emoji: '🧜‍♀️', baseCatchRate: 0.04 },
  { id: 'fish_18', name: '黄金龙鱼', rarity: 'legendary' as Rarity, description: '全身金光闪耀的神鱼', minWeight: 50, maxWeight: 120, emoji: '✨🐉', baseCatchRate: 0.03 },
  { id: 'fish_19', name: '深海巨兽', rarity: 'legendary' as Rarity, description: '来自深渊的远古巨物', minWeight: 200, maxWeight: 500, emoji: '🦑', baseCatchRate: 0.02 },
  { id: 'fish_20', name: '时光之鱼', rarity: 'legendary' as Rarity, description: '能穿越时空的神秘鱼类', minWeight: 30, maxWeight: 80, emoji: '⏳🐟', baseCatchRate: 0.01 },
]

interface GameState {
  nickname: string
  roomId: string | null
  playerId: string | null
  players: Player[]
  gameTime: GameTime
  weather: Weather
  caughtFish: CaughtFish[]
  allFishTypes: Fish[]
  isConnected: boolean
  isFishing: boolean
  activePanel: 'none' | 'inventory' | 'codex'
  fishRushActive: boolean
  fishRushEndTime: number

  setNickname: (nickname: string) => void
  setRoom: (roomId: string, playerId: string) => void
  setPlayers: (players: Player[]) => void
  addPlayer: (player: Player) => void
  removePlayer: (playerId: string) => void
  updatePlayer: (playerId: string, data: Partial<Player>) => void
  setGameTime: (time: GameTime) => void
  setWeather: (weather: Weather) => void
  addCaughtFish: (fish: CaughtFish) => void
  setConnected: (connected: boolean) => void
  setFishing: (fishing: boolean) => void
  setActivePanel: (panel: 'none' | 'inventory' | 'codex') => void
  setFishRush: (active: boolean, endTime?: number) => void
  reset: () => void
}

const initialState = {
  nickname: '',
  roomId: null,
  playerId: null,
  players: [],
  gameTime: { hour: 6, minute: 0, period: 'dawn' as const },
  weather: { type: 'sunny' as WeatherType, intensity: 0 },
  caughtFish: [],
  allFishTypes,
  isConnected: false,
  isFishing: false,
  activePanel: 'none' as const,
  fishRushActive: false,
  fishRushEndTime: 0,
}

export const useGameStore = create<GameState>((set) => ({
  ...initialState,

  setNickname: (nickname) => set({ nickname }),

  setRoom: (roomId, playerId) => set({ roomId, playerId }),

  setPlayers: (players) => set({ players }),

  addPlayer: (player) =>
    set((state) => ({
      players: [...state.players, player],
    })),

  removePlayer: (playerId) =>
    set((state) => ({
      players: state.players.filter((p) => p.playerId !== playerId),
    })),

  updatePlayer: (playerId, data) =>
    set((state) => ({
      players: state.players.map((p) =>
        p.playerId === playerId ? { ...p, ...data } : p
      ),
    })),

  setGameTime: (time) => set({ gameTime: time }),

  setWeather: (weather) => set({ weather }),

  addCaughtFish: (fish) =>
    set((state) => ({
      caughtFish: [...state.caughtFish, fish],
    })),

  setConnected: (isConnected) => set({ isConnected }),

  setFishing: (isFishing) => set({ isFishing }),

  setActivePanel: (activePanel) => set({ activePanel }),

  setFishRush: (active, endTime) =>
    set({ fishRushActive: active, fishRushEndTime: endTime ?? 0 }),

  reset: () => set(initialState),
}))
