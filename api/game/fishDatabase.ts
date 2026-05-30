import type { Fish, Rarity } from './gameStore.js'

const fishData: Fish[] = [
  { id: 'fish_01', name: '鲫鱼', rarity: 'common', description: '最常见的淡水鱼，容易上钩', emoji: '🐟', minWeight: 10, maxWeight: 25, baseCatchRate: 5 },
  { id: 'fish_02', name: '草鱼', rarity: 'common', description: '喜欢吃水草的温顺鱼类', emoji: '🐠', minWeight: 15, maxWeight: 35, baseCatchRate: 8 },
  { id: 'fish_03', name: '鲤鱼', rarity: 'common', description: '适应性极强的淡水鱼', emoji: '🎏', minWeight: 12, maxWeight: 30, baseCatchRate: 6 },
  { id: 'fish_04', name: '鲢鱼', rarity: 'common', description: '群居的中上层鱼类', emoji: '🐟', minWeight: 15, maxWeight: 40, baseCatchRate: 7 },

  { id: 'fish_05', name: '鲈鱼', rarity: 'uncommon', description: '肉质鲜美的淡水鱼', emoji: '🐟', minWeight: 20, maxWeight: 45, baseCatchRate: 15 },
  { id: 'fish_06', name: '鳜鱼', rarity: 'uncommon', description: '桃花流水鳜鱼肥', emoji: '🐠', minWeight: 18, maxWeight: 40, baseCatchRate: 20 },
  { id: 'fish_07', name: '黑鱼', rarity: 'uncommon', description: '凶猛的淡水掠食者', emoji: '🐡', minWeight: 25, maxWeight: 55, baseCatchRate: 18 },
  { id: 'fish_08', name: '鲶鱼', rarity: 'uncommon', description: '夜行性的底栖鱼类', emoji: '🐋', minWeight: 20, maxWeight: 60, baseCatchRate: 16 },

  { id: 'fish_09', name: '金龙鱼', rarity: 'rare', description: '鳞片闪烁金光的珍稀鱼种', emoji: '🐉', minWeight: 30, maxWeight: 65, baseCatchRate: 50 },
  { id: 'fish_10', name: '中华鲟', rarity: 'rare', description: '古老的活化石鱼类', emoji: '🐊', minWeight: 50, maxWeight: 120, baseCatchRate: 60 },
  { id: 'fish_11', name: '鳗鱼', rarity: 'rare', description: '神秘的洄游鱼类', emoji: '🐍', minWeight: 25, maxWeight: 70, baseCatchRate: 45 },
  { id: 'fish_12', name: '石斑鱼', rarity: 'rare', description: '珊瑚礁中的隐士', emoji: '🐠', minWeight: 30, maxWeight: 75, baseCatchRate: 55 },

  { id: 'fish_13', name: '蓝鳍金枪鱼', rarity: 'epic', description: '海洋中的速度之王', emoji: '🐬', minWeight: 80, maxWeight: 200, baseCatchRate: 150 },
  { id: 'fish_14', name: '剑鱼', rarity: 'epic', description: '长吻如剑的深海猎手', emoji: '⚔️', minWeight: 100, maxWeight: 250, baseCatchRate: 180 },
  { id: 'fish_15', name: '龙鱼', rarity: 'epic', description: '传说中的水中龙王后裔', emoji: '🐲', minWeight: 40, maxWeight: 90, baseCatchRate: 200 },
  { id: 'fish_16', name: '锦鲤王', rarity: 'epic', description: '带来好运的巨型锦鲤', emoji: '🎏', minWeight: 35, maxWeight: 80, baseCatchRate: 160 },

  { id: 'fish_17', name: '美人鱼', rarity: 'legendary', description: '传说中的海洋精灵化身', emoji: '🧜‍♀️', minWeight: 60, maxWeight: 150, baseCatchRate: 500 },
  { id: 'fish_18', name: '黄金龙鱼', rarity: 'legendary', description: '全身金光闪耀的神鱼', emoji: '✨🐉', minWeight: 50, maxWeight: 120, baseCatchRate: 600 },
  { id: 'fish_19', name: '深海巨兽', rarity: 'legendary', description: '来自深渊的远古巨物', emoji: '🦑', minWeight: 200, maxWeight: 500, baseCatchRate: 800 },
  { id: 'fish_20', name: '时光之鱼', rarity: 'legendary', description: '能穿越时空的神秘鱼类', emoji: '⏳🐟', minWeight: 30, maxWeight: 80, baseCatchRate: 1000 },
]

export function getFishByRarity(rarity: Rarity): Fish[] {
  return fishData.filter(f => f.rarity === rarity)
}

export function getRandomFish(rarity: Rarity): Fish {
  const fish = getFishByRarity(rarity)
  return fish[Math.floor(Math.random() * fish.length)]
}

export default fishData
