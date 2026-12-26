import {
  amber,
  teal,
  pink,
  muted,
  blue,
  violet,
  line,
  label,
  stroke,
  dot,
  fmt,
  type Ctx,
  type Frame,
} from '../../lab/draw'
import { clamp, rad, type Run } from '../../lab/physics'
import { array, tau, terms, HOP, STFT_RATE } from './model'

const L = 65,
  R = 804,
  span = R - L
const X = (u: number) => L + span * u
const ink = '#0e192b',
  white = '#e3f2ff'
function scope(c: Ctx) {
  const bg = c.createLinearGradient(0, 0, 840, 420)
  bg.addColorStop(0, '#0b182a')
  bg.addColorStop(0.55, '#102139')
  bg.addColorStop(1, '#10182c')
  c.fillStyle = bg
  c.fillRect(0, 0, 840, 420)
  c.lineCap = 'round'
  c.lineJoin = 'round'
}
function caption(c: Ctx, a: string, b: string, y: number, col = teal) {
  label(c, a, 28, y, col, 21, 'left')
  label(c, b, 810, y, white, 19, 'right')
}
function lines(c: Ctx, y: number, h: number, steps = 10) {
  for (let i = 0; i <= steps; i++) line(c, X(i / steps), y, X(i / steps), y + h, '#7ab1e12b', 1)
  for (let i = 0; i <= 4; i++) line(c, L, y + (h * i) / 4, R, y + (h * i) / 4, '#7ab1e12b', 1)
}
function wave(c: Ctx, fn: (t: number) => number, col: string, w = 3, dash: number[] = [], len = 650) {
  c.beginPath()
  for (let i = 0; i <= len; i++) {
    const y = fn(i / len)
    if (Number.isFinite(y)) c.lineTo(X(i / len), y)
  }
  stroke(c, col, w, dash)
}
function stems(
  c: Ctx,
  data: number[],
  base: number,
  maxH: number,
  color: string,
  selected = -1,
  magnitude = 0,
) {
  const max = magnitude || Math.max(1e-8, ...data.map(Math.abs))
  for (let j = 0; j < data.length; j++) {
    const x = X(j / (data.length - 1)),
      y = base - (data[j] * maxH) / max
    const col = selected === j ? amber : color
    line(c, x, base, x, y, col, data.length > 75 ? 2 : 3)
    dot(c, x, y, selected === j ? 6 : data.length > 50 ? 2.3 : 4, col)
  }
}
function cursor(c: Ctx, u: number, start: number, end: number) {
  const x = X(u)
  line(c, x, start, x, end, amber, 1.7, [5, 5])
  dot(c, x, start, 4, amber)
}
function ticks(c: Ctx, y: number, format: (u: number) => string, n = 4) {
  for (let i = 0; i <= n; i++)
    label(c, format(i / n), X(i / n), y, muted, 17, i === n ? 'right' : i ? 'center' : 'left')
}
function sampleScope({ c, p, s }: Frame) {
  scope(c)
  const f = p.freq,
    r = p.rate,
    phi = rad(p.phi),
    cos = (freq: number, u: number) => Math.cos(tau * freq * u + phi)
  caption(c, 'Tín hiệu gốc  ·  ' + f + ' Hz', 'Fₛ = ' + r + ' Hz', 32, blue)
  const y = (v: number) => 187 - v * 103
  lines(c, 64, 246)
  for (const v of [-1, 0, 1]) label(c, v === 1 ? '+1' : String(v), 40, y(v), muted, 18)
  line(c, L, y(0), R, y(0), '#6898c6', 1.5)
  c.save()
  c.shadowColor = '#268cfc99'
  c.shadowBlur = 9
  wave(c, (t) => y(cos(f, t)), blue, 3.2)
  c.restore()
  if (s.alias !== f) wave(c, (t) => y(cos(s.folded, t)), teal, 3.7, [10, 6])
  for (let j = 0; j <= r; j++) {
    const x = X(j / r),
      Y = y(cos(f, j / r))
    line(c, x, 187, x, Y, '#f6b2528f', 1.6)
    dot(c, x, Y, j === s.n ? 10 : r > 42 ? 3.4 : 5.6, amber)
    stroke(c, ink, 1.7)
  }
  cursor(c, s.n / r, 64, 310)
  dot(c, X(s.n / r), y(s.x), 4, white)
  ticks(c, 332, (u) => u * 1000 + ' ms')
  const status = f * 2 === r ? 'Biên Nyquist' : f * 2 > r ? 'Chồng phổ' : 'Đủ mẫu'
  label(c, '●  Mẫu x[n]', 32, 383, amber, 20, 'left')
  label(
    c,
    (s.alias === f ? 'Cùng tần số' : 'Sóng trùng mẫu') + '  ·  ' + s.alias + ' Hz',
    410,
    383,
    teal,
    20,
  )
  label(c, status, 804, 383, f * 2 > r ? pink : teal, 20, 'right')
}
function convolve({ c, s, run }: Frame) {
  scope(c)
  const { x, h } = run.series!,
    n = s.n,
    period = s.period,
    prod = terms(x, h, n, period)
  const b = x.map((_, i) => h[period ? (n - i + period) % period : n - i] ?? 0)
  const rows = [x, b, prod],
    names = ['x[k]', period ? 'h[(n−k) mod N]' : 'h[n−k]', 'x[k] · h[n−k]']
  for (let j = 0; j < 3; j++) {
    const a = rows[j],
      y = 90 + j * 118,
      col = [blue, violet, teal][j]
    caption(c, names[j], ['k = 0 … ' + (x.length - 1), 'n = ' + n, 'Σ = ' + fmt(s.y)][j], y - 60, col)
    const peak = Math.max(1, ...a.map(Math.abs))
    line(c, L - 25, y, R, y, '#53779e', 1)
    a.forEach((v, k) => {
      const x1 = X((k + 0.5) / a.length)
      if (prod[k] !== 0) {
        c.fillStyle = '#57e5c311'
        c.fillRect(x1 - (span / a.length) * 0.43, y - 39, (span / a.length) * 0.86, 78)
      }
      const up = y - (v * 27) / peak
      line(c, x1, y, x1, up, col, 4)
      dot(c, x1, up, 5, col)
      label(c, String(v), x1, up + (v < 0 ? 17 : -16), col, 18)
      if (j === 2) label(c, 'k=' + k, x1, 394, muted, 17)
    })
  }
}
function xcorr({ c, s, run }: Frame) {
  scope(c)
  const { x, y, r } = run.series!
  caption(c, 'Tín hiệu thu y[n]', 'Cửa sổ dò · d = ' + s.n, 30, blue)
  lines(c, 62, 117, 11)
  c.fillStyle = '#ffb45222'
  c.fillRect(X(s.n / (y.length - 1)) - 5, 60, (span * (x.length - 1)) / (y.length - 1) + 10, 123)
  stems(c, y, 123, 51, blue)
  x.forEach((v, k) =>
    dot(c, X((s.n + k) / (y.length - 1)), 123 - (v * 51) / Math.max(...y.map(Math.abs)), 5, amber),
  )
  caption(c, 'R[d]  ·  Tương quan chéo', 'Đỉnh tại d = ' + s.estimate, 220)
  lines(c, 248, 126, 8)
  const m = Math.max(...r.map(Math.abs))
  const factor = 120 / (Math.max(...r) - Math.min(0, ...r))
  const offset = 250 + Math.max(...r) * factor
  line(c, L, offset, R, offset, '#98b4ce', 1.2)
  stems(c, r, offset, m * factor, teal, s.n, m)
  cursor(c, s.n / run.duration, 247, 375)
  ticks(c, 398, (u) => String(u * run.duration))
}
function zplane({ c, s, run }: Frame) {
  scope(c)
  const x = 210,
    y = 211,
    z = 139
  const col = s.stable ? teal : pink
  c.fillStyle = s.stable ? '#36eab90d' : '#ff70700a'
  c.fillRect(20, 21, 382, 383)
  dot(c, x, y, z, ink)
  stroke(c, '#89b8f0', 2, [6, 5])
  line(c, x - 172, y, x + 172, y, '#6d92b7', 1.5)
  line(c, x, 45, x, 382, '#6d92b7', 1.5)
  label(c, 'Re', 377, 232, muted, 17)
  label(c, 'Im', 236, 43, muted, 17)
  label(c, '−1', x - z, y + 22, muted, 18)
  label(c, '1', x + z, y + 22, muted, 18)
  dot(c, x, y, 8, ink)
  stroke(c, blue, 3)
  for (const sign of [-1, 1]) {
    const X = x + z * s.re,
      Y = y + sign * z * s.im
    line(c, x, y, X, Y, col, 1.7, [4, 6])
    dot(c, X, Y, 19, col + '24')
    for (const dir of [-1, 1]) line(c, X - 9, Y - 9 * dir, X + 9, Y + 9 * dir, col, 4)
  }
  label(c, '×  Cực', 125, 385, col, 18)
  label(c, '○  Zero kép', 288, 385, blue, 18)
  label(c, s.stable ? 'Ổn định BIBO' : 'Không ổn định', 445, 64, col, 26, 'left')
  label(c, 'Miền hội tụ  |z| > ' + fmt(s.radius), 445, 106, muted, 20, 'left')
  label(c, 'Đáp ứng xung h[n]', 445, 175, white, 20, 'left')
  const h = run.series!.h,
    m = Math.max(...h.map(Math.abs))
  line(c, 444, 286, 806, 286, '#7e95ae')
  h.forEach((v, i) => {
    const x = 444 + (i * 362) / 39,
      y = 286 - (v / m) * 80
    line(c, x, 286, x, y, i === s.n ? amber : col, 2)
    dot(c, x, y, i === s.n ? 5 : 2.8, i === s.n ? amber : col)
  })
  label(c, 'h[' + s.n + '] = ' + fmt(s.h), 445, 384, amber, 20, 'left')
}
function dft({ c, run, s }: Frame) {
  scope(c)
  const { x, weighted, mag } = run.series!
  caption(c, 'x[n] và tín hiệu sau cửa sổ', 'N = ' + x.length, 29, blue)
  const m = Math.max(...x.map(Math.abs))
  lines(c, 55, 111)
  wave(c, (u) => 111 - (x[Math.round(u * run.duration)] * 49) / m, '#699acb', 1.8, [], run.duration)
  stems(c, weighted, 111, 49, blue, -1, m)
  caption(c, '|X[k]|  ·  Phổ hai phía', 'k = ' + s.k + '   ·   ' + fmt(s.frequency, 1) + ' Hz', 210)
  lines(c, 239, 122, 8)
  c.fillStyle = '#b89bff0b'
  c.fillRect(X(0.5), 239, span / 2, 122)
  line(c, L, 361, R, 361, muted, 1)
  stems(c, mag, 361, 111, teal, s.k)
  cursor(c, s.k / run.duration, 238, 365)
  const tick = [0, 1, 2, 3, 4].map((i) => Math.min(run.duration, (i * x.length) / 4))
  for (const k of tick) label(c, 'k=' + k, X(k / run.duration), 390, muted, 17)
}
const heatmaps = new WeakMap<Run, HTMLCanvasElement>()
function heatmap(run: Run) {
  const cached = heatmaps.get(run)
  if (cached) return cached
  const map = run.series!.map,
    bins = run.at(0).bins
  const canvas = document.createElement('canvas')
  canvas.width = run.duration + 1
  canvas.height = bins
  const ctx = canvas.getContext('2d')!,
    image = ctx.createImageData(canvas.width, bins)
  const colors = [
    [11, 20, 43],
    [42, 43, 105],
    [63, 82, 177],
    [20, 168, 190],
    [64, 242, 200],
    [255, 233, 118],
    [255, 122, 50],
  ]
  map.forEach((v, i) => {
    const u = clamp((v + 72) / 72, 0, 0.99999) * 6,
      j = Math.floor(u)
    const offset = 4 * ((bins - 1 - (i % bins)) * canvas.width + Math.floor(i / bins))
    for (let a = 0; a < 3; a++)
      image.data[offset + a] = colors[j][a] + (u - j) * (colors[j + 1][a] - colors[j][a])
    image.data[offset + 3] = 255
  })
  ctx.putImageData(image, 0, 0)
  heatmaps.set(run, canvas)
  return canvas
}
function stft({ c, s, run }: Frame) {
  scope(c)
  const { x } = run.series!
  caption(c, 'Tín hiệu  ·  512 Hz', 'Cửa sổ ' + s.N + ' mẫu', 29, blue)
  wave(c, (u) => 96 - 38 * x[Math.round(u * (x.length - 1))], blue, 1.4, [], x.length - 1)
  c.fillStyle = '#ffbe4c44'
  c.fillRect(X((s.n * HOP) / x.length), 50, (span * s.N) / x.length, 92)
  caption(c, 'Phổ thời gian – tần số (Hz)', '−72 dB                         0 dB', 174)
  const key = c.createLinearGradient(614, 0, 749, 0)
  ;['#16223e', '#35376d', '#3f52b1', '#14a8be', '#40f2c8', '#ffe976', '#ff7a32'].forEach((color, i) =>
    key.addColorStop(i / 6, color),
  )
  c.fillStyle = key
  c.fillRect(630, 169, 118, 10)
  const map = heatmap(run)
  c.drawImage(map, 0.5, 0.5, map.width - 1, map.height - 1, L, 202, span, 167)
  for (let i = 0; i <= 4; i++) {
    const y = 369 - (i * 167) / 4
    label(c, String(i * 64), 53, y, muted, 16, 'right')
    line(c, L, y, R, y, '#e5ffff22', 1)
  }
  const u = s.n / run.duration
  cursor(c, u, 202, 369)
  dot(c, X(u), 369 - (167 * s.dominant) / (STFT_RATE / 2), 5, white)
  stroke(c, ink, 2)
  ticks(c, 394, (u) => fmt((u * run.duration * HOP + (s.N - 1) / 2) / STFT_RATE, 2) + ' s')
}
function response({ c, p, s, run }: Frame) {
  scope(c)
  const dt = !!run.series!.x
  const h = dt ? array(36, (i) => (i >= p.delay && i < p.delay + p.length ? p.scale : 0)) : run.series!.h
  caption(
    c,
    dt ? 'Xung chữ nhật x[n]' : 'Đáp ứng xung h[n]',
    dt ? 'd = ' + p.delay + ' mẫu' : p.taps ? 'N = ' + p.taps : '48 mẫu đầu',
    28,
    blue,
  )
  lines(c, 54, 113)
  line(c, L, 110, R, 110, '#6287aa', 1)
  stems(c, h, 110, 50, blue)
  caption(c, dt ? '|X(ω)|  ·  DTFT' : 'Đáp ứng biên độ (dB)', 'ω = ' + fmt(s.f, 3) + 'π', 207)
  lines(c, 236, 123, 8)
  const y = (n: number) =>
    dt ? 359 - (116 * n) / (p.length * p.scale) : 248 - (110 * clamp(n, -80, 8)) / 80
  for (const v of dt ? [p.length * p.scale, 0] : [0, -40, -80])
    label(c, String(+v.toFixed(1)), 54, y(v), muted, 16, 'right')
  if (!dt) {
    for (const f of p.kind < 2 ? [s.low] : [s.low, s.high]) line(c, X(f), 236, X(f), 359, violet, 2, [6, 5])
  }
  wave(c, (u) => y(run.at(u)[dt ? 'mag' : 'db']), teal, 2.8)
  cursor(c, s.f, 234, 362)
  dot(c, X(s.f), y(dt ? s.mag : s.db), 6, amber)
  ticks(c, 390, (u) => (u === 0 ? '0' : u === 1 ? 'π' : u + 'π'))
}
export const dspRender: Record<string, (f: Frame) => void> = {
  'lay-mau': sampleScope,
  'tich-chap': convolve,
  'tuong-quan': xcorr,
  'mien-z': zplane,
  dtft: response,
  'dft-fft': dft,
  'pho-thoi-gian': stft,
  'bo-loc-fir': response,
  'bo-loc-iir': response,
}
