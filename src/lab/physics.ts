// Pure numerical models. Each experiment can also run without React or a canvas.
export type Values = Record<string, number>
export type Run = { duration: number; at: (t: number) => Values; series?: Record<string, number[]> }
export type Model = (params: Values) => Run
export const rad = (deg: number) => (deg * Math.PI) / 180
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const sample = (run: Run, t: number) => run.at(clamp(t, 0, run.duration))
