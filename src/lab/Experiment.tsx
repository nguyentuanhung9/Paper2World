import { DspNav, DspReadout, Inspector } from '../experiments/dsp/Widgets'
import { dspGroup, dspLabs } from '../experiments/dsp/catalog'
import { sequence } from '../experiments/dsp/model'
import { useMemo, useState, type PointerEvent } from 'react'
import {
  Activity,
  ArrowLeftRight,
  ArrowUpFromLine,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  FlaskConical,
  Gauge,
  Lightbulb,
  Maximize2,
  MoveUpRight,
  Pause,
  Pin,
  Play,
  RotateCcw,
  Trash2,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { viewport } from '../experiments/projectiles/viewport'
import { CanvasView } from '../canvas/CanvasView'
import { Modal } from '../components/Modal'
import { initialParams, type Lab } from './catalog'
import { type Values } from './physics'
import { fmt, W, H } from './draw'
import { render } from './render'
import { Plot } from './Plot'
import { Parameters, quantize, Range } from './inputs'
import { useClock } from './clock'

const icons: Record<string, LucideIcon> = {
  range: ArrowLeftRight,
  peak: ArrowUpFromLine,
  flight: Clock3,
  v: Gauge,
  period: Clock3,
  tau: Clock3,
  kinetic: Zap,
  voltage: Zap,
}
type Entry = { p: Values; progress: number; date: string }
function loadRecords(lab: Lab): Entry[] {
  try {
    const data = JSON.parse(localStorage.getItem('p2w/' + lab.id) ?? '[]')
    return data.filter(
      (x: Entry) =>
        (lab.id !== 'tich-chap' ||
          ((x.p.xCount ?? 4) + (x.p.hCount ?? 3) > 2 &&
            ['xCount', 'hCount'].every(
              (key) =>
                x.p[key] === undefined || (Number.isInteger(x.p[key]) && x.p[key] >= 1 && x.p[key] <= 10),
            ))) &&
        typeof x.date === 'string' &&
        x.progress >= 0 &&
        x.progress <= 1 &&
        lab.fields.every((f) => Number.isFinite(x.p[f.key]) && x.p[f.key] >= f.min && x.p[f.key] <= f.max),
    )
  } catch {
    return []
  }
}
function params(lab: Lab, p: Values) {
  if (lab.id === 'tich-chap')
    return (
      '[' +
      sequence(p, 'x').join(',') +
      '] ∗ [' +
      sequence(p, 'h').join(',') +
      '] · ' +
      lab.fields[0].choices![p.mode]
    )
  return lab.fields.map((f) => f.choices?.[p[f.key]] ?? p[f.key] + ' ' + f.unit).join(' · ')
}
export function Experiment({ lab }: { lab: Lab }) {
  const [p, configure] = useState(() => initialParams(lab)),
    [ghost, pin] = useState<Values>()
  const [overlay, open] = useState<'guide' | 'book' | 'zoom' | null>(null)
  const [entries, notes] = useState<Entry[]>(() => loadRecords(lab)),
    [local, canStore] = useState(true)
  const [vectors, show] = useState(true),
    [hint, reveal] = useState(false)
  const run = useMemo(() => lab.model(p), [lab, p])
  const previous = useMemo(() => (ghost ? lab.model(ghost) : undefined), [lab, ghost])
  const { axis, id } = lab
  const dsp = lab.group === dspGroup
  const clock = useClock(
    dsp ? (axis?.discrete ? Math.max(3, Math.min(12, run.duration * 0.22)) : 7) : run.duration,
    lab.fraction,
  )
  const [revision, refresh] = useState(0)
  const t = axis
    ? quantize(clock.fraction * run.duration, axis.start, run.duration, axis.step)
    : clock.fraction * run.duration
  const s = run.at(t)
  const flight = id === 'nem-xien' || id === 'nem-ngang'
  const hasArrow = flight || ['roi-tu-do', 'con-lac-don', 'lo-xo', 'va-cham'].includes(id)
  function seek(value: number) {
    clock.jump(value / run.duration)
  }
  function update(changes: Values) {
    clock.pause()
    configure({ ...p, ...changes })
  }
  function reset() {
    refresh((v) => v + 1)
    configure(initialParams(lab))
    pin(undefined)
    clock.jump(lab.fraction)
    clock.setRate(1)
    show(true)
    reveal(false)
  }
  function write(items: Entry[]) {
    notes(items)
    try {
      localStorage.setItem('p2w/' + id, JSON.stringify(items))
      canStore(true)
    } catch {
      canStore(false)
    }
  }
  function trial() {
    const baseline = initialParams(lab)
    reset()
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
    reveal(true)
    if (flight) {
      pin(id === 'nem-xien' ? { ...baseline, ...lab.trial } : baseline)
      configure(id === 'nem-xien' ? { ...baseline, angle: 60 } : { ...baseline, ...lab.trial })
    } else {
      configure({ ...baseline, ...lab.trial })
      if (id === 'thau-kinh') clock.jump(0.16)
    }
  }
  const canvas = (
    <CanvasView
      width={W}
      height={H}
      label={'Mô phỏng ' + lab.title}
      paint={(c) => {
        c.lineCap = 'round'
        c.lineJoin = 'round'
        render[id]({ c, p, s, t, run, vectors, ghost: previous })
      }}
    />
  )
  function scrub(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const view = viewport(s, previous?.at(0))
    clock.jump(
      view.seekAt(((e.clientX - box.left) * W) / box.width, ((e.clientY - box.top) * H) / box.height),
    )
  }
  const screen = dsp ? (
    <Inspector id={id} run={run} update={update} seek={seek}>
      {canvas}
    </Inspector>
  ) : flight || id === 'roi-tu-do' ? (
    <div
      className={'scrub ' + (flight ? 'horizontal' : 'vertical')}
      title="Kéo để tua quỹ đạo"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        scrub(e)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e)
      }}
    >
      {canvas}
    </div>
  ) : (
    canvas
  )
  const bar = (
    <div className="lab-player">
      {axis ? (
        <>
          {dsp && (
            <button
              className="lab-play"
              aria-label={clock.playing ? 'Tạm dừng' : 'Quét tự động'}
              onClick={clock.toggle}
            >
              {clock.playing ? (
                <Pause size={16} fill="currentColor" />
              ) : (
                <Play size={16} fill="currentColor" />
              )}
            </button>
          )}
          <strong>{axis.name}</strong>
          <Range
            name={axis.name}
            min={axis.start}
            max={run.duration}
            step={axis.step}
            value={t}
            change={seek}
          />
          <b>
            {t} {axis.unit}
          </b>
        </>
      ) : (
        <>
          <button
            className="lab-play"
            aria-label={clock.playing ? 'Tạm dừng' : 'Chạy'}
            title={clock.playing ? 'Tạm dừng' : 'Chạy'}
            onClick={clock.toggle}
          >
            {clock.playing ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>
          <button className="lab-icon" title="Về đầu" aria-label="Về đầu" onClick={() => seek(0)}>
            <RotateCcw size={17} />
          </button>
          <Range name="Thời gian" min={0} max={run.duration} step="any" value={t} change={seek} />
          <span>
            <b>{fmt(t)}</b> / {fmt(run.duration)} s
          </span>
          <select
            aria-label="Tốc độ phát"
            value={clock.rate}
            onChange={(e) => clock.setRate(+e.target.value)}
          >
            {[0.1, 0.25, 0.5, 1, 2, 4].map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  )
  return (
    <main className={'lab-main' + (dsp ? ' dsp-main' : '')}>
      {dsp && (
        <div className="dsp-path">
          <a href="#dsp">Xử lý tín hiệu số</a>
          <ChevronRight size={14} />
          Bài {dspLabs.indexOf(lab) + 1} / {dspLabs.length}
        </div>
      )}
      <div className="lab-intro">
        <div>
          <h1>{lab.title}</h1>
          <p>{lab.description}</p>
        </div>
        <div className="lab-tools">
          <button
            onClick={() => {
              clock.pause()
              open('guide')
            }}
          >
            <BookOpen size={17} />
            Công thức
          </button>
          <button
            onClick={() => {
              clock.pause()
              open('book')
            }}
          >
            <Bookmark size={16} />
            Sổ tay{entries.length > 0 && <b>{entries.length}</b>}
          </button>
        </div>
      </div>
      <div className="lab-layout">
        <section className="lab-box stage">
          <div className="lab-row lab-views">
            <h2>
              <Activity size={19} />
              Mô phỏng
            </h2>
            {dsp && (
              <span className="dsp-action">
                {id === 'mien-z' ? 'Kéo cực trên hình' : 'Kéo để khảo sát'}
              </span>
            )}
            {hasArrow && (
              <button
                className="vector"
                title="Hiện hoặc ẩn vectơ vận tốc"
                aria-pressed={vectors}
                onClick={() => show(!vectors)}
              >
                <MoveUpRight size={16} />
                Vận tốc
              </button>
            )}
            {flight && (
              <button aria-pressed={!!ghost} className="lab-pin" onClick={() => pin(ghost ? undefined : p)}>
                <Pin size={15} />
                {ghost ? 'Bỏ ghim' : 'Ghim quỹ đạo'}
              </button>
            )}
            <button
              className="lab-icon"
              aria-label="Phóng to"
              title="Phóng to"
              onClick={() => open('zoom')}
            >
              <Maximize2 size={17} />
            </button>
          </div>
          {screen}
          {ghost && (
            <div className="lab-compare">
              <span>Đã ghim · {params(lab, ghost)}</span>
              <span>
                R = {fmt(previous!.at(0).range)} m · H = {fmt(previous!.at(0).peak)} m · T ={' '}
                {fmt(previous!.duration)} s
              </span>
            </div>
          )}
          {bar}
          {dsp && <DspReadout id={id} p={p} s={s} run={run} />}
        </section>
        <Parameters key={revision} lab={lab} p={p} update={update} reset={reset} />
      </div>
      <div className="lab-stats">
        {lab.metrics.map(([key, name, unit], j) => {
          const Icon = icons[key] ?? [Gauge, Activity, Clock3, Zap][j]
          return (
            <section key={key} className="lab-box stat">
              <h2>
                <Icon size={17} />
                {name}
              </h2>
              <div>
                {key === 'nodes' || (dsp && Number.isInteger(s[key])) ? s[key] : fmt(s[key])}{' '}
                <small>{Number.isFinite(s[key]) ? unit : ''}</small>
              </div>
            </section>
          )
        })}
      </div>
      <div className="lab-layout details">
        <Plot lab={lab} run={run} t={t} seek={seek} />
        <section className="lab-box challenge">
          <h2>
            <Lightbulb size={19} />
            Thử nghiệm
          </h2>
          <h3>{lab.question}</h3>
          {hint && <p>{lab.hint}</p>}
          <div className="lab-row">
            <button className="try" onClick={trial}>
              <FlaskConical size={16} />
              Thử ngay
            </button>
            <button className="read" onClick={() => reveal(!hint)}>
              {hint ? 'Ẩn giải thích' : 'Giải thích'}
              <ChevronRight size={16} />
            </button>
          </div>
        </section>
      </div>
      {dsp && <DspNav id={id} />}
      {overlay === 'zoom' && (
        <Modal title={lab.title} close={() => open(null)} large>
          {screen}
          {bar}
        </Modal>
      )}
      {overlay === 'guide' && (
        <Modal title={'Công thức · ' + lab.title} close={() => open(null)}>
          <div className="lab-notes">
            {dsp && (
              <p>
                Tài liệu “DSP – Kiến thức cần nhớ”, trang {lab.pages}
                {id === 'pho-thoi-gian' ? ' (mở rộng từ DFT và cửa sổ).' : '.'}
              </p>
            )}
            {lab.formulas.map((q) => (
              <div className="equation" key={q}>
                {q}
              </div>
            ))}
            {(flight || id === 'roi-tu-do') && (
              <p>
                Bỏ qua lực cản không khí. Trục đứng hướng lên. Hai trục tự điều chỉnh tỉ lệ để luôn thấy
                trọn quỹ đạo. Góc ghi trên hình là góc ném thực. Kéo trực tiếp trên cảnh để tua chuyển động.
              </p>
            )}
            {id === 'mach-rc' && (
              <p>
                Đổi điện trở sang Ω và điện dung sang F khi tính τ theo giây. U₀ là điện áp nguồn khi nạp
                hoặc điện áp ban đầu khi xả.
              </p>
            )}
            {id === 'thau-kinh' && (
              <p>Khoảng ảnh âm biểu thị ảnh ảo. Độ phóng đại âm biểu thị ảnh ngược chiều.</p>
            )}
            <p>{lab.hint}</p>
          </div>
        </Modal>
      )}
      {overlay === 'book' && (
        <Modal title={'Sổ tay · ' + lab.title} close={() => open(null)}>
          <div className="lab-notes">
            <p>
              {local
                ? 'Lưu thông số và vị trí hiện tại trên trình duyệt này. Chọn một lần đã lưu để mở lại.'
                : 'Trình duyệt chặn lưu trữ. Các lần lưu chỉ giữ được đến khi rời bài.'}
            </p>
            <button
              className="try"
              onClick={() =>
                write([
                  { p, progress: clock.fraction, date: new Date().toLocaleString('vi-VN') },
                  ...entries,
                ])
              }
            >
              <Check size={16} />
              Lưu lần thử này
            </button>
            {entries.map((record, i) => (
              <div className="lab-row entry" key={i}>
                <button
                  onClick={() => {
                    pin(undefined)
                    refresh((v) => v + 1)
                    configure(record.p)
                    clock.jump(record.progress)
                    open(null)
                  }}
                >
                  {params(lab, record.p)}
                  <small>{record.date}</small>
                </button>
                <button
                  className="lab-icon"
                  aria-label="Xoá lần thử"
                  onClick={() => write(entries.filter((_, j) => j !== i))}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </main>
  )
}
