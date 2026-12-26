# Paper2World

Paper2World is a browser-based lab with **20 interactive experiments** spanning physics and digital signal processing. Draw a ramp and a ball on paper, photograph the sketch, and watch the ball slide down your ramp. Compare projectile trajectories, inspect a spectrogram, or drag a pole across the unit circle to test stability.

The interface is in Vietnamese. All simulations and image processing run on your device. The app needs no backend, and the production build fits in a single HTML file.

## Quick start

Use **Node.js 24 or later** and npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The standard build starts in **Ném xiên** (angled launch). Choose **Tất cả thí nghiệm** (all experiments) to browse the gallery. On a phone, open the menu in the upper-right corner.

To build the offline version, run `npm run build` and open `dist/index.html` in a browser. The file includes the application code, WebAssembly, and fonts. For live camera access, use localhost or HTTPS and grant camera permission. You can also upload an existing photo.

Use `npm run build:dsp` for a version that opens directly in the DSP gallery. Both builds include all 20 experiments and write to the same `dist/index.html` path.

## Try your first experiment

In **Ném xiên**, select **Thử ngay** (try it). The app draws two trajectories on the same axes. Both projectiles start at ground level at 20 m/s under a gravitational acceleration of 9.8 m/s².

| Launch angle | Range | Peak height | Flight time |
| --- | ---: | ---: | ---: |
| 30° | 35.35 m | 5.10 m | 2.04 s |
| 60° | 35.35 m | 15.31 m | 3.53 s |

Both projectiles land at the same point. The 60° launch reaches three times the height and stays in the air longer. For equal launch and landing heights, the range is `v₀² sin(2θ) / g`. Complementary angles give the same value of `sin(2θ)`.

Select **Bỏ ghim** (unpin), change the launch angle, then choose **Ghim quỹ đạo** (pin trajectory) to keep your first path visible while you adjust the second. Try raising the launch point. Do the two angles still give the same range?

## Physics experiments

Append a route to the app URL to open an experiment directly. For example, `#nem-ngang` opens the horizontal launch. The gallery is at `#thu-vien`.

| Topic | Experiment | Route | What to investigate |
| --- | --- | --- | --- |
| Mechanics | Angled launch | `#nem-xien` | Compare the range and peak height of two trajectories. |
| Mechanics | Horizontal launch | `#nem-ngang` | Double the launch speed while keeping the drop height fixed. |
| Mechanics | Free fall | `#roi-tu-do` | Compare fall times on Earth, the Moon, and Mars. |
| Mechanics | Inclined plane | `#mat-phang-nghieng` | Turn a sketch into a simulation and add obstacles. |
| Mechanics | One-dimensional collision | `#va-cham` | Track momentum and kinetic energy as restitution changes. |
| Oscillations | Simple pendulum | `#con-lac-don` | Measure how the release angle affects the period. |
| Oscillations | Mass on a spring | `#lo-xo` | Watch energy shift between kinetic and elastic potential energy. |
| Waves | Standing wave | `#song-dung` | Count nodes and antinodes on a string with fixed ends. |
| Electricity | RC circuit | `#mach-rc` | Measure the capacitor voltage after one time constant. |
| Optics | Refraction | `#khuc-xa` | Find the critical angle for total internal reflection. |
| Optics | Converging lens | `#thau-kinh` | Move the object through the focal point and compare real and virtual images. |

### Controls and data

The ten parameter-based physics experiments share a set of controls. The inclined plane has a dedicated sketch editor and timeline.

- **Adjust a value** with a slider or type a number and press Enter. Changing a parameter pauses playback and preserves your relative position in the run.
- **Replay motion** at 0.1× to 4× speed. The circular arrow beside Play returns to the start. Drag horizontally across a projectile scene or vertically in free fall to move through time.
- **Explore a graph** by selecting a quantity and dragging across the plot. The optics experiments use incidence angle or object distance as the independent variable. The download button exports a CSV with units in the column headings.
- **Save a trial** in **Sổ tay** (notebook). Each entry stores the parameters and current position for that experiment in browser `localStorage`. If storage is blocked, entries last only until you leave the experiment.

Projectile plots can use different horizontal and vertical scales to fit the flight on screen. Read the numeric launch angle from the controls. Pinned trajectories always share the same axes.

