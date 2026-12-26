import { Circle, Edge, Polygon, World } from 'planck'
import { clamp, dist, point, sourceRamp, type Shape } from '../../vision/types.ts'
import { calibration, controls, sampleIncline, slopeLength, type Point, type Settings } from './model.ts'
import { ballRadius, rad } from './geometry.ts'

export const frequency = 120
type State = { position: Point; distance: number }
export type Motion = ReturnType<typeof trajectory>

// Metres, y positive down, x pointing to the low end. Reflect only at the I/O boundary.
export function trajectory(settings: Settings, shapes: Shape[]) {
  const ramp = sourceRamp(shapes)
  const direction = ramp && ramp.foot.x < ramp.top.x ? -1 : 1
  const theta = rad(settings.angle)
  const tangent = point(Math.cos(theta), Math.sin(theta))
  const foot = point(slopeLength * tangent.x, slopeLength * tangent.y)
  const scale = ramp ? calibration(ramp).pixelsPerMetre : 1
  const delta = theta - (ramp ? rad(calibration(ramp).angle) : theta)
  function world(p: Point) {
    if (!ramp) return p
    const x = (direction * (p.x - ramp.top.x)) / scale,
      y = (p.y - ramp.top.y) / scale
    return point(x * Math.cos(delta) - y * Math.sin(delta), x * Math.sin(delta) + y * Math.cos(delta))
  }
  const circle = shapes.find((s) => s.kind === 'ball')?.points
  const radius = circle ? clamp(dist(circle[0], circle[1]) / scale, 0.035, 1) : ballRadius
  const blocks = shapes.filter((s) => s.kind === 'box' || s.kind === 'line').map((s) => s.points.map(world))
  const arrow = shapes.find((s) => s.kind === 'gravity')?.points
  const unit = point(0, 1)
  if (arrow) {
    const [a, b] = arrow
    const len = dist(a, b)
    if (len > 1) {
      unit.x = (direction * (b.x - a.x)) / len
      unit.y = (b.y - a.y) / len
      if (Math.abs(unit.x) < 0.085) {
        unit.x = 0
        unit.y = Math.sign(unit.y)
      }
    }
  }
  const acceleration = settings.gravity * (unit.x * tangent.x + unit.y * tangent.y)
  const onSlope = (s: number) =>
    point(tangent.x * s + tangent.y * radius, tangent.y * s - tangent.x * radius)
  const center = circle ? world(circle[0]) : onSlope(0)
  const projected = center.x * tangent.x + center.y * tangent.y
  const start = projected < 0.07 ? 0 : clamp(projected, 0, slopeLength)
  const states: State[] = []
  const corner = point(0, foot.y)
  const third = shapes.find((s) => s.kind === 'ramp')?.points[2]
  if (third && ramp) {
    // Preserve edits to the third vertex as proportions of the two legs.
    corner.x = (foot.x * (third.x - ramp.top.x)) / (ramp.foot.x - ramp.top.x)
    corner.y = (foot.y * (third.y - ramp.top.y)) / (ramp.foot.y - ramp.top.y)
  }
  if (blocks.length) {
    const engine = new World(point(unit.x * settings.gravity, unit.y * settings.gravity))
    const fixed = engine.createBody()
    fixed.createFixture(new Polygon([point(0, 0), foot, corner]), { friction: 0 })
    for (const pts of blocks) {
      const fixture = pts.length === 2 ? new Edge(pts[0], pts[1]) : new Polygon(pts)
      fixed.createFixture(fixture, { friction: 0, restitution: 0 })
    }
    const initial = dist(center, onSlope(start)) <= Math.max(0.08, radius * 0.5) ? onSlope(start) : center
    const body = engine.createDynamicBody({ position: initial, bullet: true, fixedRotation: true })
    body.createFixture(new Circle(radius), { density: 1, friction: 0, restitution: 0 })
    let distance = 0
    states.push({ position: initial, distance })
    for (let i = 1; i <= frequency * controls.time.max; i++) {
      engine.step(1 / frequency)
      const { x, y } = body.getPosition()
      const position = point(x, y)
      distance += dist(states[i - 1].position, position)
      states.push({ position, distance })
    }
  }

  function at(time: number): State {
    if (!states.length) {
      const s = unit.y === 1 ? sampleIncline(settings, time).distance : 0.5 * acceleration * time * time
      const signed = clamp(s, -start, slopeLength - start)
      return { position: onSlope(start + signed), distance: Math.abs(signed) }
    }
    // Interpolate stored positions only for display. Never integrate a partial step.
    const t = clamp(time * frequency, 0, states.length - 1)
    const a = states[Math.floor(t)],
      b = states[Math.ceil(t)]
    const mix = (x: number, y: number) => x + (y - x) * (t % 1)
    return {
      position: point(mix(a.position.x, b.position.x), mix(a.position.y, b.position.y)),
      distance: mix(a.distance, b.distance),
    }
  }
  return { foot, corner, radius, unit, blocks, states, at, acceleration, mirrored: direction < 0 }
}
