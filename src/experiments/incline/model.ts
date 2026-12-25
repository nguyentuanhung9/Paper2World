/** The paper coordinate system has its origin at the upper left, y pointing down. */
export type Point = Readonly<{ x: number; y: number }>
export type Ramp = Readonly<{ top: Point; foot: Point }>

// Idealised endpoints under the hand-drawn outline, in sample canvas units.
export const sampleRamp: Ramp = {
  top: { x: 73, y: 74 },
  foot: { x: 467, y: 258 },
}

export const slopeLength = 4 // metres along the sloped edge
export const controls = {
  angle: { min: 10, max: 45, step: 1 },
  gravity: { min: 1.6, max: 20, step: 0.1 },
  time: { min: 0, max: 2, step: 0.01 },
} as const

export function calibration({ top, foot }: Ramp) {
  const dx = Math.abs(foot.x - top.x)
  const dy = Math.abs(foot.y - top.y)
  const pixels = Math.hypot(dx, dy)
  if (!(pixels > 0)) throw new RangeError('Hai đầu dốc phải khác nhau.')
  return {
    angle: Math.atan2(dy, dx) * 180 / Math.PI,
    pixelsPerMetre: pixels / slopeLength,
  }
}

export const initial = {
  angle: Math.round(calibration(sampleRamp).angle),
  gravity: 9.8,
  time: 0.4,
}

export type Settings = Pick<typeof initial, 'angle' | 'gravity'>

/** Compute from t=0 each time. Scrubbing backwards cannot accumulate integration error. */
export function sampleIncline({ angle, gravity }: Settings, time: number) {
  const acceleration = gravity * Math.sin(angle * Math.PI / 180)
  const distance = Math.min(0.5 * acceleration * time ** 2, slopeLength)
  return { acceleration, distance }
}

export function pointAlongRamp({ top, foot }: Ramp, distance: number): Point {
  const u = distance / slopeLength
  return { x: top.x + u * (foot.x - top.x), y: top.y + u * (foot.y - top.y) }
}
