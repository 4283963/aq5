import * as PIXI from 'pixi.js'
import type { Weather, TimePeriod } from '../types/game'
import {
  setRenderer,
  createGrassTile,
  createWaterTile,
  createTreeTile,
  createBridgeTile,
  createStoneTile,
  createRainParticle,
  createFireflyParticle,
} from './PixelArt'

const TILE_SIZE = 16
const MAP_WIDTH = 40
const MAP_HEIGHT = 30
const SCALE = 2

const TILE_TYPES = {
  GRASS: 0,
  WATER: 1,
  TREE: 2,
  STONE: 3,
  BRIDGE: 4,
}

interface Particle {
  sprite: PIXI.Graphics
  vx: number
  vy: number
  life: number
  maxLife: number
}

export class GameMap {
  private app: PIXI.Application
  private tiles: number[][] = []
  private tileSprites: PIXI.Sprite[][] = []
  private container: PIXI.Container
  private waterTiles: PIXI.Sprite[] = []
  private particles: Particle[] = []
  private particleContainer: PIXI.Container
  private fireflies: Particle[] = []
  private weather: Weather = { type: 'sunny', intensity: 0 }
  private timePeriod: TimePeriod = 'day'

  constructor(app: PIXI.Application) {
    this.app = app
    setRenderer(app.renderer)
    this.container = new PIXI.Container()
    this.container.scale.set(SCALE)
    this.particleContainer = new PIXI.Container()
    this.app.stage.addChild(this.container)
    this.app.stage.addChild(this.particleContainer)
  }

  init(): void {
    this.generateMap()
    this.renderMap()
  }

  private generateMap(): void {
    this.tiles = []
    for (let y = 0; y < MAP_HEIGHT; y++) {
      this.tiles[y] = []
      for (let x = 0; x < MAP_WIDTH; x++) {
        this.tiles[y][x] = TILE_TYPES.GRASS
      }
    }

    const riverY = Math.floor(MAP_HEIGHT / 2)
    for (let x = 0; x < MAP_WIDTH; x++) {
      const offset = Math.floor(Math.sin(x * 0.3) * 2)
      for (let dy = -2; dy <= 2; dy++) {
        const ty = riverY + dy + offset
        if (ty >= 0 && ty < MAP_HEIGHT) {
          this.tiles[ty][x] = TILE_TYPES.WATER
        }
      }
    }

    const bridgeX = Math.floor(MAP_WIDTH / 2)
    for (let dy = -2; dy <= 2; dy++) {
      const ty = riverY + dy
      if (ty >= 0 && ty < MAP_HEIGHT) {
        this.tiles[ty][bridgeX] = TILE_TYPES.BRIDGE
      }
    }

    const treePositions = [
      [5, 3], [8, 5], [12, 4], [18, 6], [25, 3], [32, 5], [37, 4],
      [3, 22], [7, 24], [15, 23], [22, 25], [28, 22], [35, 24],
      [2, 8], [38, 10], [10, 26], [30, 27],
    ]
    for (const [x, y] of treePositions) {
      if (this.tiles[y] && this.tiles[y][x] === TILE_TYPES.GRASS) {
        this.tiles[y][x] = TILE_TYPES.TREE
      }
    }

    const stonePositions = [
      [4, 12], [10, 10], [16, 14], [24, 11], [30, 13], [36, 11],
      [6, 18], [14, 17], [20, 19], [27, 18], [33, 17],
    ]
    for (const [x, y] of stonePositions) {
      if (this.tiles[y] && this.tiles[y][x] === TILE_TYPES.GRASS) {
        this.tiles[y][x] = TILE_TYPES.STONE
      }
    }
  }

