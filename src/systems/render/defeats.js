import { ctx } from '../../core/dom.js'
import { fx, icons } from '../../core/assets.js'
import { entities, state, zoomState } from '../../state/gameState.js'
import { enemyPose } from './entities.js'
import { reducedMotion } from './frame.js'
import { colors, effectFrame } from './elementalArt.js'
import { drawSprite, disc } from './sprite.js'

const tau = Math.PI * 2

// Cut the last pose into tiles. Each shard carries its actual piece of the
// sprite, including transparent areas, so this works on static art and sheets.
function scatter(pose, t, rising, color) {
  const { sprite, sheet, frame, size } = pose
  const image = sheet?.naturalWidth ? sheet : sprite
  if (!image?.naturalWidth) return
  const n = rising ? 6 : 4
  const cell = size / n
  const animated = image === sheet
  const side = image.naturalWidth / (animated ? 4 : 1)
  const top = animated ? Math.floor(frame / 4) * side : 0
  const left = animated ? (frame % 4) * side : 0
  for (let i = 0; i < n * n; i++) {
    const col = i % n
    const row = Math.floor(i / n)
    const a = i * 2.4
    const u = Math.max(0, t * 1.25 - 0.24 * row / n)
    if (u >= 1) continue
    const dx = (col + 0.5) * cell - size / 2
    const dy = (row + 0.5) * cell - size / 2
    const lift = rising ? -u * size * (0.9 + 0.6 * Math.sin(a))
      : size * (1.45 * u * u - u * (0.85 + 0.55 * Math.sin(a)))
    ctx.save()
    ctx.translate(dx + (rising ? 0.29 : 1.6) * u * (dx + Math.cos(a) * cell), dy + lift)
    ctx.rotate(u * Math.cos(a) * 4)
    const r = cell * (1 - u * u) / 2
    ctx.globalAlpha *= 1 - u * u
    ctx.drawImage(image, left + col * side / n, top + row * side / n,
      side / n, side / n, -r, -r, r * 2, r * 2)
    if (i % 3 === 1 && u > 0.17) {
      ctx.fillStyle = color
      ctx.fillRect(-r / 2, -r / 2, r, r * 0.55)
    }
    ctx.restore()
  }
}

function guardianFall(t, pose, element) {
  const intensity = Math.sin(t * Math.PI)
  const spread = Math.min(1, t * 3)
  const tint = colors[element]
  ctx.save()
  ctx.globalAlpha = intensity
  drawSprite(fx.sigil, 0, 0, 142 * spread, t * 1.7)
  for (let i = 0; i < 12; i++) {
    ctx.rotate(tau / 12)
    const d = (i % 2 ? 70 : 105) * intensity
    ctx.fillStyle = i % 2 ? tint[1] + '66' : '#ffdf7666'
    ctx.beginPath()
    ctx.moveTo(0, -7)
    ctx.lineTo(d, 0)
    ctx.lineTo(0, 7)
    ctx.fill()
    drawSprite(fx.star, 86 * spread, 0, 12 * intensity)
  }
  ctx.restore()
  ctx.save()
  ctx.translate(0, -22 * intensity)
  if (pose.left) ctx.scale(-1, 1)
  if (t < 0.32) {
    if (t > 0.23) ctx.filter = 'brightness(2.8)'
    drawSprite(pose.sprite, 0, 0, pose.size * (1 + t * 0.35), 0, false, pose.sheet, pose.frame)
  } else {
    scatter(pose, (t - 0.32) / 0.68, true, tint[2])
  }
  ctx.restore()
  if (t > 0.28) {
    const u = (t - 0.28) / 0.72
    const beam = 22 * Math.sin(Math.sqrt(u) * Math.PI)
    ctx.globalAlpha = 1 - u
    const gradient = ctx.createLinearGradient(0, 0, 0, -160)
    gradient.addColorStop(0, '#fff9d2')
    gradient.addColorStop(0.42, tint[2] + 'bc')
    gradient.addColorStop(1, tint[1] + '00')
    ctx.fillStyle = gradient
    ctx.fillRect(-beam, -160, beam * 2, 160)
    ctx.drawImage(effectFrame('gold', false, u), -75, -89, 150, 150)
  }
}

