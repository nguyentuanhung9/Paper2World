import { useState, type PointerEvent } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { PhotoView } from './PhotoView'
import { colors, invalid, kinds, makeShape, moveHandle, names, unique } from './edit'
import { point, type Scan, type Kind } from './types'

export function Editor({ scan, save }: { scan: Scan; save: (value: Scan) => void }) {
  const [shapes, setShapes] = useState(scan.shapes)
  const [index, select] = useState(0)
  const [adding, setAdding] = useState<Kind>('line')
  const active = shapes[index]
  const problem = invalid(shapes)
  function options(skip: number) {
    return kinds.map((k) => (
      <option key={k} value={k} disabled={unique(k) && shapes.some((s, i) => s.kind === k && i !== skip)}>
        {names[k]}
      </option>
    ))
  }
  function change(kind: Kind) {
    setShapes(shapes.map((s, i) => (i === index ? makeShape(kind, scan.photo, s) : s)))
  }
  function drag(e: PointerEvent<HTMLButtonElement>, i: number, j: number) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = e.currentTarget.parentElement!.getBoundingClientRect()
    const target = point(
      ((e.clientX - box.left) * scan.photo.width) / box.width,
      ((e.clientY - box.top) * scan.photo.height) / box.height,
    )
    setShapes((old) => old.map((s, k) => (k === i ? moveHandle(s, j, target, scan.photo) : s)))
  }
  return (
    <div className="editor">
      <div className="editing">
        <PhotoView scan={{ ...scan, shapes }}>
          {shapes.map(({ kind, points }, i) =>
            points.map((p, j) => (
              <button
                key={i + '-' + j}
                className={'handle' + (i === index ? ' chosen' : '')}
                style={{
                  left: (100 * p.x) / scan.photo.width + '%',
                  top: (100 * p.y) / scan.photo.height + '%',
                  background: colors[kind],
                }}
                aria-label={names[kind] + ' ' + (i + 1) + ' đỉnh ' + (j + 1)}
                onPointerDown={(e) => {
                  select(i)
                  e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => drag(e, i, j)}
                onClick={() => select(i)}
              >
                {i === index ? j + 1 : ''}
              </button>
            )),
          )}
        </PhotoView>
      </div>
      <div className="edit-panel">
        <p>Chọn hình rồi kéo các chấm để sửa. Chấm 1 của bóng là tâm, chấm 2 chỉnh bán kính.</p>
        <div className="shape-list">
          {shapes.map(({ kind }, i) => (
            <button key={i} aria-pressed={i === index} onClick={() => select(i)}>
              <i style={{ background: colors[kind] }} />
              {names[kind]} {i + 1}
            </button>
          ))}
        </div>
        {active && (
          <div className="edit-row">
            <select
              aria-label="Đổi loại hình"
              value={active.kind}
              onChange={(e) => change(e.target.value as Kind)}
            >
              {options(index)}
            </select>
            <button
              className="remove"
              onClick={() => {
                setShapes(shapes.filter((_, i) => i !== index))
                select(Math.max(0, index - 1))
              }}
            >
              <Trash2 size={16} />
              Xoá
            </button>
          </div>
        )}
        <div className="edit-row">
          <select
            value={adding}
            aria-label="Loại hình cần thêm"
            onChange={(e) => setAdding(e.target.value as Kind)}
          >
            {options(-1)}
          </select>
          <button
            onClick={() => {
              select(shapes.length)
              setShapes([...shapes, makeShape(adding, scan.photo)])
              setAdding('line')
            }}
            disabled={unique(adding) && shapes.some((s) => s.kind === adding)}
          >
            <Plus size={16} />
            Thêm
          </button>
        </div>
        {active?.kind === 'gravity' && (
          <button
            className="secondary"
            onClick={() =>
              setShapes(shapes.map((s, i) => (i === index ? { ...s, points: [...s.points].reverse() } : s)))
            }
          >
            Đảo chiều
          </button>
        )}
        {problem && <p role="alert">{problem}</p>}
        <button className="primary" disabled={!!problem} onClick={() => save({ ...scan, shapes })}>
          <Check size={17} />
          Áp dụng
        </button>
      </div>
    </div>
  )
}
