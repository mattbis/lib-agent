# `lib-agent` (`src-cmajor`): Cmajor Coding Style, Rules & Fast-Pass Specification (`res/src-cmajor/rules-fastpass.md`)

#### status: canonical Cmajor language fast-pass specification
#### fast-pass (AI agent `.agent.txt`): [`res/src-cmajor/rules-fastpass.agent.txt`](rules-fastpass.agent.txt)
#### universal license (`01-license-freesoftware`): [`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md) | [`../agent/current/01-license-freesoftware.agent.txt`](../agent/current/01-license-freesoftware.agent.txt)
#### universal ethos & topology: [`../agent/current/02-architecture-ethos.md`](../agent/current/02-architecture-ethos.md) | [`../agent/current/03-topology-var.md`](../agent/current/03-topology-var.md)
#### suggested deep guide: [`../../doc/suggested/cmajor-style.md`](../../doc/suggested/cmajor-style.md)
#### jump table: [`../../doc/agent-jump-table.md`](../../doc/agent-jump-table.md)
#### `mattbis` library: [`mattbis/lib-cmajor`](https://github.com/mattbis/lib-cmajor) (local: `I:\lib\usr\lib-cmajor`)

---

## 1. Domain, Library Linkage & Channel Topology (`src-cmajor`)

- **Primary Domain (`doc/TODO.md`):** Deterministic real-time audio DSP, synthesizers, effects, and native `.clap` plugin generation via `cmaj`.
- **`mattbis` Library & Local Hints:**
    - Use [`mattbis/lib-cmajor`](https://github.com/mattbis/lib-cmajor) (`I:\lib\usr\lib-cmajor`) for `I:\pj\cmajor` and shared Cmajor DSP/math/MIDI primitives.
    - When generating or wrapping CLAP plugins (`cmaj generate --target=clap`) or writing C++ host/CLAP template code on `I:\`, use [`mattbis/lib-cpp`](https://github.com/mattbis/lib-cpp) (`I:\lib\usr\lib-cpp`) where it helps.
- **Channels:** `src-cmajor/` (base), `src-cmajor.dev/` (active development), `src-cmajor.main/` (hardened production mainline), `src-cmajor.testing/` (verification & audio smoke tests).
- **Build & Artifact Output:** Route all `cmaj generate`, `cmaj render`, CMake/Ninja, and `.clap` staging outputs to `var/build/cmajor/` (never scatter build artifacts in source or root directories), distributions to `var/dist/`, and signed releases to `var/release/`.

---

## 2. Core Rules & Conventions (`src-cmajor`)

1. **Free Software (`GPLv3`):**
    - Every `.cmajor` file begins with `// SPDX-License-Identifier: GPL-3.0-or-later` ([`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md)).
2. **Real-Time DSP Determinism (Zero Hot-Path Transcendentals):**
    - Never call `pow`, `exp`, `sin`, `cos`, `tan`, `tanh`, `log`, `log10`, or `sqrt` per sample inside audio-rate `loop {}`. Precompute in `init()` / `event` handlers, or use verified polynomial/LUT primitives from `lib-cmajor` / `src-cmajor.library`.
    - Use `float64` for oscillator phase accumulators, DC blockers, and waveguide state; never `float32` accumulators on long-running sessions.
    - Use power-of-2 delay ring buffers with `& (N - 1)` masking (or `wrap<N>`), never `%` modulo inside `loop {}`.
    - Derive every time constant, smoothing alpha, filter cutoff, and delay length from `processor.frequency` / `processor.period` (size delay lines for `96 kHz` / `192 kHz` and clamp cutoffs safely below Nyquist).
    - Short-circuit idle synth/voice DSP when silent (`env <= 1e-6f` and no active gate).
3. **Cmajor Compiler & ABI Correctness:**
    - Mark every top-level `processor` or `graph` with `[[ main ]]`, use stereo `float<2>` audio streams, and provide full parameter metadata (`[[ name, min, max, init, step, unit ]]`).
    - Never name `struct` methods `init()` or `advance()` (reserved processor intrinsics — use `prepare()`, `reset()`, `step()`, `tick()`).
    - Never write default parameter values on Cmajor functions (`void f(float x = 1.0f)`); use function overloads instead.
    - Verify patches at both `-O3` and `-O4` (`/fp:fast`) via `cmaj play --dry-run` and `cmaj render` (accounting for JIT lead-in frames).
4. **Tiered Dependencies (`1p` / `2p` / `3p`) & Formatting:**
    - Group references under `// 1p` (`std::filters`, `std::oscillators`, `std::envelopes`, `std::smoothing`), `// 2p` (`lib-cmajor`, `// @lib:` project modules), and `// 3p` (statically vendored GPLv3-compatible code in `src-cmajor.dev/3p/`).
    - Use 4-space indentation (zero tabs) and keep modules under 400 lines.
