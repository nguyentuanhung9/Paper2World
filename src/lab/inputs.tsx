import { useState, type CSSProperties } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import type { Lab, Field } from './catalog'
import { clamp, type Values } from './physics'

type Props = {
  name: string
  value: number
  min: number
  max: number
  step: number | 'any'
  change: (v: number) => void
}
export function Range({ name, value, min, max, step, change }: Props) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={name}
      style={{ '--progress': (100 * (value - min)) / (max - min) + '%' } as CSSProperties}
      onChange={(e) => change(e.currentTarget.valueAsNumber)}
    />
  )
}
export const quantize = (v: number, min: number, max: number, step: number) =>
  +clamp(min + Math.round((v - min) / step) * step, min, max).toFixed(7)
function Input({
  field: f,
  value,
  change,
}: {
  field: Field
  value: number
  change: (value: number) => void
}) {
  const [input, draft] = useState<string>()
  function commit() {
    if (input?.trim() && Number.isFinite(Number(input.replace(',', '.'))))
      change(quantize(Number(input.replace(',', '.')), f.min, f.max, f.step))
    draft(undefined)
  }
  if (f.choices)
    return (
      <div className="lab-choice">
        {f.choices.map((s, i) => (
          <button key={s} aria-pressed={value === i} onClick={() => change(i)}>
            {s}
          </button>
        ))}
      </div>
    )
  return (
    <div className="lab-field">
      <div className="lab-row">
        <label htmlFor={'field-' + f.key}>{f.name}</label>
        <div className="lab-num">
          <input
            id={'field-' + f.key}
            inputMode="decimal"
            title={f.min + ' – ' + f.max + ' ' + f.unit}
            value={input ?? value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => draft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
              if (e.key === 'Escape') draft(undefined)
            }}
          />
          {f.unit}
        </div>
      </div>
      <Range name={f.name} min={f.min} max={f.max} step={f.step} value={value} change={change} />
    </div>
  )
}
export function Parameters({
  lab,
  p,
  update,
  reset,
}: {
  lab: Lab
  p: Values
  update: (v: Values) => void
  reset: () => void
}) {
  return (
    <section className="lab-box parameters">
      <div className="lab-row">
        <h2>
          <SlidersHorizontal size={18} />
          Thông số
        </h2>
        <button className="lab-icon" aria-label="Đặt lại thông số" title="Đặt lại thông số" onClick={reset}>
          <RotateCcw size={17} />
        </button>
      </div>
      <div className="lab-fields">
        {lab.fields.map((f) => (
          <Input field={f} key={f.key} value={p[f.key]} change={(v) => update({ [f.key]: v })} />
        ))}
        {p.g && (
          <div className="lab-choice">
            {[
              [9.8, 'Trái Đất'],
              [1.62, 'Mặt Trăng'],
              [3.71, 'Sao Hỏa'],
            ].map(([g, text]) => (
              <button key={g} aria-pressed={p.g === g} onClick={() => update({ g: +g })}>
                {text}
              </button>
            ))}
          </div>
        )}
        {lab.id === 'khuc-xa' && (
          <div className="lab-choice">
            <button onClick={() => update({ n1: 1, n2: 1.33 })}>Khí → Nước</button>
            <button onClick={() => update({ n1: 1.5, n2: 1 })}>Kính → Khí</button>
          </div>
        )}
      </div>
    </section>
  )
}
