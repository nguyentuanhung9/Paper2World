import {
  type Frame,
  teal,
  amber,
  muted,
  blue,
  line,
  stroke,
  arrow,
  dot,
  label,
  fmt,
  grid,
} from '../../lab/draw'
import { rad } from '../../lab/physics'
export function light({ c, p, s }: Frame) {
  grid(c)
  c.fillStyle = '#1b7acc38'
  c.fillRect(0, 210, 840, 210)
  line(c, 0, 210, 840, 210, blue)
  line(c, 420, 16, 420, 404, muted, 1.8, [6, 5])
  label(c, 'n₁ = ' + p.n1, 38, 41, muted, 23, 'left')
  label(c, 'n₂ = ' + p.n2, 38, 378, muted, 23, 'left')
  function ray(angle: number, dir: number, side: number, color: string, incident = false) {
    const a = rad(angle),
      r = Math.min(334, 173 / Math.cos(a)),
      dx = r * Math.sin(a) * side,
      dy = r * Math.cos(a) * dir
    c.save()
    c.shadowBlur = 14
    c.shadowColor = color
    line(c, 420, 210, 420 + dx, 210 + dy, color, 3)
    const k = incident ? 0.53 : 0.66
    arrow(
      c,
      420 + dx * (incident ? 1 : 0),
      210 + dy * (incident ? 1 : 0),
      420 + dx * k,
      210 + dy * k,
      color,
      4,
    )
    c.restore()
    c.beginPath()
    c.arc(420, 210, 67, (dir * Math.PI) / 2, (dir * Math.PI) / 2 - dir * side * a, dir * side > 0)
    stroke(c, color)
  }
  ray(s.i, -1, -1, amber, true)
  if (p.n1 !== p.n2 && s.i > 0) ray(s.i, -1, 1, s.tir ? amber : '#7d9cbf')
  if (!s.tir) ray(s.r, 1, 1, teal)
  label(c, 'i = ' + fmt(s.i, 1) + '°', 188, 99, amber, 21, 'right')
  label(c, s.tir ? 'Phản xạ toàn phần' : 'r = ' + fmt(s.r, 1) + '°', 807, 373, teal, 22, 'right')
  dot(c, 420, 210, 5, 'white')
}
export function optics({ c, p, s }: Frame) {
  grid(c)
  const x = 420,
    y = 212,
    finite = Number.isFinite(s.image)
  const k = Math.min(
    345 / Math.max(p.f * 1.4, s.d, finite ? Math.min(Math.abs(s.image), 4 * p.f) : 0),
    118 / p.height,
  )
  const ox = x - k * s.d,
    h = k * p.height,
    ix = x + k * s.image,
    iy = y - k * s.imageHeight
  const outside = !finite || Math.abs(ix - x) > 390 || iy < 49 || iy > 398
  line(c, 22, y, 818, y, muted, 1.6)
  c.beginPath()
  c.moveTo(x, 48)
  c.bezierCurveTo(x + 35, 135, x + 35, 289, x, 376)
  c.bezierCurveTo(x - 35, 289, x - 35, 135, x, 48)
  c.fillStyle = '#67caff40'
  c.fill()
  stroke(c, blue, 2)
  const ray = (a: number, b: number, col: string) => {
    const slope = b - a
    line(c, x, a, 834, a + slope * 414, col, 2.5)
    if (s.image < 0) line(c, x, a, ix, iy, col, 1.8, [6, 6])
  }
  line(c, ox, y - h, x, y - h, amber, 2.5)
  ray(y - h, y - h + p.height / p.f, amber)
  line(c, ox, y - h, x, y, teal, 2.5)
  ray(y, y + p.height / s.d, teal)
  for (const sign of [-1, 1]) {
    const xx = x + sign * k * p.f
    dot(c, xx, y, 5, blue)
    label(c, sign < 0 ? 'F' : 'F′', xx, y + 27, blue, 19)
  }
  arrow(c, ox, y, ox, y - h, amber, 5)
  if (!outside) arrow(c, ix, y, ix, iy, teal, 5)
  label(c, 'Vật', ox, y - h - 19, amber)
  label(
    c,
    !finite ? 'Ảnh ở vô cực' : (s.image > 0 ? 'Ảnh thật' : 'Ảnh ảo') + (outside ? ' ngoài khung' : ''),
    800,
    33,
    teal,
    21,
    'right',
  )
}
