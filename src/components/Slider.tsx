import { useId, type CSSProperties, type ReactNode } from 'react'

type Props = {
  icon: ReactNode
  name: string
  id: string
  value: number
  unit: string
  digits: number
  limits: { min: number; max: number; step: number }
  change: (value: number) => void
}

export function Slider({ icon, name, id, value, unit, digits, limits, change }: Props) {
  const display = value.toFixed(digits)
  const completion = (value - limits.min) * 100 / (limits.max - limits.min)
  const hint = useId()
  return (
    <div className="slider">
      <label htmlFor={id}>{icon}{name}</label>
      <input
        id={id} type="range" {...limits} value={value}
        onChange={event => change(event.currentTarget.valueAsNumber)}
        style={{ '--progress': completion + '%' } as CSSProperties}
        aria-valuetext={display + ' ' + unit} aria-describedby={hint}
      />
      <span className="readout" aria-hidden="true">{display}<span>{unit}</span></span>
      <span className="sr-only" id={hint}>Từ {limits.min} đến {limits.max} {unit}.</span>
    </div>
  )
}
