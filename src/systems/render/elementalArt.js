// Paint animation frames once on demand. Coordinates are local to the sprite,
// independent of zoom, frame rate and simulation randomness.
export const colors = {
  fire: ['#c71612', '#ff5a0a', '#ffcc32', '#fffbd1'],
  ice: ['#154abc', '#1cb9ff', '#9bfaff', '#ffffff'],
  gold: ['#db590c', '#ffa616', '#fff05a', '#ffffed'],
  blood: ['#830449', '#ff1445', '#ff8979', '#fff2d7'],
  spirit: ['#0e807f', '#13e1be', '#b2ffce', '#ffffe0'],
  bolt: ['#4832e1', '#189cff', '#53faff', '#ffffff'],
  steel: ['#344dc1', '#72a8ff', '#c0fbff', '#ffffff'],
  violet: ['#5519aa', '#be41ff', '#ff97ff', '#fff4ff'],
  venom: ['#197530', '#75e427', '#e9ff56', '#ffffd9'],
  void: ['#441996', '#713dff', '#f38aff', '#fdf2ff'],
}
const tau = Math.PI * 2
const frames = new Map()

export function effectFrame(element, stream, phase) {
  const count = stream ? 12 : 16
  const frame = Math.min(count - 1, Math.floor(phase * count))
  const key = element + (stream ? '-trail' : '-hit') + frame
  if (frames.has(key)) return frames.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = stream ? 208 : 128
  canvas.height = stream ? 64 : 128
  const g = canvas.getContext('2d')
  if (stream) paintStream(g, colors[element], element, frame / count)
  else {
    g.translate(64, 64)
    paintImpact(g, colors[element], element, (frame + 0.5) / count)
  }
  frames.set(key, canvas)
  return canvas
}

