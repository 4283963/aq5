import * as PIXI from 'pixi.js'
import type { Direction } from '../types/game'
import { GameMap } from './GameMap'
import { createPlayerSprite, createFishingRodSprite } from './PixelArt'

interface AnimatedSpriteWithFrames extends PIXI.AnimatedSprite {
  frames: { [key: string]: PIXI.Texture[] }
}

const MOVE_SPEED = 120

interface Keys {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
}

export class PlayerController {
  private app: PIXI.Application
  private map: GameMap
  private sprite: PIXI.Container
  private animatedSprite: PIXI.AnimatedSprite | null = null
  private fishingRod: PIXI.Container | null = null
  private x: number = 0
  private y: number = 0
  private direction: Direction = 'down'
  private isMoving: boolean = false
  private keys: Keys = {
    up: false,
    down: false,
    left: false,
    right: false,
  }
  public isFishing: boolean = false
  public onPositionChange: (x: number, y: number, direction: Direction) => void = () => {}

  constructor(app: PIXI.Application, map: GameMap) {
    this.app = app
    this.map = map
    this.sprite = new PIXI.Container()
  }

  init(): void {
    const playerSprite = createPlayerSprite(0xff6b6b)
    this.sprite.addChild(playerSprite)

    this.animatedSprite = playerSprite.children[0] as PIXI.AnimatedSprite

    this.fishingRod = createFishingRodSprite()
    this.fishingRod.visible = false
    this.sprite.addChild(this.fishingRod)

    const centerX = this.map.getWidth() / 2
    const centerY = this.map.getHeight() / 2 - 64
    this.x = centerX
    this.y = centerY
    this.sprite.position.set(this.x, this.y)

    this.app.stage.addChild(this.sprite)
    this.setupKeyboardControls()
  }

  private setupKeyboardControls(): void {
    window.addEventListener('keydown', this.handleKeyDown.bind(this))
    window.addEventListener('keyup', this.handleKeyUp.bind(this))
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.isFishing) return

    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        this.keys.up = true
        break
      case 's':
      case 'arrowdown':
        this.keys.down = true
        break
      case 'a':
      case 'arrowleft':
        this.keys.left = true
        break
      case 'd':
      case 'arrowright':
        this.keys.right = true
        break
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        this.keys.up = false
        break
      case 's':
      case 'arrowdown':
        this.keys.down = false
        break
      case 'a':
      case 'arrowleft':
        this.keys.left = false
        break
      case 'd':
      case 'arrowright':
        this.keys.right = false
        break
    }
  }

  private updateDirection(): void {
    if (this.keys.up) {
      this.direction = 'up'
    } else if (this.keys.down) {
      this.direction = 'down'
    } else if (this.keys.left) {
      this.direction = 'left'
    } else if (this.keys.right) {
      this.direction = 'right'
    }
  }

  private updateAnimation(): void {
    if (!this.animatedSprite) return

    const frames = (this.animatedSprite as AnimatedSpriteWithFrames).frames
    if (!frames) return

    const directionFrames = frames[this.direction]
    if (directionFrames && this.animatedSprite.textures !== directionFrames) {
      this.animatedSprite.textures = directionFrames
    }

    if (this.isMoving && !this.animatedSprite.playing) {
      this.animatedSprite.play()
    } else if (!this.isMoving && this.animatedSprite.playing) {
      this.animatedSprite.stop()
      this.animatedSprite.gotoAndStop(0)
    }
  }

  private updateFishingRod(): void {
    if (!this.fishingRod) return

    this.fishingRod.visible = this.isFishing

    if (this.isFishing) {
      switch (this.direction) {
        case 'up':
          this.fishingRod.position.set(-8, -16)
          this.fishingRod.rotation = Math.PI
          break
        case 'down':
          this.fishingRod.position.set(8, 16)
          this.fishingRod.rotation = 0
          break
        case 'left':
          this.fishingRod.position.set(-16, -8)
          this.fishingRod.rotation = Math.PI / 2
          break
        case 'right':
          this.fishingRod.position.set(16, -8)
          this.fishingRod.rotation = -Math.PI / 2
          break
      }
    }
  }

  update(delta: number): void {
    if (this.isFishing) {
      this.isMoving = false
      this.updateAnimation()
      return
    }

    let dx = 0
    let dy = 0

    if (this.keys.up) dy -= 1
    if (this.keys.down) dy += 1
    if (this.keys.left) dx -= 1
    if (this.keys.right) dx += 1

    if (dx !== 0 && dy !== 0) {
      const magnitude = Math.sqrt(dx * dx + dy * dy)
      dx /= magnitude
      dy /= magnitude
    }

    this.isMoving = dx !== 0 || dy !== 0

    if (this.isMoving) {
      this.updateDirection()

      const newX = this.x + dx * MOVE_SPEED * delta
      const newY = this.y + dy * MOVE_SPEED * delta

      const mapWidth = this.map.getWidth()
      const mapHeight = this.map.getHeight()

      const clampedX = Math.max(16, Math.min(mapWidth - 16, newX))
      const clampedY = Math.max(16, Math.min(mapHeight - 16, newY))

      if (this.map.isWalkable(clampedX, this.y)) {
        this.x = clampedX
      }
      if (this.map.isWalkable(this.x, clampedY)) {
        this.y = clampedY
      }

      this.sprite.position.set(this.x, this.y)
      this.onPositionChange(this.x, this.y, this.direction)
    }

    this.updateAnimation()
    this.updateFishingRod()
  }

  startFishing(): boolean {
    if (this.isFishing) return false

    const waterEdge = this.map.getWaterEdgePosition(this.x, this.y)
    if (!waterEdge) return false

    this.isFishing = true
    this.keys = { up: false, down: false, left: false, right: false }
    this.updateAnimation()
    this.updateFishingRod()

    return true
  }

  stopFishing(): void {
    this.isFishing = false
    this.updateFishingRod()
  }

  getPosition(): { x: number; y: number } {
    return { x: this.x, y: this.y }
  }

  getDirection(): Direction {
    return this.direction
  }

  getSprite(): PIXI.Container {
    return this.sprite
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this))
    window.removeEventListener('keyup', this.handleKeyUp.bind(this))
    this.sprite.destroy()
  }
}
