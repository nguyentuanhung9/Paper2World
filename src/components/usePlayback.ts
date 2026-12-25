import { useCallback, useEffect, useRef, useState } from 'react'

/** Wall-clock playback. The visible time, slider and solver use the same centisecond. */
export function usePlayback(initial: number, duration: number) {
  const [time, setTime] = useState(initial)
  const [running, setRunning] = useState(false)
  const start = useRef(0)

  const pause = useCallback(() => setRunning(false), [])
  const seek = useCallback((t: number) => {
    pause()
    setTime(Math.max(0, Math.min(duration, t)))
  }, [duration, pause])

  function toggle() {
    if (running) return pause()
    start.current = time >= duration ? 0 : time
    setTime(start.current)
    setRunning(true)
  }

  useEffect(() => {
    if (!running) return
    const origin = performance.now()
    let frameId: number
    function tick(now: number) {
      const elapsed = Math.max(0, now - origin) / 1000
      const next = Math.min(duration, Math.round((start.current + elapsed) * 100) / 100)
      setTime(next)
      if (next >= duration) pause()
      else frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', pause)
    return () => {
      cancelAnimationFrame(frameId)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [duration, running, pause])

  return { time, running, pause, toggle, seek }
}
