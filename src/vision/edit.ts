import type { Point } from '../experiments/incline/model.ts'
import { clamp, dist, point, type Kind, type Shape, type Photo } from './types.ts'

export const names = {
  ball: 'Bóng',
  ramp: 'Mặt dốc',
  box: 'Chữ nhật',
  line: 'Đoạn thẳng',
  gravity: 'Trọng lực',
}
export const kinds = Object.keys(names) as Kind[]
export const colors = {
  ball: '#f97316',
  ramp: '#0781ee',
  box: '#009e82',
  line: '#009e82',
  gravity: '#e33742',
}
export const unique = (kind: Kind) => kind === 'ball' || kind === 'ramp' || kind === 'gravity'

export function makeShape(kind: Kind, photo: Photo, prev?: Shape): Shape {
  const { width: w, height: h } = photo
  const size = Math.min(w, h)
  const pts = prev?.points
  const xs = pts?.map((p) => p.x),
    ys = pts?.map((p) => p.y)
  const cx = xs ? (Math.min(...xs) + Math.max(...xs)) / 2 : w * (kind === 'ball' ? 0.25 : 0.5)
  const cy = ys ? (Math.min(...ys) + Math.max(...ys)) / 2 : h * (kind === 'ball' ? 0.23 : 0.5)
  const a = Math.max(
    size * 0.05,
    xs ? (Math.max(...xs) - Math.min(...xs)) / 2 : kind === 'ramp' ? w * 0.31 : w * 0.09,
  )
  const b = Math.max(
    size * 0.04,
    ys ? (Math.max(...ys) - Math.min(...ys)) / 2 : kind === 'ramp' ? h * 0.19 : h * 0.065,
  )
  const x = clamp(cx, a, w - a),
    y = clamp(cy, b, h - b)
  const r = pts ? Math.min(a, b) : size * 0.064
  const tl = point(x - a, y - b),
    br = point(x + a, y + b),
    bl = point(x - a, y + b)
  const points = {
    ball: [point(x, y), point(x + r, y)],
    ramp: [tl, br, bl],
    box: [tl, point(x + a, y - b), br, bl],
    gravity: pts ? [pts[0], pts[1]] : [point(x, y - 0.13 * size), point(x, y + 0.13 * size)],
    line: pts ? [pts[0], pts[1]] : [point(x, y - 0.14 * size), point(x, y + 0.14 * size)],
  }
  return { kind, points: points[kind] }
}

export function moveHandle(shape: Shape, index: number, to: Point, photo: Photo): Shape {
  const { points, kind } = shape
  const { width: w, height: h } = photo
  const target = point(clamp(to.x, 0, w), clamp(to.y, 0, h))
  const copy = points.slice()
  if (kind === 'ball' && index === 0) {
    const r = dist(points[0], points[1])
    const x = clamp(target.x, r, w - r),
      y = clamp(target.y, r, h - r)
    return { kind, points: [point(x, y), point(x + r, y)] }
  }
  if (kind === 'box') {
    // Change one corner while retaining the rectangular axes, including rotated boxes.
    const c = points[(index + 2) % 4]
    for (const j of [(index + 1) % 4, (index + 3) % 4]) {
      const u = points[j].x - c.x,
        v = points[j].y - c.y
      const k = ((target.x - c.x) * u + (target.y - c.y) * v) / (u * u + v * v)
      if (k <= 0) return shape
      copy[j] = point(c.x + u * k, c.y + v * k)
    }
  }
  copy[index] = target
  if (
    copy.some(
      (p, i) =>
        !Number.isFinite(p.x + p.y) ||
        dist(p, copy[(i + 1) % copy.length]) < 5 ||
        p.x < 0 ||
        p.x > w ||
        p.y < 0 ||
        p.y > h,
    )
  )
    return shape
  if (kind === 'ball' && dist(copy[0], copy[1]) > Math.min(w, h) * 0.25) return shape
  return { kind, points: copy }
}

export function invalid(shapes: Shape[]) {
  const r = shapes.find((s) => s.kind === 'ramp')
  if (r) {
    const [a, b, c] = r.points
    const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
    if (Math.abs(a.x - b.x) < 10 || b.y - a.y < 6 || Math.sign(b.x - a.x) * cross < 0.025 * dist(a, b) ** 2)
      return 'Kéo đỉnh 1 lên cao hơn chân dốc 2 và đặt đỉnh 3 bên dưới cạnh nghiêng.'
  }
  return ''
}
