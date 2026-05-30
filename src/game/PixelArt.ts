import * as PIXI from 'pixi.js'

interface AnimatedSpriteWithFrames extends PIXI.AnimatedSprite {
  frames: { [key: string]: PIXI.Texture[] }
}

const COLORS = {
  grass: 0x2d5a27,
  grassLight: 0x3d7a37,
  water: 0x1a3a5c,
  waterLight: 0x2a5a8c,
  waterHighlight: 0x4a8acc,
  treeTrunk: 0x654321,
  treeTrunkLight: 0x8b5a2b,
  treeFoliage: 0x228b22,
  treeFoliageLight: 0x32cd32,
  bridge: 0x8b4513,
  bridgeLight: 0xa0522d,
  stone: 0x696969,
  stoneLight: 0x808080,
  highlight: 0xf5c842,
  skin: 0xffdbac,
  skinShadow: 0xe0b080,
  eye: 0x000000,
  outline: 0x000000,
  rarityCommon: 0xffffff,
  rarityUncommon: 0x1eff00,
  rarityRare: 0x0070dd,
  rarityEpic: 0xa335ee,
  rarityLegendary: 0xff8000,
  rain: 0x87ceeb,
  firefly: 0xffff00,
  fireflyGlow: 0xffd700,
  coin: 0xf5c842,
  coinBorder: 0xb8860b,
  coinHighlight: 0xfff176,
}

let globalRenderer: PIXI.IRenderer<PIXI.ICanvas> | null = null

export function setRenderer(renderer: PIXI.IRenderer<PIXI.ICanvas>): void {
  globalRenderer = renderer
}

function setNearestScale(texture: PIXI.Texture): void {
  texture.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST
}

function generateTexture(graphics: PIXI.Graphics, width: number, height: number): PIXI.Texture {
  if (!globalRenderer) {
    throw new Error('Renderer not set. Call setRenderer() first.')
  }

  const renderTexture = PIXI.RenderTexture.create({ width, height })
  globalRenderer.render(graphics, { renderTexture })
  setNearestScale(renderTexture)
  return renderTexture
}

export function createGrassTile(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()
  graphics.beginFill(COLORS.grass)
  graphics.drawRect(0, 0, 16, 16)
  graphics.endFill()

  const lightPixels = [
    [2, 3], [5, 1], [8, 5], [11, 2], [14, 7],
    [1, 9], [6, 11], [10, 10], [13, 13], [3, 14],
    [7, 6], [12, 9], [4, 8], [9, 14], [15, 4],
  ]

  graphics.beginFill(COLORS.grassLight)
  for (const [x, y] of lightPixels) {
    graphics.drawRect(x, y, 1, 1)
  }
  graphics.endFill()

  return graphics
}

export function createWaterTile(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()
  graphics.beginFill(COLORS.water)
  graphics.drawRect(0, 0, 16, 16)
  graphics.endFill()

  graphics.beginFill(COLORS.waterLight)
  for (let y = 0; y < 16; y += 3) {
    for (let x = 0; x < 16; x++) {
      if ((x + y) % 4 === 0) {
        graphics.drawRect(x, y, 2, 1)
      }
    }
  }
  graphics.endFill()

  graphics.beginFill(COLORS.waterHighlight)
  for (let y = 1; y < 16; y += 5) {
    for (let x = 2; x < 14; x += 5) {
      graphics.drawRect(x, y, 1, 1)
    }
  }
  graphics.endFill()

  return graphics
}

export function createTreeTile(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()

  graphics.beginFill(COLORS.treeTrunk)
  graphics.drawRect(14, 20, 4, 12)
  graphics.endFill()

  graphics.beginFill(COLORS.treeTrunkLight)
  graphics.drawRect(15, 21, 1, 10)
  graphics.endFill()

  graphics.beginFill(COLORS.treeFoliage)
  graphics.drawRect(8, 4, 16, 18)
  graphics.drawRect(4, 8, 24, 10)
  graphics.drawRect(6, 12, 20, 10)
  graphics.endFill()

  graphics.beginFill(COLORS.treeFoliageLight)
  graphics.drawRect(10, 6, 3, 3)
  graphics.drawRect(18, 8, 2, 2)
  graphics.drawRect(12, 14, 3, 2)
  graphics.drawRect(20, 16, 2, 2)
  graphics.endFill()

  return graphics
}

