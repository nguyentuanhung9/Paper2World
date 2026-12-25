import { test } from 'node:test'
import { fitRamp, frame, ballAt } from '../src/experiments/incline/geometry.ts'
import assert from 'node:assert/strict'
import {
  calibration, sampleRamp, sampleIncline, pointAlongRamp, controls, initial, slopeLength,
} from '../src/experiments/incline/model.ts'

test('the original drawing gives 25 degrees and uses the hypotenuse as its 4 m scale', () => {
  assert.equal(initial.angle, 25)
  assert.equal(Math.round(calibration(sampleRamp).angle), initial.angle)
  const ramp = { top: { x: 1, y: 1 }, foot: { x: 301, y: 401 } }
  assert.equal(calibration(ramp).pixelsPerMetre, 125)
  assert.deepEqual(pointAlongRamp(ramp, 2), { x: 151, y: 201 })
  assert.throws(() => calibration({ top: ramp.top, foot: ramp.top }), RangeError)
})

test('reference frame at 25°, 9.8 m/s² and 0.40 s', () => {
  const { acceleration, distance } = sampleIncline(initial, initial.time)
  assert.equal(acceleration.toFixed(2), '4.14')
  assert.equal(distance.toFixed(2), '0.33')
  assert.ok(Math.abs(acceleration - 4.141658965058855) < 1e-12)
})

test('zero velocity at release, slide without rolling, and stop at the foot', () => {
  const settings = { angle: 30, gravity: 10 }
  assert.equal(sampleIncline(settings, 0).distance, 0)
  assert.ok(Math.abs(sampleIncline(settings, 1).distance - 2.5) < 1e-12)
  assert.equal(sampleIncline(settings, 2).distance, 4)
  assert.deepEqual(pointAlongRamp(sampleRamp, slopeLength), sampleRamp.foot)
})

test('all slider limits, forward and backward scrubbing', () => {
  for (const angle of [controls.angle.min, 25, controls.angle.max]) {
    for (const gravity of [controls.gravity.min, 9.8, controls.gravity.max]) {
      const params = { angle, gravity }
      const first = sampleIncline(params, 0.2)
      let previous = 0
      for (let i = 0; i <= 200; i++) {
        const { distance } = sampleIncline(params, i / 100)
        assert.ok(previous <= distance && distance <= slopeLength)
        previous = distance
      }
      assert.deepEqual(sampleIncline(params, 0.2), first)
    }
  }
})


test('ball is tangent to the slope and remains visible at every angle', () => {
  for (let angle = 10; angle <= 45; angle++) {
    const ramp = fitRamp(angle)
    assert.ok(Math.abs(calibration(ramp).angle - angle) < 1e-10)
    for (const s of [0, 0.33, 2, 4]) {
      const { x, y, radius } = ballAt(ramp, s)
      const touch = pointAlongRamp(ramp, s)
      assert.ok(Math.abs(Math.hypot(x - touch.x, y - touch.y) - radius) < 1e-10)
      assert.ok(x - radius >= 0 && x + radius <= frame.width)
      assert.ok(y - radius >= 0 && y + radius <= frame.height)
    }
  }
})
