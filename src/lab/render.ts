import { dspRender } from '../experiments/dsp/view'
import { projectile } from '../experiments/projectiles/view'
import { bob, oscillator, standing } from '../experiments/oscillations/view'
import { impact } from '../experiments/collision/view'
import { light, optics } from '../experiments/optics/view'
import { circuit } from '../experiments/circuit/view'
import type { Frame } from './draw'
export const render: Record<string, (f: Frame) => void> = {
  ...dspRender,
  'nem-xien': projectile,
  'nem-ngang': projectile,
  'roi-tu-do': projectile,
  'va-cham': impact,
  'con-lac-don': bob,
  'lo-xo': oscillator,
  'song-dung': standing,
  'mach-rc': circuit,
  'khuc-xa': light,
  'thau-kinh': optics,
}
