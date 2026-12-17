# Suggested Cmajor Style Guide: Deterministic DSP & Native CLAP Pipelines (`doc/suggested/cmajor-style.md`)

#### status: suggested language rules (`src-cmajor`, `src-cmajor.dev`, `src-cmajor.main`, `src-cmajor.testing`)
#### fast-pass spec: [`res/src-cmajor/rules-fastpass.md`](../../res/src-cmajor/rules-fastpass.md) | [`res/src-cmajor/rules-fastpass.agent.txt`](../../res/src-cmajor/rules-fastpass.agent.txt)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)
#### `mattbis` library: [`mattbis/lib-cmajor`](https://github.com/mattbis/lib-cmajor) (`I:\lib\usr\lib-cmajor`) | C++ companion: [`mattbis/lib-cpp`](https://github.com/mattbis/lib-cpp) (`I:\lib\usr\lib-cpp`)

---

## 1. Philosophy: Zero-Jitter DSP & Library Reuse

Cmajor compiles to native machine code (`-O4` / LLVM / C++ CLAP plugins), which means small mistakes—per-sample transcendentals, `44.1 kHz`-hardcoded delay lines, `float32` phase drift, or leftover host debug ports—turn promising patches into CPU hogs or broken plugins across DAW sample rates.

- **Use `lib-cmajor` for `I:\pj\cmajor`:** Centralize and reuse verified fast-math, SVF/biquad filters, anti-aliased oscillators, smoothers, and MIDI voice stacks via [`mattbis/lib-cmajor`](https://github.com/mattbis/lib-cmajor) (`I:\lib\usr\lib-cmajor`) and project library modules rather than rewriting ad-hoc approximations per patch.
- **Use `lib-cpp` for `I:\` CLAP Templates & C++ Bridges:** Wherever Cmajor generates C++ CLAP hosts (`cmaj generate --target=clap`) or pairs with C++ DSP/wrapper templates on `I:\`, reuse [`mattbis/lib-cpp`](https://github.com/mattbis/lib-cpp) (`I:\lib\usr\lib-cpp`, e.g., `FastMath.h`, `FastRealFft.h`) instead of duplicating math/FFT kernels.

---

## 2. Hard Rules for Audio Correctness & Performance

1. **Zero Transcendentals Inside Audio-Rate `loop {}`:**
    - Never call `pow`, `exp`, `sin`, `cos`, `tan`, `tanh`, `log`, `log10`, or `sqrt` per sample inside `loop {}` or helpers invoked from `loop {}`.
    - Hoist static math into `init()`, hoist parameter math into `event` handlers, or use verified polynomial/LUT primitives (`lib-cmajor`).
2. **Sample-Rate Independence (`44.1 kHz` / `48 kHz` / `96 kHz` / `192 kHz`):**
    - Never hardcode `44100` or `48000` sample counts, fixed prime tap indices, or unscaled smoothing alphas (`0.9992f`).
    - Derive every coefficient, delay tap, and envelope increment from `processor.frequency` / `processor.period`, size delay buffers for at least `96 kHz` (ideally `192 kHz`), and clamp filter cutoffs safely below Nyquist (`< processor.frequency * 0.45`).
3. **`float64` Phase & State Precision:**
    - Always use `float64` for oscillator phase accumulators, DC blockers, and waveguide feedback state so sub-Hz LFOs and long DAW sessions never exhibit stepping or pitch drift.
4. **Power-of-2 Ring Buffers (`& mask`, Never `%`):**
    - Replace integer `%` modulo indexing inside `loop {}` with power-of-2 buffer sizes and bitwise `& (N - 1)` masking (or `wrap<N>`).
5. **Idle-Sleep & Anti-Denormal Discipline:**
    - Short-circuit synth voice DSP when idle (`env <= 1e-6f` and no active gate) so multiple `.clap` instances consume near-zero CPU when silent.
    - Guard recursive IIR/FDN loops with tiny anti-denormal bias or flush-to-zero checks.
6. **Top-Level ABI & Endpoint Hygiene:**
    - Mark top-level processors/graphs `[[ main ]]`.
    - Expose stereo `float<2>` audio streams (unless intentionally mono-to-stereo) and complete parameter annotations (`[[ name, min, max, init, step, unit ]]`).
    - Strip dead host-specific debug ports before shipping standalone `.clap` patches.
7. **Known Cmajor Language Pitfalls (Do Not Hit These):**
    - **Reserved Intrinsics:** Never name a `struct` method `init()` or `advance()` (Cmajor reserves both for processors). Name struct methods `prepare()`, `reset()`, `step()`, or `tick()`.
    - **No Default Function Args:** Cmajor forbids `void f(float x = 1.0f)` on functions (only namespace/processor template params allow defaults). Provide explicit overloads instead.

---

## 3. Canonical Module Layout (`1p` / `2p` / `3p`)

```cmajor
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
// std::filters, std::smoothing, std::oscillators

// 2p
// @lib: math/fast_saturators.cmajor (mattbis/lib-cmajor / src-cmajor.library)

// 3p
// (statically vendored GPLv3-compatible Cmajor modules under src-cmajor.dev/3p/ only)

processor LibagSoftClip [[ main ]]
{
    input stream float<2> in;
    output stream float<2> out;

    input event float drive [[ name: "Drive", min: 1.0f, max: 8.0f, init: 1.0f, step: 0.01f ]];

    float currentDrive = 1.0f;

    event drive (float v)
    {
        currentDrive = clamp (v, 1.0f, 8.0f);
    }

    void main()
    {
        loop
        {
            let x = in * currentDrive;
            out <- x / (1.0f + abs (x));
            advance();
        }
    }
}
```

---

## 4. Build, Render & Verification (`var/build/cmajor/`)

Never dump generated C++ projects, `.wav` probes, or `.clap` build trees into the repository root or `src-cmajor.*` folders. Route everything into `var/build/cmajor/`:

```powershell
cmaj play --dry-run -O4 path\to\patch.cmajorpatch
cmaj render --length=96000 --rate=48000 --output=var\build\cmajor\probe.wav path\to\patch.cmajorpatch
cmaj generate --target=clap -O4 --output=var\build\cmajor\clap-out path\to\patch.cmajorpatch
```

- Test at both `-O3` and `-O4` (`/fp:fast`) to catch fast-math NaN/Inf instability early.
- When automating `cmaj render` WAV probes, include lead-in frames (`>= 1.0 s` / `48000` frames) because JIT compilation emits zero lead-in frames before audio starts.
