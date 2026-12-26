import { type Ctx, W, H, dot, line } from '../../lab/draw'
let cache: HTMLCanvasElement | undefined
// Draw the mountain layers just once, including in the gallery.
export function valley(context: Ctx) {
  if (!cache) {
    cache = document.createElement('canvas')
    cache.width = W * 2
    cache.height = H * 2
    const c = cache.getContext('2d')!
    c.scale(2, 2)
    let seed = 197
    const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const sky = c.createLinearGradient(0, 0, 0, H)
    ;['#0c1832', '#132a49', '#225474', '#519697', '#122b39'].forEach((col, i) =>
      sky.addColorStop(i / 4, col),
    )
    c.fillStyle = sky
    c.fillRect(0, 0, W, H)
    for (let i = 0; i < 200; i++)
      dot(c, rng() * W, rng() * 245, 0.3 + rng(), i % 6 ? '#c5f0ff66' : '#deffffbb')
    const glow = c.createRadialGradient(713, 90, 4, 713, 90, 108)
    glow.addColorStop(0, '#9ee8ef3b')
    glow.addColorStop(1, '#67fff900')
    dot(c, 713, 90, 108, glow)
    c.beginPath()
    c.arc(713, 90, 24, -1.73, 0.15, true)
    c.bezierCurveTo(717, 96, 702, 83, 709, 66)
    c.fillStyle = '#d9fff5'
    c.fill()
    for (let i = 0; i < 15; i++) {
      const x = rng() * W,
        y = 134 + rng() * 119
      c.fillStyle = '#b9edff0c'
      c.beginPath()
      c.ellipse(x, y, 36 + rng() * 130, 1 + rng() * 3, -0.045, 0, Math.PI * 2)
      c.fill()
    }
    function pine(x: number, y: number, h: number, col: string) {
      c.fillStyle = col
      c.fillRect(x - h * 0.016, y - h * 0.4, h * 0.032, h * 0.45)
      for (let j = 0; j < 4; j++) {
        const b = y - h * (0.95 - 0.16 * j),
          r = h * (0.09 + j * 0.028)
        c.beginPath()
        c.moveTo(x, b)
        c.lineTo(x - r, b + h * 0.36)
        c.lineTo(x, b + h * 0.31)
        c.lineTo(x + r, b + h * 0.36)
        c.fill()
      }
    }
    function ridge(ys: number[], color: string, trees: number) {
      const points = []
      for (let x = 0; x < W; x += 2) {
        const a = (x / W) * (ys.length - 1),
          i = Math.floor(a)
        const y =
          ys[i] + (ys[i + 1] - ys[i]) * (a - i) + Math.sin(x * 0.09) * 2 + Math.cos(x * 0.19) + rng() * 4
        points.push([x, y])
        if (trees) pine(x, y, trees * (0.14 + 0.86 * rng()), color)
      }
      c.beginPath()
      c.moveTo(0, H)
      for (const [x, y] of points) c.lineTo(x, y)
      c.lineTo(W, ys.at(-1)!)
      c.lineTo(W, H)
      c.fillStyle = color
      c.fill()
    }
    ridge([226, 194, 232, 206, 251, 280, 250, 274, 239, 220, 251, 190, 214, 163, 214, 180], '#2a536c', 0)
    ridge([185, 250, 229, 253, 283, 303, 264, 281, 259, 206, 245, 189, 215], '#1e435d', 0)
    ridge([238, 255, 289, 313, 290, 327, 314, 284, 282, 253, 249], '#17374a', 14)
    ridge([262, 293, 324, 339, 336, 315, 303, 261], '#102939', 34)
    ridge([314, 347, 355, 361, 362, 342, 349, 311], '#0c202c', 22)
    for (const [x, y, h] of [
      [13, 338, 125],
      [35, 343, 93],
      [61, 362, 70],
      [812, 340, 96],
      [834, 335, 137],
      [786, 357, 56],
    ])
      pine(x, y, h, '#091b28')
    c.fillStyle = '#0a1826'
    c.fillRect(0, 369, W, 51)
    for (let x = 0; x < W; x += 2) line(c, x, 370, x + rng() * 4, 370 - rng() * 9, '#32675c', 1.2)
    line(c, 0, 369, W, 369, '#6baf96', 2)
  }
  context.drawImage(cache, 0, 0, W, H)
}