## Digital signal processing

Choose **Xử lý tín hiệu số** in the sidebar or append `#dsp` to the app URL. The DSP gallery contains nine experiments. Select **Quét tự động** to sweep the current sample, frame, or frequency. Drag the cursor for precise measurements. The formula dialog lists related pages in the Vietnamese study notes *DSP – Kiến thức cần nhớ*.

| Experiment | Route | Try this |
| --- | --- | --- |
| Sampling and aliasing | `#lay-mau` | Sample a 7 Hz cosine at 10 Hz. The 3 Hz alias passes through the same samples. Raise the rate to 20 Hz. |
| Discrete convolution | `#tich-chap` | Edit two sequences and compare linear, circular, and zero-padded circular convolution. |
| Cross-correlation | `#tuong-quan` | Find a delayed 13-sample sequence in noise. Compare the estimated delay with the true delay. |
| Z-plane | `#mien-z` | Drag a pole across the unit circle and watch the conjugate pair and impulse response change together. |
| DTFT | `#dtft` | Delay a rectangular pulse. Observe how phase changes while magnitude stays fixed. |
| DFT and FFT | `#dft-fft` | At 128 Hz with 64 samples, move a component from 16 to 17 Hz to see spectral leakage. |
| Spectrogram | `#pho-thoi-gian` | Compare crossing chirps and a frequency jump with 32- and 256-sample windows. |
| FIR filter design | `#bo-loc-fir` | Compare six windows across low-pass, high-pass, band-pass, and band-stop filters. |
| IIR filter design | `#bo-loc-iir` | Measure the response at the cutoff of a second-order Butterworth filter. Expect about −3.01 dB. |

### Check a convolution by hand

The default sequences are `x = [1, 2, 3, 1]` and `h = [1, −1, 2]`. Both start at index zero. Move the cursor to `n = 2`. The three rows show the input, the reversed and shifted impulse response, and their pointwise products. The sum is `2 − 2 + 3 + 0 = 3`.

| Mode | Length | Output |
| --- | ---: | --- |
| Linear | 6 | `[1, 1, 3, 2, 5, 2]` |
| Circular | 4 | `[6, 3, 3, 2]` |
| Circular with zero padding | 6 | `[1, 1, 3, 2, 5, 2]` |

Circular mode uses the longer input length. Padding both inputs to `Lₓ + Lₕ − 1` prevents the tail from wrapping into the first samples. To use your own sequences, enter up to ten integers from −9 to 9 per row, separated by spaces. At least one row must contain two or more samples.

### Reading the plots

- The sampling experiment shows one second including both endpoints. The overlaid sinusoid is one possible alias. Exactly two samples per cycle can lose phase information.
- The Z-plane model is causal with two conjugate poles and a double zero at the origin. Its region of convergence is `|z| > r`. The system is BIBO stable exactly when `r < 1`.
- The FFT computes the unnormalised forward DFT. The spectrogram uses an eight-sample hop at 512 Hz, shows complete frames only, and scales each one-sided amplitude spectrum by the window sum. The colour scale spans −72 to 0 dB.
- The DTFT and filter controls express angular frequency in multiples of π radians per sample. Undefined phases appear as a dash. The filter display clips the response curve at −80 dB and uses a numerical floor of −100 dB in the data.
- DSP signals are generated numerically. The spectrogram extends the DFT and windowing topics with a time-varying example. The [DSP source](src/experiments/dsp) and [numerical tests](tests/dsp.test.mjs) run locally.

### Further reading

