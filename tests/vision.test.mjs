import { test } from 'node:test'
import assert from 'node:assert/strict'
import cv from '@techstark/opencv-js'
import { scan } from '../src/vision/pipeline.ts'
import { scanAngle, warning } from '../src/vision/types.ts'
await new Promise((resolve) => cv.then(() => resolve()))

export function sheet({ ball = true, ramp = true, gap = 0, perspective = false, extras } = {}) {
  const w = 800,
    h = 530
  const paper = new cv.Mat(h, w, cv.CV_8UC4, new cv.Scalar(248, 244, 235, 255))
  const pen = new cv.Scalar(30, 35, 54, 255)
  const line = (x, y, u, v, t = 4, ink = pen) =>
    cv.line(paper, new cv.Point(x, y), new cv.Point(u, v), ink, t)
  for (let y = 12; y < h; y += 28) line(0, y, w, y, 1, new cv.Scalar(170, 190, 230, 255))
  if (ball) cv.circle(paper, new cv.Point(154, 110), 33, pen, 4)
  if (ramp) {
    line(140, 140, 700, 401)
    line(140, 140 + gap, 140, 401)
    line(140 + gap, 401, 700 - gap, 401)
  }
  cv.putText(paper, 'g', new cv.Point(280, 116), cv.FONT_HERSHEY_SIMPLEX, 1, pen, 2)
  extras?.(line)
  const pixels = paper.data
  for (let i = 0; i < w * h; i++)
    for (let c = 0; c < 3; c++) pixels[4 * i + c] *= 0.63 + (0.37 * (i % w)) / w
  if (perspective) {
    const src = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, w, 0, w, h, 0, h])
    const dst = cv.matFromArray(4, 1, cv.CV_32FC2, [90, 42, 876, 87, 820, 600, 40, 572])
    const m = cv.getPerspectiveTransform(src, dst)
    cv.warpPerspective(
      paper,
      paper,
      m,
      new cv.Size(920, 655),
      cv.INTER_LINEAR,
      cv.BORDER_CONSTANT,
      new cv.Scalar(31, 31, 31, 255),
    )
    src.delete()
    dst.delete()
    m.delete()
  }
  const result = scan(cv, { width: paper.cols, height: paper.rows, data: paper.data })
  paper.delete()
  return result
}
for (const opts of [{}, { gap: 13 }, { perspective: true }]) {
  test('touching ball, uneven lighting, ruled paper ' + JSON.stringify(opts), () => {
    const { shapes, corrected } = sheet(opts)
    assert.equal(warning(shapes), '', JSON.stringify(shapes))
    assert.deepEqual(
      shapes.map((s) => s.kind),
      ['ball', 'ramp'],
      JSON.stringify(shapes),
    )
    assert.ok(Math.abs(scanAngle(shapes) - 25) <= 2, JSON.stringify(shapes))
    assert.equal(corrected, !!opts.perspective)
    assert.ok(Math.abs(shapes[0].points[0].x - 154) < 10)
  })
}
test('missing objects, ignore letter g', () => {
  assert.match(warning(sheet({ ball: false }).shapes), /bóng/)
  assert.match(warning(sheet({ ramp: false }).shapes), /mặt dốc/)
  assert.equal(sheet({ ball: false, ramp: false }).shapes.length, 0)
})

for (const y of [90, 224])
  test('recognize arrow and barriers at y=' + y, () => {
    const { shapes } = sheet({
      extras: (line) => {
        line(421, y, 521, y)
        line(521, y, 521, y + 47)
        line(521, y + 47, 421, y + 47)
        line(421, y + 47, 421, y)
        line(280, 55, 280, 132)
        line(280, 132, 266, 113)
        line(280, 132, 294, 113)
        line(599, 240, 653, 315)
      },
    })
    assert.deepEqual(
      shapes.map((s) => s.kind).sort(),
      ['ball', 'box', 'gravity', 'line', 'ramp'],
      JSON.stringify(shapes),
    )
    const [a, b] = shapes.find((s) => s.kind === 'gravity').points
    assert.ok(b.y > a.y)
  })
