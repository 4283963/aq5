import * as PIXI from 'pixi.js'
import type { Player, Fish, Direction } from '../types/game'
import { createPlayerSprite, createFishingRodSprite, createFishSprite } from './PixelArt'

interface AnimatedSpriteWithFrames extends PIXI.AnimatedSprite {
  frames: { [key: string]: PIXI.Texture[] }
}

function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16)
}

export class OtherPlayer {
  public sprite: PIXI.Container
  private animatedSprite: PIXI.AnimatedSprite | null = null
  private fishingRod: PIXI.Container | null = null
  private playerData: Player
  private isAnimating: boolean = false

  constructor(playerData: Player) {
    this.playerData = playerData
    this.sprite = new PIXI.Container()
    this.init()
  }

  private init(): void {
    const color = hexToNumber(this.playerData.color || '#ff6b6b')
    const playerSprite = createPlayerSprite(color)
    this.sprite.addChild(playerSprite)

    this.animatedSprite = playerSprite.children[0] as PIXI.AnimatedSprite

    this.fishingRod = createFishingRodSprite()
    this.fishingRod.visible = false
    this.sprite.addChild(this.fishingRod)

    this.sprite.position.set(this.playerData.x, this.playerData.y)
    this.updateDirection(this.playerData.direction)
    this.updateFishingState(this.playerData.isFishing)
  }

  private updateDirection(direction: Direction): void {
    if (!this.animatedSprite) return

    const frames = (this.animatedSprite as AnimatedSpriteWithFrames).frames
    if (!frames) return

    const directionFrames = frames[direction]
    if (directionFrames && this.animatedSprite.textures !== directionFrames) {
      this.animatedSprite.textures = directionFrames
    }

    if (this.animatedSprite.playing) {
      this.animatedSprite.stop()
      this.animatedSprite.gotoAndStop(0)
    }
  }

  private updateFishingState(isFishing: boolean): void {
    if (!this.fishingRod) return

    this.fishingRod.visible = isFishing

    if (isFishing) {
      const direction = this.playerData.direction
      switch (direction) {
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

  update(data: Partial<Player>): void {
    if (data.x !== undefined) {
      this.playerData.x = data.x
    }
    if (data.y !== undefined) {
      this.playerData.y = data.y
    }
    if (data.direction !== undefined) {
      this.playerData.direction = data.direction
      this.updateDirection(data.direction)
    }
    if (data.isFishing !== undefined) {
      this.playerData.isFishing = data.isFishing
      this.updateFishingState(data.isFishing)
    }
    if (data.nickname !== undefined) {
      this.playerData.nickname = data.nickname
    }
    if (data.color !== undefined) {
      this.playerData.color = data.color
    }

    if (!this.isAnimating) {
      this.sprite.position.set(this.playerData.x, this.playerData.y)
    }
  }

  playFishingAnimation(): void {
    if (!this.fishingRod || this.isAnimating) return

    this.isAnimating = true
    const originalRotation = this.fishingRod.rotation
    const originalX = this.fishingRod.position.x
    const originalY = this.fishingRod.position.y

    let startTime = Date.now()
    const duration = 500

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      const easeOut = 1 - Math.pow(1 - progress, 3)
      this.fishingRod!.rotation = originalRotation + easeOut * 0.5

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        startTime = Date.now()
        const animateBack = () => {
          const elapsed = Date.now() - startTime
          const progress = Math.min(elapsed / duration, 1)
          const easeIn = Math.pow(progress, 3)
          this.fishingRod!.rotation = originalRotation + 0.5 - easeIn * 0.5

          if (progress < 1) {
            requestAnimationFrame(animateBack)
          } else {
            this.fishingRod!.rotation = originalRotation
            this.fishingRod!.position.set(originalX, originalY)
            this.isAnimating = false
          }
        }
        requestAnimationFrame(animateBack)
      }
    }

    requestAnimationFrame(animate)
  }

  playCatchAnimation(fish: Fish, onComplete: () => void): void {
    if (this.isAnimating) {
      onComplete()
      return
    }

    this.isAnimating = true

    const fishSprite = createFishSprite(fish.name, fish.rarity)
    fishSprite.position.set(0, -20)
    fishSprite.scale.set(0)
    this.sprite.addChild(fishSprite)

    let startTime = Date.now()
    const duration = 1000

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      const scale = Math.min(progress * 2, 1)
      fishSprite.scale.set(scale)
      fishSprite.position.y = -20 - progress * 40
      fishSprite.rotation = Math.sin(progress * Math.PI * 4) * 0.3

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        startTime = Date.now()
        const fadeOut = () => {
          const elapsed = Date.now() - startTime
          const progress = Math.min(elapsed / 500, 1)
          fishSprite.alpha = 1 - progress
          fishSprite.position.y += progress * 2

          if (progress < 1) {
            requestAnimationFrame(fadeOut)
          } else {
            this.sprite.removeChild(fishSprite)
            fishSprite.destroy()
            this.isAnimating = false
            onComplete()
          }
        }
        requestAnimationFrame(fadeOut)
      }
    }

    requestAnimationFrame(animate)
  }

  destroy(): void {
    this.sprite.destroy()
  }
}
