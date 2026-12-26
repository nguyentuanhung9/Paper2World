import { joinedRamp, secondary } from './secondary.ts'
import type * as CV from '@techstark/opencv-js'
import type { Point } from '../experiments/incline/model.ts'
import { dist, point, type Photo, type Scan, type Shape } from './types.ts'

type Cv = typeof CV
type Mat = CV.Mat

// OpenCV allocations live in the WASM heap and must also be released on errors.
export function scan(cv: Cv, image: Photo): Scan {
  const owned: { delete(): void }[] = []
  function keep<T extends { delete(): void }>(obj: T): T {
    owned.push(obj)
    return obj
  }
  const mat = () => keep(new cv.Mat())
  function contours(mask: Mat, mode: number, visit: (c: Mat) => void) {
    const list = keep(new cv.MatVector())
    cv.findContours(mask, list, mat(), mode, cv.CHAIN_APPROX_SIMPLE)
    for (let i = 0; i < list.size(); i++) {
      const c = list.get(i)
      try {
        visit(c)
      } finally {
        c.delete()
      }
    }
  }
  function simplify(c: Mat, epsilon: number) {
    const poly = mat()
    cv.approxPolyDP(c, poly, epsilon, true)
    const pts: Point[] = []
    for (let i = 0; i < poly.data32S.length; i += 2) pts.push(point(poly.data32S[i], poly.data32S[i + 1]))
    return pts
  }
  function rectify(src: Mat) {
    const gray = mat(),
      mask = mat()
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)
    cv.GaussianBlur(gray, gray, new cv.Size(7, 7), 0)
    let best = src.cols * src.rows * 0.24
    let corners: Point[] = []
    function candidate(c: Mat) {
      const area = cv.contourArea(c)
      if (area <= best || area >= src.rows * src.cols * 0.97) return
      const pts = simplify(c, cv.arcLength(c, true) * 0.02)
      if (pts.length !== 4) return
      const left = pts
        .sort((a, b) => a.x - b.x)
        .slice(0, 2)
        .sort((a, b) => a.y - b.y)
      const right = pts.slice(2).sort((a, b) => a.y - b.y)
      const quad = [left[0], right[0], right[1], left[1]]
      if (quad.some((p, i) => dist(p, quad[(i + 1) % 4]) < 0.28 * Math.min(src.cols, src.rows))) return
      if (quad.filter((p) => p.x <= 1 || p.y <= 1 || p.x >= src.cols - 2 || p.y >= src.rows - 2).length > 1)
        return
      best = area
      corners = quad
    }
    cv.threshold(gray, mask, 0, 255, cv.THRESH_BINARY | cv.THRESH_OTSU)
    contours(mask, cv.RETR_EXTERNAL, candidate)
    cv.Canny(gray, mask, 40, 120)
    cv.morphologyEx(mask, mask, cv.MORPH_CLOSE, keep(cv.Mat.ones(5, 5, cv.CV_8U)))
    contours(mask, cv.RETR_EXTERNAL, candidate)
    if (!corners.length) return src
    const [a, b, c, d] = corners
    const w = Math.round(Math.max(dist(a, b), dist(d, c)))
    const h = Math.round(Math.max(dist(a, d), dist(b, c)))
    const coords = (p: number[]) => keep(cv.matFromArray(4, 1, cv.CV_32FC2, p))
    const transform = keep(
      cv.getPerspectiveTransform(
        coords(corners.flatMap((p) => [p.x, p.y])),
        coords([0, 0, w - 1, 0, w - 1, h - 1, 0, h - 1]),
      ),
    )
    const out = mat()
    cv.warpPerspective(src, out, transform, new cv.Size(w, h))
    return out
  }
  try {
    const src = keep(cv.matFromImageData(image as ImageData))
    const page = rectify(src)
    const w = page.cols,
      h = page.rows,
      size = Math.min(w, h)
    const photo = { width: w, height: h, data: new Uint8ClampedArray(page.data) }
    const gray = mat(),
      ink = mat()
    cv.cvtColor(page, gray, cv.COLOR_RGBA2GRAY)
    cv.GaussianBlur(gray, gray, new cv.Size(3, 3), 0)
    cv.adaptiveThreshold(
      gray,
      ink,
      255,
      cv.ADAPTIVE_THRESH_GAUSSIAN_C,
      cv.THRESH_BINARY_INV,
      2 * Math.round(size / 25) + 1,
      25,
    )
    // Suppress faint ruled lines and the edge left by the perspective transform.
    const rules = mat()
    cv.morphologyEx(ink, rules, cv.MORPH_OPEN, keep(cv.Mat.ones(1, Math.ceil(0.23 * w), cv.CV_8U)))
    const lines = rules.data,
      shades = gray.data,
      binary = ink.data
    const margin = Math.ceil(size * 0.012)
    for (let y = 0; y < h; y++) {
      let run = 0
      for (let i = y * w; i < (y + 1) * w; i++) if (lines[i]) run++
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        if (
          x < margin ||
          y < margin ||
          x >= w - margin ||
          y >= h - margin ||
          (lines[i] && (run > 0.88 * w || shades[i] > 164))
        )
          binary[i] = 0
      }
    }
    const shapes: Shape[] = []
    const smooth = mat(),
      circles = mat()
    cv.GaussianBlur(ink, smooth, new cv.Size(5, 5), 1.3)
    cv.HoughCircles(
      smooth,
      circles,
      cv.HOUGH_GRADIENT,
      1.25,
      size * 0.04,
      95,
      19,
      Math.max(7, Math.round(size * 0.026)),
      Math.round(size * 0.21),
    )
    // A real ring has ink in most angular sectors, with a clear interior and exterior.
    const scoreRing = (x: number, y: number, r: number) => {
      const radius = Math.max(2, Math.round(r * 0.125))
      let hits = 0,
        noise = 0
      for (let i = 0; i < 80; i++) {
        const a = (i * Math.PI) / 40
        const sample = (t: number) =>
          binary[Math.round(y + t * Math.sin(a)) * w + Math.round(x + t * Math.cos(a))] === 255
        for (let k = -radius; k <= radius; k++)
          if (sample(r + k)) {
            hits++
            break
          }
        if (sample(0.51 * r)) noise++
        if (sample(1.45 * r)) noise++
      }
      return (hits - 0.45 * noise) / 80
    }
    let best = 0.71
    let ball: Shape | undefined
    for (let i = 0; i < Math.min(300, circles.data32F.length); i += 3) {
      const [x, y, r] = circles.data32F.subarray(i, i + 3)
      if (x < r || x + r >= w || y < r || y + r >= h) continue
      const score = scoreRing(x, y, r) + (0.45 * r) / size
      if (score > best) {
        best = score
        ball = { kind: 'ball', points: [point(x, y), point(x + r, y)] }
      }
    }
    if (ball) {
      shapes.push(ball)
      const [p, q] = ball.points
      cv.circle(
        ink,
        new cv.Point(Math.round(p.x), Math.round(p.y)),
        Math.ceil(dist(p, q) * 1.15 + 2),
        new cv.Scalar(0),
        -1,
      )
    }
    // Bridge the erased contact point and short gaps before looking for triangles.
    const closed = mat()
    const gap = 2 * Math.round(size * 0.016) + 1
    cv.morphologyEx(
      ink,
      closed,
      cv.MORPH_CLOSE,
      keep(cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(gap, gap))),
    )
    let ramp: Shape | undefined,
      largest = 0
    contours(closed, cv.RETR_LIST, (c) => {
      const box = cv.boundingRect(c)
      if (box.width < w * 0.19 || box.height < size * 0.07) return
      const hull = mat()
      cv.convexHull(c, hull)
      const area = cv.contourArea(hull)
      if (area < Math.max(largest, w * h * 0.012)) return
      const poly = simplify(hull, cv.arcLength(hull, true) * 0.032)
      if (poly.length !== 3) return
      const [top, b, d] = poly.sort((a, b) => a.y - b.y)
      const [foot, corner] = Math.abs(b.x - top.x) > Math.abs(d.x - top.x) ? [b, d] : [d, b]
      if (Math.abs(foot.y - corner.y) > box.height * 0.32 || Math.abs(top.x - corner.x) > box.width * 0.35)
        return
      // An open L or V also has a triangular hull. Require support on all three edges.
      if (
        ![top, corner, foot].every((p, j, pts) => {
          const q = pts[(j + 1) % 3]
          let hits = 0
          for (let k = 1; k < 25; k++) {
            const x = Math.round(p.x + ((q.x - p.x) * k) / 25),
              y = Math.round(p.y + ((q.y - p.y) * k) / 25)
            const delta = Math.max(4, Math.ceil(size * 0.016))
            for (let t = -delta; t <= delta; t++) {
              if (binary[y * w + x + t] || binary[(y + t) * w + x]) {
                hits++
                break
              }
            }
          }
          return hits >= 14
        })
      )
        return
      largest = area
      // Estimate the lost tip from the middle of the stroke, away from either vertex.
      const samples: Point[] = []
      for (let k = 10; k < 90; k++) {
        const x = Math.round(top.x + ((foot.x - top.x) * k) / 100)
        const y = Math.round(top.y + ((foot.y - top.y) * k) / 100)
        const band = Math.ceil(0.04 * size)
        let sum = 0,
          n = 0
        for (let j = y - band; j <= y + band; j++)
          if (binary[j * w + x]) {
            sum += j
            n++
          }
        if (n) samples.push(point(x, sum / n))
      }
      let a = top,
        end = foot
      if (samples.length >= 50) {
        const mx = samples.reduce((s, p) => s + p.x, 0) / samples.length
        const my = samples.reduce((s, p) => s + p.y, 0) / samples.length
        const slope =
          samples.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) /
          samples.reduce((s, p) => s + (p.x - mx) ** 2, 0)
        const fit = (p: Point) => point(p.x, my + slope * (p.x - mx))
        if (dist(fit(top), top) < size * 0.06 && dist(fit(foot), foot) < size * 0.06) {
          a = fit(top)
          end = fit(foot)
        }
      }
      ramp = { kind: 'ramp', points: [a, end, corner] }
    })
    if (!ramp) {
      const segments = mat()
      cv.HoughLinesP(
        ink,
        segments,
        1,
        Math.PI / 360,
        Math.max(15, Math.round(size * 0.05)),
        size * 0.085,
        size * 0.07,
      )
      ramp = joinedRamp(segments.data32S, size)
    }
    if (ramp) {
      shapes.push(ramp)
      const toCV = (p: Point) => new cv.Point(Math.round(p.x), Math.round(p.y))
      for (const [i, p] of ramp.points.entries()) {
        cv.line(
          ink,
          toCV(p),
          toCV(ramp.points[(i + 1) % 3]),
          new cv.Scalar(0),
          Math.max(7, Math.round(size * 0.026)),
        )
      }
    }
    const repaired = mat()
    cv.morphologyEx(ink, repaired, cv.MORPH_CLOSE, keep(cv.Mat.ones(5, 5, cv.CV_8U)))
    contours(repaired, cv.RETR_EXTERNAL, (c) => {
      const rect = cv.boundingRect(c)
      if (Math.hypot(rect.width, rect.height) < size * 0.07 || shapes.length >= 32) return
      const hull = mat()
      cv.convexHull(c, hull)
      const border = cv.arcLength(hull, true)
      const shape = secondary(simplify(hull, border * 0.04), simplify(hull, border * 0.009), size)
      if (!shape) return
      if (shape.kind === 'gravity' && shapes.some((s) => s.kind === 'gravity')) return
      if (shape.kind === 'line' && rect.height > h * 0.82 && rect.width < size * 0.05) return
      if (shape.kind === 'line' && rect.width > w * 0.82 && rect.height < size * 0.05) return
      shapes.push(shape)
    })
    return { photo, shapes, corrected: page !== src }
  } finally {
    for (const obj of owned.reverse()) obj.delete()
  }
}
