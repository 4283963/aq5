import { useState, useEffect } from 'react'
import { Sun, Moon, Sunrise, Sunset, Fish, MapPin, Users, Sparkles } from 'lucide-react'
import type { GameTime, Weather } from '@/types/game'
import { useGameStore } from '@/store/useGameStore'

interface GameHUDProps {
  gameTime: GameTime
  weather: Weather
  playerPos: { x: number; y: number }
  isFishing: boolean
  roomName: string
}

const getTimeIcon = (period: GameTime['period']) => {
  switch (period) {
    case 'dawn':
      return <Sunrise size={16} style={{ color: '#ff9966' }} />
    case 'day':
      return <Sun size={16} style={{ color: '#ffd700' }} />
    case 'dusk':
      return <Sunset size={16} style={{ color: '#ff6633' }} />
    case 'night':
      return <Moon size={16} style={{ color: '#c0c0c0' }} />
  }
}

const getWeatherIcon = (type: Weather['type']) => {
  switch (type) {
    case 'sunny':
      return <span className="text-lg">☀️</span>
    case 'cloudy':
      return <span className="text-lg">☁️</span>
    case 'rainy':
      return <span className="text-lg">🌧️</span>
    case 'stormy':
      return <span className="text-lg">⛈️</span>
  }
}

const formatTime = (hour: number, minute: number) => {
  const h = hour.toString().padStart(2, '0')
  const m = minute.toString().padStart(2, '0')
  return `${h}:${m}`
}

