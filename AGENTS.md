# `lib-agent`: Canonical AI Agent Entry Point (`AGENTS.md`)

#### license: GNU General Public License Version 3 ([`LICENSE`](LICENSE) — Free Software)
#### universal ai fast-pass (`.agent.txt`): [`res/agent/current/rules-fastpass.agent.txt`](res/agent/current/rules-fastpass.agent.txt)
#### universal human index: [`res/agent/current/rules-fastpass.md`](res/agent/current/rules-fastpass.md)
#### master jump table: [`doc/agent-jump-table.md`](doc/agent-jump-table.md)
#### agent runtimes & model providers: [`doc/vendors.md`](doc/vendors.md)
#### epistemic critique & pre-action gate: [`doc/prompts/self-critical-agent.md`](doc/prompts/self-critical-agent.md)
#### llm guardrails: [`doc/suggested/llm-guardrails.md`](doc/suggested/llm-guardrails.md)
#### downstream `AGENTS.md` template: [`res/template/AGENTS.md`](res/template/AGENTS.md)

---

## 1. Mandatory Fast-Pass Protocol

Before proposing architecture, editing code, or running build commands in `lib-agent` or any downstream repository referencing it:

1. **Load Universal Kernel Axioms (`01`–`04`):** Read [`res/agent/current/rules-fastpass.agent.txt`](res/agent/current/rules-fastpass.agent.txt) (or run `.\local\sh\agent-fastpass.cmd +bundle` / `./local/sh/agent-fastpass.sh +bundle`).
2. **Load Target Language Fast-Pass:** Read the matching `res/src-<lang>/rules-fastpass.agent.txt` for every language touched:
    - **MJS (`10`):** [`res/src-mjs/rules-fastpass.agent.txt`](res/src-mjs/rules-fastpass.agent.txt) | [`.md`](res/src-mjs/rules-fastpass.md)
    - **Go (`11`):** [`res/src-go/rules-fastpass.agent.txt`](res/src-go/rules-fastpass.agent.txt) | [`.md`](res/src-go/rules-fastpass.md)
    - **Rust (`12`):** [`res/src-rs/rules-fastpass.agent.txt`](res/src-rs/rules-fastpass.agent.txt) | [`.md`](res/src-rs/rules-fastpass.md)
    - **C++ (`13`):** [`res/src-cpp/rules-fastpass.agent.txt`](res/src-cpp/rules-fastpass.agent.txt) | [`.md`](res/src-cpp/rules-fastpass.md)
    - **Zig (`14`):** [`res/src-zig/rules-fastpass.agent.txt`](res/src-zig/rules-fastpass.agent.txt) | [`.md`](res/src-zig/rules-fastpass.md)
    - **Java (`15`):** [`res/src-java/rules-fastpass.agent.txt`](res/src-java/rules-fastpass.agent.txt) | [`.md`](res/src-java/rules-fastpass.md)
    - **Python 3 (`16`):** [`res/src-py3/rules-fastpass.agent.txt`](res/src-py3/rules-fastpass.agent.txt) | [`.md`](res/src-py3/rules-fastpass.md)
    - **C# / .NET (`17`):** [`res/src-cs/rules-fastpass.agent.txt`](res/src-cs/rules-fastpass.agent.txt) | [`.md`](res/src-cs/rules-fastpass.md)
    - **Kotlin (`18`):** [`res/src-kt/rules-fastpass.agent.txt`](res/src-kt/rules-fastpass.agent.txt) | [`.md`](res/src-kt/rules-fastpass.md)
    - **C (`19`):** [`res/src-c/rules-fastpass.agent.txt`](res/src-c/rules-fastpass.agent.txt) | [`.md`](res/src-c/rules-fastpass.md)
    - **Cmajor (`20`):** [`res/src-cmajor/rules-fastpass.agent.txt`](res/src-cmajor/rules-fastpass.agent.txt) | [`.md`](res/src-cmajor/rules-fastpass.md)
    - **CJS (`21`):** [`res/src-cjs/rules-fastpass.agent.txt`](res/src-cjs/rules-fastpass.agent.txt) | [`.md`](res/src-cjs/rules-fastpass.md)
    - **SH (`22`):** [`res/src-sh/rules-fastpass.agent.txt`](res/src-sh/rules-fastpass.agent.txt) | [`.md`](res/src-sh/rules-fastpass.md)
    - **TS (`23`):** [`res/src-ts/rules-fastpass.agent.txt`](res/src-ts/rules-fastpass.agent.txt) | [`.md`](res/src-ts/rules-fastpass.md)
    - **PS1 (`24`):** [`res/src-ps1/rules-fastpass.agent.txt`](res/src-ps1/rules-fastpass.agent.txt) | [`.md`](res/src-ps1/rules-fastpass.md)

