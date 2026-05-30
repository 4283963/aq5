import { useState, useMemo } from 'react'
import { X, Fish, BookOpen } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'
import fishDatabase from '../../api/game/fishDatabase'
import {
  formatTime,
  formatWeight,
  getRarityColor,
  getRarityStars,
  getRarityName,
  getWeatherIcon,
} from '../utils/formatUtils'
import type { Rarity } from '../types/game'

type TabType = 'inventory' | 'codex'

export default function InventoryPanel() {
  const { caughtFish, setActivePanel } = useGameStore()
  const [activeTab, setActiveTab] = useState<TabType>('inventory')

  const sortedFish = useMemo(() => {
    return [...caughtFish].sort((a, b) => b.caughtAt - a.caughtAt)
  }, [caughtFish])

  const stats = useMemo(() => {
    const totalCount = caughtFish.length
    const totalWeight = caughtFish.reduce((sum, f) => sum + f.weight, 0)
    const rarityCount: Record<Rarity, number> = {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    }
    caughtFish.forEach((f) => {
      rarityCount[f.fish.rarity]++
    })
    return { totalCount, totalWeight, rarityCount }
  }, [caughtFish])

  const getFishDescription = (fishId: string) => {
    const fish = fishDatabase.find((f) => f.id === fishId)
    return fish?.description || ''
  }

  const renderStars = (rarity: string) => {
    const count = getRarityStars(rarity)
    return Array.from({ length: count }, (_, i) => (
      <span key={i} style={{ color: '#f5c842' }}>
        ★
      </span>
    ))
  }

  return (
    <div
      className="w-full max-w-4xl mx-auto pixel-card"
      style={{
        background: 'rgba(26, 26, 46, 0.95)',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div className="flex items-center justify-between mb-6">
        <h2
          className="text-xl"
          style={{ color: '#f5c842', textShadow: '2px 2px 0 #1a1a2e' }}
        >
          背包
        </h2>
        <button
          className="pixel-btn"
          style={{ padding: '8px 12px', fontSize: '8px' }}
          onClick={() => setActivePanel('none')}
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          className="pixel-btn flex-1 flex items-center justify-center gap-2"
          style={{
            padding: '10px 16px',
            fontSize: '10px',
            background: activeTab === 'inventory' ? '#f5c842' : '#8b6914',
            color: activeTab === 'inventory' ? '#1a1a2e' : '#f0f0f0',
          }}
          onClick={() => setActiveTab('inventory')}
        >
          <Fish size={14} />
          已钓到的鱼
        </button>
        <button
          className="pixel-btn flex-1 flex items-center justify-center gap-2"
          style={{
            padding: '10px 16px',
            fontSize: '10px',
            background: activeTab === 'codex' ? '#f5c842' : '#8b6914',
            color: activeTab === 'codex' ? '#1a1a2e' : '#f0f0f0',
          }}
          onClick={() => {
            setActivePanel('codex')
          }}
        >
          <BookOpen size={14} />
          鱼鉴
        </button>
      </div>

      {activeTab === 'inventory' && (
        <>
          <div
            className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 p-4"
            style={{
              background: 'rgba(0, 0, 0, 0.3)',
              border: '2px solid #8b6914',
            }}
          >
            <div className="text-center">
              <div className="text-xs mb-1" style={{ color: '#888' }}>
                总鱼数
              </div>
              <div className="text-lg" style={{ color: '#f5c842' }}>
                {stats.totalCount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs mb-1" style={{ color: '#888' }}>
                总重量
              </div>
              <div className="text-lg" style={{ color: '#f5c842' }}>
                {formatWeight(stats.totalWeight)}
              </div>
            </div>
            {(['common', 'uncommon', 'rare'] as Rarity[]).map((rarity) => (
              <div key={rarity} className="text-center">
                <div
                  className="text-xs mb-1"
                  style={{ color: getRarityColor(rarity) }}
                >
                  {getRarityName(rarity)}
                </div>
                <div className="text-lg" style={{ color: getRarityColor(rarity) }}>
                  {stats.rarityCount[rarity]}
                </div>
              </div>
            ))}
            {(['epic', 'legendary'] as Rarity[]).map((rarity) => (
              <div
                key={rarity}
                className="text-center col-span-1 md:col-span-1"
              >
                <div
                  className="text-xs mb-1"
                  style={{ color: getRarityColor(rarity) }}
                >
                  {getRarityName(rarity)}
                </div>
                <div className="text-lg" style={{ color: getRarityColor(rarity) }}>
                  {stats.rarityCount[rarity]}
                </div>
              </div>
            ))}
          </div>

          {sortedFish.length === 0 ? (
            <div
              className="flex-1 flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="text-6xl mb-4 opacity-50">🎣</div>
              <p className="text-sm" style={{ color: '#888' }}>
                还没有钓到鱼，快去水边试试吧！
              </p>
            </div>
          ) : (
            <div
              className="flex-1 overflow-y-auto"
              style={{ paddingRight: '8px' }}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {sortedFish.map((caught) => (
                  <div
                    key={caught.recordId}
                    className="p-3"
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: `3px solid ${getRarityColor(caught.fish.rarity)}`,
                      boxShadow: `0 0 10px ${getRarityColor(caught.fish.rarity)}40`,
                    }}
                  >
                    <div className="text-4xl text-center mb-2">
                      {caught.fish.emoji}
                    </div>
                    <div
                      className="text-center text-xs mb-1"
                      style={{ color: getRarityColor(caught.fish.rarity) }}
                    >
                      {caught.fish.name}
                    </div>
                    <div className="flex justify-center gap-0.5 mb-2">
                      {renderStars(caught.fish.rarity)}
                    </div>
                    <div
                      className="text-center text-xs mb-1"
                      style={{ color: '#87ceeb' }}
                    >
                      {formatWeight(caught.weight)}
                    </div>
                    <div
                      className="flex items-center justify-center gap-1 text-center text-xs"
                      style={{ color: '#888', fontSize: '8px' }}
                    >
                      <span>{getWeatherIcon(caught.weather)}</span>
                      <span>{formatTime(caught.caughtAt)}</span>
                    </div>
                    {getFishDescription(caught.fish.id) && (
                      <div
                        className="text-center mt-2 pt-2"
                        style={{
                          borderTop: '1px solid #333',
                          color: '#aaa',
                          fontSize: '8px',
                          lineHeight: '1.4',
                        }}
                      >
                        {getFishDescription(caught.fish.id)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
