import { clamp, rad, type Model, type Values } from '../../lab/physics.ts'
export const tau = 2 * Math.PI
export const array = (length: number, f: (i: number) => number) => Array.from({ length }, (_, i) => f(i))
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const peak = (xs: number[]) => xs.indexOf(Math.max(...xs))
const snap = (n: number, last: number) => clamp(Math.round(n), 0, last)
const degrees = (a: number) => (a * 360) / tau
const floorDb = (x: number) => 20 * Math.log10(Math.max(1e-5, x))

export const sampling: Model = ({ freq, rate, phi }) => {
  // Keep the sign of the folded frequency so sample phases agree even after reflection.
  const folded = freq - rate * Math.round(freq / rate),
    phase = rad(phi)
  const duration = Math.round(rate)
  return {
    duration,
    at(t) {
      const n = snap(t, duration),
        seconds = n / rate
      return {
        n,
        seconds,
        x: Math.cos(tau * freq * seconds + phase),
        folded,
        alias: Math.abs(folded),
        limit: rate / 2,
        ratio: rate / freq,
      }
    },
  }
}

export const examples = { x: [1, 2, 3, 1], h: [1, -1, 2] }
export function sequence(p: Values, k: 'x' | 'h') {
  const original = examples[k]
  return array(p[k + 'Count'] ?? original.length, (i) => p[k + i] ?? original[i] ?? 0)
}
export function terms(x: number[], h: number[], n: number, period = 0) {
  return x.map((v, k) => {
    const j = period ? (((n - k) % period) + period) % period : n - k
    return v * (h[j] ?? 0)
  })
}
export const convolution: Model = (p) => {
  const x = sequence(p, 'x'),
    h = sequence(p, 'h')
  const length = x.length + h.length - 1
  const period = p.mode === 1 ? Math.max(x.length, h.length) : p.mode === 2 ? length : 0
  const y = array(period || length, (n) => sum(terms(x, h, n, period)))
  const duration = y.length - 1
  return {
    duration,
    series: { x, h, y },
    at(t) {
      const n = snap(t, duration)
      return { n, y: y[n], period, length, size: y.length, linear: sum(terms(x, h, n)) }
    },
  }
}

// A fixed pseudo-random sequence makes changing the noise level reproducible.
export const correlation: Model = ({ delay, noise, rate }) => {
  const duration = 32
  const x = [1, 1, 1, -1, -1, -1, 1, -1, -1, 1, -1, 1, -1]
  let seed = 391
  const y = array(duration + x.length, (n) => {
    seed = (seed * 16807) % 2147483647
    return (x[n - delay] ?? 0) + noise * ((2 * seed) / 2147483647 - 1)
  })
  const r = array(duration + 1, (d) => sum(x.map((v, k) => v * y[k + d])))
  const estimate = peak(r)
  return {
    duration,
    series: { x, y, r },
    at(t) {
      const n = snap(t, duration)
      return {
        n,
        r: r[n],
        estimate,
        ms: (1000 * estimate) / rate,
        peak: r[estimate],
        error: estimate - delay,
      }
    },
  }
}

export const poles: Model = ({ radius, angle }) => {
  const a = rad(angle),
    re = radius * Math.cos(a),
    im = radius * Math.sin(a)
  const duration = 39,
    h: number[] = []
  for (let n = 0; n <= duration; n++)
    h.push(Number(n === 0) + 2 * re * (h[n - 1] ?? 0) - radius ** 2 * (h[n - 2] ?? 0))
  return {
    duration,
    series: { h },
    at(t) {
      const n = snap(t, duration)
      return { n, re, im, h: h[n], radius, envelope: radius ** n / Math.sin(a), stable: Number(radius < 1) }
    },
  }
}

export function evaluate(x: number[], omega: number, offset = 0) {
  let real = 0,
    imag = 0
  x.forEach((v, n) => {
    real += v * Math.cos((n + offset) * omega)
    imag -= v * Math.sin((n + offset) * omega)
  })
  const mag = Math.hypot(real, imag)
  return { real, imag, mag, phase: mag < 1e-10 ? NaN : degrees(Math.atan2(imag, real)) }
}
export const dtft: Model = ({ length, delay, scale }) => {
  const x = array(length, () => scale)
  return {
    duration: 1,
    series: { x },
    at(f) {
      return { ...evaluate(x, Math.PI * f, delay), f, groupDelay: delay + (length - 1) / 2 }
    },
  }
}

// Radix-2 FFT, unnormalised forward transform. Negative frequencies are kept.
export function fft(x: number[]) {
  const N = x.length
  if (!N || N & (N - 1)) throw RangeError('FFT length must be a power of two')
  const real = x.slice(),
    imag = array(N, () => 0)
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1
    while (j & bit) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit
    if (i < j) [real[i], real[j]] = [real[j], real[i]]
  }
  for (let span = 2; span <= N; span *= 2) {
    const half = span / 2
    for (let k = 0; k < half; k++) {
      const c = Math.cos((tau * k) / span),
        s = -Math.sin((tau * k) / span)
      for (let i = k; i < N; i += span) {
        const j = i + half,
          a = c * real[j] - s * imag[j],
          b = c * imag[j] + s * real[j]
        real[j] = real[i] - a
        imag[j] = imag[i] - b
        real[i] += a
        imag[i] += b
      }
    }
  }
  return { real, imag, mag: real.map((v, k) => Math.hypot(v, imag[k])) }
}

