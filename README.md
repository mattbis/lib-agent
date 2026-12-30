# `lib-agent`

#### license: GNU General Public License Version 3 ([`LICENSE`](LICENSE) — Free Software)
#### canonical agent entry point: [`AGENTS.md`](AGENTS.md)
#### master jump table: [`doc/agent-jump-table.md`](doc/agent-jump-table.md)
#### agent runtimes & model providers: [`doc/vendors.md`](doc/vendors.md)
#### universal fast-pass (AI `.agent.txt`): [`res/agent/current/rules-fastpass.agent.txt`](res/agent/current/rules-fastpass.agent.txt)
#### universal human index: [`res/agent/current/rules-fastpass.md`](res/agent/current/rules-fastpass.md)
#### architectural roadmap: [`doc/TODO.md`](doc/TODO.md)

`lib-agent` (namespace prefix `libag_`) is the canonical multi-language architecture, coding style, and fast-pass rule repository for Free Software (`GPLv3`) systems and libraries across **MJS (`src-mjs`)**, **CJS (`src-cjs`)**, **TypeScript (`src-ts`)**, **Go (`src-go`)**, **Rust (`src-rs`)**, **C++ (`src-cpp`)**, **Zig (`src-zig`)**, **Java (`src-java`)**, **Python 3 (`src-py3`)**, **C# / .NET (`src-cs`)**, **Kotlin (`src-kt`)**, **C (`src-c`)**, **Cmajor (`src-cmajor`)**, ***nix Shell (`src-sh`)**, and **PowerShell (`src-ps1`)**.

---

## Quick Navigation

- **Universal Agnostic Rules (`res/agent/current/`):**
    - [`01-license-freesoftware.md`](res/agent/current/01-license-freesoftware.md) | [`.agent.txt`](res/agent/current/01-license-freesoftware.agent.txt) — Mandatory GNU GPLv3 licensing across all code and static `3p` dependencies.
    - [`02-architecture-ethos.md`](res/agent/current/02-architecture-ethos.md) | [`.agent.txt`](res/agent/current/02-architecture-ethos.agent.txt) — Forever-code, zero supply-chain roulette, `1p/2p/3p` import tiers, anti-ball-of-mud discipline.
    - [`03-topology-var.md`](res/agent/current/03-topology-var.md) | [`.agent.txt`](res/agent/current/03-topology-var.agent.txt) — Multi-language channels (`src-<lang>.{dev,main,testing}`) and unified `var/{build,dist,release}` outputs.
    - [`04-epistemic-critique.md`](res/agent/current/04-epistemic-critique.md) | [`.agent.txt`](res/agent/current/04-epistemic-critique.agent.txt) — Pre-action feasibility gate, anti-sycophancy, and mandatory response self-critique.
- **Language Fast-Pass Specs (`res/src-<lang>/`):**
    - [`res/src-mjs/rules-fastpass.md`](res/src-mjs/rules-fastpass.md) ([`.agent.txt`](res/src-mjs/rules-fastpass.agent.txt))
    - [`res/src-go/rules-fastpass.md`](res/src-go/rules-fastpass.md) ([`.agent.txt`](res/src-go/rules-fastpass.agent.txt))
    - [`res/src-rs/rules-fastpass.md`](res/src-rs/rules-fastpass.md) ([`.agent.txt`](res/src-rs/rules-fastpass.agent.txt))
    - [`res/src-cpp/rules-fastpass.md`](res/src-cpp/rules-fastpass.md) ([`.agent.txt`](res/src-cpp/rules-fastpass.agent.txt))
    - [`res/src-zig/rules-fastpass.md`](res/src-zig/rules-fastpass.md) ([`.agent.txt`](res/src-zig/rules-fastpass.agent.txt))
    - [`res/src-java/rules-fastpass.md`](res/src-java/rules-fastpass.md) ([`.agent.txt`](res/src-java/rules-fastpass.agent.txt))
    - [`res/src-py3/rules-fastpass.md`](res/src-py3/rules-fastpass.md) ([`.agent.txt`](res/src-py3/rules-fastpass.agent.txt))
    - [`res/src-cs/rules-fastpass.md`](res/src-cs/rules-fastpass.md) ([`.agent.txt`](res/src-cs/rules-fastpass.agent.txt))
    - [`res/src-kt/rules-fastpass.md`](res/src-kt/rules-fastpass.md) ([`.agent.txt`](res/src-kt/rules-fastpass.agent.txt))
    - [`res/src-c/rules-fastpass.md`](res/src-c/rules-fastpass.md) ([`.agent.txt`](res/src-c/rules-fastpass.agent.txt))
    - [`res/src-cmajor/rules-fastpass.md`](res/src-cmajor/rules-fastpass.md) ([`.agent.txt`](res/src-cmajor/rules-fastpass.agent.txt))
    - [`res/src-cjs/rules-fastpass.md`](res/src-cjs/rules-fastpass.md) ([`.agent.txt`](res/src-cjs/rules-fastpass.agent.txt))
    - [`res/src-sh/rules-fastpass.md`](res/src-sh/rules-fastpass.md) ([`.agent.txt`](res/src-sh/rules-fastpass.agent.txt))
    - [`res/src-ts/rules-fastpass.md`](res/src-ts/rules-fastpass.md) ([`.agent.txt`](res/src-ts/rules-fastpass.agent.txt))
    - [`res/src-ps1/rules-fastpass.md`](res/src-ps1/rules-fastpass.md) ([`.agent.txt`](res/src-ps1/rules-fastpass.agent.txt))
