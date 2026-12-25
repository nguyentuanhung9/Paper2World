import { ballAt, fitRamp, frame, groundVertex, rad, rampLengthLabel } from './geometry.ts'
import type { Ramp } from './model.ts'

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

function surface(ctx: CanvasRenderingContext2D, ramp: Ramp, angle: number) {
  const { top, foot } = ramp
  const vertex = groundVertex(ramp)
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
  ctx.translate(foot.x - Math.cos(theta/2)*labelRadius,foot.y - Math.sin(theta/2)*labelRadius)
  if(flip) ctx.scale(-1,1)
  ctx.fillText(angle + '°',0,0)
  ctx.restore()

  ctx.save()
  const shift = Math.min(25, height * 0.3)
  ctx.translate(top.x + 0.36 * surfaceWidth - shift * Math.sin(theta),
                top.y + 0.36 * height + shift * Math.cos(theta))
  ctx.rotate(theta)
  if(flip) ctx.scale(-1,1)
  ctx.font = '550 18px "Inter Variable", sans-serif'
  ctx.fillStyle = '#b6dcff'
  ctx.fillText(rampLengthLabel(), 0, 0)
  ctx.restore()
}

function drawBall(ctx: CanvasRenderingContext2D, ramp: Ramp, distance: number) {
  const { x, y, radius: r } = ballAt(ramp, distance)
  const paint = ctx.createRadialGradient(x - r * 0.36, y - r * 0.47, r * 0.06, x, y, r * 1.03)
  paint.addColorStop(0, '#ffdf8a')
  paint.addColorStop(.44, '#ffad36')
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

  // Direction of gravity stays vertical. Keep the arrow clear of both the ramp and ball.
  const ax = Math.min(frame.width - 40, x + r + 20)
  const ay = y - 5
  ctx.lineWidth = 3.2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#ff6e6b'
  ctx.beginPath()
  ctx.moveTo(ax, ay - 21)
  ctx.lineTo(ax, ay + 21)
  ctx.moveTo(ax - 7, ay + 12)
  ctx.lineTo(ax, ay + 21)
  ctx.lineTo(ax + 7, ay + 12)
  ctx.stroke()
  ctx.fillStyle = ctx.strokeStyle
  ctx.font = 'italic 600 21px "Inter Variable", sans-serif'
  ctx.translate(ax + 18,ay - 1)
  if(ctx.getTransform().a < 0) ctx.scale(-1,1)
  ctx.fillText('g',0,0)
}

export function drawSimulation(ctx: CanvasRenderingContext2D, angle: number, distance: number, mirrored=false) {
  const ramp = fitRamp(angle)
  grid(ctx)
  if(mirrored){ctx.translate(frame.width,0);ctx.scale(-1,1)}
  surface(ctx, ramp, angle)
  drawBall(ctx, ramp, distance)
}
