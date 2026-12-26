import type { Model } from '../../lab/physics.ts'
// Centres start at -3 m and 3 m. Contact occurs when the two 0.32 m radii meet.
export const radius = 0.32
export const collision: Model = ({ m1, m2, u1, u2, e }) => {
  const hit = (6 - 2 * radius) / (u1 - u2),
    momentum = m1 * u1 + m2 * u2
  const a = (momentum - m2 * e * (u1 - u2)) / (m1 + m2),
    b = (momentum + m1 * e * (u1 - u2)) / (m1 + m2)
  return {
    duration: hit + 3 / Math.max(1, Math.abs(a), Math.abs(b)),
    at(t) {
      const before = Math.min(hit, t),
        after = t - before
      const v1 = t < hit ? u1 : a,
        v2 = t < hit ? u2 : b
      const kinetic = (m1 * v1 * v1 + m2 * v2 * v2) / 2
      return {
        hit,
        v1,
        v2,
        x1: -3 + u1 * before + after * a,
        x2: 3 + u2 * before + after * b,
        momentum,
        kinetic,
        loss: Math.max(0, (m1 * u1 * u1 + m2 * u2 * u2) / 2 - kinetic),
      }
    },
  }
}
