import type { Model } from '../../lab/physics.ts'
// Input resistance in kΩ, capacitance in µF. Current is positive into the capacitor.
export const rc: Model = ({ R, C, U, discharge }) => {
  const tau = R * C * 0.001
  return {
    duration: 5 * tau,
    at(t) {
      const decay = Math.exp(-t / tau),
        voltage = U * (discharge ? decay : 1 - decay)
      return {
        tau,
        voltage,
        current: (((discharge ? -1 : 1) * U) / R) * decay,
        charge: C * voltage,
        energy: (0.5 * C * voltage * voltage) / 1000,
      }
    },
  }
}
