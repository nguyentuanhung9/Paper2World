import cv from '@techstark/opencv-js'
import { scan } from './pipeline.ts'
import type { Photo } from './types.ts'

// The Emscripten module resolves to itself. Await a void promise to avoid thenable recursion.
const ready = new Promise<void>((resolve) => {
  if (cv.Mat) resolve()
  else (cv as unknown as { then(f: () => void): void }).then(() => resolve())
})
self.onmessage = async ({ data }: MessageEvent<Photo>) => {
  try {
    await ready
    const result = scan(cv, data)
    self.postMessage(result, { transfer: [result.photo.data.buffer] })
  } catch (error) {
    console.error(error)
    self.postMessage(null)
  }
}
