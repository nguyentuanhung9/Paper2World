import { Camera } from './components/Camera'
import { readPhoto } from './vision/read'
import { Editor } from './vision/Editor'
import { invalid } from './vision/edit'
import { PhotoView } from './vision/PhotoView'
import { clamp, scanAngle, sourceRamp, warning, type Scan } from './vision/types.ts'
import { useCallback, useState, useRef, useMemo } from 'react'
import {
  Camera as CameraIcon,
  ArrowDownToLine,
  ArrowRight,
  Box,
  CircleHelp,
  Maximize2,
  Pause,
  ImagePlus,
  PencilLine,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react'
import { CanvasView } from './canvas/CanvasView'
import { Modal } from './components/Modal'
import { Slider } from './components/Slider'
import { usePlayback } from './components/usePlayback'
import { controls, initial } from './experiments/incline/model.ts'
import { trajectory } from './experiments/incline/motion'
import { frame } from './experiments/incline/geometry.ts'
import { drawPaper, examplePhoto } from './experiments/incline/paper'
import { drawSimulation } from './experiments/incline/simulation'
import { Metrics } from './experiments/incline/Metrics'
import './style.css'

function Brand() {
  return (
    <div className="brand">
      <svg width="39" height="38" viewBox="0 0 40 38" fill="none" aria-hidden="true">
        <path d="M3 30 37 30 20 36Z" fill="#7968e9" />
        <path d="M3 28V9L37 28H3Z" fill="#b8a7ff" />
        <path d="M3 28 15 20 37 28Z" fill="#8e75fd" />
        <circle cx="16" cy="8" r="6.1" fill="#ffac48" />
      </svg>
      <span>
        Paper<span>2</span>World
      </span>
    </div>
  )
}

function Guide() {
  return (
    <div className="guide">
      <h3>Từ trang giấy đến mô phỏng</h3>
      <p>
        Chọn <strong>Thử vật cản</strong> trên khung giấy để nhận diện một bản vẽ có sẵn, rồi bấm{' '}
        <strong>Chạy</strong>.
      </p>
      <p>
        Vẽ một tam giác vuông có đáy ngang, thêm bóng tròn ở đầu cao. Dùng mực đậm. Vẽ đoạn thẳng hoặc chữ
        nhật cho vật cản và một mũi tên cho hướng trọng lực. Mặc định trọng lực hướng xuống.
      </p>
      <p>
        Chọn <strong>Tải ảnh</strong> hoặc <strong>Chụp ảnh</strong>. Đặt giấy trên nền tương phản, để thấy
        bốn góc. Ảnh được xử lý ngay trên thiết bị.
      </p>
      <p>
        Mở <strong>Chỉnh hình</strong> để kéo đỉnh, thêm hình, đổi loại hoặc xoá nét thừa. Trên dốc, chấm 1
        là đỉnh cao, chấm 2 là chân dốc. Bấm <strong>Áp dụng</strong> để đo lại góc.
      </p>
      <h3>Điều khiển thời gian</h3>
      <p>
        Kéo thời gian để dừng và tua. Bấm <strong>Chạy</strong> để tiếp tục. <strong>Đặt lại</strong> khôi
        phục góc từ ảnh và g = 9.8 m/s². Hình mẫu bắt đầu ở 0.40 s, ảnh mới ở 0 s.
      </p>
      <h3>Đọc kết quả</h3>
      <p>
        Cạnh nghiêng dài 4 m. Nếu chỉ có bóng và dốc, bóng trượt không ma sát và dừng ở cuối dốc. Với trọng
        lực thẳng xuống và bóng ở đỉnh, ta có
      </p>
      <div className="formula">
        <span>a = g · sin θ</span>
        <span>s = min(½ · a · t², 4 m)</span>
      </div>
      <p>
        Khi có vật cản, mô phỏng tính va chạm mỗi 1/120 s. Bóng có thể rời dốc. Thẻ gia tốc cho biết thành
        phần trọng trường dọc dốc. Quãng đường cộng dồn theo quỹ đạo bóng.
      </p>
    </div>
  )
}

type Overlay = 'camera' | 'edit' | 'help' | 'paper' | 'simulation'
const titles = {
  camera: 'Chụp hình vẽ',
  edit: 'Chỉnh nhận diện',
  help: 'Hướng dẫn',
  paper: 'Hình vẽ trên giấy',
  simulation: 'Mô phỏng vật lý',
}

export function App() {
  const [scan, setScan] = useState<Scan | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const upload = useRef<HTMLInputElement>(null)
  const problem = scan ? warning(scan.shapes) || invalid(scan.shapes) : ''
  const ramp = scan && sourceRamp(scan.shapes)
  const [settings, setSettings] = useState({ angle: initial.angle, gravity: initial.gravity })
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const { time, running, pause, toggle, seek } = usePlayback(initial.time, controls.time.max)
  const { angle, gravity } = settings
  const motion = useMemo(
    () => trajectory(settings, problem ? [] : (scan?.shapes ?? [])),
    [settings, scan, problem],
  )
  const { distance } = motion.at(time)
  const paint = useCallback(
    (ctx: CanvasRenderingContext2D) => drawSimulation(ctx, angle, motion, time),
    [angle, motion, time],
  )

  function apply(result: Scan | null) {
    const measured = result ? scanAngle(result.shapes) : initial.angle
    seek(result ? 0 : initial.time)
    setScan(result)
    setError('')
    setSettings({ angle: clamp(measured, 10, 45), gravity: initial.gravity })
  }

  async function load(file: Blob | Promise<Blob>) {
    setError('')
    setBusy(true)
    pause()
    try {
      apply(await readPhoto(await file))
    } catch (e) {
      setError(
        e instanceof Error && !(e instanceof DOMException)
          ? e.message
          : 'Không đọc được ảnh. Hãy chọn tệp JPG hoặc PNG.',
      )
    } finally {
      setBusy(false)
    }
  }

  function open(view: Overlay) {
    if (view !== 'simulation') pause()
    setOverlay(view)
  }

  const playback = (
    <button className="primary" disabled={!!problem || busy} onClick={toggle}>
      {running ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
      {running ? 'Tạm dừng' : time === controls.time.max ? 'Chạy lại' : 'Chạy'}
    </button>
  )
  const timeSlider = (id: string) => (
    <Slider
      name="Thời gian"
      icon={<Timer />}
      id={id}
      unit="s"
      digits={2}
      limits={controls.time}
      value={time}
      change={seek}
    />
  )
  const panels = [
    {
      key: 'paper',
      Icon: PencilLine,
      canvas: scan ? (
        <PhotoView scan={scan} />
      ) : (
        <CanvasView
          {...frame}
          label="Bản vẽ mẫu trên giấy kẻ dòng, bóng ở đỉnh dốc dài 4 m và nghiêng 25 độ"
          paint={drawPaper}
        />
      ),
    },
    {
      key: 'simulation',
      Icon: Box,
      canvas: problem ? (
        <p className="missing">{problem}</p>
      ) : (
        <CanvasView
          {...frame}
          label={'Dốc ' + angle + ' độ, bóng đã trượt ' + distance.toFixed(2) + ' m'}
          paint={paint}
        />
      ),
    },
  ] as const
  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <Brand />
          <div className="sources">
            <input
              hidden
              type="file"
              ref={upload}
              accept="image/*"
              aria-label="Chọn ảnh"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void load(file)
              }}
            />
            <button className="upload" disabled={busy} onClick={() => upload.current?.click()}>
              <ImagePlus size={18} />
              {busy ? 'Đang đọc…' : 'Tải ảnh'}
            </button>
            <button
              className="take-photo"
              aria-label="Chụp ảnh"
              disabled={busy}
              onClick={() => open('camera')}
            >
              <CameraIcon size={19} />
              <span>Chụp ảnh</span>
            </button>
            <button aria-label="Hướng dẫn" className="help" onClick={() => open('help')}>
              <CircleHelp size={18} />
              <span>Hướng dẫn</span>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="toolbar">
          <div>
            <h1>Mặt phẳng nghiêng</h1>
            <div className="subheading">
              Dốc dài 4 m <span aria-hidden="true">·</span> Không ma sát
            </div>
          </div>
          <div className="actions">
            <button
              className="secondary"
              disabled={busy}
              title="Đặt lại"
              aria-label="Đặt lại"
              onClick={() => apply(scan)}
            >
              <RotateCcw size={17} />
              <span>Đặt lại</span>
            </button>
            {playback}
          </div>
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {scan && (
          <div className="scan-info">
            <span role="status">
              {scan.corrected ? 'Đã chỉnh phối cảnh' : 'Ảnh gốc'}
              {ramp && ' · Góc đo ' + scanAngle(scan.shapes) + '°'}
              {ramp &&
                (scanAngle(scan.shapes) > 45 || scanAngle(scan.shapes) < 10) &&
                ' · Mô phỏng giới hạn 10–45°'}
            </span>
            {motion.blocks.length > 0 && <strong>{motion.blocks.length} vật cản</strong>}
            <button className="edit-scan" disabled={busy} onClick={() => open('edit')}>
              <PencilLine size={16} />
              Chỉnh hình
            </button>
            <button disabled={busy} onClick={() => apply(null)}>
              Dùng hình mẫu
            </button>
          </div>
        )}
        <section className="scenes pair" aria-label="Đối chiếu bản vẽ và mô phỏng">
          {panels.map(({ key, Icon, canvas }) => (
            <article className={'panel scene ' + key} key={key}>
              <div className="scene-heading">
                <h2>
                  <Icon size={19} aria-hidden />
                  {titles[key]}
                </h2>
                {key === 'paper' && !scan && (
                  <button className="example" disabled={busy} onClick={() => void load(examplePhoto())}>
                    Thử vật cản
                  </button>
                )}
                <button
                  className="icon-btn"
                  title="Phóng to"
                  aria-label={'Phóng to ' + titles[key].toLowerCase()}
                  onClick={() => open(key)}
                >
                  <Maximize2 size={17} />
                </button>
              </div>
              {canvas}
            </article>
          ))}
          <div className="connector" aria-hidden="true">
            <ArrowRight size={20} />
          </div>
        </section>
        <section hidden={!!problem} className="panel controls" aria-label="Điều chỉnh mô phỏng">
          <Slider
            name="Góc nghiêng"
            id="angle"
            limits={controls.angle}
            value={angle}
            digits={0}
            unit="°"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M21 19H3L18 4M12 19a9 9 0 0 0-2.64-6.36" />
              </svg>
            }
            change={(angle) => setSettings((s) => ({ ...s, angle }))}
          />
          <Slider
            name="Gia tốc trọng trường"
            id="gravity"
            limits={controls.gravity}
            value={gravity}
            icon={<ArrowDownToLine />}
            digits={1}
            unit="m/s²"
            change={(gravity) => setSettings((s) => ({ ...s, gravity }))}
          />
          {timeSlider('time')}
        </section>
        {!problem && <Metrics motion={motion} time={time} />}
      </main>
      {overlay && (
        <Modal title={titles[overlay]} close={() => setOverlay(null)} large={overlay !== 'help'}>
          {overlay === 'camera' ? (
            <Camera
              capture={(image) => {
                setOverlay(null)
                void load(image)
              }}
              browse={() => {
                setOverlay(null)
                upload.current?.click()
              }}
            />
          ) : overlay === 'edit' && scan ? (
            <Editor
              scan={scan}
              save={(value) => {
                apply(value)
                setOverlay(null)
              }}
            />
          ) : overlay === 'help' ? (
            <Guide />
          ) : (
            panels.find((p) => p.key === overlay)?.canvas
          )}
          {overlay === 'simulation' && !problem && (
            <div className="zoom-controls">
              {timeSlider('zoom-time')}
              {playback}
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
