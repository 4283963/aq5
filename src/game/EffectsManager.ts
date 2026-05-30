import * as PIXI from 'pixi.js'
import type { Fish, Weather, TimePeriod } from '../types/game'
import { createFloatSprite, createFishSprite, createRainParticle, createFireflyParticle, createCoinParticle } from './PixelArt'

const COLORS = {
  highlight: 0xf5c842,
  success: 0x00ff00,
  fail: 0xff0000,
  water: 0x1a3a5c,
}

interface Particle {
  sprite: PIXI.Graphics
  vx: number
  vy: number
  life: number
  maxLife: number
  rotationSpeed?: number
}

export class EffectsManager {
  private app: PIXI.Application
  private container: PIXI.Container
  private floatSprite: PIXI.Container | null = null
  private rainParticles: Particle[] = []
  private fireflyParticles: Particle[] = []
  private coinParticles: Particle[] = []
  private weather: Weather = { type: 'sunny', intensity: 0 }
  private timePeriod: TimePeriod = 'day'
  private nightOverlay: PIXI.Graphics | null = null
  private fishRushActive = false
  private fishRushOverlay: PIXI.Graphics | null = null
  private fishRushTimer = 0
  private activeEffects: PIXI.Container[] = []

  constructor(app: PIXI.Application) {
    this.app = app
    this.container = new PIXI.Container()
    this.app.stage.addChild(this.container)
    this.initNightOverlay()
    this.initFishRushOverlay()
  }

  private initNightOverlay(): void {
    this.nightOverlay = new PIXI.Graphics()
    this.nightOverlay.beginFill(0x000033, 0)
    this.nightOverlay.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
    this.nightOverlay.endFill()
    this.app.stage.addChild(this.nightOverlay)
  }

  private initFishRushOverlay(): void {
    this.fishRushOverlay = new PIXI.Graphics()
    this.fishRushOverlay.beginFill(0xf5c842, 0)
    this.fishRushOverlay.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
    this.fishRushOverlay.endFill()
    this.app.stage.addChild(this.fishRushOverlay)
  }

  startFishRush(): void {
    this.fishRushActive = true
    if (this.fishRushOverlay) {
      const animate = () => {
        if (!this.fishRushOverlay || !this.fishRushActive) return
        const diff = 0.15 - this.fishRushOverlay.alpha
        if (Math.abs(diff) > 0.001) {
          this.fishRushOverlay.alpha += diff * 0.05
          requestAnimationFrame(animate)
        }
      }
      requestAnimationFrame(animate)
    }
  }

  endFishRush(): void {
    this.fishRushActive = false
    if (this.fishRushOverlay) {
      const animate = () => {
        if (!this.fishRushOverlay || this.fishRushActive) return
        const diff = 0 - this.fishRushOverlay.alpha
        if (Math.abs(diff) > 0.001) {
          this.fishRushOverlay.alpha += diff * 0.05
          requestAnimationFrame(animate)
        }
      }
      requestAnimationFrame(animate)
    }
  }

  showFishingStart(x: number, y: number): void {
    const effectContainer = new PIXI.Container()
    effectContainer.position.set(x, y)

    const particles: PIXI.Graphics[] = []
    for (let i = 0; i < 8; i++) {
      const particle = new PIXI.Graphics()
      particle.beginFill(COLORS.water)
      particle.drawCircle(0, 0, 2)
      particle.endFill()

      const angle = (i / 8) * Math.PI * 2
      particle.position.set(
        Math.cos(angle) * 5,
        Math.sin(angle) * 5
      )
      particles.push(particle)
      effectContainer.addChild(particle)
    }

    const rod = new PIXI.Graphics()
    rod.beginFill(0x8b4513)
    rod.drawRect(-1, -20, 2, 20)
    rod.endFill()
    rod.rotation = -0.3
    effectContainer.addChild(rod)

    this.container.addChild(effectContainer)
    this.activeEffects.push(effectContainer)

    let progress = 0
    const animate = () => {
      progress += 0.05
      const scale = 1 + progress * 0.5
      const alpha = 1 - progress

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i]
        const angle = (i / 8) * Math.PI * 2
        particle.position.set(
          Math.cos(angle) * (5 + progress * 20),
          Math.sin(angle) * (5 + progress * 20) - progress * 10
        )
        particle.scale.set(scale)
        particle.alpha = alpha
      }

