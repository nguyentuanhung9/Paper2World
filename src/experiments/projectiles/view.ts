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
} from '../../lab/draw'
import { type Run, clamp } from '../../lab/physics'
import { valley } from './valley'

function interval(max: number, count: number) {
  const approx = max / count,
    scale = 10 ** Math.floor(Math.log10(approx))
  return [1, 2, 2.5, 5, 10].find((n) => n >= approx / scale)! * scale
}
export function projectile({ c, p, s, run, t, vectors, ghost }: Frame) {
  valley(c)
  const falling = !s.range,
    base = 368,
    origin = falling ? 420 : 96
  const prev = ghost?.at(0),
    width = Math.max(s.range, prev?.range ?? 0),
    height = Math.max(s.peak, prev?.peak ?? 0)
  const sx = falling ? 0 : 656 / width,
    sy = 274 / height
  const X = (x: number) => origin + x * sx,
    Y = (y: number) => base - y * sy
  const dy = interval(height, 5)
  for (let i = 1; i * dy <= height * 1.05; i++) {
    const y = Y(dy * i)
    line(c, origin, y, 799, y, '#b0eeff27', 1, [4, 6])
    label(c, String(+(i * dy).toFixed(5)), origin - 18, y, '#c7dbea', 17, 'right')
  }
  arrow(c, origin, base, origin, 34, '#cde9f89c', 1.5)
  label(c, 'y (m)', origin - 14, 35, muted, 17, 'right')
  if (!falling) {
    const dx = interval(width, 7)
    for (let i = 0; i * dx <= width * 1.02; i++) {
      const x = X(i * dx)
      if (i) line(c, x, base, x, 66, '#b0eeff21', 1, [4, 6])
      line(c, x, base, x, base + 6)
      label(c, String(+(dx * i).toFixed(5)), x, base + 25, muted, 17)
    }
    arrow(c, origin, base, 814, base, '#d0f1ff99', 1.5)
    label(c, 'x (m)', 810, base + 25, muted, 17)
  }
  const top = Y(p.h)
  if (p.h > 0) {
    c.fillStyle = '#0d202b'
    c.fillRect(origin - 52, top, 52, base - top)
    for (let y = top + 12; y < base - 18; y += 22)
      line(c, origin - 48, y, origin - 30, y + 16, '#36576c', 2)
    line(c, origin - 59, top, origin + 3, top, '#9fc2d6', 5)
  }
  const curve = (a: Run, end: number, color: string, thickness: number, dash: number[] = []) => {
    c.beginPath()
    for (let j = 0; j <= 100; j++) {
      const point = a.at((end * j) / 100)
      c.lineTo(X(point.x), Y(point.y))
    }
    stroke(c, color, thickness, dash)
  }
  if (ghost) curve(ghost, ghost.duration, '#ffc270', 3, [3, 8])
  curve(run, run.duration, '#82fbe1ce', 2.6, [8, 9])
  c.save()
  c.shadowColor = teal
  c.shadowBlur = 10
  curve(run, t, teal, 3.8)
  c.restore()
  for (let j = 1; j < 20 && j / 20 < t / run.duration; j++) {
    const a = run.at((run.duration * j) / 20)
    dot(c, X(a.x), Y(a.y), 3.9, '#d1fff3')
  }
  if (p.angle) {
    const alpha = Math.atan2(run.at(0).vy * sy, s.vx * sx)
    c.beginPath()
    c.moveTo(origin, top)
    c.arc(origin, top, 61, -alpha, 0)
    c.fillStyle = '#ffb8512b'
    c.fill()
    c.beginPath()
    c.arc(origin, top, 61, -alpha, 0)
    stroke(c, amber, 2)
    line(c, origin, top, origin + 81, top, amber, 1.5)
    label(c, p.angle + '°', origin + 85, top - 22, '#ffce88', 20)
    const peakX = X(s.apex * s.vx)
    if (peakX > origin + 85) {
      line(c, peakX, Y(s.peak), peakX, base, '#cefffa72', 1.5, [5, 6])
      dot(c, peakX, Y(s.peak), 5, '#123042')
      stroke(c, teal, 2)
      label(c, 'H = ' + fmt(s.peak) + ' m', peakX, Y(s.peak) - 27, '#adf6e2', 19)
    }
  }
  dot(c, origin, top, 6, teal)
  const target = X(s.range)
  if (!falling) {
    line(c, target, base, target, base - 53, '#ffeed1', 3)
    c.fillStyle = amber
    c.beginPath()
    c.moveTo(target + 1, base - 54)
    c.lineTo(target + 31, base - 44)
    c.lineTo(target + 1, base - 33)
    c.fill()
    dot(c, target, base, 5, amber)
  }
  const x = X(s.x),
    y = Y(s.y)
  if (vectors) {
    const dx = s.vx * sx,
      dy = -s.vy * sy,
      m = Math.hypot(dx, dy)
    const len = Math.min(
      105,
      ((818 - x) * m) / Math.max(dx, 0.001),
      ((base + 6 - y) * m) / Math.max(dy, 0.001),
    )
    if (m > 0 && len > 18) {
      const u = (dx / m) * len,
        w = (dy / m) * len
      if (Math.abs(w) > 16 && u > 16) {
        line(c, x, y, x + u, y, blue, 1.8, [5, 5])
        line(c, x + u, y, x + u, y + w, blue, 1.8, [5, 5])
      }
      arrow(c, x, y, x + u, y + w, amber, 3.5)
      label(c, 'v', clamp(x + u + 15, 30, 827), y + w + 4, amber, 22)
    }
  }
  if (falling) label(c, 'h = ' + fmt(s.y) + ' m', x + 36, y, '#eafaff', 22, 'left')
  ball(c, x, y, 14)
}
