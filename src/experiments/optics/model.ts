import { rad, type Model } from '../../lab/physics.ts'

// In optics the independent variable is the incidence angle or object distance, not time.
export const refraction: Model = ({ n1, n2 }) => ({
  duration: 85,
  at(i) {
    const sinR = (n1 * Math.sin(rad(i))) / n2
    const tir = sinR > 1 + 1e-12
    const critical = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : NaN
    return {
      i,
      r: tir ? NaN : (Math.asin(Math.min(1, sinR)) * 180) / Math.PI,
      critical,
      tir: Number(tir),
      speed: 299.792458 / n2,
      sinI: Math.sin(rad(i)),
      sinR: tir ? NaN : sinR,
    }
  },
})
export const lens: Model = ({ f, height }) => ({
  duration: 4 * f,
  at(d) {
    const infinite = Math.abs(d - f) < 1e-8
    const image = infinite ? Infinity : (d * f) / (d - f),
      mag = infinite ? Infinity : f / (f - d)
    return { d, image, mag, imageHeight: height * mag, objectPower: 100 / d, imagePower: 100 / f - 100 / d }
  },
})
