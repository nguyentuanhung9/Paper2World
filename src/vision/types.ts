import { calibration, type Point } from '../experiments/incline/model.ts'

export type Kind = 'ball' | 'ramp' | 'box' | 'line' | 'gravity'
export type Shape = { kind: Kind; points: Point[] }
export type Photo = { width: number; height: number; data: Uint8ClampedArray }
export type Scan = { photo: Photo; shapes: Shape[]; corrected: boolean }
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const point = (x: number, y: number) => ({ x, y })
export const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x))
export function sourceRamp(shapes: Shape[]) {
  const p = shapes.find((s) => s.kind === 'ramp')?.points
  return p && { top: p[0], foot: p[1] }
}
export function scanAngle(shapes: Shape[]) {
  const ramp = sourceRamp(shapes)
  return ramp && dist(ramp.top, ramp.foot) > 1 ? Math.round(calibration(ramp).angle) : 25
}
export function warning(shapes: Shape[]) {
  const missing: string[] = []
  if (!shapes.some((s) => s.kind === 'ball')) missing.push('bóng')
  if (!sourceRamp(shapes)) missing.push('mặt dốc')
  return missing.length
    ? 'Không tìm thấy ' + missing.join(' và ') + '. Chọn “Chỉnh hình” để thêm hoặc sửa hình.'
    : ''
}
