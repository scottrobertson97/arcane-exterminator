import {
  BAT_WINDUP_TIME, BEETLE_WINDUP_TIME, BAT_SWOOP_TIME, BEETLE_CHARGE_TIME, HEX_CAST_RANGE,
} from '../../config/constants.js'
import { ctx } from '../../core/dom.js'
import { fx } from '../../core/assets.js'
import { entities, player, state, zoomState } from '../../state/gameState.js'
import { enemyElement } from '../world/enemyEffects.js'
import { colors, effectFrame } from './elementalArt.js'
import { reducedMotion } from './frame.js'
import { drawStream } from './weaponEffects.js'
import { disc, drawSprite, ring } from './sprite.js'

const tau = Math.PI * 2

function shotTail(shot, x, y, fade) {
  const dim = reducedMotion.matches
  const length = dim ? 17 : Math.min(73, shot.speed * 0.37)
  const visible = Math.min(length, shot.age * shot.speed) * fade
  drawStream(shot.element, dim ? 0 : shot.age * 2.6 % 1, x, y, shot.aim, length, visible,
    shot.r * 4.2, fade * (dim ? 0.5 : 0.88))
}

// A common red rim and dark keyline mark damaging projectiles even when a
// friendly projectile has the same element. The white center tracks the hitbox.
export function drawEnemyProjectiles(cam) {
  for (const shot of entities.enemyProjectiles) {
    const x = shot.x - cam.x
    const y = shot.y - cam.y
    if (x < -65 || x > zoomState.viewWidth + 65 || y < -65 || y > zoomState.viewHeight + 65) continue
    const r = shot.r
    shotTail(shot, x, y, 1)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(shot.aim)
    const tint = colors[shot.element]
    const art = shot.type === 'blood' ? fx.blood : shot.type === 'ice' ? fx.glacial : fx.hex
    drawSprite(art, -r * 1.15, 0, r * 4.2)
    disc(0, 0, r + 1.8, '#220922')
    ring(0, 0, r + 0.9, '#ff4052', 1.35)
    disc(0, 0, r * 0.81, tint[1])
    disc(r * 0.13, 0, r * 0.49, '#fffbec')
    ctx.strokeStyle = '#ffc4ab'
    ctx.lineWidth = 1.2
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(-r * 0.7, side * (r + 2))
      ctx.lineTo(r * 0.25, side * (r + 2.5))
      ctx.lineTo(r, side * 0.72 * r)
      ctx.stroke()
    }
    ctx.restore()
  }
}

export function drawEnemyBursts(cam) {
  const dim = reducedMotion.matches
  for (const event of entities.hostileEffects) {
    const x = event.x - cam.x
    const y = event.y - cam.y
    const life = (state.elapsed - event.born) / event.duration
    const r = event.radius * (dim ? 0.65 : 1)
    if (!dim && event.shot && life < 0.5) shotTail(event.shot, x, y, 1 - 2 * life)
    ctx.save()
    ctx.globalAlpha = (dim ? 0.45 : 0.92) * (1 - life * life)
    ctx.translate(x, y)
    ctx.rotate(event.shot?.aim || 0)
    ctx.drawImage(effectFrame(event.element, false, dim ? 0.36 : life), -r, -r, r * 2, r * 2)
    ctx.restore()
  }
}

function warningLane(range, width, charge, boss) {
  if (range <= 0) return
  const compact = !boss && entities.enemies.length > 60
  const height = width * (boss ? 1 : 0.68)
  ctx.fillStyle = boss ? '#ef312f45' : '#fa372223'
  ctx.strokeStyle = '#ff8158'
  ctx.lineWidth = boss ? 2 : 1.3
  if (!boss) ctx.setLineDash([5, 4])
  if (compact) {
    ctx.beginPath()
    ctx.moveTo(width, 0)
    ctx.lineTo(range, 0)
    ctx.stroke()
  } else {
    ctx.fillRect(0, -height, range, height * 2)
    ctx.strokeRect(0, -height, range, height * 2)
  }
  ctx.setLineDash([])
  const step = boss ? 36 : compact ? 54 : 23
  ctx.lineWidth = boss ? 3 : 2
  ctx.strokeStyle = '#fff1b8'
  ctx.beginPath()
  for (let i = 0; i < range; i += step) {
    const x = i + (reducedMotion.matches ? 0.4 : (charge * 2) % 1) * step
    if (x < width || x >= range) continue
    ctx.moveTo(x - 6, -height * 0.48)
    ctx.lineTo(x, 0)
    ctx.lineTo(x - 6, height * 0.48)
  }
  ctx.stroke()
}

