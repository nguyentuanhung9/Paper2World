import { clamp, type Values } from '../../lab/physics.ts'

// Use a shared zoom on a ladder of scales. Refitting both axes independently to each
// flight would turn every ground-to-ground parabola into the same picture.
export function viewport(s: Values, previous?: Values) {
  const w = Math.max(s.range, previous?.range ?? 0)
  const h = Math.max(s.peak, previous?.peak ?? 0)
  const falling = w === 0,
    base = 368,
    origin = falling ? 420 : 96
  const aspect = falling ? 1 : clamp((1.9 * w) / h, 0.53, 1.45)
  const fit = Math.min(w ? 656 / w : Infinity, 274 / (h * aspect))
  const zoom = 16 * 2 ** (Math.floor(Math.log2(fit / 16) * 4) / 4)
  const sx = zoom,
    sy = zoom * aspect
  const X = (x: number) => origin + x * sx,
    Y = (y: number) => base - y * sy
  const seekAt = (x: number, y: number) =>
    falling ? Math.sqrt(clamp(1 - (base - y) / (sy * h), 0, 1)) : clamp((x - origin) / (sx * s.range), 0, 1)
  return { falling, base, origin, X, Y, sx, sy, seekAt, width: 656 / sx, height: 274 / sy }
}
