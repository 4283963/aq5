import { createServer } from 'http'
import { Server } from 'socket.io'
import app, { SOCKET_CORS_ORIGINS } from './app.js'
import { getGameTime, addGameMinutes, getWeather, setWeather, getPlayer, type Player, isFishRushActive, setFishRushActive } from './game/gameStore.js'
import { rollWeather, getTimePeriod } from './game/weatherSystem.js'
import { startFishing, stopFishing } from './game/fishingEngine.js'
import {
  handlePlayerJoin,
  handlePlayerLeave,
  handleJoinRoom,
  handleLeaveRoom,
  handlePlayerMove,
  getRoomList,
} from './game/roomManager.js'

function toFrontendPlayer(player: Player) {
  return {
    playerId: player.id,
    nickname: player.name,
    x: player.x,
    y: player.y,
    direction: player.direction,
    isFishing: player.isFishing,
    color: player.color,
  }
}

const PORT = process.env.PORT || 3001

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: SOCKET_CORS_ORIGINS,
    credentials: true,
  },
})

setWeather(rollWeather())

setInterval(() => {
  addGameMinutes(1)
  const time = getGameTime()
  const period = getTimePeriod()
  io.emit('game-time-update', { ...time, period })
}, 2000)

setInterval(() => {
  const newWeather = rollWeather()
  setWeather(newWeather)
  io.emit('weather-change', getWeather())
}, 10 * 60 * 1000)

const FISH_RUSH_INTERVAL = 5 * 60 * 1000
const FISH_RUSH_DURATION = 60 * 1000
const FISH_RUSH_CHANCE = 0.3

setInterval(() => {
  if (isFishRushActive()) return
  if (Math.random() < FISH_RUSH_CHANCE) {
    setFishRushActive(true)
    io.emit('fish-rush-start', { duration: FISH_RUSH_DURATION })
    setTimeout(() => {
      setFishRushActive(false)
      io.emit('fish-rush-end')
    }, FISH_RUSH_DURATION)
  }
}, FISH_RUSH_INTERVAL)

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`)

  const time = getGameTime()
  const period = getTimePeriod()
  socket.emit('game-time-update', { ...time, period })
  socket.emit('weather-change', getWeather())
  socket.emit('room-list', { rooms: getRoomList() })

  if (isFishRushActive()) {
    socket.emit('fish-rush-start', { duration: FISH_RUSH_DURATION })
  }

  socket.on('join-room', (data: { roomId: string; playerName: string }) => {
    handlePlayerJoin(socket.id, data.playerName)
    const result = handleJoinRoom(socket.id, data.roomId)
    if (!result) {
      socket.emit('error', { message: 'Failed to join room' })
      return
    }
    socket.join(data.roomId)
    const time = getGameTime()
    const period = getTimePeriod()
    socket.emit('room-joined', {
      playerId: socket.id,
      players: result.roomPlayers.map(toFrontendPlayer),
      gameTime: { ...time, period },
      weather: getWeather(),
    })
    socket.to(data.roomId).emit('player-joined', toFrontendPlayer(result.player))
    io.emit('room-list', { rooms: getRoomList() })
  })

  socket.on('leave-room', () => {
    const result = handleLeaveRoom(socket.id)
    if (!result) return
    const { roomId } = result
    socket.leave(roomId)
    io.to(roomId).emit('player-left', { playerId: socket.id })
    io.emit('room-list', { rooms: getRoomList() })
  })

  socket.on('player-move', (data: { x: number; y: number; direction: string }) => {
    const result = handlePlayerMove(socket.id, data.x, data.y, data.direction)
    if (!result) return
    const p = getPlayer(socket.id)
    if (p?.roomId) {
      io.to(p.roomId).emit('player-moved', {
        playerId: socket.id,
        x: data.x,
        y: data.y,
        direction: data.direction,
      })
    }
  })

  socket.on('start-fishing', () => {
    const player = getPlayer(socket.id)
    if (!player?.roomId) return
    const roomId = player.roomId
    io.to(roomId).emit('player-start-fishing', { playerId: socket.id, x: player.x, y: player.y })
    startFishing(socket.id, (result) => {
      const currentPlayer = getPlayer(socket.id)
      if (!currentPlayer?.roomId) return
      const currentRoomId = currentPlayer.roomId
      const resultWithPlayerId = { ...result, playerId: socket.id }
      io.to(currentRoomId).emit('fishing-result', resultWithPlayerId)
    })
  })

  socket.on('stop-fishing', () => {
    stopFishing(socket.id)
  })

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`)
    const result = handlePlayerLeave(socket.id)
    if (result?.roomId) {
      io.to(result.roomId).emit('player-left', { playerId: socket.id })
      io.emit('room-list', { rooms: getRoomList() })
    }
  })
})

httpServer.listen(PORT, () => {
  console.log(`Server ready on port ${PORT}`)
})

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received')
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  console.log('SIGINT signal received')
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})
