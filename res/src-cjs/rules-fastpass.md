# `lib-agent` (`src-cjs`): Node CommonJS Coding Style, Rules & Fast-Pass Specification (`res/src-cjs/rules-fastpass.md`)

#### status: canonical CommonJS (`.cjs`) language fast-pass specification
#### fast-pass (AI agent `.agent.txt`): [`res/src-cjs/rules-fastpass.agent.txt`](rules-fastpass.agent.txt)
#### universal license (`01-license-freesoftware`): [`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md) | [`../agent/current/01-license-freesoftware.agent.txt`](../agent/current/01-license-freesoftware.agent.txt)
#### universal ethos & topology: [`../agent/current/02-architecture-ethos.md`](../agent/current/02-architecture-ethos.md) | [`../agent/current/03-topology-var.md`](../agent/current/03-topology-var.md)
#### shared JS/MJS sister spec: [`../src-mjs/rules-fastpass.md`](../src-mjs/rules-fastpass.md)
#### suggested deep guide: [`../../doc/suggested/cjs-style.md`](../../doc/suggested/cjs-style.md)
#### jump table: [`../../doc/agent-jump-table.md`](../../doc/agent-jump-table.md)
#### `mattbis` library: [`mattbis/lib-mjs`](https://github.com/mattbis/lib-mjs) (local: `I:\lib\usr\lib-mjs` — shared `libag_` JS conventions; Node 22.12+ can `require()` sync `.mjs` modules directly)

---

## 1. Domain, Scope & Channel Topology (`src-cjs`)

- **Primary Domain (`doc/TODO.md`):** Original Node.js CommonJS codebases, synchronous `require()`-first CLIs, N-API native addon hosts, Electron preload/main bridges, and legacy `"type": "commonjs"` / extensionless Node environments where synchronous module loading and `__dirname` / `__filename` are native.
- **Boundary vs. `src-mjs` (No Duplicate Business Logic):**
    - Use **`src-mjs`** (`"type": "module"` / `.mjs`) when building future-proof, browser-operable, static-AST / tree-shakeable JS modules.
    - Use **`src-cjs`** (`.cjs`) for Node-native synchronous `require()` hosts and original Node CJS tooling. Do **not** duplicate `src-mjs` business logic into `src-cjs`; on Node 22.12+ (`process.features.require_module`), `.cjs` hosts can `require()` synchronous `.mjs` modules directly without rewriting them.
    - Performance reality: V8 steady-state JIT execution speed is identical between `.cjs` and `.mjs`; any CJS advantage is **synchronous module-graph load / cold CLI startup** (avoiding async ESM linker promises), which matters primarily on larger module trees.
- **Channels:** `src-cjs/` (base), `src-cjs.dev/` (active development), `src-cjs.main/` (hardened production mainline), `src-cjs.testing/` (behavioral verification suites).
- **Build & Artifact Output:** Route bundled/packaged CJS outputs and test scratch artifacts to `var/build/cjs/`, distributions to `var/dist/`, and signed releases to `var/release/`.

---

## 2. Core Rules & Conventions (`src-cjs`, Shared With `src-mjs`)

`src-cjs` inherits the complete `src-mjs` lexical, naming, security, execution, and testing discipline ([`../src-mjs/rules-fastpass.md`](../src-mjs/rules-fastpass.md)), adapted strictly to Node CommonJS:

1. **Free Software (`GPLv3`) & Strict Mode (`01`):**
    - Every `.cjs` file begins with `// SPDX-License-Identifier: GPL-3.0-or-later` and `'use strict'` (mandatory in CJS because CommonJS runs in sloppy mode unless opted in).
2. **Core Syntax & Asymmetric Spacing (`02` — [`../src-mjs/02-syntax-style.md`](../src-mjs/02-syntax-style.md)):**
    - **Asymmetric `= `:** Zero space before `=`, one space after `=` (`const x= 1`, `var cfg= Object.create(null)`, `module.exports= Object.freeze({...})`, `function f(a= 1, b= null)`).
    - **Zero Semicolons:** Never write trailing `;` (`semi: ['error', 'never']`).
    - **4-Space Indentation:** Strictly `4 spaces` everywhere; never use 2 spaces or tabs.
    - **`var` vs. `const` / `let`:** Use `var` in low-level hot paths/function scope and `const` / `let` for immutable bindings, `require()` imports, and lexical boundaries.
    - **Aligned Multiline Ternaries:** Align `?` and `:` at `+4` spaces for non-trivial expressions.
3. **Naming, Dual Surface API & Exports (`03` — [`../src-mjs/03-naming-api.md`](../src-mjs/03-naming-api.md)):**
    - Files prefixed with `libag_` (`libag_<snake>.cjs`, `libag_<PascalCase>.cjs`, `libag_<name>.0.cjs`).
    - Exported functions use topic-prefixed `snake_case` (`<topic>_<action_snake_case>`), never `camelCase`.
    - Go-style unified accessors `fn(ctx, val)` (no separate `get_` / `set_` functions).
    - Dual Surface API: stateless functional primitives + thin `class` wrappers holding `#ctx`.
    - Assign a single frozen export object at the bottom of the module (`module.exports= Object.freeze({ ... })`) instead of scattering `exports.foo=` assignments.
4. **Tiered Dependencies (`04` — [`../src-mjs/04-dependencies.md`](../src-mjs/04-dependencies.md)):**
    - Group `require(...)` calls strictly under `// 1p` (`require('node:...')`), `// 2p` (`require('../.../libag_*.cjs')`), and `// 3p` (statically vendored GPLv3-compatible code under `src-cjs.dev/3p/`). Zero external `node_modules` in resident core.
5. **Execution, Security & Testing (`06` / `07` / `08`):**
    - Entry guard: `if (require.main === module) { ... }` (and direct `__dirname` / `__filename` without `import.meta.url` shims).
    - Same zero-GC `SharedArrayBuffer` / `Atomics` / `BigUint64Array` layout discipline, 3-file `node:worker_threads` split (`libag_worker_op.cjs`, `libag_AgentWorkerClient.cjs`, `libag_AgentWorkerRuntime.cjs`), and two-tier logging (`imut_log` + CLI log).
    - Same hardening: `Object.create(null)` / `new Map()` dictionaries (never `{}`), `Object.freeze({...})` constant tables, `Object.hasOwn` / `arg_get_opt` (never `options.foo || def`), and `timingSafeEqual` gating.
    - Same testing: `node --test` behavioral & `0xAA` canary verification with zero expected-throw mock tests.
6. **Canonical Template & ESLint (`09`):**
    - See [`../../doc/suggested/cjs-style.md`](../../doc/suggested/cjs-style.md) for the complete copy-ready `.cjs` module template and ESLint flat-config (`sourceType: 'commonjs'`, `local/no-space-before-assignment`).