function glow(g, x, y, radius, color) {
  const light = g.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(0.44, color + '66')
  light.addColorStop(1, color + '00')
  g.fillStyle = light
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function gem(g, x, y, length, width, color) {
  g.fillStyle = color
  g.beginPath()
  g.moveTo(x - length, y)
  g.lineTo(x, y - width)
  g.lineTo(x + length, y)
  g.lineTo(x, y + width)
  g.fill()
}

function paintStream(g, c, element, phase) {
  const fire = element === 'fire'
  const ice = element === 'ice'
  const theta = phase * tau
  g.translate(176, 32)
  g.scale(1, 0.77)
  glow(g, -5, 0, 34, c[1])
  // A broken outer flame, a hot inner filament, and two twisting side ribbons.
  function ribbon(length, width, side, index) {
    const gradient = g.createLinearGradient(-length, 0, 0, 0)
    gradient.addColorStop(0, c[0] + '00')
    gradient.addColorStop(0.32, c[index] + '99')
    gradient.addColorStop(0.86, c[Math.min(3, index + 1)])
    gradient.addColorStop(1, c[3])
    g.fillStyle = gradient
    g.beginPath()
    for (const sign of [1, -1]) {
      for (let i = 0; i <= 64; i++) {
        const t = sign === 1 ? i / 64 : 1 - i / 64
        const d = t * length
        const wave = d * 0.091 - theta
        const drift = (fire ? 6 : 2) * Math.sin(wave) * Math.sqrt(t)
        const braid = side * (11 + 6 * Math.sin(wave + theta * 2)) * Math.sin(Math.PI * t)
        const edge = fire ? 1 + 0.27 * Math.sin(wave * 2 + sign) + 0.17 * Math.cos(wave * 5 - sign * 2) : 1
        const thickness = width * (1 - t) ** 0.8 * edge
        g.lineTo(-d, drift + braid + sign * thickness)
      }
    }
    g.fill()
  }
  ribbon(175, 14, 0, 0)
  ribbon(148, 9, 0, 1)
  ribbon(115, 4, 0, 2)
  for (const side of [-1, 1]) ribbon(154, fire ? 3 : 1.5, side, 1)
  for (let i = 0; i < 19; i++) {
    const t = (phase + i * 0.618) % 1
    const x = -12 - t * 151
    const y = ((i % 2 ? 1 : -1) * (5 + (i * 13 % 21)) + Math.sin(i + theta) * 5) * Math.sqrt(t)
    g.globalAlpha = Math.sin(t * Math.PI)
    const r = 1 + (i % 3) * 0.55
    gem(g, x, y, r * (ice ? 5 : 2.2), r, c[1 + i % 3])
    if (i % 4 === 0 && !fire) gem(g, x, y, 1.2, r * 3.2, c[3])
  }
}

function fireCloud(g, c, t, travel) {
  // Clusters swell out from the core, then separate into cooling tongues.
  for (let layer = 0; layer < 3; layer++) {
    g.fillStyle = c[layer]
    g.beginPath()
    for (let i = 0; i < 11; i++) {
      const a = i * tau / 11 + 0.12 * Math.sin(i * 13) + t * 0.32
      const r = travel * (27 + i * 17 % 14) - layer * 3
      const size = (13 + i * 7 % 10) * (1 - t) ** 1.1 * (1 - 0.23 * layer)
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      g.moveTo(x + size, y)
      g.arc(x, y, size, 0, tau)
    }
    g.fill()
  }
}

function paintImpact(g, c, element, t) {
  const fire = element === 'fire'
  const ice = element === 'ice'
  const cut = ['blood', 'steel', 'violet'].includes(element)
  const fade = 1 - t
  const travel = 1 - fade ** 3
  glow(g, 0, 0, 58 * (1 - t * 0.6), c[1])
  g.globalAlpha = fade
  if (fire) {
    fireCloud(g, c, t, travel)
    g.save()
    g.rotate(t * 0.8)
    for (let i = 0; i < 8; i++) {
      g.rotate(tau / 8)
      const d = travel * (46 + i * 11 % 13)
      g.fillStyle = i % 2 ? c[2] : c[1]
      g.beginPath()
      g.moveTo(d * 0.45, -5 * fade)
      g.quadraticCurveTo(d * 0.72, 6 * fade, d, -10)
      g.quadraticCurveTo(d * 0.74, 16 * fade, d * 0.45, 5 * fade)
      g.fill()
    }
    g.restore()
  }
  // Interrupted arcs keep the hit distinct from a circular enemy warning.
  g.strokeStyle = c[2]
  g.lineWidth = 3 * fade
  for (let i = 0; i < 3; i++) {
    const a = i * tau / 3 + t * 1.2
    g.beginPath()
    g.arc(0, 0, 50 * travel, a, a + 1.45 * fade)
    g.stroke()
  }
  for (let i = 0; i < 17; i++) {
    const angle = i * 2.4 + 0.3 * Math.cos(i * 31)
    const dist = (33 + i * 7 % 23) * (element === 'void' ? 1 - travel : travel)
    const size = (2 + i * 3 % 7) * fade
    g.save()
    g.rotate(angle)
    g.globalAlpha = Math.min(1, fade * 2)
    if (element === 'bolt' && i % 3 === 0) {
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(dist * 0.55, 5)
      g.lineTo(dist * 0.48, -3)
      g.lineTo(dist, 0)
      g.lineWidth = 6 * fade
      g.strokeStyle = c[1]
      g.stroke()
      g.lineWidth = 2 * fade
      g.strokeStyle = c[3]
      g.stroke()
    } else if (element === 'venom') {
      g.strokeStyle = c[2]
      g.lineWidth = 2
      g.beginPath()
      g.arc(dist, 0, size, 0, tau)
      g.stroke()
    } else {
      const length = size * (ice ? 3.8 : 2.4)
      gem(g, dist, 0, length, size * (ice ? 1.1 : 0.56), c[1])
      gem(g, dist, -size * 0.18, length * 0.83, size * 0.36, c[2 + i % 2])
      if (element === 'gold' && i % 2) gem(g, dist, 0, size * 0.42, size * 1.8, c[3])
    }
    g.restore()
  }
  g.globalAlpha = fade * fade
  if (cut) g.rotate(-0.76)
  if (fire) g.rotate(0.34 + 0.4 * t)
  for (let i = 0; i < 2; i++) {
    const length = cut ? 60 : (fire ? 32 : 48) * fade
    gem(g, 0, 0, length, 8 * fade, c[2])
    gem(g, 0, 0, length, 3 * fade, c[3])
    g.rotate(cut ? 1.15 : Math.PI / 2)
  }
  glow(g, 0, 0, 29 * fade, c[3])
}
