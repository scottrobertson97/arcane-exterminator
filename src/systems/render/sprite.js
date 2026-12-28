import { ctx } from '../../core/dom.js'

// All sprite frames are padded squares. Keep transforms local to the sprite.
export function drawSprite(image, x, y, size, angle = 0, flip = false) {
  if (!image?.naturalWidth) return false
  if (angle || flip) {
    ctx.save()
    ctx.translate(x, y)
    if (angle) ctx.rotate(angle)
    if (flip) ctx.scale(-1, 1)
    ctx.drawImage(image, -size / 2, -size / 2, size, size)
    ctx.restore()
  } else {
    ctx.drawImage(image, x - size / 2, y - size / 2, size, size)
  }
  return true
}

export function disc(x, y, radius, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

export function ring(x, y, radius, color, width = 1) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.stroke()
}
