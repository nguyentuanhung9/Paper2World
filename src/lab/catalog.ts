import { dspGroup, dspLabs } from '../experiments/dsp/catalog.ts'
import { flight } from '../experiments/projectiles/model.ts'
import { collision } from '../experiments/collision/model.ts'
import { spring, pendulum, standingWave } from '../experiments/oscillations/model.ts'
import { rc } from '../experiments/circuit/model.ts'
import { lens, refraction } from '../experiments/optics/model.ts'
import type { Values, Model } from './physics.ts'

export type Field = {
  key: string
  name: string
  unit: string
  min: number
  max: number
  step: number
  initial: number
  choices?: string[]
}
export type Quantity = [key: string, label: string, unit: string]
export type Lab = {
  id: string
  title: string
  group: string
  description: string
  model: Model
  fields: Field[]
  metrics: Quantity[]
  plots: Quantity[]
  formulas: string[]
  question: string
  hint: string
  trial: Values
  fraction: number
  pages?: string
  axis?: { discrete?: boolean; name: string; unit: string; start: number; step: number }
}
const field = (
  key: string,
  name: string,
  unit: string,
  min: number,
  max: number,
  step: number,
  initial: number,
  choices?: string[],
): Field => ({ key, name, unit, min, max, step, initial, choices })
const g = field('g', 'Gia tốc trọng trường', 'm/s²', 1, 25, 0.01, 9.8)
const speed = field('speed', 'Vận tốc đầu', 'm/s', 1, 50, 0.5, 20)
const height = field('h', 'Độ cao ban đầu', 'm', 0, 50, 0.5, 0)
const mech = 'Cơ học',
  osc = 'Dao động & sóng',
  opt = 'Quang học'
const x: Quantity = ['x', 'Vị trí ngang', 'm'],
  y: Quantity = ['y', 'Độ cao', 'm'],
  v: Quantity = ['v', 'Tốc độ', 'm/s'],
  vx: Quantity = ['vx', 'Vận tốc ngang', 'm/s'],
  vy: Quantity = ['vy', 'Vận tốc đứng', 'm/s']
const range: Quantity = ['range', 'Tầm xa', 'm'],
  flightTime: Quantity = ['flight', 'Thời gian bay', 's'],
  peak: Quantity = ['peak', 'Độ cao cực đại', 'm']
const period: Quantity = ['period', 'Chu kỳ', 's'],
  kinetic: Quantity = ['kinetic', 'Động năng', 'J'],
  relative: Quantity = ['x', 'Li độ', 'm']
const i: Quantity = ['i', 'Góc tới', '°'],
  r: Quantity = ['r', 'Góc khúc xạ', '°']
const voltage: Quantity = ['voltage', 'Điện áp trên tụ', 'V'],
  current: Quantity = ['current', 'Dòng điện', 'mA'],
  charge: Quantity = ['charge', 'Điện tích', 'µC']
const va: Quantity = ['v1', 'Vận tốc A', 'm/s'],
  vb: Quantity = ['v2', 'Vận tốc B', 'm/s']
