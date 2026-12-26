import type { Point, Ramp } from './model.ts'
import { calibration, pointAlongRamp, slopeLength } from './model.ts'

export const frame = { width: 540, height: 300 }
export const ballRadius = 0.185 // metres
export const rad = (degrees: number) => degrees * Math.PI / 180

/** Fit the rotated hypotenuse with room for the ball at both endpoints. */
export function fitRamp(angle: number): Ramp {
  const theta = rad(angle)
  const length = Math.min(394 / Math.cos(theta), 190 / Math.sin(theta))
  const left = (frame.width - length * Math.cos(theta)) / 2
  const bottom = 258 - Math.max(0, (180 - length * Math.sin(theta)) * 0.44)
  return {
    top: { x: left, y: bottom - length * Math.sin(theta) },
    foot: { x: frame.width - left, y: bottom },
  }
}

export function ballAt(ramp: Ramp, distance: number) {
  const touch = pointAlongRamp(ramp, distance)
  const { pixelsPerMetre, angle } = calibration(ramp)
  const radius = ballRadius * pixelsPerMetre
  return {
    x: touch.x + radius * Math.sin(rad(angle)),
    y: touch.y - radius * Math.cos(rad(angle)),
    radius,
  }
}

export function groundVertex(ramp: Ramp): Point {
  return { x: ramp.top.x, y: ramp.foot.y }
}

export function rampLengthLabel() {
  return slopeLength + ' m'
}