- **Google-Inspired & Anti-LLM-Mess Guides (`doc/suggested/`):**
    - [`doc/suggested/README.md`](doc/suggested/README.md) — Overview & index
    - [`doc/suggested/llm-guardrails.md`](doc/suggested/llm-guardrails.md) — Guardrails for GPT, DeepSeek, and local LLMs before `underwyrt`
    - [`doc/suggested/c-style.md`](doc/suggested/c-style.md) | [`cjs-style.md`](doc/suggested/cjs-style.md) | [`ts-style.md`](doc/suggested/ts-style.md) | [`cpp-style.md`](doc/suggested/cpp-style.md) | [`rust-style.md`](doc/suggested/rust-style.md) | [`go-style.md`](doc/suggested/go-style.md) | [`zig-style.md`](doc/suggested/zig-style.md) | [`java-style.md`](doc/suggested/java-style.md) | [`py3-style.md`](doc/suggested/py3-style.md) | [`cs-style.md`](doc/suggested/cs-style.md) | [`kt-style.md`](doc/suggested/kt-style.md) | [`cmajor-style.md`](doc/suggested/cmajor-style.md) | [`sh-style.md`](doc/suggested/sh-style.md) | [`ps1-style.md`](doc/suggested/ps1-style.md)
- **Agent Runtimes, Model Providers & Behavioral Prompts (`doc/`):**
    - [`doc/vendors.md`](doc/vendors.md) — Links to agent runtimes, model providers & `sh/` local helpers
    - [`doc/prompts/README.md`](doc/prompts/README.md) — Epistemic & behavioral prompt index
    - [`doc/prompts/self-critical-agent.md`](doc/prompts/self-critical-agent.md) — Anti-sycophancy & response self-critique protocol
- **CLI Tools (`local/sh/` & `local/tool/`):**
    - **`agent-fastpass`:** Run `.\local\sh\agent-fastpass.cmd` (or `./local/sh/agent-fastpass.sh`) with `+validate`, `+audit`, or `+bundle`.
    - **`agent-init`:** Run `.\local\sh\agent-init.cmd <target-project-dir>` (or `./local/sh/agent-init.sh <target-project-dir>`) to stamp [`res/template/AGENTS.md`](res/template/AGENTS.md) into any project. Configure local checkout behavior via untracked `~/.libagrc` or `<lib-agent>/.libagrc` (see [`res/template/libagrc`](res/template/libagrc)).
    - **15-Language Reference Demo:** [`res/demo/hello-polyglot/README.md`](res/demo/hello-polyglot/README.md) (`src-{mjs,cjs,ts,go,rs,cpp,zig,java,py3,cs,kt,c,cmajor,sh,ps1}.dev/`).

---

## `mattbis` Language Libraries (`I:\lib\usr\`)

Each `lib-<lang>` directory under `I:\lib\usr\` matches a language channel. Agents should reuse existing `mattbis` libraries where applicable instead of reinventing primitives:

| Language | `mattbis` Library Status | Repository / Local Path | Usage Hint |
| :--- | :--- | :--- | :--- |
| **MJS (`src-mjs`)** | Exists | [`mattbis/lib-mjs`](https://github.com/mattbis/lib-mjs) (`I:\lib\usr\lib-mjs`) | Shared MJS primitives (alongside `lib-agent`). |
| **Go (`src-go`)** | Not yet | — | `lib-go` does not exist yet. |
| **Rust (`src-rs`)** | Exists | [`mattbis/lib-rs`](https://github.com/mattbis/lib-rs) (`I:\lib\usr\lib-rs`) | Zero-dependency `1p` Rust primitives (RFC 8259 JSON parser/serializer, etc.). |
| **C++ (`src-cpp`)** | Exists | [`mattbis/lib-cpp`](https://github.com/mattbis/lib-cpp) (`I:\lib\usr\lib-cpp`) | Use for `I:\` CLAP templates and C++ code where it helps (`FastMath.h`, `FastRealFft.h`). |
| **Zig (`src-zig`)** | Not yet | — | `lib-zig` does not exist yet. |
| **Java (`src-java`)** | Not yet | — | `lib-java` does not exist yet. |
| **Python 3 (`src-py3`)** | Not yet | — | `lib-py3` does not exist yet. |
| **C# / .NET (`src-cs`)** | Not yet | — | `lib-cs` does not exist yet. |
| **Kotlin (`src-kt`)** | Not yet | — | `lib-kt` does not exist yet. |
| **C (`src-c`)** | Not yet | — | `lib-c` does not exist yet. |
| **Cmajor (`src-cmajor`)** | Exists | [`mattbis/lib-cmajor`](https://github.com/mattbis/lib-cmajor) (`I:\lib\usr\lib-cmajor`) | Use for `I:\pj\cmajor` and Cmajor DSP/CLAP projects. |
| **CJS (`src-cjs`)** | Shares `lib-mjs` style | — | Node CommonJS hosts (`require`/`module.exports`); shares `libag_` JS rules with `src-mjs`. |
| ***nix Shell (`src-sh`)** | Not yet | — | `lib-sh` does not exist yet. |
| **TypeScript (`src-ts`)** | Shares `lib-mjs` style | — | Erasable TypeScript (`node` native type stripping / `var/build/ts`); shares `libag_` JS rules with `src-mjs`. |
| **PowerShell (`src-ps1`)** | Not yet | — | `lib-ps1` does not exist yet. |
