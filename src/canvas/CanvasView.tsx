import { useLayoutEffect, useRef } from 'react'

export type Paint = (ctx: CanvasRenderingContext2D) => void

type Props = {
  label: string
  width: number
  height: number
  paint: Paint
}

/** Draw in logical coordinates. The backing store follows CSS size and screen density. */
export function CanvasView({ label, width, height, paint }: Props) {
  const element = useRef<HTMLCanvasElement>(null)
  const redraw = useRef<() => void>(() => {})
  const latest = useRef(paint)
  useLayoutEffect(() => {
    latest.current = paint
    redraw.current()
  }, [paint])

  useLayoutEffect(() => {
    const canvas = element.current!
    const ctx = canvas.getContext('2d')!
    function draw() {
      const box = canvas.getBoundingClientRect()
      if (!box.width || !box.height) return
      const dpr = window.devicePixelRatio || 1
      const w = Math.round(box.width * dpr)
      const h = Math.round(box.height * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.setTransform(w / width, 0, 0, h / height, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.save()
      latest.current(ctx)
      ctx.restore()
    }
    redraw.current = draw
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    window.addEventListener('resize', draw)
    document.fonts.addEventListener('loadingdone', draw)
    draw()
    return () => {
      redraw.current = () => {}
      observer.disconnect()
      window.removeEventListener('resize', draw)
      document.fonts.removeEventListener('loadingdone', draw)
    }
  }, [width, height])

  return <canvas ref={element} role="img" aria-label={label} style={{aspectRatio: width / height}} />
}
