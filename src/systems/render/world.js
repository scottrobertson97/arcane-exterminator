import { WORLD_HEIGHT, WORLD_WIDTH } from '../../config/constants.js'
import { courtyard, maps, fx, scenery, sheets } from '../../core/assets.js'
import { ctx } from '../../core/dom.js'
import { state, zoomState } from '../../state/gameState.js'
import { drawSprite } from './sprite.js'

// Mirror these landmarks across the courtyard axes. They sit below all actors.
const landmarks = [
  ['brazier', 264, 62, 44],
  ['ivy', 280, 78, 36],
  ['arch', 65, 565, 58],
  ['ivy', 95, 583, 42],
  ['candles', 168, 171, 26],
  ['ivy', 459, 363, 56],
  ['candles', 486, 367, 30],
  ['arch', 1148, 425, 72],
  ['brazier', 804, 752, 48],
  ['ivy', 827, 768, 46],
]

function drawLandmark(name, x, y, size, flip, phase) {
  const lit = name === 'brazier' || name === 'candles'
  ctx.globalAlpha = lit ? 0.85 : 0.7
  const sheet = name === 'brazier' ? sheets.brazier : null
  const frame = Math.floor(phase) % 8
  drawSprite(scenery[name], x, y, size, 0, flip, sheet, frame)
  if (!lit) return

  const radius = size * 1.3
  const flameY = y - size * 0.24
  const glow = ctx.createRadialGradient(x, flameY, 0, x, flameY, radius)
  glow.addColorStop(0, '#ffb739ac')
  glow.addColorStop(0.4, '#ff7b2633')
  glow.addColorStop(1, '#ff571000')
  ctx.globalAlpha = 0.8 + 0.12 * Math.sin(phase)
  ctx.fillStyle = glow
  ctx.fillRect(x - radius, flameY - radius, radius * 2, radius * 2)
}

export function drawWorldBackground(cam) {
  const { viewWidth, viewHeight } = zoomState
  ctx.fillStyle = '#11162a'
  ctx.fillRect(0, 0, viewWidth, viewHeight)
  const map = maps[state.run.stage.id] || courtyard
  if (map.naturalWidth) {
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(map, -cam.x, -cam.y, WORLD_WIDTH, WORLD_HEIGHT)
    ctx.imageSmoothingEnabled = true
  }

  ctx.save()
  if (map !== courtyard) {
    ctx.fillStyle = '#070c2442'
    ctx.fillRect(0, 0, viewWidth, viewHeight)
  }
  for (const [name, dx, dy, size] of (map === courtyard ? landmarks : [])) {
    for (const signX of [-1, 1]) {
      const x = WORLD_WIDTH / 2 + signX * dx - cam.x
      if (x < -size * 2 || x > viewWidth + size * 2) continue
      for (const signY of [-1, 1]) {
        const y = WORLD_HEIGHT / 2 + signY * dy - cam.y
        if (y < -size * 2 || y > viewHeight + size * 2) continue
        const phase = state.elapsed * 11 + dx + dy + signX + 2 * signY
        drawLandmark(name, x, y, size, signX > 0, phase)
      }
    }
  }

  // Sparse drifting motes anchored to the map. No simulation RNG or timers.
  for (let i = 0; i < 120; i++) {
    const phase = state.elapsed * 0.7 + i * 17
    const x = (i * 367) % WORLD_WIDTH + Math.sin(phase) * 9 - cam.x
    const y = (i * 613) % WORLD_HEIGHT + Math.cos(phase * 0.6) * 12 - cam.y
    if (x < -4 || x > viewWidth + 4 || y < -4 || y > viewHeight + 4) continue
    ctx.globalAlpha = 0.18 + 0.15 * Math.sin(phase * 2)
    drawSprite(state.run.stage.id === 'ice' ? fx.gem : fx.star, x, y, 5)
  }
  ctx.restore()
}
