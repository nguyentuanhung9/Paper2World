import { useEffect, useRef, useState } from 'react'
import { clamp } from './physics'
// Keep relative progress when physical parameters change the duration of a run.
export function useClock(duration: number, initial: number) {
  const [fraction, set] = useState(initial),
    [playing, play] = useState(false),
    [rate, setRate] = useState(1)
  const current = useRef(initial)
  function write(u: number) {
    current.current = clamp(u, 0, 1)
    set(current.current)
  }
  function jump(u: number) {
    play(false)
    write(u)
  }
  function toggle() {
    if (!playing && current.current >= 1) write(0)
    play(!playing)
  }
  useEffect(() => {
    if (!playing) return
    let last = performance.now(),
      id: number
    function tick(now: number) {
      write(current.current + (Math.max(0, now - last) * rate) / (duration * 1000))
      last = now
      if (current.current >= 1) play(false)
      else id = requestAnimationFrame(tick)
    }
    const pause = () => play(false)
    document.addEventListener('visibilitychange', pause)
    id = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [duration, playing, rate])
  return { fraction, jump, playing, toggle, rate, setRate, pause: () => play(false) }
}
