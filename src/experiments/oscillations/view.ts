import {
  type Frame,
  teal,
  amber,
  muted,
  blue,
  line,
  stroke,
  arrow,
  ball,
  dot,
  label,
  fmt,
  grid,
} from '../../lab/draw'
import { rad } from '../../lab/physics'
export function bob({ c, p, s, vectors }: Frame) {
  grid(c)
  const L = 283,
    a = rad(p.angle),
    x = 420 + L * Math.sin(s.q),
    y = 58 + L * Math.cos(s.q)
  line(c, 312, 48, 528, 48, muted, 8)
  line(c, 420, 58, 420, 375, '#7894b9', 2, [5, 6])
  c.beginPath()
  c.arc(420, 58, L, Math.PI / 2 - a, Math.PI / 2 + a)
  stroke(c, teal, 2, [5, 7])
  for (const q of [-a, a]) {
    const X = 420 + L * Math.sin(q),
      Y = 58 + L * Math.cos(q)
    line(c, 420, 58, X, Y, '#9fe8ea55', 2, [4, 7])
    dot(c, X, Y, 22, '#61efda14')
    stroke(c, '#61efda77', 1.5, [4, 6])
  }
  c.beginPath()
  c.moveTo(420, 58)
  c.arc(420, 58, 92, Math.PI / 2, Math.PI / 2 - s.q, s.q > 0)
  c.fillStyle = '#54e6c12d'
  c.fill()
  stroke(c, teal)
  line(c, 420, 58, x, y, '#dbecff', 3)
  dot(c, 420, 58, 11, blue)
  if (vectors && Math.abs(s.v) > 0.01)
    arrow(c, x, y, x + s.v * 26 * Math.cos(s.q), y - s.v * 26 * Math.sin(s.q), teal, 4)
  ball(c, x, y, 23)
  label(c, 'θ = ' + fmt(s.theta, 1) + '°', 45, 53, teal, 23, 'left')
  label(c, 'ℓ = ' + p.length + ' m', 45, 91, muted, 21, 'left')
  label(c, 'Vị trí cân bằng', 420, 391)
}
export function oscillator({ c, p, s, vectors }: Frame) {
  grid(c)
  const middle = 476,
    x = middle + s.x * 249
  line(c, 72, 114, 72, 256, muted, 9)
  line(c, 72, 258, 800, 258, muted, 5)
  for (let i = 80; i < 795; i += 15) line(c, i, 263, i - 10, 275, '#536784')
  line(c, middle, 100, middle, 325, blue, 2, [5, 6])
  line(c, 72, 210, 104, 210, teal, 4)
  line(c, x - 85, 210, x - 56, 210, teal, 4)
  c.beginPath()
  for (let j = 0; j <= 512; j++) {
    const u = j / 512,
      phase = u * 22 * Math.PI
    c.lineTo(104 + (x - 189) * u + 7 * Math.sin(phase), 210 + 28 * Math.sin(phase))
  }
  stroke(c, teal, 3)
  c.beginPath()
  c.roundRect(x - 56, 164, 112, 91, 10)
  c.fillStyle = '#573d2e'
  c.fill()
  stroke(c, amber, 3)
  label(c, p.mass + ' kg', x, 210, '#ffd9a5', 22)
  if (vectors) arrow(c, x, 128, x + (125 * s.v * Math.sqrt(p.mass / p.k)) / p.amp, 128, amber, 4)
  for (const i of [-1, 0, 1])
    label(c, i ? i * p.amp + ' m' : '0', middle + i * p.amp * 249, i && p.amp < 0.3 ? 344 : 310)
  label(c, 'x = ' + fmt(s.x) + ' m', 420, 57, teal, 23)
}
export function standing({ c, p, s }: Frame) {
  grid(c)
  const A = p.amp * 10
  line(c, 60, 210, 780, 210, '#7092af')
  for (const a of [-1, 1, s.factor]) {
    c.beginPath()
    for (let i = 0; i <= 600; i++)
      c.lineTo(60 + (720 * i) / 600, 210 - A * a * Math.sin((p.n * Math.PI * i) / 600))
    const live = a === s.factor
    stroke(c, live ? teal : '#72baff9e', live ? 4 : 2, live ? [] : [6, 6])
  }
  for (let i = 0; i <= p.n; i++) {
    dot(c, 60 + (i * 720) / p.n, 210, 7, amber)
    if (i < p.n) dot(c, 60 + ((i + 0.5) * 720) / p.n, 210 - A * s.factor * (-1) ** i, 7, '#eaffff')
  }
  label(c, 'Nút', 60, 245, amber)
  for (const i of [60, 780]) line(c, i, 359, i, 377, muted)
  line(c, 60, 368, 780, 368, muted, 1.5)
  label(c, p.length + ' m', 420, 394)
  label(c, 'λ = ' + fmt(s.wavelength) + ' m', 420, 44, teal, 23)
}
