import { reducedMotion } from './frame.js'
import { ctx } from '../../core/dom.js'

// Taper each band along the actual orbit rather than a straight chord.
export function drawSweep(x, y, radius, angle, arc, width, color) {
  if (reducedMotion.matches) return
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  for (const layer of [1, 0.45, 0.1]) {
    const gradient = ctx.createLinearGradient(
      radius * Math.cos(arc), -radius * Math.sin(arc), radius, 0)
    gradient.addColorStop(0, color + '00')
    gradient.addColorStop(0.72, color + (layer === 1 ? '6a' : 'e0'))
    gradient.addColorStop(1, layer === 1 ? color : '#ffffff')
    ctx.fillStyle = gradient
    ctx.beginPath()
    for (let i = -16; i <= 16; i++) {
      const t = 1 - Math.abs(i) / 16
      const a = -arc * t
      const r = radius + Math.sign(i) * width * layer * (1 - t)
      ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
    }
    ctx.fill()
  }
  ctx.restore()
}
