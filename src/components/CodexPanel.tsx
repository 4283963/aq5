import { useState, useMemo } from 'react'
import { X, Info } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'
import fishDatabase from '../../api/game/fishDatabase'
import {
  formatWeight,
  getRarityColor,
  getRarityStars,
  getRarityName,
  getWeatherIcon,
  getPeriodIcon,
  getWeatherName,
  getPeriodName,
} from '../utils/formatUtils'
import type { Rarity, Fish } from '../types/game'

type FilterType = 'all' | Rarity

const rarityFilters: { value: FilterType; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'common', label: '普通' },
  { value: 'uncommon', label: '优良' },
  { value: 'rare', label: '稀有' },
  { value: 'epic', label: '史诗' },
  { value: 'legendary', label: '传说' },
]

const bestTimeByFish: Record<string, { period: string; weather: string }> = {
  fish_01: { period: 'day', weather: 'sunny' },
  fish_02: { period: 'day', weather: 'cloudy' },
  fish_03: { period: 'dawn', weather: 'sunny' },
  fish_04: { period: 'day', weather: 'rainy' },
  fish_05: { period: 'dusk', weather: 'sunny' },
  fish_06: { period: 'dawn', weather: 'cloudy' },
  fish_07: { period: 'night', weather: 'cloudy' },
  fish_08: { period: 'night', weather: 'rainy' },
  fish_09: { period: 'day', weather: 'sunny' },
  fish_10: { period: 'dawn', weather: 'stormy' },
  fish_11: { period: 'night', weather: 'rainy' },
  fish_12: { period: 'day', weather: 'sunny' },
  fish_13: { period: 'dusk', weather: 'stormy' },
  fish_14: { period: 'day', weather: 'sunny' },
  fish_15: { period: 'dawn', weather: 'sunny' },
  fish_16: { period: 'day', weather: 'cloudy' },
  fish_17: { period: 'night', weather: 'stormy' },
  fish_18: { period: 'dawn', weather: 'sunny' },
  fish_19: { period: 'night', weather: 'stormy' },
  fish_20: { period: 'dusk', weather: 'rainy' },
}

