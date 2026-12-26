import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flight } from '../src/experiments/projectiles/model.ts'
import { spring, pendulum, standingWave } from '../src/experiments/oscillations/model.ts'
import { collision, radius } from '../src/experiments/collision/model.ts'
import { lens, refraction } from '../src/experiments/optics/model.ts'
import { rc } from '../src/experiments/circuit/model.ts'
const close = (a, b, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b)
test('45° flight reaches v²/g, independent of playback sampling', () => {
  const r = flight('oblique')({ speed: 20, h: 0, g: 10, angle: 45 })
  close(r.at(r.duration).x, 40)
  close(r.at(r.duration / 2).y, 10)
  close(r.at(r.duration / 2).vy, 0)
})
test('horizontal flight and free fall reach the ground together', () => {
  const a = flight('horizontal')({ speed: 12, h: 20, g: 10 }),
    b = flight('fall')({ g: 10, h: 20 })
  close(a.duration, b.duration)
  close(a.duration, 2)
  close(a.at(2).x, 24)
  close(b.at(2).v, 20)
})
test('launch from height lands at ground level', () => {
  const r = flight('oblique')({ speed: 34, angle: 75, h: 19, g: 1.62 })
  close(r.at(r.duration).y, 0)
  close(r.at(r.at(0).apex).y, r.at(0).peak)
})
test('pendulum conserves energy and has a longer period at large angles', () => {
  const a = pendulum({ length: 1.2, angle: 65, g: 9.8 }),
    b = pendulum({ length: 1.2, angle: 1, g: 9.8 })
  assert.ok(a.at(0).period > b.at(0).period)
  close(b.at(0).period, 2 * Math.PI * Math.sqrt(1.2 / 9.8), 0.0001)
  for (let j = 0; j <= 12 * 240; j += 117) {
    const s = a.at(j / 240)
    close(0.5 * s.v ** 2 + 9.8 * s.height, 9.8 * a.at(0).height, 1e-7)
  }
})
test('spring exchanges potential and kinetic energy', () => {
  const r = spring({ k: 25, mass: 1, amp: 0.4 })
  close(r.at(0).energy, 2)
  close(r.at(Math.PI / 10).kinetic, 2)
})
test('standing wave has the expected nodes and frequency', () => {
  const r = standingWave({ length: 6, n: 3, c: 10, amp: 1 })
  close(r.at(0).nodes, 4)
  close(r.at(0).freq, 2.5)
  close(r.at(0.1).y, 0)
})
test('collision conserves momentum and satisfies restitution', () => {
  for (const e of [0, 0.5, 1]) {
    const r = collision({ m1: 3, m2: 1, u1: 4, u2: -2, e }),
      s = r.at(r.at(0).hit)
    close(s.x2 - s.x1, 2 * radius)
    close(3 * s.v1 + s.v2, 10)
    close(s.v2 - s.v1, 6 * e)
    if (e === 1) close(s.loss, 0)
  }
})
test('RC time constant, current polarity and charge', () => {
  for (const discharge of [0, 1]) {
    const r = rc({ U: 5, R: 10, C: 100, discharge }),
      s = r.at(1)
    close(s.tau, 1)
    close(s.voltage, 5 * (discharge ? Math.exp(-1) : 1 - Math.exp(-1)))
    close(s.charge, 100 * s.voltage)
    close(r.at(0).current, discharge ? -0.5 : 0.5)
  }
})
test('Snell, grazing and total internal reflection', () => {
  const r = refraction({ n1: 1.5, n2: 1 })
  close(r.at(0).r, 0)
  close(r.at(r.at(0).critical).r, 90, 0.0001)
  assert.ok(r.at(60).tir)
})
test('converging lens handles virtual, infinite and real images', () => {
  const r = lens({ f: 10, height: 3 })
  close(r.at(5).image, -10)
  close(r.at(5).mag, 2)
  assert.equal(r.at(10).image, Infinity)
  close(r.at(20).imageHeight, -3)
})