export const windowNames = ['Chữ nhật', 'Bartlett', 'Hann', 'Hamming', 'Blackman', 'Kaiser (β = 6)']
function bessel0(x: number) {
  let y = 1,
    term = 1
  for (let n = 1; n <= 18; n++) {
    term *= (x * x) / (4 * n * n)
    y += term
  }
  return y
}
export function windowAt(kind: number, n: number, N: number) {
  const t = n / (N - 1),
    c = Math.cos(tau * t)
  switch (kind) {
    case 1:
      return 1 - Math.abs(2 * t - 1)
    case 2:
      return 0.5 - 0.5 * c
    case 3:
      return 0.54 - 0.46 * c
    case 4:
      return 0.42 - 0.5 * c + 0.08 * Math.cos(2 * tau * t)
    case 5:
      return bessel0(6 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))) / bessel0(6)
    default:
      return 1
  }
}

export const spectrum: Model = ({ power, freq, second, level, win }) => {
  const N = 16 * 2 ** power,
    rate = 128
  const x = array(N, (i) => Math.cos((tau * freq * i) / rate) + level * Math.cos((tau * second * i) / rate))
  const weighted = x.map((v, i) => v * windowAt(win, i, N))
  const { real, imag, mag } = fft(weighted)
  const duration = N - 1
  return {
    duration,
    series: { x, weighted, mag, real, imag },
    at(t) {
      const k = snap(t, duration)
      return {
        k,
        frequency: (k * rate) / N,
        mag: mag[k],
        real: real[k],
        imag: imag[k],
        resolution: rate / N,
      }
    },
  }
}

export const STFT_RATE = 512,
  STFT_LENGTH = 1024,
  HOP = 8
export const spectrogram: Model = ({ pattern, power, win }) => {
  const N = 32 * 2 ** power,
    bins = N / 2 + 1
  const x = array(STFT_LENGTH, (i) => {
    const t = i / STFT_RATE
    const rising = Math.cos(tau * (24 * t + 48 * t * t))
    const falling = Math.cos(tau * (216 * t - 48 * t * t))
    return pattern === 0
      ? rising
      : pattern === 1
        ? (rising + falling) * 0.5
        : Math.cos(tau * (t < 1 ? 54 : 170) * t)
  })
  const w = array(N, (i) => windowAt(win, i, N))
  const gain = sum(w),
    map: number[] = [],
    dominant: number[] = [],
    levels: number[] = []
  const duration = (STFT_LENGTH - N) / HOP
  for (let frame = 0; frame <= duration; frame++) {
    const { mag } = fft(w.map((a, i) => a * x[frame * HOP + i]))
    const db = mag.slice(0, bins).map((v, k) => floorDb(((k === 0 || k === bins - 1 ? 1 : 2) * v) / gain))
    map.push(...db)
    const max = peak(db)
    dominant.push((max * STFT_RATE) / N)
    levels.push(db[max])
  }
  return {
    duration,
    series: { x, map, dominant },
    at(t) {
      const n = snap(t, duration)
      return {
        n,
        ms: (1000 * (n * HOP + (N - 1) / 2)) / STFT_RATE,
        dominant: dominant[n],
        level: levels[n],
        resolution: STFT_RATE / N,
        N,
        bins,
      }
    },
  }
}

// Frequencies for the filters and DTFT are measured in units of π rad/sample.
export const fir: Model = ({ kind, win, taps, cut, band }) => {
  const mid = (taps - 1) / 2,
    low = kind < 2 ? cut : Math.max(0.01, cut - band / 2),
    high = Math.min(0.99, cut + band / 2)
  const lp = (f: number, i: number) => (i === 0 ? f : Math.sin(Math.PI * f * i) / (Math.PI * i))
  const h = array(taps, (n) => {
    const i = n - mid
    const pass = kind < 2 ? lp(low, i) : lp(high, i) - lp(low, i)
    return (kind % 2 ? Number(i === 0) - pass : pass) * windowAt(win, n, taps)
  })
  return {
    duration: 1,
    series: { h },
    at(f) {
      const { mag, phase } = evaluate(h, f * Math.PI)
      return { f, mag, phase, db: floorDb(mag), low, high, groupDelay: mid, order: taps - 1 }
    },
  }
}

export const butterworth: Model = ({ cut, kind }) => {
  const k = Math.tan((Math.PI * cut) / 2),
    norm = 1 / (1 + Math.SQRT2 * k + k * k)
  const b0 = kind ? norm : k * k * norm
  const b = [b0, (kind ? -2 : 2) * b0, b0],
    a = [1, 2 * (k * k - 1) * norm, (1 - Math.SQRT2 * k + k * k) * norm]
  const h: number[] = []
  for (let n = 0; n < 48; n++) h.push((b[n] ?? 0) - a[1] * (h[n - 1] ?? 0) - a[2] * (h[n - 2] ?? 0))
  return {
    duration: 1,
    series: { h, b, a },
    at(f) {
      const w = Math.PI * f,
        B = evaluate(b, w),
        A = evaluate(a, w),
        mag = B.mag / A.mag
      const phase =
        mag < 1e-10
          ? NaN
          : degrees(Math.atan2(B.imag * A.real - B.real * A.imag, B.real * A.real + B.imag * A.imag))
      return { f, mag, phase, db: floorDb(mag), radius: Math.sqrt(a[2]), low: cut, high: cut }
    },
  }
}
