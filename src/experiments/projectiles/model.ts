import { rad, type Model } from '../../lab/physics.ts'

export function flight(mode: 'oblique' | 'horizontal' | 'fall'): Model {
  return ({ speed, angle, h, g }) => {
    const u = mode === 'fall' ? 0 : speed
    const theta = mode === 'oblique' ? rad(angle) : 0
    const vx = u * Math.cos(theta),
      up = u * Math.sin(theta)
    const duration = (up + Math.sqrt(up * up + 2 * g * h)) / g
    const peak = h + (up * up) / (2 * g),
      range = vx * duration
    return {
      duration,
      at(t) {
        const vy = up - g * t
        return {
          x: vx * t,
          y: Math.max(0, h + up * t - 0.5 * g * t * t),
          vx,
          vy,
          v: Math.hypot(vx, vy),
          range,
          peak,
          apex: up / g,
          flight: duration,
          drop: h - (h + up * t - 0.5 * g * t * t),
        }
      },
    }
  }
}
