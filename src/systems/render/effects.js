import { fx } from '../../core/assets.js'
import { ctx } from '../../core/dom.js'
import { entities, state } from '../../state/gameState.js'
import { disc, drawSprite, ring } from './sprite.js'

export function drawXpOrbs(cam) {
  for (const orb of entities.orbs) {
    const x = orb.x - cam.x
    const y = orb.y - cam.y
    const sprite = orb.isOverflow ? fx.overflow : fx.gem
    if (!drawSprite(sprite, x, y, orb.r * 2.2)) disc(x, y, orb.r, '#58fbe1')
  }
}

function starRing(x, y, radius, count, rotation, size) {
  for (let i = 0; i < count; i++) {
    const angle = rotation + i * Math.PI * 2 / count
    drawSprite(fx.star, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, size)
  }
}

function drawImpact(pulse, x, y, progress) {
  const ice = pulse.type === 'glacial'
  const radius = pulse.r
  if (!ice) drawSprite(fx.blast, x, y, radius * 1.7, progress)
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3 + (ice ? 0.4 : progress)
    drawSprite(ice ? fx.glacial : fx.star,
      x + Math.cos(angle) * radius, y + Math.sin(angle) * radius,
      (ice ? 19 : 11) * (1 - progress), angle)
  }
}

export function drawPulseRings(cam) {
  ctx.save()
  for (const pulse of entities.pulses) {
    const x = pulse.x - cam.x
    const y = pulse.y - cam.y
    const progress = pulse.r / pulse.max
    const sprite = fx[pulse.type] || fx.blast
    ctx.globalAlpha = Math.min(0.8, (1 - progress) * 2)
    if (pulse.type === 'inferno' || pulse.type === 'glacial') {
      drawImpact(pulse, x, y, progress)
      continue
    }
    if (pulse.type === 'evolution') {
      drawSprite(fx.sigil, x, y, 2 * pulse.r, -progress)
      starRing(x, y, 1.15 * pulse.r, 12, progress, 22 * (1 - progress))
      continue
    }
    if (pulse.type === 'aegis') {
      starRing(x, y, pulse.r * 0.74, 8, -progress, 13)
      ring(x, y, pulse.r * 0.8, '#6affe488', 2)
    }
    if (!drawSprite(sprite, x, y, pulse.r * 2.2, progress * 0.65)) {
      ring(x, y, pulse.r, '#d7ecff', 3)
    }
  }
  ctx.restore()
}

export function drawTrailPatches(cam) {
  ctx.save()
  for (const patch of entities.trails) {
    const x = patch.x - cam.x
    const y = patch.y - cam.y
    ctx.globalAlpha = 0.78 * patch.life / patch.maxLife
    if (!drawSprite(fx.lava, x, y, patch.r * 2, patch.x + patch.y)) {
      disc(x, y, patch.r, '#ff6827')
    }
  }
  ctx.restore()
}

export function drawVortexRings(cam) {
  ctx.save()
  for (const vortex of entities.vortexes) {
    const life = vortex.life / vortex.maxLife
    const x = vortex.x - cam.x
    const y = vortex.y - cam.y
    ctx.globalAlpha = Math.min(0.55, life * 3)
    drawSprite(fx[vortex.type], x, y, vortex.r * 2, (1 - life) * Math.PI * 2)
    if (vortex.type === 'singularity') {
      const age = vortex.maxLife - vortex.life
      for (let i = 0; i < 4; i++) {
        const inward = (age * 0.75 + i / 4) % 1
        const radius = vortex.r * (1 - inward * 0.9)
        ctx.globalAlpha = Math.min(1, life * 4) * Math.sin(inward * Math.PI)
        starRing(x, y, radius, 5, age * 1.4 + inward * 3, 5 + 7 * inward)
      }
      ctx.globalAlpha = Math.min(0.65, life * 3)
      drawSprite(fx.sigil, x, y, vortex.r * 0.52, -age * 2)
    }
    ring(x, y, vortex.r, vortex.type === 'singularity' ? '#f89bff' : '#73c5ff', 1.5)
  }
  ctx.restore()
}

// Displace the intermediate points only. Both ends remain on their targets.
function lightning(x, y, endX, endY, color, width) {
  const dx = endX - x
  const dy = endY - y
  const steps = Math.max(3, Math.ceil(Math.hypot(dx, dy) / 11))
  const phase = Math.floor(state.elapsed * 18)
  ctx.beginPath()
  ctx.moveTo(x, y)
  for (let i = 1; i < steps; i++) {
    const offset = Math.sin(phase + i * 17) * 0.42 / steps
    ctx.lineTo(x + dx * i / steps - dy * offset, y + dy * i / steps + dx * offset)
  }
  ctx.lineTo(endX, endY)
  if (width >= 3) {
    ctx.strokeStyle = color + '30'
    ctx.lineWidth = width * 3
    ctx.stroke()
  }
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  ctx.strokeStyle = '#f5ffff'
  ctx.lineWidth = width * 0.35
  ctx.stroke()
}

export function drawChainArcLines(cam) {
  ctx.save()
  for (const arc of entities.chainArcs) {
    ctx.globalAlpha = Math.min(1, arc.life / 0.2)
    const evolved = arc.type === 'tempest'
    if (evolved) {
      const dx = arc.x2 - arc.x1
      const dy = arc.y2 - arc.y1
      const x = arc.x1 - cam.x + dx * 0.5
      const y = arc.y1 - cam.y + dy * 0.5
      for (const side of [-1, 1]) {
        lightning(x, y, x + dx * 0.21 - side * dy * 0.14,
          y + dy * 0.21 + side * dx * 0.14, '#ff8c25', 1.6)
      }
    }
    lightning(arc.x1 - cam.x, arc.y1 - cam.y, arc.x2 - cam.x, arc.y2 - cam.y,
      evolved ? '#ffb22c' : '#37afff', evolved ? 4 : 3)
    const flare = evolved ? 42 + 12 * Math.sin(arc.life * 10) : 14
    drawSprite(evolved ? fx.tempest : fx.star, arc.x2 - cam.x, arc.y2 - cam.y, flare)
  }
  ctx.restore()
}

const particleSprites = { blood: fx.blood, spark: fx.star, ice: fx.gem, fire: fx.star }

export function drawParticles(cam) {
  ctx.save()
  for (const p of entities.particles) {
    const blood = p.color === 'blood'
    ctx.globalAlpha = Math.min(1, p.life / (blood ? 0.55 : 0.35))
    drawSprite(particleSprites[p.color], p.x - cam.x, p.y - cam.y, p.r * (blood ? 3 : 2))
  }
  ctx.restore()
}

export function drawShockLinks(cam) {
  const shocked = entities.enemies.filter(enemy => enemy.shockTimer > 0).slice(0, 64)
  if (shocked.length <= 1) return

  const pulse = 0.35 + 0.35 * Math.sin(state.elapsed * 8)
  ctx.save()
  ctx.globalAlpha = pulse

  const linkCount = Math.min(48, shocked.length - 1)
  for (let i = 0; i < linkCount; i += 1) {
    const source = shocked[i]
    let nearest = null
    let nearestDistance = 180
    for (let j = i + 1; j < shocked.length; j += 1) {
      const target = shocked[j]
      const distance = Math.hypot(target.x - source.x, target.y - source.y)
      if (distance < nearestDistance) {
        nearest = target
        nearestDistance = distance
      }
    }
    if (!nearest) continue
    lightning(source.x - cam.x, source.y - cam.y, nearest.x - cam.x, nearest.y - cam.y,
      '#409cff', 1.8)
  }
  ctx.restore()
}
