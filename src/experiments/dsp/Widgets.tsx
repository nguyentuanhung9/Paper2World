import { useState, type PointerEvent, type ReactNode } from 'react'
import { ArrowRight, ArrowLeft, Check, Equal } from 'lucide-react'
import type { Run, Values } from '../../lab/physics'
import { clamp } from '../../lab/physics'
import { fmt } from '../../lab/draw'
import { sequence, terms } from './model'
import { dspLabs } from './catalog'

type Change = (p: Values) => void
export function SequenceEditor({ p, update }: { p: Values; update: Change }) {
  const [draft, set] = useState<Record<string, string>>({})
  const [error, message] = useState('')
  const keys = ['x', 'h'] as const
  function apply() {
    const patch: Values = {}
    for (const k of keys) {
      const text = draft[k] ?? sequence(p, k).join(' ')
      const nums = text
        .trim()
        .split(/[\s,;]+/)
        .map(Number)
      if (!text.trim() || nums.length > 10 || nums.some((v) => !Number.isInteger(v) || Math.abs(v) > 9)) {
        message('Nhập từ 1 đến 10 số nguyên cho mỗi dãy, từ −9 đến 9.')
        return
      }
      patch[k + 'Count'] = nums.length
      nums.forEach((v, i) => (patch[k + i] = v))
    }
    if (patch.xCount + patch.hCount < 3) {
      message('Cần ít nhất một dãy có từ 2 mẫu để dịch từng bước.')
      return
    }
    update(patch)
    message('')
    set({})
  }
  return (
    <div className="dsp-editor">
      {keys.map((k) => (
        <label key={k}>
          Dãy {k}[n]
          <input
            aria-label={'Dãy ' + k + '[n]'}
            maxLength={70}
            value={draft[k] ?? sequence(p, k).join(' ')}
            onChange={(e) => set({ ...draft, [k]: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') apply()
            }}
          />
        </label>
      ))}
      <p className={error ? 'bad' : ''}>{error || 'Mẫu đầu ở n = 0. Ngăn cách các số bằng dấu cách.'}</p>
      <button className="try" onClick={apply}>
        <Check size={16} />
        Áp dụng hai dãy
      </button>
    </div>
  )
}

type Props = { id: string; run: Run; p: Values; s: Values }
export function DspReadout({ id, run, p, s }: Props) {
  const { x, h, y, a, b } = run.series ?? {}
  let text: ReactNode
  switch (id) {
    case 'lay-mau':
      text = (
        <>
          x[{s.n}] = cos(2π × {p.freq} × {s.n}/{p.rate} + {p.phi}°) = <b>{fmt(s.x, 3)}</b>
        </>
      )
      break
    case 'tich-chap':
      text = (
        <>
          <span>
            y[{s.n}] ={' '}
            {terms(x, h, s.n, s.period)
              .map((v) => (v < 0 ? '(' + v + ')' : v))
              .join(' + ')}{' '}
            = <b>{s.y}</b>
          </span>
          <span>y = [ {y.join(', ')} ]</span>
        </>
      )
      break
    case 'tuong-quan':
      text = (
        <>
          Dãy vàng dịch {s.n} mẫu · Đỉnh tương quan ở d = {s.estimate} · Trễ thật {p.delay} mẫu
        </>
      )
      break
    case 'mien-z':
      text = (
        <>
          p₁,₂ = {fmt(s.re, 3)} ± {fmt(s.im, 3)}j ·{' '}
          {s.radius < 1
            ? 'Dao động tắt dần'
            : s.radius === 1
              ? 'Dao động không tắt'
              : 'Biên độ bao tăng dần'}
        </>
      )
      break
    case 'dtft':
      text = (
        <>
          X(ω) = {fmt(s.real, 3)} {s.imag < 0 ? '−' : '+'} {fmt(Math.abs(s.imag), 3)}j ·{' '}
          {s.mag < 1e-10 ? 'Pha không xác định' : 'Pha ' + fmt(s.phase, 1) + '°'}
        </>
      )
      break
    case 'dft-fft':
      text = (
        <>
          X[{s.k}] = {fmt(s.real, 3)} {s.imag < 0 ? '−' : '+'} {fmt(Math.abs(s.imag), 3)}j · Tần số có dấu{' '}
          {fmt((s.k > x.length / 2 ? s.k - x.length : s.k) * s.resolution, 1)} Hz
        </>
      )
      break
    case 'pho-thoi-gian':
      text = (
        <>
          Khung {s.n} · Mẫu {s.n * 8} đến {s.n * 8 + s.N - 1} · Bước dịch 8 mẫu · {s.bins} vạch tần số
        </>
      )
      break
    case 'bo-loc-fir':
      text = (
        <>
          {p.kind < 2
            ? 'Tần số cắt ' + p.cut + 'π'
            : 'Hai mép dải ' + fmt(s.low) + 'π và ' + fmt(s.high) + 'π'}{' '}
          · {p.taps} hệ số · {s.db <= -100 ? '≤ −100' : fmt(s.db)} dB
        </>
      )
      break
    case 'bo-loc-iir':
      text = (
        <>
          b = [{b.map((v) => fmt(v, 4)).join(', ')}] · a = [{a.map((v) => fmt(v, 4)).join(', ')}]
        </>
      )
  }
  return (
    <div className="dsp-readout">
      <Equal size={16} />
      <div>{text}</div>
    </div>
  )
}
export function Inspector({
  children,
  id,
  seek,
  update,
  run,
}: {
  children: ReactNode
  id: string
  seek: (t: number) => void
  update: Change
  run: Run
}) {
  function move(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) * 840) / box.width,
      y = ((e.clientY - box.top) * 420) / box.height
    if (id === 'mien-z') {
      if (x > 412) {
        seek(clamp((x - 444) / 362, 0, 1) * run.duration)
        return
      }
      const dx = x - 210,
        dy = Math.abs(y - 211)
      update({
        radius: clamp(Math.round((Math.hypot(dx, dy) * 100) / 139) / 100, 0.1, 1.12),
        angle: clamp(Math.round((Math.atan2(dy, dx) * 180) / Math.PI), 5, 175),
      })
    } else seek(clamp((x - 65) / 739, 0, 1) * run.duration)
  }
  return (
    <div
      className={'dsp-inspector ' + (id === 'mien-z' ? 'pole-drag' : '')}
      title={id === 'mien-z' ? 'Kéo để đặt cặp cực' : 'Kéo để chọn vị trí'}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
      }}
    >
      {children}
    </div>
  )
}
export function DspNav({ id }: { id: string }) {
  const current = dspLabs.findIndex((l) => l.id === id)
  const prev = dspLabs[current - 1],
    next = dspLabs[current + 1]
  return (
    <div className="dsp-navigation">
      {prev ? (
        <a href={'#' + prev.id}>
          <ArrowLeft size={16} />
          {prev.title}
        </a>
      ) : (
        <a href="#dsp">
          <ArrowLeft size={16} />
          Tất cả bài DSP
        </a>
      )}
      {next ? (
        <a href={'#' + next.id}>
          {next.title}
          <ArrowRight size={16} />
        </a>
      ) : (
        <a href="#dsp">
          Tất cả bài DSP
          <ArrowRight size={16} />
        </a>
      )}
    </div>
  )
}
