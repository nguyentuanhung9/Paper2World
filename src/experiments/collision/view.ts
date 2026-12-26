import { type Frame, teal, amber, muted, line, arrow, ball, label, fmt, grid } from '../../lab/draw'
import { radius } from './model'
export function impact({ c, p, s, t, vectors, run }: Frame) {
  grid(c)
  const end = run.at(run.duration),
    k = Math.min(106, 370 / Math.max(3, Math.abs(end.x1), Math.abs(end.x2))),
    r = k * radius
  line(c, 26, 234 + r, 814, 234 + r, muted, 4)
  for (let i = -Math.floor(380 / k); i <= 380 / k; i++) {
    const x = 420 + i * k
    line(c, x, 240 + r, x, 250 + r, muted)
    label(c, String(i), x, 273 + r)
  }
  for (const [pos, v, m, col, name] of [
    [s.x1, s.v1, p.m1, amber, 'A'],
    [s.x2, s.v2, p.m2, teal, 'B'],
  ] as const) {
    const x = 420 + pos * k
    ball(c, x, 234, r, name === 'B')
    label(c, name, x, 235, '#142336', r)
    if (vectors) arrow(c, x, 234 - r - 24, Math.max(12, Math.min(828, x + v * 17)), 234 - r - 24, col, 4)
    label(
      c,
      name + '  ·  ' + m + ' kg',
      name === 'A' ? 60 : 780,
      65,
      col,
      24,
      name === 'A' ? 'left' : 'right',
    )
    label(c, fmt(v) + ' m/s', name === 'A' ? 60 : 780, 104, muted, 22, name === 'A' ? 'left' : 'right')
  }
  label(
    c,
    (t < s.hit ? 'Trước va chạm' : 'Sau va chạm') + '   ·   Điểm tiếp xúc lúc ' + fmt(s.hit) + ' s',
    420,
    369,
  )
}
