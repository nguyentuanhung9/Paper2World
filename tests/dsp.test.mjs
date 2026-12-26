import test from 'node:test'
import assert from 'node:assert/strict'
import {
  tau,
  array,
  sampling,
  convolution,
  correlation,
  poles,
  dtft,
  fft,
  evaluate,
  spectrum,
  spectrogram,
  windowAt,
  fir,
  butterworth,
} from '../src/experiments/dsp/model.ts'
const near = (a, b, tol = 1e-8) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
test('Folded sinusoid matches every sample, even with phase shift', () => {
  for (const freq of [2, 5, 7, 10, 17, 28]) {
    const run = sampling({ freq, rate: 10, phi: 30 })
    for (let n = 0; n <= run.duration; n++) {
      const s = run.at(n)
      near(s.x, Math.cos(tau * s.folded * s.seconds + Math.PI / 6))
      assert.ok(s.alias <= 5)
    }
  }
})
test('Convolution wraps exactly the discarded tail. Padding restores linear output.', () => {
  const linear = convolution({ mode: 0 }).series.y
  assert.deepEqual(linear, [1, 1, 3, 2, 5, 2])
  assert.deepEqual(convolution({ mode: 1 }).series.y, [6, 3, 3, 2])
  assert.deepEqual(convolution({ mode: 2 }).series.y, linear)
  const custom = convolution({ mode: 0, xCount: 2, x0: 2, x1: -1, hCount: 2, h0: 0, h1: 1 })
  assert.deepEqual(custom.series.y, [0, 2, -1])
})
test('Correlation finds the injected delay in a noisy observation', () => {
  for (const delay of [0, 3, 16, 32]) {
    const s = correlation({ delay, noise: 0.25, rate: 2000 }).at(delay)
    assert.equal(s.estimate, delay)
    near(s.ms, delay / 2)
  }
})
test('Conjugate poles generate the expected causal impulse response', () => {
  for (const radius of [0.8, 1, 1.08]) {
    const run = poles({ radius, angle: 60 })
    for (let i = 0; i <= run.duration; i++)
      near(run.at(i).h, (radius ** i * Math.sin(((i + 1) * Math.PI) / 3)) / Math.sin(Math.PI / 3))
    assert.equal(run.at(0).stable, Number(radius < 1))
  }
})
test('Delay preserves DTFT magnitude, a null has undefined phase', () => {
  const make = (delay) => dtft({ length: 8, scale: 1, delay })
  const a = make(0),
    b = make(5)
  near(a.at(0).mag, 8)
  near(a.at(0.25).mag, 0)
  assert.ok(Number.isNaN(a.at(0.25).phase))
  for (const f of [0.07, 0.5, 0.75, 0.99]) near(a.at(f).mag, b.at(f).mag)
  near(b.at(0.07).phase - a.at(0.07).phase, -63)
})
test('Radix-2 FFT reproduces all bins of the direct DFT', () => {
  for (const n of [16, 32, 64, 128]) {
    const x = array(n, (i) => Math.cos(2.2 * i) + Math.sin(i))
    const f = fft(x)
    for (let k = 0; k < n; k++) {
      const d = evaluate(x, (tau * k) / n)
      near(d.real, f.real[k])
      near(d.imag, f.imag[k])
    }
  }
  const run = spectrum({ power: 2, freq: 16, second: 40, level: 0.5, win: 0 })
  near(run.at(8).mag, 32)
  near(run.at(20).mag, 16)
  near(run.at(56).mag, 32)
})
test('STFT locates the chirp and the frequency jump', () => {
  for (const power of [0, 1, 2, 3]) {
    const run = spectrogram({ pattern: 0, power, win: 2 })
    for (const n of [0, 20, run.duration]) {
      const s = run.at(n)
      near(s.dominant, 24 + 0.096 * s.ms, s.resolution)
    }
    const jump = spectrogram({ pattern: 2, power, win: 2 })
    near(jump.at(0).dominant, 54, jump.at(0).resolution)
    near(jump.at(jump.duration).dominant, 170, jump.at(0).resolution)
  }
})
test('All six windows are symmetric and the four FIR designs separate pass and stop bands', () => {
  for (let win = 0; win < 6; win++) {
    for (let i = 0; i < 51; i++) near(windowAt(win, i, 51), windowAt(win, 50 - i, 51))
    for (let kind = 0; kind < 4; kind++) {
      const run = fir({ kind, win, taps: 51, cut: 0.5, band: 0.4 })
      near(run.at(0).mag, [1, 0, 0, 1][kind], 0.07)
      near(run.at(1).mag, [0, 1, 0, 1][kind], 0.07)
      if (kind >= 2) near(run.at(0.5).mag, kind === 2 ? 1 : 0, 0.07)
    }
  }
})
test('Low and high pass Butterworth designs have stable poles and −3.01 dB cutoff', () => {
  for (const cut of [0.06, 0.2, 0.5, 0.85, 0.94])
    for (const kind of [0, 1]) {
      const run = butterworth({ cut, kind })
      near(run.at(cut).mag, Math.SQRT1_2)
      assert.ok(run.at(cut).radius < 1)
      near(run.at(0).mag, 1 - kind)
      near(run.at(1).mag, kind)
    }
})
