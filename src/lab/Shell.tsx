import { useEffect, useState } from 'react'
import {
  Binary,
  Blend,
  ChartNoAxesColumn,
  ChartSpline,
  CircleDashed,
  Grid3X3,
  ListFilter,
  ScanLine,
  Signal,
  SlidersHorizontal,
  ArrowDownToLine,
  ArrowRight,
  AudioWaveform,
  Combine,
  Glasses,
  LayoutGrid,
  Menu,
  MoveDownRight,
  Orbit,
  RadioTower,
  Spline,
  TriangleRight,
  Unplug,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import { InclineLab } from '../App'
import { Modal } from '../components/Modal'
import { CanvasView } from '../canvas/CanvasView'
import { drawPaper } from '../experiments/incline/paper'
import { all, sections, experiments, incline, initialParams, type Lab } from './catalog'
import { render } from './render'
import { Experiment } from './Experiment'
import { dspGroup, dspLabs } from '../experiments/dsp/catalog'
import './theme.css'
import '../experiments/dsp/dsp.css'

const glyphs: Record<string, LucideIcon> = {
  'lay-mau': ScanLine,
  'tich-chap': Blend,
  'tuong-quan': Signal,
  'mien-z': CircleDashed,
  dtft: ChartSpline,
  'dft-fft': ChartNoAxesColumn,
  'pho-thoi-gian': Grid3X3,
  'bo-loc-fir': ListFilter,
  'bo-loc-iir': SlidersHorizontal,
  'nem-xien': Spline,
  'nem-ngang': MoveDownRight,
  'roi-tu-do': ArrowDownToLine,
  'mat-phang-nghieng': TriangleRight,
  'va-cham': Combine,
  'con-lac-don': Orbit,
  'lo-xo': AudioWaveform,
  'song-dung': Waves,
  'mach-rc': Unplug,
  'khuc-xa': RadioTower,
  'thau-kinh': Glasses,
}
function Logo() {
  return (
    <a href="#thu-vien" className="wordmark">
      <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true">
        <path fill="#5de8c9" d="M1 19 37 4 25 36 15 24 28 12 11 22Z" />
        <path fill="#259f9a" d="M15 24 15 34 20 29Z" />
        <circle cx="10" cy="9" r="4.5" fill="#ffad53" />
      </svg>
      <span>
        Paper<b>2</b>World
      </span>
    </a>
  )
}
function Navigation({ active, close }: { active: string; close: () => void }) {
  const dsp = active === 'dsp' || dspLabs.some((l) => l.id === active)
  return (
    <nav className="lab-nav">
      <a
        href="#thu-vien"
        onClick={close}
        className="all-labs"
        aria-current={active === 'thu-vien' ? 'page' : undefined}
      >
        <LayoutGrid size={17} />
        Tất cả thí nghiệm<b>{all.length}</b>
      </a>
      <a
        href="#dsp"
        className="all-labs go-dsp"
        onClick={close}
        aria-current={active === 'dsp' ? 'page' : undefined}
      >
        <Binary size={18} />
        Xử lý tín hiệu số<b>{dspLabs.length}</b>
      </a>
      {(dsp ? [dspGroup] : sections.filter((g) => g !== dspGroup)).map((group) => (
        <div key={group}>
          <h3>{group === dspGroup ? 'Thí nghiệm DSP' : group}</h3>
          {all
            .filter((item) => item.group === group)
            .map((item) => {
              const Icon = glyphs[item.id]
              return (
                <a
                  href={'#' + item.id}
                  key={item.id}
                  onClick={close}
                  aria-current={active === item.id ? 'page' : undefined}
                >
                  <Icon size={18} />
                  {item.title}
                  {active === item.id && <i />}
                </a>
              )
            })}
        </div>
      ))}
    </nav>
  )
}
function Preview({ lab }: { lab: Lab }) {
  const p = initialParams(lab),
    run = lab.model(p),
    t = lab.fraction * run.duration
  return (
    <CanvasView
      width={840}
      height={420}
      label={lab.title}
      paint={(c) => render[lab.id]({ c, p, t, run, s: run.at(t), vectors: true })}
    />
  )
}
function Gallery({ route }: { route: string }) {
  const filter = route === 'dsp' ? dspGroup : (sections[Number(route.split('thu-vien-')[1])] ?? 'Tất cả')
  return (
    <main className="lab-main">
      <div className="lab-intro">
        <div>
          <h1>{filter === dspGroup ? 'Xử lý tín hiệu số · DSP' : 'Thư viện thí nghiệm'}</h1>
          <p>
            {filter === dspGroup
              ? 'Chọn một bài, thay đổi tín hiệu và kiểm tra kết quả từng bước.'
              : 'Chọn một mô hình để thay đổi thông số và kiểm chứng công thức.'}
          </p>
        </div>
      </div>
      <div className="lab-filters">
        {['Tất cả', ...sections].map((group) => (
          <button
            key={group}
            aria-pressed={group === filter}
            onClick={() => {
              location.hash =
                group === dspGroup
                  ? 'dsp'
                  : group === 'Tất cả'
                    ? 'thu-vien'
                    : 'thu-vien-' + sections.indexOf(group)
            }}
          >
            {group}
          </button>
        ))}
      </div>
      <div className="lab-gallery">
        {all
          .filter((item) => filter === 'Tất cả' || item.group === filter)
          .map((item) => {
            const lab = experiments.find((x) => x.id === item.id)
            return (
              <a href={'#' + item.id} key={item.id} className="lab-box">
                {lab ? (
                  <Preview lab={lab} />
                ) : (
                  <CanvasView
                    width={540}
                    height={270}
                    label={item.title}
                    paint={(c) => {
                      c.translate(0, -14)
                      drawPaper(c)
                    }}
                  />
                )}
                <div>
                  <h2>
                    {item.title}
                    <ArrowRight size={17} />
                  </h2>
                  <p>{item.description}</p>
                </div>
              </a>
            )
          })}
      </div>
    </main>
  )
}
export function Shell() {
  const [route, go] = useState(
      () => location.hash.slice(1) || (import.meta.env.MODE === 'dsp' ? 'dsp' : ''),
    ),
    [drawer, toggle] = useState(false)
  const lab = experiments.find((x) => x.id === route) ?? experiments[0]
  const gallery = route.startsWith('thu-vien') || route === 'dsp',
    ramp = route === incline.id,
    active = gallery ? (route === 'dsp' ? 'dsp' : 'thu-vien') : ramp ? incline.id : lab.id
  useEffect(() => {
    const handle = () => {
      toggle(false)
      go(location.hash.slice(1) || (import.meta.env.MODE === 'dsp' ? 'dsp' : ''))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', handle)
    return () => window.removeEventListener('hashchange', handle)
  }, [])
  const title =
    route === 'dsp' ? 'Xử lý tín hiệu số' : gallery ? 'Thư viện' : ramp ? incline.title : lab.title
  useEffect(() => {
    document.title = title + ' · Paper2World'
  }, [title])
  const nav = <Navigation active={active} close={() => toggle(false)} />
  return (
    <div className="lab-shell">
      <aside className="lab-side">
        <Logo />
        {nav}
      </aside>
      <div className="lab-content">
        <header className="lab-mobile">
          <Logo />
          <button aria-label="Chọn thí nghiệm" onClick={() => toggle(true)}>
            <Menu size={21} />
          </button>
        </header>
        {drawer && (
          <Modal title="Chọn thí nghiệm" close={() => toggle(false)}>
            {nav}
          </Modal>
        )}
        {gallery ? (
          <Gallery route={route} />
        ) : ramp ? (
          <InclineLab />
        ) : (
          <Experiment key={active} lab={lab} />
        )}
      </div>
    </div>
  )
}