      rod.rotation = -0.3 + progress * 0.8
      rod.alpha = alpha

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        this.container.removeChild(effectContainer)
        effectContainer.destroy()
        const idx = this.activeEffects.indexOf(effectContainer)
        if (idx > -1) this.activeEffects.splice(idx, 1)
      }
    }

    requestAnimationFrame(animate)
  }

  showFloat(x: number, y: number): void {
    this.removeFloat()

    this.floatSprite = createFloatSprite()
    this.floatSprite.position.set(x, y)
    this.container.addChild(this.floatSprite)

    let time = 0
    const bobFloat = () => {
      if (!this.floatSprite) return
      time += 0.1
      this.floatSprite.position.y = y + Math.sin(time) * 3
      this.floatSprite.alpha = 0.8 + Math.sin(time * 2) * 0.2

      if (this.floatSprite.parent) {
        requestAnimationFrame(bobFloat)
      }
    }
    requestAnimationFrame(bobFloat)
  }

  removeFloat(): void {
    if (this.floatSprite) {
      this.container.removeChild(this.floatSprite)
      this.floatSprite.destroy()
      this.floatSprite = null
    }
  }

  showCatchSuccess(fish: Fish, x: number, y: number, onComplete: () => void): void {
    const effectContainer = new PIXI.Container()
    effectContainer.position.set(x, y)

    const fishSprite = createFishSprite(fish.name, fish.rarity)
    fishSprite.position.set(0, 0)
    fishSprite.scale.set(0)
    effectContainer.addChild(fishSprite)

    const text = new PIXI.Text(fish.name, {
      fontFamily: 'monospace',
      fontSize: 16,
      fill: COLORS.highlight,
      align: 'center',
    })
    text.anchor.set(0.5)
    text.position.set(0, -60)
    text.alpha = 0
    effectContainer.addChild(text)

    const stars: PIXI.Graphics[] = []
    for (let i = 0; i < 12; i++) {
      const star = new PIXI.Graphics()
      star.beginFill(COLORS.highlight)
      star.drawCircle(0, 0, 2)
      star.endFill()
      star.alpha = 0
      stars.push(star)
      effectContainer.addChild(star)
    }

    this.container.addChild(effectContainer)
    this.activeEffects.push(effectContainer)

    let progress = 0
    const animate = () => {
      progress += 0.03

      const fishScale = Math.min(progress * 2, 1)
      fishSprite.scale.set(fishScale)
      fishSprite.position.y = -progress * 40
      fishSprite.rotation = Math.sin(progress * Math.PI * 6) * 0.2

      text.alpha = Math.min(progress * 2, 1)
      text.position.y = -60 - progress * 20

      for (let i = 0; i < stars.length; i++) {
        const starProgress = Math.max(0, (progress - 0.3) * 1.5)
        const angle = (i / 12) * Math.PI * 2 + progress * 2
        const distance = starProgress * 50
        stars[i].position.set(
          Math.cos(angle) * distance,
          Math.sin(angle) * distance - progress * 30
        )
        stars[i].alpha = Math.min(starProgress * 2, 1) * (1 - Math.max(0, (progress - 0.6) * 2.5))
        stars[i].scale.set(1 + starProgress * 0.5)
      }

      if (progress < 1.5) {
        requestAnimationFrame(animate)
      } else {
        this.container.removeChild(effectContainer)
        effectContainer.destroy()
        const idx = this.activeEffects.indexOf(effectContainer)
        if (idx > -1) this.activeEffects.splice(idx, 1)
        onComplete()
      }
    }

    requestAnimationFrame(animate)
  }

  showCatchFail(x: number, y: number): void {
    const effectContainer = new PIXI.Container()
    effectContainer.position.set(x, y)

    const text = new PIXI.Text('未上钩...', {
      fontFamily: 'monospace',
      fontSize: 14,
      fill: COLORS.fail,
      align: 'center',
    })
    text.anchor.set(0.5)
    text.alpha = 0
    effectContainer.addChild(text)

    const bubbles: PIXI.Graphics[] = []
    for (let i = 0; i < 6; i++) {
      const bubble = new PIXI.Graphics()
      bubble.beginFill(COLORS.water, 0.6)
      bubble.drawCircle(0, 0, 3 + Math.random() * 3)
      bubble.endFill()
      bubble.alpha = 0
      bubbles.push(bubble)
      effectContainer.addChild(bubble)
    }

    this.container.addChild(effectContainer)
    this.activeEffects.push(effectContainer)

    let progress = 0
    const animate = () => {
      progress += 0.04

      text.alpha = Math.min(progress * 2, 1) * (1 - Math.max(0, (progress - 0.5) * 2))
      text.position.y = -progress * 30

      for (let i = 0; i < bubbles.length; i++) {
        const bubbleProgress = Math.max(0, progress - i * 0.1)
        bubbles[i].position.set(
          (i - 2.5) * 10 + Math.sin(progress * 3 + i) * 5,
          -bubbleProgress * 40
        )
        bubbles[i].alpha = Math.min(bubbleProgress * 3, 1) * (1 - Math.max(0, (bubbleProgress - 0.5) * 2))
      }

      if (progress < 1.2) {
        requestAnimationFrame(animate)
      } else {
        this.container.removeChild(effectContainer)
        effectContainer.destroy()
        const idx = this.activeEffects.indexOf(effectContainer)
        if (idx > -1) this.activeEffects.splice(idx, 1)
      }
    }

    requestAnimationFrame(animate)
  }

  updateWeather(weather: Weather): void {
    this.weather = weather
  }

  updateTimePeriod(period: TimePeriod): void {
    this.timePeriod = period
    this.updateNightOverlay()
  }

  private updateNightOverlay(): void {
    if (!this.nightOverlay) return

    let targetAlpha = 0
    switch (this.timePeriod) {
      case 'dawn':
        targetAlpha = 0.15
        break
      case 'day':
        targetAlpha = 0
        break
      case 'dusk':
        targetAlpha = 0.25
        break
      case 'night':
        targetAlpha = 0.5
        break
    }

    const animate = () => {
      if (!this.nightOverlay) return
      const diff = targetAlpha - this.nightOverlay.alpha
      if (Math.abs(diff) > 0.001) {
        this.nightOverlay.alpha += diff * 0.02
        requestAnimationFrame(animate)
      }
    }
    requestAnimationFrame(animate)
  }

  private updateRainParticles(delta: number): void {
    if (this.weather.type !== 'rainy' && this.weather.type !== 'stormy') {
      for (const p of this.rainParticles) {
        this.container.removeChild(p.sprite)
        p.sprite.destroy()
      }
      this.rainParticles = []
      return
    }

    const maxParticles = Math.floor(this.weather.intensity * 150)
    const stormMultiplier = this.weather.type === 'stormy' ? 1.5 : 1

    while (this.rainParticles.length < maxParticles * stormMultiplier) {
      const particle = createRainParticle()
      particle.x = Math.random() * this.app.screen.width
      particle.y = -10
      this.container.addChild(particle)

      this.rainParticles.push({
        sprite: particle,
        vx: -2 + Math.random() * 1,
        vy: 10 + Math.random() * 6,
        life: 1,
        maxLife: 1,
      })
    }

    for (let i = this.rainParticles.length - 1; i >= 0; i--) {
      const p = this.rainParticles[i]
      p.sprite.x += p.vx * delta * 60
      p.sprite.y += p.vy * delta * 60
      p.life -= delta * 0.08

      if (p.life <= 0 || p.sprite.y > this.app.screen.height) {
        this.container.removeChild(p.sprite)
        p.sprite.destroy()
        this.rainParticles.splice(i, 1)
      }
    }
  }

  private updateFireflies(delta: number): void {
    if (this.timePeriod !== 'night' && this.timePeriod !== 'dusk') {
      for (const p of this.fireflyParticles) {
        this.container.removeChild(p.sprite)
        p.sprite.destroy()
      }
      this.fireflyParticles = []
      return
    }

    const maxFireflies = this.timePeriod === 'night' ? 40 : 20

    while (this.fireflyParticles.length < maxFireflies) {
      const particle = createFireflyParticle()
      particle.x = Math.random() * this.app.screen.width
      particle.y = Math.random() * this.app.screen.height
      this.container.addChild(particle)

      this.fireflyParticles.push({
        sprite: particle,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 15 + Math.random() * 10,
        maxLife: 25,
      })
    }

    for (let i = this.fireflyParticles.length - 1; i >= 0; i--) {
      const p = this.fireflyParticles[i]
      p.sprite.x += p.vx * delta * 25
      p.sprite.y += p.vy * delta * 25
      p.life -= delta

      p.vx += (Math.random() - 0.5) * 0.15
      p.vy += (Math.random() - 0.5) * 0.15
      p.vx = Math.max(-2.5, Math.min(2.5, p.vx))
      p.vy = Math.max(-2.5, Math.min(2.5, p.vy))

      const flicker = 0.4 + Math.sin(Date.now() * 0.008 + i * 0.5) * 0.6
      p.sprite.alpha = flicker

      if (p.life <= 0) {
        this.container.removeChild(p.sprite)
        p.sprite.destroy()
        this.fireflyParticles.splice(i, 1)
      }
    }
  }

  private updateCoinParticles(delta: number): void {
    if (!this.fishRushActive) {
      for (const p of this.coinParticles) {
        this.container.removeChild(p.sprite)
        p.sprite.destroy()
      }
      this.coinParticles = []
      return
    }

    this.fishRushTimer += delta
    if (this.fishRushTimer >= 0.1) {
      this.fishRushTimer = 0
      const particle = createCoinParticle()
      particle.x = Math.random() * this.app.screen.width
      particle.y = -10
      particle.pivot.set(4, 4)
      this.container.addChild(particle)

      this.coinParticles.push({
        sprite: particle,
        vx: -20 + Math.random() * 40,
        vy: 50 + Math.random() * 50,
        life: 1,
        maxLife: 1,
        rotationSpeed: 0.02 + Math.random() * 0.03,
      })
    }

    for (let i = this.coinParticles.length - 1; i >= 0; i--) {
      const p = this.coinParticles[i]
      p.sprite.x += p.vx * delta
      p.sprite.y += p.vy * delta
      p.life -= delta * 0.3
      p.sprite.alpha = p.life

      if (p.rotationSpeed) {
        p.sprite.rotation += p.rotationSpeed
      }

      if (p.life <= 0 || p.sprite.y > this.app.screen.height) {
        this.container.removeChild(p.sprite)
        p.sprite.destroy()
        this.coinParticles.splice(i, 1)
      }
    }
  }

  update(delta: number): void {
    this.updateRainParticles(delta)
    this.updateFireflies(delta)
    this.updateCoinParticles(delta)
  }

  destroy(): void {
    this.removeFloat()

    for (const effect of this.activeEffects) {
      effect.destroy()
    }
    this.activeEffects = []

    for (const p of this.rainParticles) {
      p.sprite.destroy()
    }
    this.rainParticles = []

    for (const p of this.fireflyParticles) {
      p.sprite.destroy()
    }
    this.fireflyParticles = []

    for (const p of this.coinParticles) {
      p.sprite.destroy()
    }
    this.coinParticles = []

    if (this.nightOverlay) {
      this.nightOverlay.destroy()
      this.nightOverlay = null
    }

    if (this.fishRushOverlay) {
      this.fishRushOverlay.destroy()
      this.fishRushOverlay = null
    }

    this.container.destroy()
  }
}
