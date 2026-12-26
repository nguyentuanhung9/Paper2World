import { fitRamp, frame, rad, rampLengthLabel } from './geometry.ts'
import type { Motion } from './motion.ts'
import { point, clamp } from '../../vision/types.ts'
import { calibration, type Point, type Ramp } from './model.ts'

function grid(ctx: CanvasRenderingContext2D) {
  const { width, height } = frame
  const glow = ctx.createRadialGradient(270, 250, 16, 270, 180, 335)
  glow.addColorStop(0, '#142f50')
  glow.addColorStop(1, '#0d1c30')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)
  for (let x = 0; x <= width; x += 24) {
    ctx.fillStyle = x % 120 ? '#689de31c' : '#689de32b'
    ctx.fillRect(x, 0, 1, height)
  }
  for (let y = 18; y <= height; y += 24) {
    ctx.fillStyle = (y - 18) % 120 ? '#689de31c' : '#689de32b'
    ctx.fillRect(0, y, width, 1)
  }
}

function surface(ctx: CanvasRenderingContext2D, ramp: Ramp, angle: number, vertex: Point) {
  const { top, foot } = ramp
  const theta = rad(angle)
  const surfaceWidth = foot.x - top.x
  const height = foot.y - top.y
  const fill = ctx.createLinearGradient(top.x, top.y, top.x, foot.y)
  fill.addColorStop(0, '#449bffab')
  fill.addColorStop(1, '#2169cd57')
  ctx.beginPath()
  ctx.moveTo(top.x, top.y)
  ctx.lineTo(foot.x, foot.y)
  ctx.lineTo(vertex.x, vertex.y)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#55a9ff'
  ctx.lineWidth = 2.2
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(top.x, top.y)
  ctx.lineTo(foot.x, foot.y)
  ctx.strokeStyle = '#86c8ff'
  ctx.lineWidth = 3
  ctx.stroke()

  // Angle at the foot, measured from the horizontal.
  const arcRadius = Math.min(65, surfaceWidth * 0.2)
  ctx.beginPath()
  ctx.moveTo(foot.x, foot.y)
  ctx.arc(foot.x, foot.y, arcRadius, Math.PI, Math.PI + theta)
  ctx.fillStyle = 'rgba(86,177,255,.20)'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(foot.x, foot.y, arcRadius, Math.PI, Math.PI + theta)
  ctx.lineWidth = 1.8
  ctx.strokeStyle = '#91d3ff'
  ctx.stroke()
  ctx.fillStyle = '#c6e7ff'
  ctx.font = '600 18px "Inter Variable", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const labelRadius = Math.max(arcRadius + 33, 14 / Math.sin(theta / 2))
  const flip = ctx.getTransform().a < 0
  ctx.save()
  ctx.translate(foot.x - Math.cos(theta / 2) * labelRadius, foot.y - Math.sin(theta / 2) * labelRadius)
  if (flip) ctx.scale(-1, 1)
  ctx.fillText(angle + '°', 0, 0)
  ctx.restore()

  ctx.save()
  const shift = Math.min(25, height * 0.3)
  ctx.translate(
    top.x + 0.36 * surfaceWidth - shift * Math.sin(theta),
    top.y + 0.36 * height + shift * Math.cos(theta),
  )
  ctx.rotate(theta)
  if (flip) ctx.scale(-1, 1)
  ctx.font = '550 18px "Inter Variable", sans-serif'
  ctx.fillStyle = '#b6dcff'
  ctx.fillText(rampLengthLabel(), 0, 0)
  ctx.restore()
}

function drawBall(ctx: CanvasRenderingContext2D, { x, y }: Point, r: number, g: Point) {
  const paint = ctx.createRadialGradient(x - r * 0.36, y - r * 0.47, r * 0.06, x, y, r * 1.03)
  paint.addColorStop(0, '#ffdf8a')
  paint.addColorStop(0.44, '#ffad36')
  paint.addColorStop(1, '#ef701a')
  ctx.save()
  ctx.shadowColor = '#fa861d4d'
  ctx.shadowBlur = 18
  ctx.fillStyle = paint
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
  ctx.restore()
  ctx.lineWidth = 1
  ctx.strokeStyle = '#ffcb6c'
  ctx.stroke()

  const ax = clamp(x + r + 32, 37, frame.width - 42)
  const ay = clamp(y - 5, 32, frame.height - 32)
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#ff6e6b'
  ctx.save()
  ctx.translate(ax, ay)
  ctx.rotate(Math.atan2(-g.x, g.y))
  ctx.beginPath()
  ctx.moveTo(0, -21)
  ctx.lineTo(0, 21)
  ctx.moveTo(-7, 12)
  ctx.lineTo(0, 21)
  ctx.lineTo(7, 12)
  ctx.stroke()
  ctx.restore()
  ctx.fillStyle = ctx.strokeStyle
  ctx.font = 'italic 600 20px "Inter Variable", sans-serif'
  ctx.translate(ax + 18 * g.y, ay - 18 * g.x)
  if (ctx.getTransform().a < 0) ctx.scale(-1, 1)
  ctx.fillText('g', 0, 0)
}

export function drawSimulation(ctx: CanvasRenderingContext2D, angle: number, motion: Motion, time: number) {
  const { foot, corner, radius, unit, blocks, mirrored } = motion
  const { position } = motion.at(time)
  const ref = fitRamp(angle)
  const normal = calibration(ref).pixelsPerMetre
  // Expand the camera only when necessary to follow a free ball beyond the ramp.
  const pts = [point(0, 0), foot, corner, ...blocks.flat(), position]
  const xs = pts.map((p) => p.x),
    ys = pts.map((p) => p.y)
  const left = Math.min(...xs, position.x - radius),
    right = Math.max(...xs, position.x + radius)
  const top = Math.min(...ys, position.y - radius),
    bottom = Math.max(...ys, position.y + radius)
  const scale = Math.min(normal, 438 / (right - left), 242 / (bottom - top))
  const x0 = clamp(ref.top.x, 41 - left * scale, 499 - right * scale)
  const y0 = clamp(ref.top.y, 29 - top * scale, 271 - bottom * scale)
  const screen = (p: Point) => point(x0 + p.x * scale, y0 + p.y * scale)
  grid(ctx)
  if (mirrored) {
    ctx.translate(frame.width, 0)
    ctx.scale(-1, 1)
  }
  surface(ctx, { top: point(x0, y0), foot: screen(foot) }, angle, screen(corner))
  for (const block of blocks) {
    ctx.beginPath()
    for (const p of block) {
      const { x, y } = screen(p)
      ctx.lineTo(x, y)
    }
    if (block.length > 2) {
      ctx.closePath()
      ctx.fillStyle = '#24625f'
      ctx.fill()
    }
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#6de5cc'
    ctx.lineWidth = block.length > 2 ? 2.5 : 4
    ctx.stroke()
  }
  drawBall(ctx, screen(position), radius * scale, unit)
}
