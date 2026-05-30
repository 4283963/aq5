import { io, Socket } from 'socket.io-client'
import type {
  Player,
  GameTime,
  Weather,
  FishingResult,
  RoomInfo,
  Direction,
  FishRushEvent
} from '@/types/game'

let socket: Socket | null = null

export function createSocketConnection(): Socket {
  if (socket) {
    return socket
  }

  socket = io('/socket.io', {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling']
  })

  return socket
}

export function getSocket(): Socket | null {
  return socket
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export function joinRoom(roomId: string, nickname: string): void {
  if (socket) {
    socket.emit('join-room', { roomId, playerName: nickname })
  }
}

export function leaveRoom(): void {
  if (socket) {
    socket.emit('leave-room')
  }
}

export function playerMove(x: number, y: number, direction: Direction): void {
  if (socket) {
    socket.emit('player-move', { x, y, direction })
  }
}

export function startFishing(x: number, y: number, direction: string): void {
  if (socket) {
    socket.emit('start-fishing', { x, y, direction })
  }
}

export function stopFishing(): void {
  if (socket) {
    socket.emit('stop-fishing')
  }
}

export function onRoomJoined(
  callback: (data: {
    playerId: string
    players: Player[]
    gameTime: GameTime
    weather: Weather
  }) => void
): () => void {
  if (socket) {
    socket.on('room-joined', callback)
    return () => socket?.off('room-joined', callback)
  }
  return () => {}
}

export function onPlayerJoined(callback: (player: Player) => void): () => void {
  if (socket) {
    socket.on('player-joined', callback)
    return () => socket?.off('player-joined', callback)
  }
  return () => {}
}

export function onPlayerLeft(
  callback: (data: { playerId: string }) => void
): () => void {
  if (socket) {
    socket.on('player-left', callback)
    return () => socket?.off('player-left', callback)
  }
  return () => {}
}

export function onPlayerMoved(
  callback: (data: {
    playerId: string
    x: number
    y: number
    direction: string
  }) => void
): () => void {
  if (socket) {
    socket.on('player-moved', callback)
    return () => socket?.off('player-moved', callback)
  }
  return () => {}
}

export function onPlayerStartFishing(
  callback: (data: { playerId: string; x: number; y: number }) => void
): () => void {
  if (socket) {
    socket.on('player-start-fishing', callback)
    return () => socket?.off('player-start-fishing', callback)
  }
  return () => {}
}

export function onFishingResult(
  callback: (result: FishingResult) => void
): () => void {
  if (socket) {
    socket.on('fishing-result', callback)
    return () => socket?.off('fishing-result', callback)
  }
  return () => {}
}

export function onGameTimeUpdate(
  callback: (time: GameTime) => void
): () => void {
  if (socket) {
    socket.on('game-time-update', callback)
    return () => socket?.off('game-time-update', callback)
  }
  return () => {}
}

export function onWeatherChange(
  callback: (weather: Weather) => void
): () => void {
  if (socket) {
    socket.on('weather-change', callback)
    return () => socket?.off('weather-change', callback)
  }
  return () => {}
}

export function onRoomList(
  callback: (rooms: RoomInfo[]) => void
): () => void {
  if (socket) {
    socket.on('room-list', callback)
    return () => socket?.off('room-list', callback)
  }
  return () => {}
}

export function onConnect(callback: () => void): () => void {
  if (socket) {
    socket.on('connect', callback)
    return () => socket?.off('connect', callback)
  }
  return () => {}
}

export function onDisconnect(callback: () => void): () => void {
  if (socket) {
    socket.on('disconnect', callback)
    return () => socket?.off('disconnect', callback)
  }
  return () => {}
}

export function onFishRushStart(callback: (data: FishRushEvent) => void): () => void {
  if (socket) {
    socket.on('fish-rush-start', callback)
    return () => socket?.off('fish-rush-start', callback)
  }
  return () => {}
}

export function onFishRushEnd(callback: () => void): () => void {
  if (socket) {
    socket.on('fish-rush-end', callback)
    return () => socket?.off('fish-rush-end', callback)
  }
  return () => {}
}
