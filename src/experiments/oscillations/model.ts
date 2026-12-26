import { clamp, rad, type Model } from '../../lab/physics.ts'

// Integrate the full nonlinear pendulum. Cache all steps so scrubbing is reversible.
export const pendulum: Model = ({ length, g, angle }) => {
  const step = 1 / 240,
    duration = 12,
    a0 = rad(angle),
    acc = (q: number) => (-g / length) * Math.sin(q)
  const samples = [{ q: a0, w: 0 }]
  let q = a0,
    w = 0,
    crossing = 0
  for (let i = 1; i <= duration / step; i++) {
    const a = acc(q),
      v2 = w + (a * step) / 2,
      a2 = acc(q + (w * step) / 2)
    const v3 = w + (a2 * step) / 2,
      a3 = acc(q + (v2 * step) / 2)
    const v4 = w + a3 * step,
      a4 = acc(q + v3 * step)
    const next = q + (step * (w + 2 * v2 + 2 * v3 + v4)) / 6
    if (!crossing && next <= 0) crossing = (i - 1 + q / (q - next)) * step
    q = next
    w += (step * (a + 2 * a2 + 2 * a3 + a4)) / 6
    samples.push({ q, w })
  }
  return {
    duration,
    at(t) {
      const j = clamp(t / step, 0, samples.length - 1),
        k = Math.floor(j)
      const l = samples[k],
        r = samples[Math.ceil(j)]
      const a = l.q + (r.q - l.q) * (j - k),
        omega = l.w + (r.w - l.w) * (j - k)
      return {
        theta: (a * 180) / Math.PI,
        q: a,
        v: omega * length,
        x: length * Math.sin(a),
        period: crossing * 4,
        omega,
        height: length * (1 - Math.cos(a)),
      }
    },
  }
}
export const spring: Model = ({ mass, k, amp }) => {
  const omega = Math.sqrt(k / mass),
    period = (2 * Math.PI) / omega
  return {
    duration: 4 * period,
    at(t) {
      const x = amp * Math.cos(omega * t),
        v = -amp * omega * Math.sin(omega * t)
      return {
        x,
        v,
        a: (-k * x) / mass,
        period,
        kinetic: 0.5 * mass * v * v,
        potential: 0.5 * k * x * x,
        energy: 0.5 * k * amp * amp,
      }
    },
  }
}
export const standingWave: Model = ({ length, n, c, amp }) => {
  const wavelength = (2 * length) / n,
    freq = c / wavelength,
    omega = 2 * Math.PI * freq
  return {
    duration: 4 / freq,
    at(t) {
      const factor = Math.cos(omega * t)
      return {
        factor,
        wavelength,
        freq,
        period: 1 / freq,
        nodes: n + 1,
        y: amp * factor,
        vy: -amp * omega * Math.sin(omega * t),
      }
    },
  }
}
