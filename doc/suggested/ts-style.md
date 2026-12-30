# Suggested TypeScript Style Guide: Erasable `libag_` TypeScript (`doc/suggested/ts-style.md`)

#### status: suggested language rules (`src-ts`, `src-ts.dev`, `src-ts.main`, `src-ts.testing`)
#### fast-pass spec: [`res/src-ts/rules-fastpass.md`](../../res/src-ts/rules-fastpass.md) | [`res/src-ts/rules-fastpass.agent.txt`](../../res/src-ts/rules-fastpass.agent.txt)
#### shared JS/MJS concern specs: [`res/src-mjs/rules-fastpass.md`](../../res/src-mjs/rules-fastpass.md) | [`llm-guardrails.md`](llm-guardrails.md)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)

---

## 1. Philosophy: Erasable-First, Zero-Bloat TypeScript

TypeScript in `lib-agent` is **typed JavaScript, not a separate runtime language**. Modern Node.js (`>=22.18`, `24+`, `26+`) executes `.ts`, `.mts`, and `.cts` files directly by stripping type annotations—meaning **zero build step, zero bundler, and zero `node_modules` runtime dependencies** when you stick to erasable syntax.

**Core Engineering Rules:**
1. **Erasable Syntax Only (`erasableSyntaxOnly: true`):**
    - **Allowed:** `type`, `interface`, type annotations, `import type` / `export type`, generics, `satisfies`, `as const`.
    - **Banned:** `enum`, `namespace` with runtime code, parameter properties (`constructor(public x: number)`), and experimental decorators. Use `Object.freeze({...} as const)` + derived union types instead of `enum`.
2. **No `any`, No Type Gymnastics:**
    - Never use `any`, `as any`, `@ts-ignore`, `@ts-nocheck`, or `!` non-null assertions in production code. Use `unknown` and narrow explicitly.
    - Keep types flat and boring. Do not write recursive conditional types or template-literal DSLs that take 50 lines to explain.
3. **Never Duplicate `src-mjs`:**
    - If a module does not benefit from static type checking or `.d.ts` contracts, keep it in `src-mjs`.

---

## 2. Complete Lexical & Structural Style (Mirrors `src-mjs`)

1. **Asymmetric Assignment (`lhs= rhs`):**
    - Zero space before `=`, exactly one space after `=` across `const`, `let`, `var`, `type`, default parameters, and property assignments (`=>` and `===` are unaffected):
    ```typescript
    type ChannelMode= 'dev' | 'main' | 'testing'
    const DEFAULT_LIMIT: number= 64
    var count: number= 0
    function ts_step(ctx: { last: number }, limit: number= DEFAULT_LIMIT): boolean {
        var next= count + 1
        ctx.last= next
        return next <= limit
    }
    ```
2. **Zero Semicolons & Strict 4-Space Indentation:**
    - Never emit trailing `;` (`semi: ['error', 'never']`).
    - Indent strictly with `4 spaces`; never use tabs or 2-space indents.
    - Align multiline ternaries (`?` and `:`) at `+4` spaces.
3. **Tiered Import Headers (`// 1p` -> `// 2p` -> `// 3p`):**
    - Use `node:` specifiers and `import type` (`verbatimModuleSyntax: true`) under `// 1p`.
    - Use explicit file extensions (`.ts`, `.mts`, `.mjs`) under `// 2p`.
    - Statically vendored GPLv3-compatible Free Software goes under `// 3p` (`src-ts.dev/3p/`).
4. **Naming, Dual Surface API & Hardening:**
    - Files: `libag_<snake>.ts`, `libag_<PascalCase>.ts`, or `libag_<name>.0.ts`.
    - Functions: topic-prefixed `snake_case` (`<topic>_<action_snake_case>`), never `camelCase`.
    - Accessors: Go-style unified `fn(ctx, val?)` with TypeScript overloads for read vs. write.
    - Dictionaries: `Object.create(null) as Record<string, unknown>` or `new Map<string, T>()`, never `{}`.
    - Constant tables: `Object.freeze({...} as const)`.