  private renderMap(): void {
    const grassTexture = this.createTileTexture(createGrassTile())
    const waterTexture = this.createTileTexture(createWaterTile())
    const bridgeTexture = this.createTileTexture(createBridgeTile())

    this.tileSprites = []
    this.waterTiles = []

    for (let y = 0; y < MAP_HEIGHT; y++) {
      this.tileSprites[y] = []
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tileType = this.tiles[y][x]
        let sprite: PIXI.Sprite

        switch (tileType) {
          case TILE_TYPES.WATER:
            sprite = new PIXI.Sprite(waterTexture)
            this.waterTiles.push(sprite)
            break
          case TILE_TYPES.BRIDGE:
            sprite = new PIXI.Sprite(bridgeTexture)
            break
          case TILE_TYPES.TREE: {
            sprite = new PIXI.Sprite(grassTexture)
            this.container.addChild(sprite)
            sprite.position.set(x * TILE_SIZE, y * TILE_SIZE)
            const tree = new PIXI.Sprite(this.createTileTexture(createTreeTile(), 32, 32))
            tree.position.set(x * TILE_SIZE - 8, y * TILE_SIZE - 16)
            this.container.addChild(tree)
            this.tileSprites[y][x] = sprite
            continue
          }
          case TILE_TYPES.STONE: {
            sprite = new PIXI.Sprite(grassTexture)
            this.container.addChild(sprite)
            sprite.position.set(x * TILE_SIZE, y * TILE_SIZE)
            const stone = new PIXI.Sprite(this.createTileTexture(createStoneTile()))
            stone.position.set(x * TILE_SIZE, y * TILE_SIZE)
            this.container.addChild(stone)
            this.tileSprites[y][x] = sprite
            continue
          }
          default:
            sprite = new PIXI.Sprite(grassTexture)
        }

        sprite.position.set(x * TILE_SIZE, y * TILE_SIZE)
        this.container.addChild(sprite)
        this.tileSprites[y][x] = sprite
      }
    }
  }

  private createTileTexture(
    graphics: PIXI.Graphics,
    width: number = TILE_SIZE,
    height: number = TILE_SIZE
  ): PIXI.Texture {
    const renderTexture = PIXI.RenderTexture.create({ width, height })
    this.app.renderer.render(graphics, { renderTexture })
    renderTexture.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST
    return renderTexture
  }

  isWaterTile(worldX: number, worldY: number): boolean {
    const tileX = Math.floor(worldX / (TILE_SIZE * SCALE))
    const tileY = Math.floor(worldY / (TILE_SIZE * SCALE))

    if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
      return false
    }

    return this.tiles[tileY][tileX] === TILE_TYPES.WATER
  }

  isWalkable(worldX: number, worldY: number): boolean {
    const tileX = Math.floor(worldX / (TILE_SIZE * SCALE))
    const tileY = Math.floor(worldY / (TILE_SIZE * SCALE))

    if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
      return false
    }

    const tileType = this.tiles[tileY][tileX]
    return tileType === TILE_TYPES.GRASS || tileType === TILE_TYPES.BRIDGE
  }

  getWaterEdgePosition(x: number, y: number): { x: number; y: number } | null {
    const tileX = Math.floor(x / (TILE_SIZE * SCALE))
    const tileY = Math.floor(y / (TILE_SIZE * SCALE))

    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ]

    for (const dir of directions) {
      const checkX = tileX + dir.dx
      const checkY = tileY + dir.dy

      if (
        checkX >= 0 &&
        checkX < MAP_WIDTH &&
        checkY >= 0 &&
        checkY < MAP_HEIGHT
      ) {
        if (this.tiles[checkY][checkX] === TILE_TYPES.WATER) {
          return {
            x: (checkX * TILE_SIZE + TILE_SIZE / 2) * SCALE,
            y: (checkY * TILE_SIZE + TILE_SIZE / 2) * SCALE,
          }
        }
      }
    }

    return null
  }

  private updateWaterAnimation(_delta: number): void {
    const time = Date.now() * 0.002
    for (let i = 0; i < this.waterTiles.length; i++) {
      const tile = this.waterTiles[i]
      const offset = Math.sin(time + i * 0.5) * 0.5
      tile.alpha = 0.85 + offset * 0.15
    }
  }

  private updateRainParticles(delta: number, intensity: number): void {
    const maxParticles = Math.floor(intensity * 100)

    while (this.particles.length < maxParticles) {
      const particle = createRainParticle()
      particle.x = Math.random() * this.app.screen.width
      particle.y = -10
      this.particleContainer.addChild(particle)

      this.particles.push({
        sprite: particle,
        vx: -1 + Math.random() * 0.5,
        vy: 8 + Math.random() * 4,
        life: 1,
        maxLife: 1,
      })
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.sprite.x += p.vx * delta * 60
      p.sprite.y += p.vy * delta * 60
      p.life -= delta * 0.1

      if (p.life <= 0 || p.sprite.y > this.app.screen.height) {
        this.particleContainer.removeChild(p.sprite)
        p.sprite.destroy()
        this.particles.splice(i, 1)
      }
    }
  }

  private updateFireflies(delta: number): void {
    if (this.timePeriod === 'night' || this.timePeriod === 'dusk') {
      const maxFireflies = 30

      while (this.fireflies.length < maxFireflies) {
        const particle = createFireflyParticle()
        particle.x = Math.random() * this.app.screen.width
        particle.y = Math.random() * this.app.screen.height
        this.particleContainer.addChild(particle)

        this.fireflies.push({
          sprite: particle,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 10,
          maxLife: 10,
        })
      }

      for (let i = this.fireflies.length - 1; i >= 0; i--) {
        const p = this.fireflies[i]
        p.sprite.x += p.vx * delta * 30
        p.sprite.y += p.vy * delta * 30
        p.life -= delta

        p.vx += (Math.random() - 0.5) * 0.1
        p.vy += (Math.random() - 0.5) * 0.1
        p.vx = Math.max(-2, Math.min(2, p.vx))
        p.vy = Math.max(-2, Math.min(2, p.vy))

        const flicker = 0.5 + Math.sin(Date.now() * 0.01 + i) * 0.5
        p.sprite.alpha = flicker

        if (p.life <= 0) {
          this.particleContainer.removeChild(p.sprite)
          p.sprite.destroy()
          this.fireflies.splice(i, 1)
        }
      }
    } else {
      for (const p of this.fireflies) {
        this.particleContainer.removeChild(p.sprite)
        p.sprite.destroy()
      }
      this.fireflies = []
    }
  }

  update(delta: number, weather: Weather, timePeriod: TimePeriod): void {
    this.weather = weather
    this.timePeriod = timePeriod

    this.updateWaterAnimation(delta)

    if (weather.type === 'rainy' || weather.type === 'stormy') {
      this.updateRainParticles(delta, weather.intensity)
    } else {
      for (const p of this.particles) {
        this.particleContainer.removeChild(p.sprite)
        p.sprite.destroy()
      }
      this.particles = []
    }

    this.updateFireflies(delta)
  }

  getWidth(): number {
    return MAP_WIDTH * TILE_SIZE * SCALE
  }

  getHeight(): number {
    return MAP_HEIGHT * TILE_SIZE * SCALE
  }

  getContainer(): PIXI.Container {
    return this.container
  }

  destroy(): void {
    for (const row of this.tileSprites) {
      for (const sprite of row) {
        sprite.destroy()
      }
    }
    for (const p of this.particles) {
      p.sprite.destroy()
    }
    for (const p of this.fireflies) {
      p.sprite.destroy()
    }
    this.container.destroy()
    this.particleContainer.destroy()
  }
}