// A wisp rises clear of the loot before fading above the fallen enemy.
function wisp(t, dir, tint) {
  const wave = Math.sin(t * tau)
  ctx.save()
  ctx.translate(dir * (8 * wave - 14 * t), -10 - 40 * t)
  ctx.globalAlpha = 0.94 * Math.sin(Math.PI * t)
  ctx.scale(1 - t * 0.34, 1 + 0.18 * wave)
  drawSprite(fx.star, 0, 0, 33, t * 2)
  ctx.beginPath()
  ctx.arc(0, 0, 7, Math.PI, tau)
  ctx.quadraticCurveTo(8 + 3 * wave, 10, 4 - 8 * wave, 15)
  ctx.lineTo(0, 10)
  ctx.lineTo(-4 - 7 * wave, 13)
  ctx.quadraticCurveTo(-8, 8, -7, 0)
  ctx.fillStyle = tint[2]
  ctx.fill()
  ctx.strokeStyle = tint[0]
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.fillStyle = '#251a39'
  ctx.fillRect(-3.4, -2, 2, 4)
  ctx.fillRect(1.4, -2, 2, 4)
  ctx.restore()
}

function fall(d, pose, t, crowd) {
  const { style, enemy, aim, element } = d
  const dir = Math.cos(aim) < 0 ? -1 : 1
  const ghost = style === 'spirit'
  const flight = style === 'flutter'
  const arc = Math.sin(Math.PI * t)
  const drift = Math.cos(aim) * enemy.r * t * (flight ? 2.6 : 1.8)
  const y = (Math.sin(aim) * t - arc * (flight ? 1.8 : 0.9) + t * t) * enemy.r
  const tint = colors[element]
  ctx.save()
  // A dark puff behind each silhouette gives the bright fragments contrast.
  if (!crowd) {
    ctx.globalAlpha = 0.66 * (1 - t)
    for (let i = 0; i < 7; i++) {
      const a = i * tau / 7 + aim
      const spread = (0.55 + t) * enemy.r
      disc(Math.cos(a) * spread, Math.sin(a) * spread - t * 18,
        (8 + i % 4) * (1 - t * t), '#21162e')
    }
  }
  ctx.globalAlpha = Math.min(1, (1 - t) * 2) * (crowd ? 0.64 : 1)
  if (style === 'shatter' || ghost) {
    if (d.facingLeft) ctx.scale(-1, 1)
    scatter(pose, t, ghost, tint[2])
  } else {
    ctx.translate(drift, y)
    ctx.rotate(dir * t * (flight ? 5.5 : 2.85))
    const size = pose.size * (1 - t * t)
    drawSprite(pose.sprite, 0, 0, size, 0, d.facingLeft, pose.sheet, pose.frame)
  }
  ctx.restore()
  if (ghost || enemy.isElite) wisp(t, dir, tint)
  const count = crowd ? 4 : enemy.isElite ? 14 : 8
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + aim
    const dist = enemy.r * (1 - (1 - t) ** 3) * (1.4 + i % 4 * 0.46)
    const x = Math.cos(a) * dist
    const y = Math.sin(a) * dist + (ghost ? -32 * t : 12 * t * t)
    const r = (1 - t) * (i % 3 + 1.5)
    if (i % 3 === 0) drawSprite(fx.star, x, y, r * 4, t * 3)
    else {
      ctx.beginPath()
      ctx.moveTo(x - Math.cos(a) * r * 2.5, y - Math.sin(a) * r * 2.5)
      ctx.lineTo(x, y)
      ctx.strokeStyle = tint[i % 3]
      ctx.lineWidth = r
      ctx.stroke()
    }
  }
  if (enemy.isElite) {
    ctx.globalAlpha = 1 - t
    drawSprite(icons[enemy.affix], 0, -enemy.r - 9 - t * 32, 17, t * 1.4)
    drawSprite(fx.sigil, 0, 0, (enemy.r + 25 * t) * 2, t * 2)
  }
}

export function drawDefeats(cam) {
  for (const d of entities.defeats) {
    const x = d.enemy.x - cam.x
    const y = d.enemy.y - cam.y
    if (x < -110 || x > zoomState.viewWidth + 110 || y < -110 || y > zoomState.viewHeight + 160) continue
    const t = (state.elapsed - d.born) / d.duration
    const pose = enemyPose(d.enemy, d.born)
    pose.left = d.facingLeft
    ctx.save()
    ctx.translate(x, y + pose.lift)
    if (reducedMotion.matches) {
      ctx.globalAlpha = Math.max(0, 0.75 - t * 1.5)
      drawSprite(pose.sprite, 0, 0, pose.size, 0, d.facingLeft, pose.sheet, pose.frame)
    } else if (d.enemy.isBoss) {
      guardianFall(t, pose, d.element)
    } else {
      fall(d, pose, t, entities.defeats.length > 16)
    }
    ctx.restore()
  }
}
