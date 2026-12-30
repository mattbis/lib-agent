# `lib-agent` (`src-ts`): TypeScript Coding Style, Rules & Fast-Pass Specification (`res/src-ts/rules-fastpass.md`)

#### status: canonical TypeScript (`.ts` / `.mts` / `.cts`) language fast-pass specification
#### fast-pass (AI agent `.agent.txt`): [`res/src-ts/rules-fastpass.agent.txt`](rules-fastpass.agent.txt)
#### universal license (`01-license-freesoftware`): [`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md) | [`../agent/current/01-license-freesoftware.agent.txt`](../agent/current/01-license-freesoftware.agent.txt)
#### universal ethos & topology: [`../agent/current/02-architecture-ethos.md`](../agent/current/02-architecture-ethos.md) | [`../agent/current/03-topology-var.md`](../agent/current/03-topology-var.md)
#### shared JS/MJS sister spec: [`../src-mjs/rules-fastpass.md`](../src-mjs/rules-fastpass.md)
#### suggested deep guide: [`../../doc/suggested/ts-style.md`](../../doc/suggested/ts-style.md)
#### jump table: [`../../doc/agent-jump-table.md`](../../doc/agent-jump-table.md)
#### `mattbis` library: [`mattbis/lib-mjs`](https://github.com/mattbis/lib-mjs) (local: `I:\lib\usr\lib-mjs` — shared `libag_` JS/TS lexical & runtime conventions)

---

## 1. Domain, Scope & Channel Topology (`src-ts`)

- **Primary Domain (`doc/TODO.md`):** Type-checked Node.js / browser / tooling libraries, `.d.ts` public API contracts, and structured applications where static type verification (`tsc --noEmit` / `erasableSyntaxOnly`) pays for itself without pulling in bundler or `node_modules` bloat.
- **Erasable-Syntax-First (Zero-Build Execution on Modern Node):**
    - Write **erasable TypeScript only** (`type`, `interface`, type annotations, `import type`, `satisfies`, `as const`) so Node.js (`>=22.18` / `24+` / `26+`) executes `.ts` / `.mts` / `.cts` directly via native type stripping with **zero transpiler required**.
    - Ban runtime-emitting TS-only syntax (`enum`, `namespace`, constructor parameter properties `constructor(public x: number)`). Use `Object.freeze({...} as const)` + derived union types instead of `enum`.
- **Boundary vs. `src-mjs` (No Duplicate Business Logic):**
    - Use **`src-mjs`** when plain ESM `.mjs` suffices without type-level ceremony.
    - Use **`src-ts`** when static type checking, `.d.ts` generation, or TypeScript-first consumers justify it. Do **not** duplicate `src-mjs` runtime modules into `src-ts`.
- **Channels:** `src-ts/` (base), `src-ts.dev/` (active development), `src-ts.main/` (hardened production mainline), `src-ts.testing/` (behavioral verification suites).
- **Build & Artifact Output:** Route `tsc` / `tsgo` emitted JS, `.d.ts`, and `.tsbuildinfo` strictly to `var/build/ts/`, distributions to `var/dist/`, and signed releases to `var/release/`.

---

## 2. Core Rules & Conventions (`src-ts`, Shared With `src-mjs`)

`src-ts` inherits the `src-mjs` lexical, naming, security, execution, and testing discipline ([`../src-mjs/rules-fastpass.md`](../src-mjs/rules-fastpass.md)), adapted strictly to erasable TypeScript:

1. **Free Software (`GPLv3`) (`01`):**
    - Every `.ts`, `.mts`, and `.cts` file begins with `// SPDX-License-Identifier: GPL-3.0-or-later`.
2. **Core Syntax & Asymmetric Spacing (`02` — [`../src-mjs/02-syntax-style.md`](../src-mjs/02-syntax-style.md)):**
    - **Asymmetric `= `:** Zero space before `=`, one space after `=` (`const x= 1`, `let count: number= 0`, `type Mode= 'a' | 'b'`, `function f(a: number= 1)`). Arrow functions (`=>`) and comparisons (`===`, `!==`, `<=`, `>=`) are unaffected.
    - **Zero Semicolons:** Never write trailing `;` (`semi: ['error', 'never']`).
    - **4-Space Indentation:** Strictly `4 spaces` everywhere; never use 2 spaces or tabs.
    - **Aligned Multiline Ternaries:** Align `?` and `:` at `+4` spaces for non-trivial expressions.
3. **Naming & Dual Surface API (`03` — [`../src-mjs/03-naming-api.md`](../src-mjs/03-naming-api.md)):**
    - Files prefixed with `libag_` (`libag_<snake>.ts`, `libag_<PascalCase>.ts`, `libag_<name>.0.ts`).
    - Exported functions use topic-prefixed `snake_case` (`<topic>_<action_snake_case>`), never `camelCase`.
    - Go-style unified accessors `fn(ctx, val?)` using function overloads or optional parameter narrowing (no separate `get_` / `set_` functions).
    - Dual Surface API: stateless functional primitives + thin `class` wrappers holding `#ctx`.
4. **Strict Type Discipline (`04`):**
    - Enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, and `noImplicitOverride`.
    - Ban `any` (use `unknown` + explicit narrowing), ban `@ts-ignore` / `@ts-nocheck`, ban `as any` / double casts, and ban non-null `!` assertions in production code.
    - Ban Turing-complete type-level gymnastics (deep recursive conditional types, template-literal parsers) — keep types flat, explicit, and readable.
5. **Tiered Dependencies (`05` — [`../src-mjs/04-dependencies.md`](../src-mjs/04-dependencies.md)):**
    - Group imports strictly under `// 1p` (`node:...` + `import type`), `// 2p` (`./libag_*.ts` with explicit extension), and `// 3p` (statically vendored GPLv3-compatible code under `src-ts.dev/3p/`). Zero production `npm` dependencies.
6. **Execution, Security & Testing (`07` / `08` / `09`):**
    - Entry guard: `if (import.meta.main)` (Node 22.18+ / 24+) or `path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))`.
    - Same hardening: `Object.create(null) as Record<string, unknown>` / `new Map<K, V>()` (never `{}`), `Object.freeze({...} as const)`, `Object.hasOwn` / `arg_get_opt` (never `opts.foo || def`), and `timingSafeEqual` gating.
    - Same testing: `node --test src-ts.testing/` with zero expected-throw mock tests.
7. **Canonical Template & `tsconfig.json` (`doc/suggested/ts-style.md`):**
    - See [`../../doc/suggested/ts-style.md`](../../doc/suggested/ts-style.md) for the complete copy-ready `.ts` module template and `var/build/ts` `tsconfig.json`.
