import test from 'node:test'
import assert from 'node:assert/strict'
import { experiments, all, initialParams, sections } from '../src/lab/catalog.ts'
import { viewport } from '../src/experiments/projectiles/viewport.ts'

test('Unique experiment routes and complete navigation', () => {
  assert.equal(new Set(all.map((e) => e.id)).size, 20)
  for (const lab of all) assert.ok(sections.includes(lab.group))
})
for (const lab of experiments) {
  test(lab.title + ' • extreme settings, plot data and trial', () => {
    const defaults = initialParams(lab)
    const extremes = ['min', 'max'].map((bound) =>
      Object.fromEntries(lab.fields.map((f) => [f.key, f[bound]])),
    )
    for (const p of [defaults, ...extremes, { ...defaults, ...lab.trial }]) {
      const run = lab.model(p)
      assert.ok(run.duration > 0 && Number.isFinite(run.duration))
      for (const t of [lab.axis?.start ?? 0, run.duration * lab.fraction, run.duration]) {
        const s = run.at(t)
        for (const [key] of [...lab.metrics, ...lab.plots]) {
          if (['critical', 'r', 'sinR'].includes(key) && lab.id === 'khuc-xa') continue
          if (key === 'phase' && s.mag < 1e-10) {
            assert.ok(Number.isNaN(s.phase))
            continue
          }
          assert.ok(Number.isFinite(s[key]), key)
        }
        if (['nem-xien', 'nem-ngang', 'roi-tu-do'].includes(lab.id)) {
          const view = viewport(s)
          assert.ok(view.X(s.x) < 800 && view.Y(s.y) > 60)
          assert.ok(Math.abs(view.seekAt(view.X(s.x), view.Y(s.y)) - t / run.duration) < 1e-6)
        }
      }
    }
  })
}
test('View preserves the different heights of complementary angles', () => {
  const lab = experiments[0]
  const get = (angle) => lab.model({ ...initialParams(lab), angle }).at(0)
  const a = get(30),
    b = get(60)
  const view = viewport(a, b)
  assert.ok(Math.abs(view.X(a.range) - view.X(b.range)) < 0.001)
  assert.ok(view.Y(b.peak) < view.Y(a.peak) - 100)
})
