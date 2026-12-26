import { useMemo, useState, type PointerEvent } from 'react'
import { ChartSpline, Download } from 'lucide-react'
import type { Lab } from './catalog'
import { fmt } from './draw'
import { clamp, type Run } from './physics'

type Props = { lab: Lab; run: Run; t: number; seek: (n: number) => void }
export function Plot({ lab, run, t, seek }: Props) {
  const [key, select] = useState(lab.plots[0][0])
  const start = lab.axis?.start ?? 0,
    span = run.duration - start
  const axisUnit = lab.axis?.unit ?? 's'
  const discrete = lab.axis?.discrete
  const divisions = discrete ? span : lab.pages ? 1000 : 240
  const data = useMemo(() => {
    const points = Array.from({ length: divisions + 1 }, (_, i) => start + (span * i) / divisions)
    const { hit, critical } = run.at(start)
    if (critical && critical < run.duration) points.push(critical)
    if (hit) points.push(hit - 1e-8, hit)
    return points.sort((a, b) => a - b).map((x) => ({ x, s: run.at(x) }))
  }, [run, start, span, divisions])
  const graph = useMemo(() => {
    const rows = data.filter((r) => Number.isFinite(r.s[key])),
      ys = rows.map((r) => r.s[key])
    let min = Math.min(...ys, 0),
      max = Math.max(...ys, 0)
    if (min === max) {
      min -= 1
      max += 1
    }
    const X = (v: number) => 74 + (602 * (v - start)) / span,
      Y = (v: number) => 18 + (125 * (max - v)) / (max - min)
    const path = rows
      .map((r, i) => {
        const gap =
          key === 'phase' &&
          i > 0 &&
          (Math.abs(r.s[key] - rows[i - 1].s[key]) > 170 || r.x - rows[i - 1].x > (span / divisions) * 1.5)
        return (i && !gap ? 'L' : 'M') + X(r.x).toFixed(2) + ' ' + Y(r.s[key]).toFixed(2)
      })
      .join(' ')
    const fill = !rows.length ? '' : path + 'L' + X(rows.at(-1)!.x) + ' ' + Y(0) + 'L74 ' + Y(0) + 'Z'
    return { X, Y, min, max, path, fill }
  }, [key, data, start, span, divisions])
  const { X, Y, min, max, path, fill } = graph
  const value = run.at(t)[key]
  function move(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    seek(start + span * clamp((((e.clientX - r.left) * 704) / r.width - 74) / 602, 0, 1))
  }
  function csv() {
    const series = Array.from(new Map([...lab.plots, ...lab.metrics].map((q) => [q[0], q])).values())
    const header = [
      (lab.axis?.name ?? 'Thời gian') + (axisUnit ? ' (' + axisUnit + ')' : ''),
      ...series.map(([, name, unit]) => name + (unit ? ' (' + unit + ')' : '')),
    ]
    const rows = data.map(({ x, s }) =>
      [x, ...series.map(([k]) => s[k])]
        .map((n) => (Number.isFinite(n) ? Number(n.toPrecision(10)) : ''))
        .join(','),
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob(['\ufeff' + [header.join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' }),
    )
    a.download = lab.id + '.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <section className="lab-box plot">
      <div className="lab-row">
        <h2>
          <ChartSpline size={19} />
          Đồ thị
        </h2>
        <select value={key} onChange={(e) => select(e.target.value)} aria-label="Đại lượng trên đồ thị">
          {lab.plots.map(([id, name, unit]) => (
            <option key={id} value={id}>
              {name}
              {unit ? ' (' + unit + ')' : ''}
            </option>
          ))}
        </select>
        <button className="lab-icon" title="Tải dữ liệu CSV" aria-label="Tải dữ liệu CSV" onClick={csv}>
          <Download size={17} />
        </button>
      </div>
      <svg
        viewBox="0 0 704 188"
        aria-label={'Đồ thị ' + lab.plots.find((a) => a[0] === key)![1]}
        role="img"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
        }}
      >
        <defs>
          <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#45edc7" stopOpacity=".26" />
            <stop offset="1" stopColor="#45edc7" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {Array.from(
          { length: (discrete ? Math.min(4, span) : 4) + 1 },
          (_, i) => i / (discrete ? Math.min(4, span) : 4),
        ).map((u) => {
          const y = min + (max - min) * u,
            x = start + (discrete ? Math.round(span * u) : span * u)
          return (
            <g key={u}>
              <path
                d={'M74 ' + Y(y) + 'H676 M' + X(x) + ' 18V143'}
                stroke="#303e50"
                strokeDasharray="4 4"
              />
              <text x="62" y={Y(y) + 5} textAnchor="end">
                {Number(y.toPrecision(3))}
              </text>
              <text x={X(x)} y="171" textAnchor={u === 1 ? 'end' : 'middle'}>
                {+fmt(x, span < 0.5 ? 3 : 2)}
                {u === 1 ? ' ' + axisUnit : ''}
              </text>
            </g>
          )
        })}
        {discrete ? (
          data.map(({ x, s }) => (
            <g key={x}>
              <path d={'M' + X(x) + ' ' + Y(0) + 'V' + Y(s[key])} stroke="#55e6bf" strokeWidth="2" />
              <circle cx={X(x)} cy={Y(s[key])} r={span > 60 ? 2 : 3.6} fill="#55e6bf" />
            </g>
          ))
        ) : (
          <>
            {key !== 'phase' && <path d={fill} fill="url(#shade)" />}
            <path d={path} stroke="#55e6bf" strokeWidth="2.8" fill="none" />
          </>
        )}
        <path d={'M' + X(t) + ' 12V144'} stroke="#f7bc6b" strokeWidth="1.5" strokeDasharray="3 4" />
        {Number.isFinite(value) && (
          <circle cx={X(t)} cy={Y(value)} r="6" fill="#ffb751" stroke="#141c29" strokeWidth="2" />
        )}
      </svg>
      <div className="plot-bottom">
        <span>{lab.pages ? 'Kéo để đo giá trị' : 'Kéo trên đồ thị để tua'}</span>
        <b>
          {fmt(value)} {lab.plots.find((a) => a[0] === key)![2]}
        </b>
      </div>
    </section>
  )
}
