import { reducedMotion } from './frame.js'
import { fx } from '../../core/assets.js'
import { ctx } from '../../core/dom.js'
import { entities, state, zoomState } from '../../state/gameState.js'
import { elementOf } from '../world/weaponEffects.js'
import { effectFrame } from './elementalArt.js'

function outside(x, y, pad) {
  return x < -pad || x > zoomState.viewWidth + pad || y < -pad || y > zoomState.viewHeight + pad
}

function stream(shot, cam, reduced, fade = 1) {
  const w = shot.weapon || shot.w
  const element = elementOf(w)
  const x = shot.x - cam.x
  const y = shot.y - cam.y
  if (!element || outside(x, y, 145)) return
  const length = Math.min(140, w.speed * (w.evolution ? 0.23 : 0.18)) * (reduced ? 0.46 : 1)
  const height = Math.min(44, 16 + w.size * 3.4) * (w.evolution ? 1.25 : 1)
  const visible = Math.min(shot.distance, length) * fade
  if (!(visible > 0)) return
  const phase = reduced ? 0 : (state.elapsed * 2.6 + Math.abs(shot.aim)) % 1
  const intensity = Math.min(1, 0.54 + 8 / (1 + entities.bullets.length + entities.strikes.length))
  drawStream(element, phase, x, y, shot.aim, length, visible, height, fade * intensity * (reduced ? 0.52 : 0.95))
}

export function drawStream(element, phase, x, y, angle, length, visible, height, opacity) {
  if (!(visible > 0)) return
  const art = effectFrame(element, true, phase)
  const width = 176 * visible / length
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.globalAlpha = opacity
  ctx.drawImage(art, 176 - width, 0, width + 32, 64,
    -visible, -height / 2, visible + 32 * length / 176, height)
  ctx.restore()
}

export function drawStreams(cam) {
  const reduced = reducedMotion.matches
  if (!reduced) {
    for (const tail of entities.streams) stream(tail, cam, false, 1 - (state.elapsed - tail.born) / tail.duration)
  }
  for (const shot of entities.bullets) stream(shot, cam, reduced)
  for (const shot of entities.strikes) {
    if (shot.seen) stream(shot, cam, reduced)
  }
}

export function drawImpacts(cam) {
  const reduced = reducedMotion.matches
  const density = Math.min(1, 0.38 + 9 / Math.max(1, entities.impacts.length))
  for (const hit of entities.impacts) {
    const x = hit.x - cam.x
    const y = hit.y - cam.y
    const r = hit.radius * (reduced ? 0.62 : density)
    if (outside(x, y, r)) continue
    const phase = (state.elapsed - hit.born) / hit.duration
    const art = effectFrame(hit.effect, false, reduced ? 0.38 : phase)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(hit.aim)
    const opacity = reduced ? 0.55 * (1 - phase) : density * Math.min(1, (1 - phase) * 2)
    if (hit.effect === 'fire' && hit.radius > 23 && !reduced && fx.blast.naturalWidth) {
      const wave = r * (1 - (1 - phase) ** 4)
      ctx.globalAlpha = opacity * (1 - phase) * 0.72
      ctx.drawImage(fx.blast, -wave, -wave, wave * 2, wave * 2)
    }
    ctx.globalAlpha = opacity
    ctx.drawImage(art, -r, -r, 2 * r, 2 * r)
    ctx.restore()
  }
}
