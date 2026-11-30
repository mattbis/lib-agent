# `hello-polyglot`: AI Agent Architecture & Coding Rules (`AGENTS.md`)

#### governed by: `lib-agent` ([`https://github.com/mattbis/lib-agent`](https://github.com/mattbis/lib-agent))
#### canonical upstream `AGENTS.md`: [`https://github.com/mattbis/lib-agent/blob/main/AGENTS.md`](https://github.com/mattbis/lib-agent/blob/main/AGENTS.md)
#### reference resolution mode: `local+upstream (origin host: TREE/SHRUB)`
#### project license mandate: GNU General Public License Version 3 (`GPL-3.0-or-later` — Free Software)

---

## 1. Authoritative `lib-agent` Rule Reference

This repository follows the multi-language architecture, coding style, artifact topology, and epistemic critique rules defined in **`lib-agent`**. Before proposing designs, writing code, or running build tools, load the `lib-agent` fast-pass specifications below:

- **Primary Local `lib-agent` Checkout (`--offline` preferred — origin host (`TREE` / `SHRUB`)):** `I:/lib/usr/lib-agent` (Git Bash / MSYS2: `/i/lib/usr/lib-agent`)
    - Committed Root `AGENTS.md`: `I:/lib/usr/lib-agent/AGENTS.md`
    - Universal AI Fast-Pass (`.agent.txt`): `I:/lib/usr/lib-agent/res/agent/current/rules-fastpass.agent.txt`
    - Universal Human Index: `I:/lib/usr/lib-agent/res/agent/current/rules-fastpass.md`
    - Master Multi-Language Jump Table: `I:/lib/usr/lib-agent/doc/agent-jump-table.md`
    - Epistemic Critique & Pre-Action Gate: `I:/lib/usr/lib-agent/doc/prompts/self-critical-agent.md`
    - Per-Language Fast-Pass Specs: `I:/lib/usr/lib-agent/res/src-<lang>/rules-fastpass.agent.txt`
    - Fast-Pass CLI Bundler & Auditor: `I:/lib/usr/lib-agent/local/sh/agent-fastpass.cmd` (POSIX: `I:/lib/usr/lib-agent/local/sh/agent-fastpass.sh`)
- **Canonical Upstream Repository (fallback off-machine / 3rd-party clones):** [`https://github.com/mattbis/lib-agent`](https://github.com/mattbis/lib-agent)
    - Canonical Committed `AGENTS.md`: [`https://github.com/mattbis/lib-agent/blob/main/AGENTS.md`](https://github.com/mattbis/lib-agent/blob/main/AGENTS.md)
    - Universal AI Fast-Pass (`.agent.txt`): [`https://github.com/mattbis/lib-agent/blob/main/res/agent/current/rules-fastpass.agent.txt`](https://github.com/mattbis/lib-agent/blob/main/res/agent/current/rules-fastpass.agent.txt)
    - Master Jump Table: [`https://github.com/mattbis/lib-agent/blob/main/doc/agent-jump-table.md`](https://github.com/mattbis/lib-agent/blob/main/doc/agent-jump-table.md)

---

## 2. Non-Negotiable Kernel Axioms (`!01`–`!05`)

1. **`!01.LIC` — Free Software (`GPL-3.0-or-later`):**
    - Every source file and shell wrapper must carry `SPDX-License-Identifier: GPL-3.0-or-later`.
    - All third-party (`3p`) code must be GPLv3-compatible Free Software statically vendored under `src-<lang>.dev/3p/`.
2. **`!02.ETH` — Forever-Code, Zero Dependency Roulette & Three-Header Contract:**
    - Assume `--offline`. Never add external packages (`npm`, `crates.io`, `pip`, `go get`, `NuGet`, `Maven`) without explicit human approval.
    - Every source file must group imports in exact order under explicit `1p` (standard library), `2p` (first-party repo / sibling `lib-*` modules), and `3p` (statically vendored Free Software) comment headers.
    - Keep modules `<400` lines and functions `<60` lines; prefer flat topic-prefixed functions (`<topic>_<action>`) over deep OOP/trait hierarchies.
3. **`!03.TOP` — Language Channels & `var/` Build Isolation:**
    - Isolate source code by language and stability channel: `src-<lang>.dev/`, `src-<lang>.main/`, and `src-<lang>.testing/` (preserve intentional empty stub files in `.dev/`).
    - Route **every** compiler, cache, test, package, and release output strictly inside `var/`:
        - **MJS (`src-mjs`):** `var/build/mjs/` (asymmetric `var x= val`, zero semicolons, 4-space indent, `Object.create(null)` maps)
        - **Go (`src-go`):** `go build -o var/build/go/ ./...`
        - **Rust (`src-rs`):** `CARGO_TARGET_DIR=var/build/rs cargo check --offline` (or `rustc --out-dir var/build/rs`)
        - **C++ (`src-cpp`):** `cmake -B var/build/cpp` (orthodox C++20/23 subset, `-fno-exceptions -fno-rtti`, 4-space indent)
        - **Zig (`src-zig`):** `zig build --cache-dir var/build/zig/cache --prefix var/build/zig/out` (explicit allocators)
        - **Java (`src-java`):** `javac -d var/build/java/classes ...` (Java 21+ records/sealed types, `BigDecimal`/micros for money)
        - **Python 3 (`src-py3`):** `PYTHONPYCACHEPREFIX=var/build/py3/pycache python3 ...` (bounded stdlib glue, full type hints)
        - **C# / .NET (`src-cs`):** `dotnet build --artifacts-path var/build/cs` (`Nullable=enable`, `ImplicitUsings=disable`, NativeAOT-ready)
        - **Kotlin (`src-kt`):** `kotlinc ... -d var/build/kt/` (Kotlin 2.x K2, `@JvmInline value class`, zero `!!` or DSL bloat)
        - **C (`src-c`):** `cc -std=c11 -Wall -Wextra -Werror -Wstrict-prototypes -Wvla ... -o var/build/c/<bin>` (4-space indent, `(ptr, len)` slices, `goto err_*`)
4. **`!04.SYN` — Repository Markdown & Script Discipline:**
    - Use relative Markdown links for intra-repo files (never `file://` links). Wrapper scripts under `local/sh/` must have explicit `.sh` and `.cmd` extensions.
5. **`!05.CRT` — Self-Critical Engineering Stance (Anti-Sycophancy):**
    - **Pre-Action Gate:** Evaluate whether a requested change is actually a good idea before writing code. Push back concisely on XY problems, unnecessary dependencies, or ceremony when 20 lines of `1p` code suffice.
    - **Falsify Your Own Draft:** Skip sycophantic praise and unverified guarantees. For non-trivial changes, explicitly state the concrete breakage boundary, what was verified with tools vs. assumed, and the sharpest trade-off.

---

## 3. Project-Specific Notes

<!-- Add repository-specific build targets, module coordinates, or invariants below this line. -->
