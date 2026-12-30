# Suggested Multi-Language Engineering Rules (`doc/suggested/`)

#### status: Google-inspired & Underwyrt-ready engineering guidelines
#### master jump table: [`doc/agent-jump-table.md`](../agent-jump-table.md)
#### architectural roadmap: [`doc/TODO.md`](../TODO.md)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)

---

## Why These Rules Exist

Most modern languages (`Go`, `Rust`, `Zig`) already ship deterministic auto-formatters (`gofmt`, `rustfmt`, `zig fmt`). **Formatting is not what ruins projects.**

Projects turn into a "Big Ball of Mud"—especially when assisted by GPT, DeepSeek, or smaller local open-weights LLMs, or when preparing for deeply complex systems work like **`underwyrt`**—because of **semantic drift**:
1. **Supply-Chain Bloat:** Pulling 150 transitive packages from `crates.io`, `npm`, `PyPI`, or Maven for a 30-line problem.
2. **Feature-Subset Insanity:** Using 12 different dialects of C++ or Rust in the same directory.
3. **Hidden Allocations & Locks:** Destroying deterministic latency in audio (CLAP), networking (music governor), or IPC runtimes.
4. **Build Artifact Splatter:** Polluting the repo root with `target/`, `build/`, `zig-cache/`, and `__pycache__/` instead of routing everything to `var/build/`, `var/dist/`, and `var/release/`.

Inspired by **Google's internal language style guides** (which succeed by *restricting* language subsets, banning footguns, enforcing explicit ownership, and prioritizing 20-year maintainability over cleverness), these guides define the suggested semantic rules for each language in the empire.

---

## Suggested Guides Index

| Guide | Language / Scope | Channels |Fast-Pass Spec (`res/`) | Key Focus |
| :--- | :--- | :--- | :--- | :--- |
| [`llm-guardrails.md`](llm-guardrails.md) | **All Languages (AI Guardrails)** | `src-*.*` | [`rules-fastpass.agent.txt`](../../res/agent/current/rules-fastpass.agent.txt) | Preventing GPT, DeepSeek & local LLMs from hallucinating deps, deleting `.dev` stubs, or drifting architecture. |
| [`cpp-style.md`](cpp-style.md) | **C++ (`src-cpp`)** | `src-cpp.{dev,main,testing}` | [`res/src-cpp/`](../../res/src-cpp/rules-fastpass.md) | Google C++-inspired Orthodox C++20 subset: `-fno-exceptions`, `-fno-rtti`, arena ownership, `var/build/cpp`. |
| [`rust-style.md`](rust-style.md) | **Rust (`src-rs`)** | `src-rs.{dev,main,testing}` | [`res/src-rs/`](../../res/src-rs/rules-fastpass.md) | Memory-controlled runtimes & CLAP audio plugins: offline vendored `3p/`, zero-alloc audio threads, no `.unwrap()`. |
| [`go-style.md`](go-style.md) | **Go (`src-go`)** | `src-go.{dev,main,testing}` | [`res/src-go/`](../../res/src-go/rules-fastpass.md) | Google Go-inspired CLI, networking & music governor: explicit goroutine lifetimes, `context.Context`, stdlib-first. |
| [`zig-style.md`](zig-style.md) | **Zig (`src-zig`)** | `src-zig.{dev,main,testing}` | [`res/src-zig/`](../../res/src-zig/rules-fastpass.md) | C-power high-speed components: explicit `std.mem.Allocator`, caller slices, explicit error sets, `var/build/zig`. |
| [`java-style.md`](java-style.md) | **Java (`src-java`)** | `src-java.{dev,main,testing}` | [`res/src-java/`](../../res/src-java/rules-fastpass.md) | Google Java-inspired financial, messaging & AI: `BigDecimal`/fixed-point money, Java 21 `record` & `sealed`, zero reflection. |
| [`py3-style.md`](py3-style.md) | **Python 3 (`src-py3`)** | `src-py3.{dev,main,testing}` | [`res/src-py3/`](../../res/src-py3/rules-fastpass.md) | Google Python-inspired bounded glue: <400-line flat modules, stdlib-first, mandatory typing, never a giant monolith. |
| [`cs-style.md`](cs-style.md) | **C# / .NET (`src-cs`)** | `src-cs.{dev,main,testing}` | [`res/src-cs/`](../../res/src-cs/rules-fastpass.md) | Low-allocation modern .NET 8/9+ & NativeAOT: `Span<T>`, `readonly record struct`, `decimal` money, `var/build/cs`. |
| [`kt-style.md`](kt-style.md) | **Kotlin (`src-kt`)** | `src-kt.{dev,main,testing}` | [`res/src-kt/`](../../res/src-kt/rules-fastpass.md) | Google Kotlin-inspired K2 JVM/Native/KMP: `@JvmInline value class`, `sealed interface`, structured coroutines, `var/build/kt`. |
| [`c-style.md`](c-style.md) | **C (`src-c`)** | `src-c.{dev,main,testing}` | [`res/src-c/`](../../res/src-c/rules-fastpass.md) | Google 4-space hygiene + Linux Kernel `goto err_*` & `.rodata` ops + ISO C11 `(ptr, len)` slices, `var/build/c`. |
| [`cmajor-style.md`](cmajor-style.md) | **Cmajor (`src-cmajor`)** | `src-cmajor.{dev,main,testing}` | [`res/src-cmajor/`](../../res/src-cmajor/rules-fastpass.md) | Deterministic audio DSP, zero hot-loop transcendentals, `float64` phase, `lib-cmajor` (`I:\pj\cmajor`) & `var/build/cmajor`. |
| [`cjs-style.md`](cjs-style.md) | **CJS (`src-cjs`)** | `src-cjs.{dev,main,testing}` | [`res/src-cjs/`](../../res/src-cjs/rules-fastpass.md) | Node CommonJS (`'use strict'`, `require`/`module.exports=`), sharing `src-mjs` style (`lhs= rhs`, 0 semi, 4-space, SAB workers). |
| [`sh-style.md`](sh-style.md) | ***nix Shell (`src-sh`)** | `src-sh.{dev,main,testing}` | [`res/src-sh/`](../../res/src-sh/rules-fastpass.md) | Google Shell Style + strict `set -euo pipefail` / `set -eu`, explicit `sh` vs `bash`, LF/`+x`, `shellcheck` & `shfmt`. |
| [`ts-style.md`](ts-style.md) | **TypeScript (`src-ts`)** | `src-ts.{dev,main,testing}` | [`res/src-ts/`](../../res/src-ts/rules-fastpass.md) | Erasable-first TypeScript (zero `any`, zero type gymnastics, `var/build/ts`), sharing `src-mjs` style (`lhs= rhs`, 0 semi, 4-space). |
| [`ps1-style.md`](ps1-style.md) | **PowerShell (`src-ps1`)** | `src-ps1.{dev,main,testing}` | [`res/src-ps1/`](../../res/src-ps1/rules-fastpass.md) | Bounded PowerShell (`Set-StrictMode -Version Latest`, `$ErrorActionPreference = 'Stop'`, zero aliases, `-LiteralPath`, `PSScriptAnalyzer`). |
