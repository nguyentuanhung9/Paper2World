import { Gauge, Route } from 'lucide-react'
import { CanvasView, type Paint } from '../../canvas/CanvasView'
import type { Motion } from './motion.ts'
import { controls, slopeLength } from './model.ts'
import { rad } from './geometry.ts'

/** Compact, fixed-scale plot. The dot marks the displayed time, including on the plateau. */
function plot(time: number, max: number, color: string, valueAt: (t: number) => number): Paint {
  return (ctx) => {
    const duration = controls.time.max
    const x = (t: number) => 9 + (142 * t) / duration
    const y = (t: number) => 57 - (47 * valueAt(t)) / max
    ctx.lineWidth = 1
    ctx.strokeStyle = '#a4b6db17'
    ctx.beginPath()
    for (let i = 0; i <= 4; i++) {
      ctx.moveTo(x(i / 2), 5)
      ctx.lineTo(x(i / 2), 58)
    }
    for (const v of [10, 33.5, 57]) {
      ctx.moveTo(9, v)
      ctx.lineTo(151, v)
    }
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x(0), y(0))
    for (let i = 1; i <= 100; i++) ctx.lineTo(x((duration * i) / 100), y((duration * i) / 100))
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.strokeStyle = color
    ctx.stroke()
    ctx.lineTo(151, 58)
    ctx.lineTo(9, 58)
    const fade = ctx.createLinearGradient(0, 9, 0, 62)
    fade.addColorStop(0, color + '46')
    fade.addColorStop(1, color + '04')
    ctx.fillStyle = fade
    ctx.fill()
    ctx.fillStyle = color + '73'
    ctx.fillRect(x(time) - 0.5, y(time), 1, 58 - y(time))
    ctx.beginPath()
    ctx.arc(x(time), y(time), 7, 0, Math.PI * 2)
    ctx.fillStyle = color + '33'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x(time), y(time), 3.8, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.25
    ctx.stroke()
  }
}

export function Metrics({ motion, time }: { motion: Motion; time: number }) {
  const { acceleration } = motion
  const { distance } = motion.at(time)
  const maxAcceleration = Math.max(
    Math.abs(acceleration),
    controls.gravity.max * Math.sin(rad(controls.angle.max)),
  )
  const data = [
    {
      key: 'acceleration',
      name: 'Gia tốc dọc mặt phẳng',
      value: acceleration,
      unit: 'm/s²',
      Icon: Gauge,
      paint: plot(time, maxAcceleration, '#ae95ff', () => Math.abs(acceleration)),
      label: 'Độ lớn thành phần trọng trường dọc dốc',
    },
    {
      key: 'distance',
      name: 'Quãng đường',
      value: distance,
      unit: 'm',
      Icon: Route,
      paint: plot(
        time,
        Math.max(slopeLength, motion.at(2).distance),
        '#60c4fe',
        (t) => motion.at(t).distance,
      ),
      label: 'Quãng đường theo thời gian',
    },
  ]
  return (
    <section className="metrics pair" aria-label="Kết quả tính toán">
      {data.map(({ key, name, value, unit, Icon, paint, label }) => (
        <article className={'panel metric ' + key} key={key}>
          <div>
            <h2>
              <Icon size={19} aria-hidden />
              {name}
            </h2>
            <p id={key}>
              {value.toFixed(2)} <span>{unit}</span>
            </p>
          </div>
          <div className="graph" title={label + ' (0–2 s)'}>
            <CanvasView width={160} height={66} label={label} paint={paint} />
          </div>
        </article>
      ))}
    </section>
  )
}
