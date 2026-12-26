import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeShape, moveHandle, invalid } from '../src/vision/edit.ts'
import { dist, scanAngle } from '../src/vision/types.ts'
const page = { width: 900, height: 600 }
test('dragging a ball retains radius, switching type creates editable geometry', () => {
  const ball = makeShape('ball', page)
  const moved = moveHandle(ball, 0, { x: 450, y: 350 }, page)
  assert.ok(Math.abs(dist(...moved.points) - dist(...ball.points)) < 1e-6)
  const box = makeShape('box', page, moved)
  const updated = moveHandle(box, 0, { x: 399, y: 311 }, page)
  assert.equal(updated.points[1].y, 311)
  assert.equal(updated.points[3].x, 399)
})
test('moving the tip changes the angle and invalid ramps are flagged', () => {
  const r = makeShape('ramp', page)
  assert.equal(invalid([r]), '')
  const moved = moveHandle(r, 0, { x: 100, y: 50 }, page)
  assert.ok(scanAngle([r]) !== scanAngle([moved]))
  assert.ok(invalid([moveHandle(r, 0, { x: 100, y: 500 }, page)]))
})
