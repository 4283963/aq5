import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import * as PIXI from 'pixi.js'
import { Backpack } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import { GameMap } from '@/game/GameMap'
import { PlayerController } from '@/game/PlayerController'
import { EffectsManager } from '@/game/EffectsManager'
import { OtherPlayer } from '@/game/OtherPlayer'
import type { Player, FishingResult, CaughtFish, Direction } from '@/types/game'
import {
  createSocketConnection,
  disconnectSocket,
  joinRoom,
  leaveRoom,
  playerMove,
  startFishing,
  stopFishing,
  onRoomJoined,
  onPlayerJoined,
  onPlayerLeft,
  onPlayerMoved,
  onPlayerStartFishing,
  onFishingResult,
  onGameTimeUpdate,
  onWeatherChange,
  onFishRushStart,
  onFishRushEnd,
  onDisconnect,
} from '@/utils/socketClient'
import GameHUD from '@/components/GameHUD'
import FishingPrompt from '@/components/FishingPrompt'
import GamePanels from '@/components/GamePanels'



export default function Game() {
  const { roomId } = useParams<{ roomId: string }>()
  const navigate = useNavigate()
  const canvasRef = useRef<HTMLDivElement>(null)
  const appRef = useRef<PIXI.Application | null>(null)
  const mapRef = useRef<GameMap | null>(null)
  const playerControllerRef = useRef<PlayerController | null>(null)
  const effectsRef = useRef<EffectsManager | null>(null)
  const otherPlayersRef = useRef<Map<string, OtherPlayer>>(new Map())
  const animationFrameRef = useRef<number>(0)
  const unsubscribersRef = useRef<Array<() => void>>([])

  const store = useGameStore()
  const { nickname, playerId, gameTime, weather, isFishing, activePanel } = store

  const [isNearWater, setIsNearWater] = useState(false)
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 })

  const isFishingRef = useRef(isFishing)
  const isNearWaterRef = useRef(isNearWater)
  const activePanelRef = useRef(activePanel)
  const weatherRef = useRef(weather)
  const gameTimeRef = useRef(gameTime)
  const playerIdRef = useRef(playerId)

  const addOtherPlayer = useCallback((player: Player, app: PIXI.Application) => {
    const otherPlayer = new OtherPlayer(player)
    otherPlayersRef.current.set(player.playerId, otherPlayer)
    app.stage.addChild(otherPlayer.sprite)
  }, [])

  const removeOtherPlayer = useCallback((playerId: string) => {
    const otherPlayer = otherPlayersRef.current.get(playerId)
    if (otherPlayer) {
      otherPlayer.destroy()
      otherPlayersRef.current.delete(playerId)
    }
  }, [])

  const showFloatAt = useCallback((x: number, y: number) => {
    const waterEdge = mapRef.current?.getWaterEdgePosition(x, y)
    if (waterEdge && effectsRef.current) {
      effectsRef.current.showFloat(waterEdge.x, waterEdge.y)
    }
  }, [])

  useEffect(() => {
    isFishingRef.current = isFishing
  }, [isFishing])

  useEffect(() => {
    isNearWaterRef.current = isNearWater
  }, [isNearWater])

  useEffect(() => {
    activePanelRef.current = activePanel
  }, [activePanel])

  useEffect(() => {
    weatherRef.current = weather
  }, [weather])

  useEffect(() => {
    gameTimeRef.current = gameTime
  }, [gameTime])

  useEffect(() => {
    playerIdRef.current = playerId
  }, [playerId])

  useEffect(() => {
    if (!roomId || !nickname.trim()) {
      navigate('/')
      return
    }

    const initGame = async () => {
      if (!canvasRef.current) return

      const app = new PIXI.Application({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: 0x1a3a5c,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      })
      appRef.current = app
      canvasRef.current.appendChild(app.view as HTMLCanvasElement)

      const map = new GameMap(app)
      map.init()
      mapRef.current = map

      const playerController = new PlayerController(app, map)
      playerController.init()
      playerControllerRef.current = playerController

      const effects = new EffectsManager(app)
      effectsRef.current = effects

      playerController.onPositionChange = (x, y, direction) => {
        playerMove(x, y, direction)
        setPlayerPos({ x, y })
        setIsNearWater(map.getWaterEdgePosition(x, y) !== null)
      }

      createSocketConnection()

      const unsubs = [
        onRoomJoined((data) => {
          store.setRoom(roomId!, data.playerId)
          store.setPlayers(data.players)
          store.setGameTime(data.gameTime)
          store.setWeather(data.weather)
          effects.updateWeather(data.weather)
          effects.updateTimePeriod(data.gameTime.period)
          setPlayerPos(playerController.getPosition())
          data.players.forEach((p) => {
            if (p.playerId !== data.playerId) addOtherPlayer(p, app)
          })
        }),
        onPlayerJoined((player: Player) => {
          store.addPlayer(player)
          addOtherPlayer(player, app)
        }),
        onPlayerLeft((data) => {
          store.removePlayer(data.playerId)
          removeOtherPlayer(data.playerId)
        }),
        onPlayerMoved((data) => {
          store.updatePlayer(data.playerId, { x: data.x, y: data.y, direction: data.direction as Direction })
          otherPlayersRef.current.get(data.playerId)?.update({ x: data.x, y: data.y, direction: data.direction as Direction })
        }),
        onPlayerStartFishing((data) => {
          store.updatePlayer(data.playerId, { isFishing: true })
          const op = otherPlayersRef.current.get(data.playerId)
          op?.update({ isFishing: true })
          op?.playFishingAnimation()
          effects.showFishingStart(data.x, data.y)
          showFloatAt(data.x, data.y)
        }),
        onFishingResult((result: FishingResult) => {
          const resultPlayerId = result.playerId
          effects.removeFloat()
          if (resultPlayerId === playerIdRef.current) {
            playerController.stopFishing()
            store.setFishing(false)
            if (result.success && result.fish && result.weight !== undefined) {
              const caughtFish: CaughtFish = {
                recordId: `fish_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                fish: result.fish,
                weight: result.weight,
                caughtAt: Date.now(),
                weather: result.weather.type,
                gameHour: result.gameTime.hour,
              }
              store.addCaughtFish(caughtFish)
              const pos = playerController.getPosition()
              effects.showCatchSuccess(result.fish, pos.x, pos.y, () => {})
            } else {
              const pos = playerController.getPosition()
              effects.showCatchFail(pos.x, pos.y)
            }
          } else {
            const op = otherPlayersRef.current.get(resultPlayerId)
            op?.update({ isFishing: false })
            if (result.success && result.fish) op?.playCatchAnimation(result.fish, () => {})
          }
        }),
        onGameTimeUpdate((time) => {
          store.setGameTime(time)
          effects.updateTimePeriod(time.period)
        }),
        onWeatherChange((w) => {
          store.setWeather(w)
          effects.updateWeather(w)
        }),
        onFishRushStart((data) => {
          store.setFishRush(true, Date.now() + data.duration)
          effects.startFishRush()
        }),
        onFishRushEnd(() => {
          store.setFishRush(false, 0)
          effects.endFishRush()
        }),
        onDisconnect(() => {
          store.reset()
          navigate('/')
        }),
      ]
      unsubscribersRef.current = unsubs

      joinRoom(roomId, nickname)

      let lastTime = 0
      const gameLoop = (currentTime: number) => {
        const delta = (currentTime - lastTime) / 1000
        lastTime = currentTime
        map.update(delta, weatherRef.current, gameTimeRef.current.period)
        playerController.update(delta)
        effects.update(delta)
        animationFrameRef.current = requestAnimationFrame(gameLoop)
      }
      animationFrameRef.current = requestAnimationFrame(gameLoop)

      const handleResize = () => app.renderer.resize(window.innerWidth, window.innerHeight)
      window.addEventListener('resize', handleResize)

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key.toLowerCase() === 'e') {
          if (isFishingRef.current) {
            playerController.stopFishing()
            store.setFishing(false)
            stopFishing()
            effects.removeFloat()
          } else if (isNearWaterRef.current) {
            const success = playerController.startFishing()
            if (success) {
              store.setFishing(true)
              const pos = playerController.getPosition()
              const dir = playerController.getDirection()
              startFishing(pos.x, pos.y, dir)
              effects.showFishingStart(pos.x, pos.y)
              showFloatAt(pos.x, pos.y)
            }
          }
        } else if (e.key.toLowerCase() === 'b') {
          store.setActivePanel(activePanelRef.current === 'inventory' ? 'none' : 'inventory')
        } else if (e.key === 'Escape') {
          store.setActivePanel('none')
        }
      }
      window.addEventListener('keydown', handleKeyDown)

      return () => {
        window.removeEventListener('resize', handleResize)
        window.removeEventListener('keydown', handleKeyDown)
        cancelAnimationFrame(animationFrameRef.current)
        unsubs.forEach((u) => u())
        leaveRoom()
        disconnectSocket()
        otherPlayersRef.current.forEach((p) => p.destroy())
        otherPlayersRef.current.clear()
        playerController.destroy()
        map.destroy()
        effects.destroy()
        app.destroy(true)
        store.reset()
      }
    }

    initGame()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, nickname, navigate, addOtherPlayer, removeOtherPlayer, showFloatAt])

  useEffect(() => {
    if (!nickname.trim()) {
      const stored = localStorage.getItem('playerNickname')
      if (stored) store.setNickname(stored)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nickname])

  const toggleInventory = useCallback(() => {
    store.setActivePanel(activePanelRef.current === 'inventory' ? 'none' : 'inventory')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <div ref={canvasRef} className="absolute inset-0" />
      <GameHUD gameTime={gameTime} weather={weather} playerPos={playerPos} isFishing={isFishing} roomName={roomId || ''} />
      {isNearWater && !isFishing && <FishingPrompt />}
      <button onClick={toggleInventory} className="fixed bottom-6 right-6 z-20 pixel-btn flex items-center gap-2" style={{ padding: '12px 16px' }}>
        <Backpack size={16} />
        <span className="text-xs">背包 (B)</span>
      </button>
      <GamePanels />
    </div>
  )
}
