import Detector from './worker?worker&inline'
import type { Scan } from './types.ts'

export async function readPhoto(file: Blob): Promise<Scan> {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  try {
    const ratio = Math.min(1000 / Math.max(bitmap.width, bitmap.height), 2)
    canvas.width = Math.round(bitmap.width * ratio)
    canvas.height = Math.round(bitmap.height * ratio)
    if (Math.min(canvas.width, canvas.height) < 120) throw Error('Ảnh quá nhỏ hoặc quá hẹp.')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } finally {
    bitmap.close()
  }
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const worker = new Detector()
  try {
    return await new Promise<Scan>((resolve, reject) => {
      const fail = () => reject(Error('Không xử lý được ảnh. Hãy thử ảnh JPG hoặc PNG rõ nét hơn.'))
      const timer = window.setTimeout(fail, 30000)
      worker.onerror = () => {
        clearTimeout(timer)
        fail()
      }
      worker.onmessage = ({ data }) => {
        clearTimeout(timer)
        if (data) resolve(data)
        else fail()
      }
      worker.postMessage(image, [image.data.buffer])
    })
  } finally {
    worker.terminate()
  }
}
