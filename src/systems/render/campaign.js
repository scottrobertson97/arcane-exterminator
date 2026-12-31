import { reducedMotion } from './frame.js'
import { drawStream } from './weaponEffects.js'
import { drawSweep } from './sweep.js'
import { ctx } from '../../core/dom.js'
import { fx, icons } from '../../core/assets.js'
import { entities, player, state } from '../../state/gameState.js'
import { satellite } from '../combat/arsenal.js'
import { disc, drawSprite, ring } from './sprite.js'

const hazardColors = {
  roots: '#b6ed4e', poison: '#7eff78', gravity: '#e599ff', gate: '#4affe9',
  hail: '#80faff', blink: '#ec7eff', ring: '#ff4f95',
}

function fallingStrike(h, x, y) {
  if (h.delay > 0.48 || reducedMotion.matches) return
  const ice = h.type === 'hail'
  const t = 1 - h.delay / 0.48
  const aim = ice ? 1.42 : 1.91
  const height = 155 * (1 - t * t)
  const px = x - Math.cos(aim) * height
  const py = y - Math.sin(aim) * height
  const r = ice ? 9 : h.type === 'meteor' ? 17 : 12
  const length = r * 5
  ctx.save()
  ctx.globalAlpha = Math.min(1, t * 5)
  drawStream(ice ? 'ice' : 'fire', t, px, py, aim, length, length * t, r * 3, t)
  if (ice) drawSprite(fx.glacial, px, py, r * 4, aim)
  else {
    disc(px, py, r, '#481829')
    drawSprite(fx.lava, px, py, r * 2.6, t * 2)
    ring(px, py, r, '#ff8933', 1.6)
  }
  ctx.restore()
}

export function drawDanger(cam) {
  ctx.save()
  for (const h of entities.hazards) {
    const x = h.x - cam.x
    const y = h.y - cam.y
    const warning = h.delay > 0
    const color = hazardColors[h.type] || '#ff603d'
    if (h.type === 'ring' && !warning) {
      const r = h.radius * (1 - h.life / h.duration)
      ring(x, y, r, '#6b0d6966', 21)
      ring(x, y, r, '#ff2689bb', 12)
      ctx.setLineDash([9, 12])
      ring(x, y, r + 5, '#ffc9ef', 2)
      ctx.setLineDash([])
      ring(x, y, r, '#fff1e6', 2)
      continue
    }
    if (warning) {
      const size = h.type === 'ring' ? 55 : h.radius
      disc(x, y, size, color + '30')
      ctx.setLineDash([6, 4])
      ring(x, y, size, color, 2)
      ctx.setLineDash([])
      ring(x, y, size * (1 - h.delay / h.lead), '#fff1c8', 1.5)
      if (h.type === 'meteor' || h.type === 'rocks' || h.type === 'hail') fallingStrike(h, x, y)
      if (h.type === 'blink') drawSprite(fx.singularity, x, y, size * (1 - h.delay / h.lead) * 2, h.delay * 2)
      continue
    }
    const sprite = ['gravity','gate','blink'].includes(h.type) ? fx.singularity :
      h.type === 'hail' ? fx.glacial : ['roots','poison'].includes(h.type) ? icons.poison : fx.lava
    disc(x, y, h.radius, color + '55')
    ctx.globalAlpha = 0.72
    drawSprite(sprite, x, y, h.radius * (sprite === icons.poison ? 0.85 : 2), state.elapsed)
    ctx.globalAlpha = 1
    ring(x, y, h.radius, color)
  }
  ctx.restore()
}

export function drawArsenal(cam) {
  ctx.save()
  for (const drop of entities.drops) {
    const x = drop.x - cam.x
    const y = drop.y - cam.y
    drawSprite(fx.sigil, x, y, 38, state.elapsed)
    drawSprite(icons[drop.type], x, y - 3 * Math.sin(state.elapsed * 5), 25)
  }
  for (const s of entities.strikes) {
    const x = s.x - cam.x
    const y = s.y - cam.y
    const w = s.w
    const sprite = icons[w.evolution || w.id]
    if (w.id === 'scythe') {
      const angle = s.aim + (s.age / 0.38 - 0.5) * (w.evolution ? 6.28 : 3.5)
      drawSweep(x, y, w.size * 0.82, angle, 1.45, 13, w.evolution ? '#ff3652' : '#db81ff')
      drawSprite(sprite, x + Math.cos(angle) * w.size * 0.82, y + Math.sin(angle) * w.size * 0.82, 58, angle)
    } else if (w.id === 'poison') {
      disc(x, y, s.radius, w.evolution ? '#b33dce66' : '#55ec2966')
      ring(x, y, s.radius, '#bcff92')
      for (let j = 1; j <= 7; j++) {
        disc(x + Math.sin(j * 5) * s.radius * 0.64, y + Math.cos(j * 3) * s.radius * 0.64,
          2 + Math.sin(j + s.age * 4), '#e3ff89')
      }
      drawSprite(sprite, x, y, 27)
    } else if (w.id === 'rift') {
      ring(x, y, w.size, '#78e6ff')
      ctx.globalAlpha = 0.45
      drawSprite(fx.vortex, x, y, w.size * 2, -state.elapsed)
      ctx.globalAlpha = 1
      drawSprite(sprite, x, y, 46)
    } else if (w.id === 'hammer') {
      drawSprite(sprite, x, y - s.life * 80, 54, -s.life * 4)
    } else if (w.id === 'familiar') {
      drawSprite(fx.fire, x, y, w.size * 4, s.aim)
    } else {
      drawSprite(sprite, x, y, w.size * 4, w.id === 'bone' ? s.age * 16 : s.aim + Math.PI / 4)
    }
  }
  for (const w of [player.weapons.bible, player.weapons.familiar]) {
    if (!w) continue
    for (let i = 0; i < w.amount; i++) {
      const p = satellite(w, i)
      if (w.id === 'bible') {
        drawSweep(player.x - cam.x, player.y - cam.y, w.radius,
          Math.atan2(p.y - player.y, p.x - player.x), -Math.min(0.76, 4.2 / w.amount), 5, '#ffe789')
      }
      drawSprite(icons[w.evolution || w.id], p.x - cam.x, p.y - cam.y,
        w.id === 'bible' ? w.size * 2.2 : 36, 0, p.x < player.x)
    }
  }
  ctx.restore()
}

export function drawNumbers(cam) {
  ctx.save()
  ctx.textAlign = 'center'
  ctx.lineWidth = 2.6
  ctx.strokeStyle = '#0a0819'
  for (const n of entities.numbers) {
    const x = n.x - cam.x
    const y = n.y - cam.y - 8 - (0.58 - n.life) * 48
    const text = Math.max(1, Math.round(n.value)).toString()
    ctx.font = n.crit ? 'bold 16px Georgia' : 'bold 11px monospace'
    ctx.globalAlpha = Math.min(1, n.life * 4)
    ctx.fillStyle = n.crit ? '#ffda44' : '#fff5e0'
    ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)
  }
  ctx.restore()
}