- [Georgia Tech DSP First demonstrations](https://dspfirst.gatech.edu/demos.html) cover sampling, signal reconstruction, filter design, and spectrograms.
- [Georgia Tech pole and zero demonstrations](https://www.dspfirst.gatech.edu/chapters/08feedbac/demos/overview.html) connect pole locations with impulse and frequency responses.
- [Johns Hopkins Joy of Convolution](https://pages.jh.edu/signals/discreteconv2/) illustrates the sliding product and sum in discrete time.

## From a paper sketch to a simulation

The **Mặt phẳng nghiêng** (inclined plane) experiment is the only one that reads drawings. To try the recognition pipeline without a camera, choose **Thử vật cản** (try obstacles). The app generates a sample drawing and processes it just like an uploaded photo.

1. Draw a right triangle with a horizontal base and a ball near the upper end of the slope. Use dark ink on light paper. Add rectangles or straight lines for fixed obstacles. An optional arrow sets the gravity direction.
2. Keep the camera parallel to the page and include all four corners against a contrasting background. Choose **Chụp ảnh** (take a photo) or **Tải ảnh** (upload a photo).
3. Check the outlines over the image. Select **Chỉnh hình** (edit shapes) to drag vertices or correct a shape type. The first two ramp points mark the top and bottom of the slope. Choose **Áp dụng** (apply).
4. Press **Chạy** (run). Drag the timeline back to inspect a collision. Choose **Dùng hình mẫu** (use sample) to return to the original ramp.

### How recognition works

[OpenCV.js runs in a Web Worker](src/vision/worker.ts). When the page boundary is visible, the [image pipeline](src/vision/pipeline.ts) corrects perspective, compensates for uneven lighting, and filters out ruled lines. It searches for the ball with `HoughCircles` before detecting the ramp. Removing the circle and reconnecting broken strokes helps separate a ball touching the slope from the triangle beneath it.

Each scene supports one ball, one ramp, and an optional gravity arrow. Gravity points down by default. Blur, low contrast, handwriting, large gaps, or overlapping shapes can confuse detection. Check the overlay before running the simulation. Photos stay on the device, and the camera stops after capture, when the dialog closes, or when the page is hidden.

### Physics and reference values

The sloped edge represents **4 m** and sets the pixel-to-metre scale. The simulated incline angle ranges from 10° to 45°. The ball slides without friction or rotation.

- **Clear ramp.** Starting from rest at the top with gravity pointing down, acceleration is `a = g sin θ` and distance is `s = min(½at², 4 m)`. A lower starting point shortens the remaining travel. A custom gravity arrow changes the acceleration component along the slope.
- **Ramp with obstacles.** [Planck.js](src/experiments/incline/motion.ts) advances the scene in metres at a fixed 1/120 s step. A two-second run stores 241 states including the initial state. Seeking interpolates between adjacent states. Distance tracks the full path, including travel beyond the ramp. The acceleration card shows the component of gravity along the slope and excludes collision forces.

The default sample uses **25°**, **9.8 m/s²**, and **0.40 s**. It should display **4.14 m/s²** for acceleration and **0.33 m** for distance.

## Model assumptions

- Projectile motion and free fall assume uniform gravity and zero air resistance.
- The collision model uses a coefficient of restitution between 0 and 1.
- The simple pendulum solves the nonlinear equation with fourth-order Runge–Kutta integration at 1/240 s intervals.
- The RC circuit accepts resistance in kΩ and capacitance in µF. Current is positive when it flows into the capacitor's positive plate.
- The thin-lens model uses centimetres. Negative image distance indicates a virtual image. Negative magnification indicates an inverted image. At the focal point the outgoing rays are parallel and the image is at infinity.
- In the refraction experiment, a dash marks an undefined quantity. For light travelling from glass with index 1.5 into air with index 1.0, total internal reflection begins above approximately 41.81°.

## Development

The app uses React, TypeScript, and Vite. Canvas 2D renders the scenes, and SVG renders the interactive plots.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm test` | Run the [Node.js tests](tests) for the models, geometry, image recognition, and editing. |
| `npm run typecheck` | Check TypeScript without generating output. |
| `npm run build` | Type-check and produce the offline HTML file. |
| `npm run build:dsp` | Build the same app with the DSP gallery as its start page. |
| `npm run preview` | Serve the production build locally. |

### Add an experiment

1. Create a model under [`src/experiments`](src/experiments). Follow the [model interface](src/lab/physics.ts) and return a `duration` and an `at(t)` function that computes the state at any point in the run.
2. Write a Canvas renderer for the model. The [projectile model](src/experiments/projectiles/model.ts) and its [renderer](src/experiments/projectiles/view.ts) show how to keep numerical calculations separate from drawing.
3. Register the route, parameters, metrics, plots, formulas, and guided trial in the [catalog](src/lab/catalog.ts). Connect the [renderer](src/lab/render.ts) and add a [navigation icon](src/lab/Shell.tsx).
4. Add reference values and boundary cases under [`tests`](tests). Run `npm test` and `npm run build` before opening a pull request.
