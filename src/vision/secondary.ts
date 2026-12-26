import type { Point } from '../experiments/incline/model.ts'
import { dist, point, type Shape } from './types.ts'

// When a barrier touches a ramp its outer contour is no longer a triangle.
// Intersect long strokes, requiring the base and upright to meet the diagonal.
export function joinedRamp(lines: Int32Array, size: number): Shape | undefined {
  const segments = []
  for (let i = 0; i < Math.min(lines.length, 800); i += 4) {
    const [x, y, u, v] = lines.subarray(i, i + 4)
    const a = point(x, y),
      b = point(u, v)
    segments.push({ a, b, dx: Math.abs(x - u), dy: Math.abs(y - v), len: dist(a, b) })
  }
  segments.sort((a, b) => b.len - a.len)
  const bases = segments.filter((s) => s.dx > size * 0.27 && s.dy < s.dx * 0.1)
  const legs = segments.filter((s) => s.dy > size * 0.075 && s.dx < s.dy * 0.14)
  const tolerance = size * 0.11
  for (const s of segments) {
    if (s.dy < s.dx * 0.14 || s.dy > s.dx * 1.25 || s.dx < size * 0.26) continue
    const [a, b] = s.a.y < s.b.y ? [s.a, s.b] : [s.b, s.a]
    for (const base of bases) {
      const y = (base.a.y + base.b.y) / 2
      if (Math.abs(y - b.y) > tolerance || base.dx < s.dx * 0.65) continue
      const leg = legs.find(
        (l) =>
          Math.abs(l.a.x - a.x) < tolerance &&
          Math.abs(Math.max(l.a.y, l.b.y) - y) < tolerance &&
          Math.abs(Math.min(l.a.y, l.b.y) - a.y) < tolerance,
      )
      if (!leg) continue
      const x = (leg.a.x + leg.b.x) / 2
      const slope = (b.y - a.y) / (b.x - a.x)
      const top = point(x, a.y + slope * (x - a.x)),
        foot = point(a.x + (y - a.y) / slope, y)
      if (
        [x, foot.x].some((v) => Math.min(Math.abs(base.a.x - v), Math.abs(base.b.x - v)) > tolerance * 1.5)
      )
        continue
      return { kind: 'ramp', points: [top, foot, point(x, y)] }
    }
  }
}

// Classify a small contour in its own coordinate frame, regardless of arrow direction.
export function secondary(poly: Point[], hull: Point[], scale: number): Shape | undefined {
  if (hull.length < 2 || hull.length > 64) return
  let length = 0,
    a = hull[0],
    b = hull[1]
  for (const p of hull)
    for (const q of hull)
      if (dist(p, q) > length) {
        length = dist(p, q)
        a = p
        b = q
      }
  if (length < scale * 0.071) return
  const dx = (b.x - a.x) / length,
    dy = (b.y - a.y) / length
  const coords = hull.map((p) => ({
    t: ((p.x - a.x) * dx + (p.y - a.y) * dy) / length,
    u: ((p.y - a.y) * dx - (p.x - a.x) * dy) / length,
  }))
  const left = coords.reduce((l, c) => (c.u < l.u ? c : l)),
    right = coords.reduce((r, c) => (c.u > r.u ? c : r))
  const mid = (left.t + right.t) / 2
  if (
    left.u < -0.1 &&
    right.u > 0.1 &&
    Math.abs(left.t - right.t) < 0.24 &&
    (mid < 0.4 || mid > 0.6) &&
    Math.abs(left.u + right.u) < 0.18 &&
    coords.every((p) => Math.abs(p.u) < 0.1 || Math.abs(p.t - mid) < 0.24)
  ) {
    return { kind: 'gravity', points: mid > 0.5 ? [a, b] : [b, a] }
  }
  if (right.u - left.u < 0.135 && length > scale * 0.105) return { kind: 'line', points: [a, b] }
  if (poly.length !== 4 || length < scale * 0.09) return
  const lengths = poly.map((p, i) => dist(p, poly[(i + 1) % 4]))
  if (lengths.some((l, i) => l < length * 0.15 || Math.abs(l - lengths[(i + 2) % 4]) > length * 0.25))
    return
  for (let i = 0; i < 4; i++) {
    const c = poly[i],
      p = poly[(i + 1) % 4],
      q = poly[(i + 3) % 4]
    if (Math.abs((p.x - c.x) * (q.x - c.x) + (p.y - c.y) * (q.y - c.y)) > 0.42 * dist(c, p) * dist(c, q))
      return
  }
  return { kind: 'box', points: poly }
}
