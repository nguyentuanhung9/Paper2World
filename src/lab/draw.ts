import type { Run, Values } from './physics'
export type Ctx = CanvasRenderingContext2D
export type Frame = { c: Ctx; p: Values; s: Values; t: number; run: Run; vectors: boolean; ghost?: Run }
export const W = 840,
  H = 420,
  teal = '#52f1cc',
  amber = '#ffb452',
  blue = '#72baff',
  pink = '#ff818f',
  muted = '#b2c7dc',
  violet = '#be9cff'
export const fmt = (x: number, d = 2) =>
  Number.isNaN(x)
    ? '—'
    : !Number.isFinite(x)
      ? '∞'
      : Math.abs(x) < 0.005 && Math.abs(x) > 1e-8
        ? Number(x.toPrecision(2)).toString()
        : (Math.abs(x) < 1e-8 ? 0 : x).toFixed(d)
export function stroke(c: Ctx, color: string, width = 2, dash: number[] = []) {
  c.lineWidth = width
  c.strokeStyle = color
  c.setLineDash(dash)
  c.stroke()
  c.setLineDash([])
}
export function line(
  c: Ctx,
  x: number,
  y: number,
  X: number,
  Y: number,
  color = muted,
  width = 2,
  dash: number[] = [],
) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  stroke(c, color, width, dash)
}
export function label(
  c: Ctx,
  text: string,
  x: number,
  y: number,
  color = muted,
  size = 20,
  align: CanvasTextAlign = 'center',
) {
  c.fillStyle = color
  c.font = '550 ' + size + 'px "Inter Variable", sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(text, x, y)
}
export function dot(c: Ctx, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  c.fillStyle = color
  c.fill()
}
export function ball(c: Ctx, x: number, y: number, r: number, cool = false) {
  const grad = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 0, x, y, r)
  grad.addColorStop(0, cool ? '#edffff' : '#fff9cf')
  grad.addColorStop(0.48, cool ? '#56fcd9' : '#ffb541')
  grad.addColorStop(1, cool ? '#00a8a6' : '#fb6c26')
  c.save()
  c.shadowBlur = 20
  c.shadowColor = cool ? '#1afeda80' : '#ff9818a6'
  dot(c, x, y, r, grad)
  c.restore()
  stroke(c, cool ? '#a6ffed' : '#ffdc8e', 1.5)
}
export function arrow(c: Ctx, x: number, y: number, X: number, Y: number, color = teal, w = 3) {
  const l = Math.hypot(X - x, Y - y)
  if (l < 3) return
  const b = Math.min(14, l * 0.46)
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(Y - y, X - x))
  line(c, 0, 0, l - b * 0.65, 0, color, w)
  c.beginPath()
  c.moveTo(l, 0)
  c.lineTo(l - b, -b * 0.5)
  c.lineTo(l - b, b * 0.5)
  c.closePath()
  c.fillStyle = color
  c.fill()
  c.restore()
}
export function grid(c: Ctx) {
  const g = c.createRadialGradient(420, 210, 5, 420, 210, 460)
  g.addColorStop(0, '#193047')
  g.addColorStop(1, '#0c1727')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < W; i += 42) line(c, i, 0, i, H, '#93c5ff12', 1)
  for (let i = 0; i < H; i += 42) line(c, 0, i, W, i, '#93c5ff12', 1)
}