export const experiments: Lab[] = [
  {
    id: 'nem-xien',
    title: 'Ném xiên',
    group: mech,
    description: 'Khảo sát quỹ đạo parabol khi thay đổi góc ném và vận tốc đầu.',
    model: flight('oblique'),
    fields: [speed, field('angle', 'Góc ném', '°', 5, 85, 1, 45), height, g],
    metrics: [range, peak, flightTime, v],
    plots: [y, x, vx, vy, v],
    formulas: [
      'x = v₀ cos α · t',
      'y = h₀ + v₀ sin α · t − gt²/2',
      'H = h₀ + v₀² sin²α / (2g)',
      'T = (v₀ sin α + √(v₀² sin²α + 2gh₀)) / g',
      'R = v₀ cos α · T',
    ],
    question: 'Hai góc khác nhau có cùng tầm xa?',
    hint: 'Khi ném từ mặt đất, góc 30° và 60° cho cùng tầm xa. Giữ quỹ đạo ở 30°, rồi kéo góc lên 60° để so sánh độ cao và thời gian bay.',
    trial: { angle: 30, h: 0 },
    fraction: 0.32,
  },
  {
    id: 'nem-ngang',
    title: 'Ném ngang',
    group: mech,
    description: 'Xem chuyển động thẳng đều theo phương ngang kết hợp với rơi tự do.',
    model: flight('horizontal'),
    fields: [{ ...speed, initial: 16 }, { ...height, min: 1, initial: 16 }, g],
    metrics: [range, flightTime, y, v],
    plots: [y, x, vx, vy, v],
    formulas: ['x = v₀t', 'y = h₀ − gt²/2', 'vₓ = v₀,   vᵧ = −gt', 'T = √(2h₀/g) ,   R = v₀T'],
    question: 'Ném mạnh hơn có rơi lâu hơn?',
    hint: 'Tăng vận tốc đầu gấp đôi. Tầm xa cũng tăng gấp đôi, còn thời gian chạm đất chỉ phụ thuộc vào độ cao và trọng trường.',
    trial: { speed: 32 },
    fraction: 0.42,
  },
  {
    id: 'roi-tu-do',
    title: 'Rơi tự do',
    group: mech,
    description: 'Thả vật từ trạng thái nghỉ và theo dõi tốc độ ngay trước khi chạm đất.',
    model: flight('fall'),
    fields: [{ ...height, min: 1, max: 100, initial: 30 }, g],
    metrics: [y, ['drop', 'Đã rơi', 'm'], v, ['flight', 'Thời gian rơi', 's']],
    plots: [y, v, ['drop', 'Đã rơi', 'm']],
    formulas: ['s = gt²/2', 'y = h₀ − s', '|v| = gt', 'T = √(2h₀/g)'],
    question: 'Nếu thả vật trên Mặt Trăng?',
    hint: 'Cùng độ cao, vật mất khoảng 2,46 lần thời gian để chạm đất so với Trái Đất. Mô hình bỏ qua sức cản không khí.',
    trial: { g: 1.62 },
    fraction: 0.58,
  },
  {
    id: 'va-cham',
    title: 'Va chạm 1D',
    group: mech,
    description: 'Thay đổi khối lượng và độ đàn hồi trong một va chạm trực diện.',
    model: collision,
    fields: [
      field('m1', 'Khối lượng A', 'kg', 0.5, 6, 0.1, 2),
      field('m2', 'Khối lượng B', 'kg', 0.5, 6, 0.1, 1),
      field('u1', 'Vận tốc đầu A', 'm/s', 1, 8, 0.5, 3),
      field('u2', 'Vận tốc đầu B', 'm/s', -8, 0, 0.5, -2),
      field('e', 'Hệ số đàn hồi', '', 0, 1, 0.05, 1),
    ],
    metrics: [va, vb, ['momentum', 'Động lượng hệ', 'kg·m/s'], kinetic],
    plots: [va, vb, kinetic, ['loss', 'Động năng mất', 'J']],
    formulas: ['m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂', 'v₂ − v₁ = e(u₁ − u₂)', 'K = (m₁v₁² + m₂v₂²) / 2'],
    question: 'Khi nào hai vật đổi vận tốc?',
    hint: 'Hai vật có cùng khối lượng sẽ đổi vận tốc khi va chạm đàn hồi hoàn toàn. Giảm e về 0 để thấy chúng chuyển động cùng vận tốc.',
    trial: { m1: 1, m2: 1, e: 1 },
    fraction: 0.2,
  },
  {
    id: 'con-lac-don',
    title: 'Con lắc đơn',
    group: osc,
    description: 'Quan sát dao động của dây treo ở cả góc nhỏ lẫn góc lớn.',
    model: pendulum,
    fields: [
      field('length', 'Chiều dài dây', 'm', 0.3, 3, 0.05, 1.5),
      field('angle', 'Góc thả', '°', 2, 85, 1, 40),
      g,
    ],
    metrics: [
      ['theta', 'Góc lệch', '°'],
      ['v', 'Vận tốc tiếp tuyến', 'm/s'],
      period,
      ['height', 'Độ cao', 'm'],
    ],
    plots: [
      ['theta', 'Góc lệch', '°'],
      ['v', 'Vận tốc', 'm/s'],
      ['height', 'Độ cao', 'm'],
    ],
    formulas: ['θ″ = −(g/ℓ) sin θ', 'v = ℓ · θ′  (θ tính bằng radian)', 'T ≈ 2π√(ℓ/g)  khi góc nhỏ'],
    question: 'Biên độ lớn có ảnh hưởng đến chu kỳ?',
    hint: 'Chu kỳ tăng khi góc thả đủ lớn. Mô phỏng giải phương trình phi tuyến rồi đo thời gian từ lúc thả đến lần qua vị trí cân bằng đầu tiên.',
    trial: { angle: 80 },
    fraction: 0,
  },
  {
    id: 'lo-xo',
    title: 'Con lắc lò xo',
    group: osc,
    description: 'Theo dõi sự chuyển hoá giữa động năng và thế năng đàn hồi.',
    model: spring,
    fields: [
      field('k', 'Độ cứng', 'N/m', 2, 80, 1, 20),
      field('mass', 'Khối lượng', 'kg', 0.2, 5, 0.1, 1),
      field('amp', 'Biên độ', 'm', 0.1, 1, 0.05, 0.6),
    ],
    metrics: [relative, period, kinetic, ['potential', 'Thế năng', 'J']],
    plots: [relative, ['v', 'Vận tốc', 'm/s'], kinetic, ['potential', 'Thế năng', 'J']],
    formulas: ['ω = √(k/m),   T = 2π/ω', 'x = A cos(ωt)', 'v = −Aω sin(ωt)', 'E = kx²/2 + mv²/2 = kA²/2'],
    question: 'Khối lượng tăng bốn lần thì sao?',
    hint: 'Tăng khối lượng từ 1 kg lên 4 kg, giữ nguyên độ cứng. Chu kỳ tăng gấp đôi, trong khi cơ năng không đổi nếu giữ nguyên biên độ.',
    trial: { mass: 4 },
    fraction: 0.025,
  },
  {
    id: 'song-dung',
    title: 'Sóng dừng',
    group: osc,
    description: 'Khám phá nút và bụng sóng trên một dây có hai đầu cố định.',
    model: standingWave,
    fields: [
      field('n', 'Số bụng sóng', '', 1, 8, 1, 3),
      field('length', 'Chiều dài dây', 'm', 1, 10, 0.1, 6),
      field('c', 'Tốc độ truyền', 'm/s', 1, 12, 0.5, 3),
      field('amp', 'Biên độ bụng', 'cm', 1, 12, 0.5, 8),
    ],
    metrics: [['freq', 'Tần số', 'Hz'], ['wavelength', 'Bước sóng', 'm'], ['nodes', 'Số nút', ''], period],
    plots: [
      ['y', 'Li độ bụng 1', 'cm'],
      ['vy', 'Vận tốc bụng 1', 'cm/s'],
    ],
    formulas: ['λ = 2L/n,   f = c/λ', 'y = A sin(nπx/L) cos(2πft)', 'Số nút = n + 1'],
    question: 'Nút sóng nằm ở đâu?',
    hint: 'Tăng số bụng lên 5. Sáu nút đứng yên, kể cả hai đầu dây. Hai nút kề nhau luôn cách nhau nửa bước sóng.',
    trial: { n: 5 },
    fraction: 0.02,
  },
  {
    id: 'mach-rc',
    title: 'Mạch RC',
    group: 'Điện học',
    description: 'Mô phỏng điện áp và dòng điện trong quá trình nạp hoặc xả tụ.',
    model: rc,
    fields: [
      field('discharge', 'Chế độ', '', 0, 1, 1, 0, ['Nạp tụ', 'Xả tụ']),
      field('U', 'Điện áp U₀', 'V', 1, 24, 0.5, 9),
      field('R', 'Điện trở', 'kΩ', 1, 50, 1, 10),
      field('C', 'Điện dung', 'µF', 50, 1000, 10, 200),
    ],
    metrics: [voltage, current, charge, ['tau', 'Hằng số thời gian', 's']],
    plots: [voltage, current, charge, ['energy', 'Năng lượng', 'mJ']],
    formulas: [
      'τ = RC,   Q = CU_c',
      'Khi nạp, U_c = U₀ (1 − exp(−t/τ))',
      'Khi xả, U_c = U₀ exp(−t/τ)',
      'i = C · dU_c/dt',
    ],
    question: 'Sau một hằng số thời gian?',
    hint: 'Khi nạp từ trạng thái rỗng, sau τ điện áp đạt 63,2% điện áp nguồn. Khi xả, tụ còn 36,8% điện áp ban đầu. Dòng vào bản dương được tính là dương.',
    trial: { discharge: 1 },
    fraction: 0.2,
  },
  {
    id: 'khuc-xa',
    title: 'Khúc xạ ánh sáng',
    group: opt,
    description: 'Đổi môi trường truyền sáng và tìm góc giới hạn phản xạ toàn phần.',
    model: refraction,
    fields: [
      field('n1', 'Chiết suất trên', '', 1, 2.5, 0.01, 1),
      field('n2', 'Chiết suất dưới', '', 1, 2.5, 0.01, 1.5),
    ],
    metrics: [i, r, ['critical', 'Góc giới hạn', '°'], ['speed', 'Tốc độ dưới', '10⁶ m/s']],
    plots: [r, ['sinI', 'sin i', ''], ['sinR', 'sin r', '']],
    formulas: [
      'n₁ sin i = n₂ sin r',
      'Góc phản xạ bằng góc tới',
      'i_gh = arcsin(n₂/n₁)  nếu n₁ > n₂',
      'v = c/n₂',
    ],
    question: 'Khi nào tia khúc xạ biến mất?',
    hint: 'Đưa ánh sáng từ thuỷ tinh ra không khí. Tăng góc tới qua 41,81° để thấy phản xạ toàn phần. Dấu gạch biểu thị đại lượng không xác định.',
    trial: { n1: 1.5, n2: 1 },
    fraction: 45 / 85,
    axis: { name: 'Góc tới', unit: '°', step: 1, start: 0 },
  },
  {
    id: 'thau-kinh',
    title: 'Thấu kính hội tụ',
    group: opt,
    description: 'Dựng ảnh thật, ảnh ảo và quan sát sự đổi chiều qua tiêu điểm.',
    model: lens,
    fields: [
      field('f', 'Tiêu cự', 'cm', 5, 30, 1, 10),
      field('height', 'Chiều cao vật', 'cm', 1, 6, 0.5, 3),
    ],
    metrics: [
      ['d', 'Khoảng vật', 'cm'],
      ['image', 'Khoảng ảnh', 'cm'],
      ['mag', 'Độ phóng đại', '×'],
      ['imageHeight', 'Chiều cao ảnh', 'cm'],
    ],
    plots: [
      ['imagePower', 'Nghịch đảo khoảng ảnh', 'm⁻¹'],
      ['objectPower', 'Nghịch đảo khoảng vật', 'm⁻¹'],
    ],
    formulas: ['1/f = 1/d + 1/d′', 'k = −d′/d', 'h′ = k · h'],
    question: 'Vật nằm trong khoảng tiêu cự?',
    hint: 'Kéo vật vào giữa thấu kính và tiêu điểm. Ảnh ảo cùng chiều và lớn hơn vật. Tại d = f, tia ló song song và ảnh ở vô cực.',
    trial: { f: 16 },
    fraction: 0.65,
    axis: { name: 'Khoảng vật', unit: 'cm', step: 0.1, start: 1 },
  },
  ...dspLabs,
]
export const initialParams = (lab: Lab): Values =>
  Object.fromEntries(lab.fields.map((f) => [f.key, f.initial]))
export const sections = [mech, osc, 'Điện học', opt, dspGroup]
export const incline = {
  id: 'mat-phang-nghieng',
  group: mech,
  title: 'Mặt phẳng nghiêng',
  description: 'Chụp hình vẽ trên giấy để mô phỏng bóng trượt và va chạm.',
}
export const all = [...experiments.slice(0, 3), incline, ...experiments.slice(3)]