export default function GameHUD({ gameTime, weather, playerPos, isFishing, roomName }: GameHUDProps) {
  const players = useGameStore((state) => state.players)
  const playerId = useGameStore((state) => state.playerId)
  const fishRushActive = useGameStore((state) => state.fishRushActive)
  const fishRushEndTime = useGameStore((state) => state.fishRushEndTime)
  const [rushRemaining, setRushRemaining] = useState(0)

  useEffect(() => {
    if (!fishRushActive) {
      setRushRemaining(0)
      return
    }
    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((fishRushEndTime - Date.now()) / 1000))
      setRushRemaining(remaining)
    }
    updateRemaining()
    const timer = setInterval(updateRemaining, 1000)
    return () => clearInterval(timer)
  }, [fishRushActive, fishRushEndTime])

  const displayPlayers = players.slice(0, 5)
  const extraCount = players.length - 5

  const getRoomDisplayName = (id: string) => {
    const roomMap: Record<string, string> = {
      'jade-lake': '🏞️ 翡翠湖',
      'coral-bay': '🌊 珊瑚海湾',
      'misty-swamp': '🌿 迷雾沼泽',
    }
    return roomMap[id] || id
  }

  return (
    <>
      {fishRushActive && (
        <div
          className="fixed top-16 left-1/2 -translate-x-1/2 z-25 px-6 py-3 flex items-center gap-3"
          style={{
            background: 'linear-gradient(90deg, rgba(245, 200, 66, 0.9), rgba(255, 193, 7, 0.9), rgba(245, 200, 66, 0.9))',
            border: '4px solid #b8860b',
            boxShadow: '0 0 20px rgba(245, 200, 66, 0.8), 4px 4px 0 rgba(0, 0, 0, 0.5)',
            animation: 'fishRushPulse 1s ease-in-out infinite',
          }}
        >
          <Sparkles size={20} style={{ color: '#8b4513' }} />
          <span className="text-sm font-bold" style={{ color: '#4a3000', textShadow: '1px 1px 0 rgba(255,255,255,0.5)' }}>
            🎣 鱼潮狂欢！传说鱼 x5 概率！
          </span>
          <span className="text-sm font-bold font-mono" style={{ color: '#8b4513' }}>
            {rushRemaining}s
          </span>
          <Sparkles size={20} style={{ color: '#8b4513' }} />
        </div>
      )}
      <div
        className="fixed top-4 left-4 z-20 flex items-center gap-3 px-4 py-2"
        style={{
          background: 'rgba(26, 26, 46, 0.85)',
          border: '3px solid var(--color-highlight)',
          boxShadow: '4px 4px 0 rgba(0, 0, 0, 0.5)',
        }}
      >
        <div className="flex items-center gap-1">
          {getTimeIcon(gameTime.period)}
          <span className="text-xs font-mono" style={{ color: '#f5c842' }}>
            {formatTime(gameTime.hour, gameTime.minute)}
          </span>
        </div>
        <div className="w-px h-4" style={{ background: '#8b6914' }} />
        <div className="flex items-center gap-1">
          {getWeatherIcon(weather.type)}
        </div>
      </div>

      <div
        className="fixed top-4 left-1/2 -translate-x-1/2 z-20 px-6 py-2"
        style={{
          background: 'rgba(26, 26, 46, 0.85)',
          border: '3px solid var(--color-highlight)',
          boxShadow: '4px 4px 0 rgba(0, 0, 0, 0.5)',
        }}
      >
        <span className="text-xs" style={{ color: '#f5c842' }}>
          {getRoomDisplayName(roomName)}
        </span>
      </div>

      <div
        className="fixed top-4 right-4 z-20 flex items-center gap-2 px-3 py-2"
        style={{
          background: 'rgba(26, 26, 46, 0.85)',
          border: '3px solid var(--color-highlight)',
          boxShadow: '4px 4px 0 rgba(0, 0, 0, 0.5)',
        }}
      >
        <Users size={14} style={{ color: '#87ceeb' }} />
        <div className="flex items-center gap-1">
          {displayPlayers.map((player) => (
            <div
              key={player.playerId}
              className="w-6 h-6 flex items-center justify-center rounded-sm"
              style={{
                background: player.color || '#ff6b6b',
                border: '2px solid #f5c842',
                opacity: player.playerId === playerId ? 1 : 0.7,
              }}
              title={player.nickname}
            >
              <span className="text-[8px] font-bold" style={{ color: '#fff', textShadow: '1px 1px 0 #000' }}>
                {player.nickname.charAt(0)}
              </span>
            </div>
          ))}
          {extraCount > 0 && (
            <div
              className="w-6 h-6 flex items-center justify-center rounded-sm"
              style={{
                background: '#4a4a4a',
                border: '2px solid #f5c842',
              }}
            >
              <span className="text-[8px] font-bold" style={{ color: '#f5c842' }}>
                +{extraCount}
              </span>
            </div>
          )}
        </div>
      </div>

      <div
        className="fixed bottom-4 left-4 z-20 flex flex-col gap-2 px-4 py-3"
        style={{
          background: 'rgba(26, 26, 46, 0.85)',
          border: '3px solid var(--color-highlight)',
          boxShadow: '4px 4px 0 rgba(0, 0, 0, 0.5)',
        }}
      >
        <div className="flex items-center gap-2">
          <MapPin size={12} style={{ color: '#87ceeb' }} />
          <span className="text-[10px] font-mono" style={{ color: '#87ceeb' }}>
            X: {Math.floor(playerPos.x)} Y: {Math.floor(playerPos.y)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isFishing ? (
            <>
              <Fish size={12} style={{ color: '#f5c842', animation: 'pulse 1s ease-in-out infinite' }} />
              <span className="text-[10px]" style={{ color: '#f5c842' }}>
                钓鱼中...
              </span>
            </>
          ) : (
            <>
              <div className="w-3 h-3 rounded-full" style={{ background: '#4ade80' }} />
              <span className="text-[10px]" style={{ color: '#4ade80' }}>
                可移动
              </span>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
        @keyframes fishRushPulse {
          0%, 100% { transform: translateX(-50%) scale(1); }
          50% { transform: translateX(-50%) scale(1.05); }
        }
      `}</style>
    </>
  )
}