export function createBridgeTile(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()

  graphics.beginFill(COLORS.water)
  graphics.drawRect(0, 0, 16, 16)
  graphics.endFill()

  graphics.beginFill(COLORS.bridge)
  graphics.drawRect(0, 3, 16, 10)
  graphics.endFill()

  graphics.beginFill(COLORS.bridgeLight)
  for (let x = 1; x < 16; x += 3) {
    graphics.drawRect(x, 4, 1, 8)
  }
  graphics.endFill()

  graphics.beginFill(COLORS.outline)
  graphics.drawRect(0, 2, 16, 1)
  graphics.drawRect(0, 13, 16, 1)
  graphics.endFill()

  return graphics
}

export function createStoneTile(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()

  graphics.beginFill(COLORS.grass)
  graphics.drawRect(0, 0, 16, 16)
  graphics.endFill()

  graphics.beginFill(COLORS.stone)
  graphics.drawRect(2, 3, 12, 11)
  graphics.drawRect(1, 5, 1, 7)
  graphics.drawRect(14, 4, 1, 9)
  graphics.endFill()

  graphics.beginFill(COLORS.stoneLight)
  graphics.drawRect(3, 4, 3, 2)
  graphics.drawRect(8, 6, 2, 2)
  graphics.drawRect(5, 10, 3, 2)
  graphics.endFill()

  return graphics
}

function drawPlayerFrame(
  graphics: PIXI.Graphics,
  color: number,
  direction: string,
  frame: number
): void {
  const isMoving = frame === 1

  graphics.beginFill(COLORS.skin)
  graphics.drawRect(12, 4, 8, 6)
  graphics.endFill()

  graphics.beginFill(COLORS.skinShadow)
  graphics.drawRect(18, 5, 2, 4)
  graphics.endFill()

  graphics.beginFill(COLORS.eye)
  if (direction === 'left') {
    graphics.drawRect(12, 6, 1, 1)
  } else if (direction === 'right') {
    graphics.drawRect(19, 6, 1, 1)
  } else if (direction === 'up') {
    // 向上时不绘制眼睛
  } else {
    graphics.drawRect(14, 6, 1, 1)
    graphics.drawRect(17, 6, 1, 1)
  }
  graphics.endFill()

  graphics.beginFill(color)
  graphics.drawRect(10, 10, 12, 10)
  graphics.endFill()

  graphics.beginFill(COLORS.outline)
  graphics.drawRect(10, 9, 12, 1)
  graphics.endFill()

  graphics.beginFill(COLORS.skin)
  if (direction === 'left') {
    graphics.drawRect(8, 11, 2, 6)
  } else if (direction === 'right') {
    graphics.drawRect(22, 11, 2, 6)
  } else {
    graphics.drawRect(8, 12, 2, 5)
    graphics.drawRect(22, 12, 2, 5)
  }
  graphics.endFill()

  const legOffset = isMoving ? 1 : 0
  graphics.beginFill(COLORS.outline)
  graphics.drawRect(11, 20, 4, 8 + legOffset)
  graphics.drawRect(17, 20, 4, 8 - legOffset)
  graphics.endFill()
}

export function createPlayerSprite(color: number): PIXI.Container {
  const container = new PIXI.Container()
  const frames: { [key: string]: PIXI.Texture[] } = {
    up: [],
    down: [],
    left: [],
    right: [],
  }

  const directions = ['up', 'down', 'left', 'right']
  for (const direction of directions) {
    for (let frame = 0; frame < 2; frame++) {
      const graphics = new PIXI.Graphics()
      drawPlayerFrame(graphics, color, direction, frame)
      const texture = generateTexture(graphics, 32, 32)
      frames[direction].push(texture)
    }
  }

  const sprite = new PIXI.AnimatedSprite(frames.down)
  sprite.anchor.set(0.5, 0.75)
  sprite.scale.set(2)
  sprite.animationSpeed = 0.15

  ;(sprite as AnimatedSpriteWithFrames).frames = frames
  container.addChild(sprite)

  return container
}

