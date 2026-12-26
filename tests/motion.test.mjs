import { test } from 'node:test'
import assert from 'node:assert/strict'
import { trajectory } from '../src/experiments/incline/motion.ts'
import { initial, sampleIncline } from '../src/experiments/incline/model.ts'
const p = (x, y) => ({ x, y })
const ramp = { kind: 'ramp', points: [p(0, 0), p(362.523, 169.047), p(0, 169.047)] }
const wall = { kind: 'line', points: [p(180, -40), p(180, 240)] }
test('analytical trajectory retains the sample reference', () => {
  const m = trajectory(initial, [])
  assert.equal(m.states.length, 0)
  assert.equal(m.at(0.4).distance, sampleIncline(initial, 0.4).distance)
  assert.equal(m.at(2).distance, 4)
})
test('Planck steps at 120 Hz, slides without rolling and stops on a segment', () => {
  const m = trajectory(initial, [ramp, wall])
  assert.equal(m.states.length, 241)
  const before = m.at(0.4)
  assert.ok(Math.abs(before.distance - 0.33) < 0.02)
  assert.ok(m.at(2).position.x < 1.62 && m.at(2).position.x > 1.58)
  assert.deepEqual(m.at(0.4), before)
  assert.deepEqual(m.at(1), m.states[120])
})
test('box contact, scaling and horizontal gravity', () => {
  const box = { kind: 'box', points: [p(180, -40), p(240, -40), p(240, 240), p(180, 240)] }
  const m = trajectory(initial, [ramp, box])
  assert.ok(m.at(2).position.x < 1.62)
  const g = trajectory(initial, [ramp, { kind: 'gravity', points: [p(0, 0), p(100, 0)] }])
  assert.ok(Math.abs(g.acceleration - 9.8 * Math.cos((25 * Math.PI) / 180)) < 1e-8)
  assert.ok(Math.abs(m.blocks[0][0].x - 1.8) < 0.001)
})

test('reverse ramp and slightly wobbly vertical arrow retain reference values', () => {
  const mirror = { kind: 'ramp', points: ramp.points.map((p) => ({ x: -p.x, y: p.y })) }
  const m = trajectory(initial, [mirror, { kind: 'gravity', points: [p(101, 0), p(98, 50)] }])
  assert.equal(m.mirrored, true)
  assert.equal(m.acceleration.toFixed(2), '4.14')
  assert.equal(m.at(0.4).distance.toFixed(2), '0.33')
})