function drawRush(e, x, y, pose, aim, element, distance) {
  if (reducedMotion.matches || distance <= 0) return
  const len = e.isBoss ? 104 : 58
  const span = Math.min(len, distance)
  const dx = Math.cos(aim)
  const dy = Math.sin(aim)
  const clock = e.isBoss ? e.dash : e.phaseTimer
  drawStream(element, clock * 3 % 1, x, y, aim, len, span, e.r * 2.55, 0.88)
  ctx.save()
  for (let i = 1; i <= 3; i++) {
    const d = span * i * 0.26
    ctx.globalAlpha = (4 - i) * 0.1
    drawSprite(pose.sprite, x - dx * d, y - dy * d + pose.lift,
      pose.size * (1 - i * 0.09), 0, pose.left, pose.sheet, pose.frame)
  }
  ctx.restore()
}

export function drawEnemyAttack(e, x, y, pose) {
  const boss = e.isBoss
  const bat = e.archetype === 'ash_bat'
  const caster = !boss && e.archetype === 'hex_acolyte'
  const dash = boss ? e.dash > 0 : e.behaviorPhase === 'charge' || e.behaviorPhase === 'swoop'
  const preparing = boss ? e.windup > 0 : e.behaviorPhase === 'windup'
  const casting = caster && e.abilityCooldown <= 0.45 &&
    Math.hypot(e.x - player.x, e.y - player.y) <= HEX_CAST_RANGE
  if (!dash && !preparing && !casting) return

  const aim = boss ? e.aim : Math.atan2(e.chargeY, e.chargeX)
  const element = enemyElement(e.kind || e.spriteKey)
  const time = bat ? BAT_SWOOP_TIME : BEETLE_CHARGE_TIME
  const distance = boss ? e.range : e.speed * (bat ? 2.5 : 3.6) * time * (e.shockTimer > 0 ? 0.55 : 1)
  if (dash) {
    const progress = boss ? 1 - e.dash / 0.6 : 1 - e.phaseTimer / time
    drawRush(e, x, y, pose, aim, element, distance * progress)
    return
  }

  const windup = boss ? e.windup / e.windupDuration : e.phaseTimer / (bat ? BAT_WINDUP_TIME : BEETLE_WINDUP_TIME)
  const progress = Math.max(0, Math.min(1, 1 - (casting ? e.abilityCooldown / 0.45 : windup)))
  const tint = colors[element]
  ctx.save()
  ctx.translate(x, y)
  if (casting || boss) {
    const radius = e.r + (boss ? 20 : 10)
    ctx.globalAlpha = 0.4 + 0.45 * progress
    drawSprite(casting ? fx.vortex : fx.sigil, 0, 0, radius * 2, reducedMotion.matches ? 0 : progress * 2)
    ctx.globalAlpha = 1
    if (!reducedMotion.matches) {
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6 + progress * 3
        const d = radius * (1.5 - progress * 0.8)
        drawSprite(fx.star, Math.cos(a) * d, Math.sin(a) * d, 4 + 6 * progress)
      }
    }
  }
  if (!casting && (!boss || e.action === 'charge' || e.action === 'rush')) {
    ctx.rotate(aim)
    warningLane(distance, e.r, progress, boss)
  }
  ring(0, 0, e.r + 5, tint[1], 1.5)
  ctx.beginPath()
  ctx.arc(0, 0, e.r + 6, -Math.PI / 2, -Math.PI / 2 + tau * progress)
  ctx.lineWidth = boss ? 3 : 2
  ctx.strokeStyle = '#fff1b8'
  ctx.stroke()
  ctx.restore()
}