export function createFishingRodSprite(): PIXI.Container {
  const container = new PIXI.Container()

  const graphics = new PIXI.Graphics()

  const rod = new PIXI.Graphics()
  rod.beginFill(COLORS.treeTrunk)
  rod.drawRect(8, 8, 2, 24)
  rod.endFill()

  rod.beginFill(COLORS.treeTrunkLight)
  rod.drawRect(8, 8, 1, 24)
  rod.endFill()

  const line = new PIXI.Graphics()
  line.lineStyle(1, COLORS.outline)
  line.moveTo(9, 8)
  line.lineTo(9, 28)
  line.endFill()

  rod.rotation = -0.5
  rod.position.set(8, -8)
  line.rotation = -0.5
  line.position.set(8, -8)

  graphics.addChild(rod)
  graphics.addChild(line)

  const texture = generateTexture(graphics, 32, 40)
  const sprite = new PIXI.Sprite(texture)
  sprite.anchor.set(0.5, 1)

  container.addChild(sprite)
  return container
}

export function createFloatSprite(): PIXI.Container {
  const container = new PIXI.Container()

  const float = new PIXI.Graphics()
  float.beginFill(COLORS.highlight)
  float.drawCircle(4, 4, 4)
  float.endFill()

  float.beginFill(COLORS.outline)
  float.drawCircle(4, 4, 5)
  float.endFill()

  float.beginFill(0xff0000)
  float.drawRect(3, 0, 2, 3)
  float.endFill()

  const texture = generateTexture(float, 10, 10)
  const sprite = new PIXI.Sprite(texture)
  sprite.anchor.set(0.5)

  container.addChild(sprite)
  return container
}

function getRarityColor(rarity: string): number {
  switch (rarity) {
    case 'common': return COLORS.rarityCommon
    case 'uncommon': return COLORS.rarityUncommon
    case 'rare': return COLORS.rarityRare
    case 'epic': return COLORS.rarityEpic
    case 'legendary': return COLORS.rarityLegendary
    default: return COLORS.rarityCommon
  }
}

export function createFishSprite(fishType: string, rarity: string): PIXI.Container {
  const container = new PIXI.Container()
  const rarityColor = getRarityColor(rarity)

  const fish = new PIXI.Graphics()
  fish.beginFill(0x4a90d9)
  fish.drawEllipse(12, 8, 10, 6)
  fish.endFill()

  fish.beginFill(0x2a70b9)
  fish.moveTo(22, 8)
  fish.lineTo(28, 2)
  fish.lineTo(28, 14)
  fish.lineTo(22, 8)
  fish.closePath()
  fish.endFill()

  fish.beginFill(0xffffff)
  fish.drawCircle(8, 6, 2)
  fish.endFill()

  fish.beginFill(COLORS.eye)
  fish.drawCircle(8, 6, 1)
  fish.endFill()

  fish.beginFill(0x6ab0f9)
  fish.drawRect(6, 10, 8, 1)
  fish.endFill()

  const texture = generateTexture(fish, 30, 16)
  const sprite = new PIXI.Sprite(texture)
  sprite.anchor.set(0.5)

  container.addChild(sprite)

  if (rarity !== 'common') {
    const glow = new PIXI.Graphics()
    glow.beginFill(rarityColor, 0.3)
    glow.drawCircle(15, 8, 16)
    glow.endFill()

    const glowTexture = generateTexture(glow, 32, 32)
    const glowSprite = new PIXI.Sprite(glowTexture)
    glowSprite.anchor.set(0.5)
    container.addChildAt(glowSprite, 0)
  }

  return container
}

export function createRainParticle(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()
  graphics.beginFill(COLORS.rain, 0.7)
  graphics.drawRect(0, 0, 1, 4)
  graphics.endFill()
  return graphics
}

export function createFireflyParticle(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()
  graphics.beginFill(COLORS.firefly, 0.9)
  graphics.drawCircle(2, 2, 2)
  graphics.endFill()

  graphics.beginFill(COLORS.fireflyGlow, 0.4)
  graphics.drawCircle(2, 2, 4)
  graphics.endFill()

  return graphics
}

export function createCoinParticle(): PIXI.Graphics {
  const graphics = new PIXI.Graphics()

  graphics.beginFill(COLORS.coinBorder)
  graphics.drawRect(0, 0, 8, 8)
  graphics.endFill()

  graphics.beginFill(COLORS.coin)
  graphics.drawRect(1, 1, 6, 6)
  graphics.endFill()

  graphics.beginFill(COLORS.coinHighlight)
  graphics.drawRect(3, 3, 2, 2)
  graphics.endFill()

  return graphics
}