---

## 2. Hard Kernel Axioms (Violation == Halt)

1. **`!01.LIC` — Free Software (`GPLv3`):** Every source file and script must carry `SPDX-License-Identifier: GPL-3.0-or-later`. Third-party (`3p`) code must be statically vendored GPLv3-compatible Free Software.
2. **`!02.ETH` — Zero Unapproved Dependencies & Three-Header Contract:** Assume `--offline`. Never edit dependency manifests (`package.json`, `Cargo.toml`, `go.mod`, `pyproject.toml`, `.csproj`) without explicit human approval. Group imports strictly under `1p` (stdlib), `2p` (repo/sibling modules), and `3p` (vendored static Free Software) comment headers in order. Keep files `<400` lines and functions `<60` lines.
3. **`!03.TOP` — Language Channels & `var/` Artifact Isolation:** Place code in `src-<lang>.{dev,main,testing}/` (never a generic `src/` folder) and preserve intentional empty stub files in `.dev`. Route **all** compiler, cache, package, and release outputs to `var/build/<lang>`, `var/dist`, and `var/release` — never splatter `target/`, `build/`, `bin/`, `obj/`, `.zig-cache/`, or `__pycache__/` in source or root folders.
    - **`mattbis` Language Libraries (`I:\lib\usr\lib-<lang>`):** Use existing libraries where applicable:
        - **MJS:** [`mattbis/lib-mjs`](https://github.com/mattbis/lib-mjs) (`I:\lib\usr\lib-mjs`)
        - **Rust:** [`mattbis/lib-rs`](https://github.com/mattbis/lib-rs) (`I:\lib\usr\lib-rs`) — zero-dependency `1p` primitives (RFC 8259 JSON, etc.)
        - **C++:** [`mattbis/lib-cpp`](https://github.com/mattbis/lib-cpp) (`I:\lib\usr\lib-cpp`) — **use for `I:\` CLAP templates and C++ code where it helps**
        - **Cmajor:** [`mattbis/lib-cmajor`](https://github.com/mattbis/lib-cmajor) (`I:\lib\usr\lib-cmajor`) — **use for `I:\pj\cmajor` and Cmajor DSP/CLAP projects**
        - **CJS, TypeScript, Go, Zig, Java, Python 3, C#, Kotlin, C, SH, PS1:** `lib-<lang>` does not exist yet (CJS and TypeScript share `libag_` JS conventions with `lib-mjs` / `src-mjs`).
4. **`!04.SYN` — Canonical Repository Hygiene:** In MJS (`src-mjs`), CJS (`src-cjs`), and TypeScript (`src-ts`), enforce asymmetric assignment (`var x= val` / `const x= val`), zero semicolons, 4-space indentation, `libag_` file prefixes, `snake_case` topic-prefixed functions, and relative Markdown links (`file://` links are forbidden inside repo Markdown).
5. **`!05.CRT` — Epistemic Critique & Anti-Sycophancy ([`doc/prompts/self-critical-agent.md`](doc/prompts/self-critical-agent.md)):**
    - Evaluate whether a requested change is actually a good idea before executing. Push back concisely on XY problems, unnecessary abstractions, or 20-line stdlib replacements.
    - Reject sycophantic filler and unverified claims; falsify your own first draft and expose concrete failure boundaries, unverified assumptions, and trade-offs.

---

## 3. Verification & Downstream Stamping Tools

- **Validate & Audit Specs:** `.\local\sh\agent-fastpass.cmd +validate` and `.\local\sh\agent-fastpass.cmd +audit` (POSIX: `./local/sh/agent-fastpass.sh`).
- **Stamp `AGENTS.md` Into Another Project:** `.\local\sh\agent-init.cmd <target-project-dir>` (POSIX: `./local/sh/agent-init.sh <target-project-dir>`), rendered from [`res/template/AGENTS.md`](res/template/AGENTS.md), configured via untracked `.libagrc` ([`res/template/libagrc`](res/template/libagrc)), and demonstrated in [`res/demo/hello-polyglot/`](res/demo/hello-polyglot/README.md).
