import type { Player } from './gameStore.js'
import {
  addPlayer,
  removePlayer,
  getPlayer,
  updatePlayer,
  joinRoom as storeJoinRoom,
  leaveRoom as storeLeaveRoom,
  getRoomPlayers,
  getAllRooms,
} from './gameStore.js'
import { stopFishing } from './fishingEngine.js'

export function handlePlayerJoin(socketId: string, playerName: string): Player {
  return addPlayer(socketId, playerName)
}

export function handlePlayerLeave(socketId: string): { playerName: string; roomId: string | null } | null {
  const player = getPlayer(socketId)
  if (!player) return null
  const roomId = player.roomId
  const playerName = player.name
  stopFishing(socketId)
  removePlayer(socketId)
  return { playerName, roomId }
}

export function handleJoinRoom(socketId: string, roomId: string) {
  const player = getPlayer(socketId)
  if (!player) return null
  const success = storeJoinRoom(socketId, roomId)
  if (!success) return null
  return {
    player: getPlayer(socketId),
    roomPlayers: getRoomPlayers(roomId),
    roomId,
  }
}

export function handleLeaveRoom(socketId: string) {
  const player = getPlayer(socketId)
  if (!player || !player.roomId) return null
  const roomId = player.roomId
  const playerName = player.name
  storeLeaveRoom(socketId)
  return { playerId: socketId, roomId, playerName }
}

export function handlePlayerMove(socketId: string, x: number, y: number, direction: string) {
  const player = updatePlayer(socketId, { x, y, direction: direction as Player['direction'] })
  if (!player) return null
  return { playerId: socketId, x, y, direction }
}

export function getRoomList() {
  return getAllRooms()
}
