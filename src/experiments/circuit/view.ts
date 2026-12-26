import { type Frame, teal, amber, muted, blue, line, stroke, dot, label, fmt, grid } from '../../lab/draw'
export function circuit({ c, p, s, t }: Frame) {
  grid(c)
  const ratio = s.voltage / p.U,
    d = p.discharge
  c.beginPath()
  c.moveTo(163, d ? 337 : 192)
  c.lineTo(163, 88)
  c.lineTo(327, 88)
  for (let i = 0; i < 12; i++) c.lineTo(335 + i * 15, 88 + 20 * (-1) ** i)
  c.lineTo(508, 88)
  c.lineTo(673, 88)
  c.lineTo(673, 190)
  stroke(c, muted, 4)
  c.beginPath()
  c.moveTo(673, 229)
  c.lineTo(673, 337)
  c.lineTo(163, 337)
  c.lineTo(163, 228)
  stroke(c, muted, 4)
  if (!d) {
    line(c, 119, 192, 207, 192, amber, 7)
    line(c, 140, 228, 186, 228, blue, 7)
    label(c, '+', 104, 185, amber, 26)
    label(c, '−', 104, 227, blue, 26)
    label(c, p.U + ' V', 103, 284)
  }
  line(c, 605, 190, 741, 190, amber, 7)
  line(c, 605, 229, 741, 229, blue, 7)
  label(c, p.R + ' kΩ', 420, 36)
  label(c, p.C + ' µF', 673, 262)
  label(c, (d ? 'Xả tụ' : 'Nạp tụ') + '  ·  ' + fmt(s.voltage) + ' V', 413, 193, teal, 26)
  c.fillStyle = '#3e5971'
  c.fillRect(303, 229, 220, 11)
  c.fillStyle = teal
  c.fillRect(303, 229, 220 * ratio, 11)
  label(c, fmt(100 * ratio, 1) + '%', 413, 273)
  const decay = Math.exp(-t / s.tau)
  c.save()
  c.globalAlpha = Math.sqrt(decay)
  for (let j = 0; j < 10; j++) {
    const x = 174 + ((j + 10 * (1 - decay) * (d ? -1 : 1) + 10) % 10) * 49
    if (x < 318 || x > 518) dot(c, x, 88, 5, teal)
    dot(c, 836 - x, 337, 5, teal)
  }
  c.restore()
  for (let j = 0; j < Math.round(ratio * 7); j++) {
    label(c, '+', 618 + j * 18, 174, amber, 18)
    label(c, '−', 618 + j * 18, 214, blue, 18)
  }
}