---

## 3. Canonical `tsconfig.json` (Outputs Strictly in `var/build/ts/`)

```json
{
    "compilerOptions": {
        "target": "ES2024",
        "module": "NodeNext",
        "moduleResolution": "NodeNext",
        "outDir": "var/build/ts",
        "tsBuildInfoFile": "var/build/ts/tsconfig.tsbuildinfo",
        "declaration": true,
        "strict": true,
        "noUncheckedIndexedAccess": true,
        "exactOptionalPropertyTypes": true,
        "noImplicitOverride": true,
        "verbatimModuleSyntax": true,
        "erasableSyntaxOnly": true,
        "allowImportingTsExtensions": true,
        "rewriteRelativeImportExtensions": true,
        "noEmitOnError": true,
        "skipLibCheck": true
    },
    "include": ["src-ts.dev/**/*.ts", "src-ts.main/**/*.ts", "src-ts.testing/**/*.ts"]
}
```

---

## 4. Canonical `.ts` Module Template

```typescript
#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

/**
 * canonical TypeScript module template (`libag_module_template.ts`)
 * erasable-syntax-only, zero-build Node execution, Dual Surface API.
 */

// 1p
import { timingSafeEqual } from 'node:crypto'
import * as path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// 2p
import { invariant } from '../internal/libag_invariant.ts'
import { arg_get_opt } from '../arg/libag_arg.ts'

// 3p
// (none - zero external npm dependencies in resident core)

export const MODULE_TEMPLATE_FLAGS= Object.freeze({
    cold: 0x01,
    active: 0x02,
    dirty: 0x04,
    resident: 0x08
} as const)

export type ModuleFlag= (typeof MODULE_TEMPLATE_FLAGS)[keyof typeof MODULE_TEMPLATE_FLAGS]

export interface TemplateOptions {
    max_entries?: number
    profile?: string
}

export interface TemplateContext {
    cache: Record<string, unknown>
    registry: Map<string, unknown>
    state_flags: number
    max_entries: number
    profile: string
}

export function template_init_registry(options: TemplateOptions= Object.create(null) as TemplateOptions): TemplateContext {
    var max_entries= arg_get_opt(options, 'max_entries', 1024)
    var profile= arg_get_opt(options, 'profile', '+bg')

    var ctx= Object.create(null) as TemplateContext
    ctx.cache= Object.create(null) as Record<string, unknown>
    ctx.registry= new Map<string, unknown>()
    ctx.state_flags= MODULE_TEMPLATE_FLAGS.cold
    ctx.max_entries= max_entries
    ctx.profile= profile
    return ctx
}

export function template_state_flags(ctx: TemplateContext, val?: number): number {
    invariant(ctx && typeof ctx === 'object', 'template_state_flags: valid ctx required')
    if (val !== undefined) {
        ctx.state_flags= val
        return val
    }
    return ctx.state_flags
}

export function template_verify_token(expected_buf: Buffer, provided_buf: Buffer): boolean {
    if (!Buffer.isBuffer(expected_buf) || !Buffer.isBuffer(provided_buf)) {
        return false
    }
    if (expected_buf.length !== provided_buf.length) {
        return false
    }
    return timingSafeEqual(expected_buf, provided_buf)
}

export class libag_ModuleTemplate {
    #ctx: TemplateContext

    constructor(options: TemplateOptions= Object.create(null) as TemplateOptions) {
        this.#ctx= template_init_registry(options)
    }

    state_flags(val?: number): number {
        return template_state_flags(this.#ctx, val)
    }
}

var is_main_entry= process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
if (is_main_entry) {
    var demo= new libag_ModuleTemplate()
    process.stdout.write(path.basename(fileURLToPath(import.meta.url)) + ' flags=' + demo.state_flags() + '\n')
}
```

---

## 5. Verification Commands (`var/build/ts/`)

```text
node res/demo/hello-polyglot/src-ts.dev/libag_hello.ts
node --test src-ts.testing/
tsc --noEmit
.\local\sh\agent-fastpass.cmd +audit
```