export default function CodexPanel() {
  const { allFishTypes, caughtFish, setActivePanel } = useGameStore()
  const [activeFilter, setActiveFilter] = useState<FilterType>('all')
  const [selectedFish, setSelectedFish] = useState<Fish | null>(null)

  const unlockedFishIds = useMemo(() => {
    const ids = new Set<string>()
    caughtFish.forEach((f) => ids.add(f.fish.id))
    return ids
  }, [caughtFish])

  const filteredFish = useMemo(() => {
    if (activeFilter === 'all') return allFishTypes
    return allFishTypes.filter((f) => f.rarity === activeFilter)
  }, [allFishTypes, activeFilter])

  const progress = useMemo(() => {
    const unlocked = unlockedFishIds.size
    const total = allFishTypes.length
    return { unlocked, total, percentage: Math.round((unlocked / total) * 100) }
  }, [unlockedFishIds, allFishTypes])

  const getFishDescription = (fishId: string) =>
    fishDatabase.find((f) => f.id === fishId)?.description || ''

  const renderStars = (rarity: string) =>
    Array.from({ length: getRarityStars(rarity) }, (_, i) => (
      <span key={i} style={{ color: '#f5c842' }}>★</span>
    ))

  const handleCardClick = (fish: Fish) => {
    if (unlockedFishIds.has(fish.id)) setSelectedFish(fish)
  }

  return (
    <div
      className="w-full max-w-4xl mx-auto pixel-card relative"
      style={{ background: 'rgba(26, 26, 46, 0.95)', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl" style={{ color: '#f5c842', textShadow: '2px 2px 0 #1a1a2e' }}>
          鱼鉴图鉴
        </h2>
        <button
          className="pixel-btn"
          style={{ padding: '8px 12px', fontSize: '8px' }}
          onClick={() => setActivePanel('none')}
        >
          <X size={14} />
        </button>
      </div>

      <div className="mb-6 p-4" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '2px solid #8b6914' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs" style={{ color: '#888' }}>收集进度</div>
          <div className="text-sm" style={{ color: '#f5c842' }}>{progress.unlocked} / {progress.total}</div>
        </div>
        <div className="w-full h-4" style={{ background: '#1a1a2e', border: '2px solid #8b6914' }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress.percentage}%`, background: 'linear-gradient(90deg, #8b6914, #f5c842)' }}
          />
        </div>
        <div className="text-center mt-2 text-xs" style={{ color: '#87ceeb' }}>
          完成度: {progress.percentage}%
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {rarityFilters.map((filter) => (
          <button
            key={filter.value}
            className="pixel-btn"
            style={{
              padding: '8px 12px',
              fontSize: '9px',
              background:
                activeFilter === filter.value
                  ? '#f5c842'
                  : filter.value === 'all'
                  ? '#8b6914'
                  : getRarityColor(filter.value) + '40',
              color: activeFilter === filter.value ? '#1a1a2e' : '#f0f0f0',
              borderColor:
                activeFilter === filter.value
                  ? '#f5c842'
                  : filter.value === 'all'
                  ? '#f5c842'
                  : getRarityColor(filter.value),
            }}
            onClick={() => setActiveFilter(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto" style={{ paddingRight: '8px' }}>
        <div className="grid grid-cols-5 gap-3">
          {filteredFish.map((fish) => {
            const isUnlocked = unlockedFishIds.has(fish.id)
            return (
              <div
                key={fish.id}
                className="p-2 cursor-pointer transition-transform hover:scale-105"
                style={{
                  background: isUnlocked ? 'rgba(0, 0, 0, 0.4)' : 'rgba(50, 50, 50, 0.4)',
                  border: `3px solid ${isUnlocked ? getRarityColor(fish.rarity) : '#555'}`,
                  boxShadow: isUnlocked ? `0 0 10px ${getRarityColor(fish.rarity)}40` : 'none',
                  filter: isUnlocked ? 'none' : 'grayscale(100%)',
                }}
                onClick={() => handleCardClick(fish)}
              >
                <div className="text-3xl text-center mb-1" style={{ opacity: isUnlocked ? 1 : 0.3 }}>
                  {fish.emoji}
                </div>
                <div
                  className="text-center mb-1"
                  style={{ color: isUnlocked ? getRarityColor(fish.rarity) : '#666', fontSize: '8px' }}
                >
                  {isUnlocked ? fish.name : '???'}
                </div>
                <div className="flex justify-center gap-0.5 mb-1">
                  {isUnlocked ? (
                    renderStars(fish.rarity)
                  ) : (
                    <span style={{ color: '#555', fontSize: '10px' }}>未知</span>
                  )}
                </div>
                {isUnlocked && (
                  <div className="text-center" style={{ color: '#888', fontSize: '7px' }}>
                    {formatWeight(fish.minWeight)} - {formatWeight(fish.maxWeight)}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {selectedFish && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: 'rgba(0, 0, 0, 0.8)' }}
          onClick={() => setSelectedFish(null)}
        >
          <div
            className="pixel-card max-w-md w-full mx-4"
            style={{
              background: 'rgba(26, 26, 46, 0.98)',
              borderColor: getRarityColor(selectedFish.rarity),
              animation: 'fadeInUp 0.3s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="text-6xl">{selectedFish.emoji}</div>
              <button
                className="pixel-btn"
                style={{ padding: '6px 10px', fontSize: '8px' }}
                onClick={() => setSelectedFish(null)}
              >
                <X size={12} />
              </button>
            </div>

            <h3 className="text-lg mb-2" style={{ color: getRarityColor(selectedFish.rarity) }}>
              {selectedFish.name}
            </h3>

            <div className="flex gap-0.5 mb-4">
              {renderStars(selectedFish.rarity)}
              <span className="ml-2 text-xs" style={{ color: getRarityColor(selectedFish.rarity) }}>
                {getRarityName(selectedFish.rarity)}
              </span>
            </div>

            <div className="p-3 mb-4" style={{ background: 'rgba(0, 0, 0, 0.4)', border: '2px solid #8b6914' }}>
              <div className="flex items-start gap-2">
                <Info size={12} style={{ color: '#87ceeb', flexShrink: 0, marginTop: '2px' }} />
                <p className="text-xs" style={{ color: '#aaa', lineHeight: '1.6' }}>
                  {getFishDescription(selectedFish.id)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-2 text-center" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '2px solid #333' }}>
                <div className="text-xs mb-1" style={{ color: '#888' }}>基础捕获率</div>
                <div className="text-sm" style={{ color: '#f5c842' }}>
                  {Math.round(selectedFish.baseCatchRate * 100)}%
                </div>
              </div>
              <div className="p-2 text-center" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '2px solid #333' }}>
                <div className="text-xs mb-1" style={{ color: '#888' }}>重量范围</div>
                <div className="text-sm" style={{ color: '#87ceeb' }}>
                  {formatWeight(selectedFish.minWeight)} - {formatWeight(selectedFish.maxWeight)}
                </div>
              </div>
            </div>

            <div className="p-3" style={{ background: 'rgba(0, 0, 0, 0.4)', border: '2px solid #8b6914' }}>
              <div className="text-xs mb-3" style={{ color: '#f5c842' }}>✨ 最佳捕获条件</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {getPeriodIcon(bestTimeByFish[selectedFish.id]?.period || 'day')}
                  </div>
                  <div className="text-xs" style={{ color: '#888' }}>
                    {getPeriodName(bestTimeByFish[selectedFish.id]?.period || 'day')}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {getWeatherIcon(bestTimeByFish[selectedFish.id]?.weather || 'sunny')}
                  </div>
                  <div className="text-xs" style={{ color: '#888' }}>
                    {getWeatherName(bestTimeByFish[selectedFish.id]?.weather || 'sunny')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
