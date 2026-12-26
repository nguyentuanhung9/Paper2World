import { sampleRamp } from './model.ts'
import { ballAt, frame, groundVertex, rampLengthLabel } from './geometry.ts'

/** Fixed source drawing. Repainting at a different pixel ratio must preserve the pen strokes. */
export function drawPaper(ctx: CanvasRenderingContext2D) {
  const { width, height } = frame
  const tint = ctx.createLinearGradient(0, 0, width, height)
  tint.addColorStop(0, '#f3ebd9')
  tint.addColorStop(0.38, '#faf5e9')
  tint.addColorStop(1, '#f3eddf')
  ctx.fillStyle = tint
  ctx.fillRect(0, 0, width, height)

  let seed = 25467
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  ctx.fillStyle = 'rgba(88,53,13,.055)'
  for (let i = 0; i < 14800; i++) {
    ctx.fillRect(random() * width, random() * height, random() * 1.8, 0.7)
  }
  ctx.fillStyle = 'rgba(69,126,181,.27)'
  for (let y = 18; y < height; y += 24) ctx.fillRect(0, y, width, 1)
  ctx.fillStyle = 'rgba(213,91,82,.35)'
  ctx.fillRect(37, 0, 1.2, height)

  const ink = '#263554'
  ctx.strokeStyle = ink
  ctx.fillStyle = ink
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  function pen(x1: number, y1: number, x2: number, y2: number, weight = 3, jitter = 1.4) {
    const pieces = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 13))
    ctx.lineWidth = weight
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    let x = x1, y = y1
    for (let i = 1; i <= pieces; i++) {
      const nx = x1 + (x2 - x1) * i / pieces + (random() - .5) * jitter
      const ny = y1 + (y2 - y1) * i / pieces + (random() - .5) * jitter
      ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2)
      x = nx
      y = ny
    }
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  const { top, foot } = sampleRamp
  const corner = groundVertex(sampleRamp)
  const theta = Math.atan2(foot.y - top.y, foot.x - top.x)
  const ball = ballAt(sampleRamp, 0)
  const { x, y, radius } = ball
  // Small strokes in the support and a second pass along the long edges.
  ctx.globalAlpha = 0.65
  for (let i = corner.x + 6; i < foot.x - 2; i += 11 + random() * 4) {
    pen(i, foot.y + 2, i - 7 - 4 * random(), foot.y + 10 + 3 * random(), 1.3)
  }
  ctx.globalAlpha = 1
  pen(top.x, top.y - 1, corner.x - 1, corner.y + 2, 3.25, 3.3)
  pen(corner.x - 3, corner.y, foot.x + 4, foot.y - 1, 3, 2.6)
  pen(top.x - 1, top.y, foot.x + 1, foot.y, 3.3, 3.8)
  ctx.globalAlpha = 0.56
  pen(top.x + 2, top.y + 1, foot.x - 1, foot.y - 1, 1.25, 5)
  pen(corner.x - 2, corner.y - 2, foot.x, foot.y + 1, 1.05, 4)
  pen(top.x + 2, top.y, corner.x, corner.y, 1.05, 4.8)
  ctx.globalAlpha = 1
  // A hand-sketched ring, imperfect at the seam.
  for (const pass of [0, 1]) {
    ctx.beginPath()
    ctx.lineWidth = pass ? 1.15 : 3.1
    for (let i = 0; i <= 68; i++) {
      const t = (i / 64) * 2 * Math.PI + 0.7
      const r = radius + 0.55 * Math.sin(3 * t) + 0.55 * Math.cos(5 * t) + pass * 1.45
      ctx.lineTo(x + (r + 0.6) * Math.cos(t) + random() * 0.7, y + r * Math.sin(t))
    }
    ctx.stroke()
  }

  const arrowX = x + 44
  pen(arrowX + 1, y - 23, arrowX, y + 19, 2.9)
  pen(arrowX, y + 20, arrowX - 8, y + 8, 2.7)
  pen(arrowX, y + 20, arrowX + 8, y + 8, 2.7)
  ctx.font = 'italic 28px "Patrick Hand", cursive'
  ctx.fillText('g', arrowX + 12, y + 2)
  ctx.beginPath()
  ctx.lineWidth = 2.2
  ctx.arc(foot.x, foot.y, 63, Math.PI + .01, Math.PI + theta - .01)
  ctx.stroke()
  ctx.font = '26px "Patrick Hand", cursive'
  ctx.fillText(Math.round(theta * 180 / Math.PI) + '°', foot.x - 115, foot.y - 10)
  ctx.save()
  ctx.translate((top.x + foot.x) / 2, (top.y + foot.y) / 2)
  ctx.rotate(theta - 0.035)
  ctx.textAlign = 'center'
  ctx.font = '28px "Patrick Hand", cursive'
  ctx.fillText(rampLengthLabel(), 0, -13)
  ctx.restore()
}

// The sample goes through the same recognition pipeline as a normal upload.
export async function examplePhoto():Promise<Blob> {
  await document.fonts.load('26px "Patrick Hand"')
  const page = document.createElement('canvas')
  page.width = frame.width * 2
  page.height = frame.height * 2
  const ctx = page.getContext('2d')!
  ctx.scale(2,2)
  drawPaper(ctx)
  ctx.strokeStyle='#263554'
  ctx.lineWidth=3.2
  ctx.beginPath()
  ctx.moveTo(319,136)
  ctx.lineTo(376,135)
  ctx.lineTo(377,175)
  ctx.lineTo(318,176)
  ctx.closePath()
  ctx.moveTo(394,135)
  ctx.lineTo(432,188)
  ctx.stroke()
  return new Promise((resolve,reject)=>page.toBlob(photo=>photo?resolve(photo):reject(Error('Không tạo được hình mẫu.'))))
}
