# Suggested CJS Style Guide: Original Node CommonJS in `libag_` MJS Discipline (`doc/suggested/cjs-style.md`)

#### status: suggested language rules (`src-cjs`, `src-cjs.dev`, `src-cjs.main`, `src-cjs.testing`)
#### fast-pass spec: [`res/src-cjs/rules-fastpass.md`](../../res/src-cjs/rules-fastpass.md) | [`res/src-cjs/rules-fastpass.agent.txt`](../../res/src-cjs/rules-fastpass.agent.txt)
#### shared JS/MJS concern specs: [`res/src-mjs/rules-fastpass.md`](../../res/src-mjs/rules-fastpass.md) | [`llm-guardrails.md`](llm-guardrails.md)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)

---

## 1. Philosophy: When `src-cjs` Exists (and When `src-mjs` Wins)

CommonJS (`require` / `module.exports`) remains a permanent, first-class module system in Node.js (reinforced rather than deprecated by `require(esm)` in Node 22.12+). `src-cjs` exists for **Node-native synchronous CommonJS domains**:
- Original Node.js CLIs, daemons, Electron preload/main entrypoints, and native `N-API` addon hosts that expect synchronous `require()`, `__dirname`, `__filename`, and `require.main === module`.
- Codebases whose package boundary is `"type": "commonjs"` or single-file `.cjs` operational tools with zero transpilation or bundler steps.

**Engineering Boundaries (Do Not Confuse CJS vs. ESM):**
1. **Steady-State Speed Is Not the Reason:** V8's Maglev/TurboFan JIT executes CJS and ESM functions at virtually identical steady-state speed. CJS's real advantage is **synchronous module-graph startup** (no async ESM loader promise graph), which matters mainly for cold CLI startup on multi-file trees—and `lib-agent`'s zero-npm-dep discipline keeps module trees small anyway.
2. **Browser Portability & Static Tree-Shaking Belong to `src-mjs`:** Browser-operable code, top-level `await`, and bundler tree-shaking require ESM (`src-mjs` / `"type": "module"`).
3. **Never Duplicate `src-mjs` Into `src-cjs`:** Keep one canonical source of truth. On Node >=22.12 (`process.features.require_module`), `.cjs` hosts can synchronously `require()` `.mjs` modules that do not use top-level `await`.

---

## 2. Complete Lexical & Structural Style (Identical to `src-mjs`)

Every `.cjs` file obeys the exact same `libag_` syntactic and semantic invariants as `src-mjs`:

1. **Mandatory `'use strict'`:** CommonJS defaults to sloppy mode. Place `'use strict'` immediately after the SPDX/copyright header so undeclared globals or read-only writes fail immediately.
2. **Asymmetric Assignment (`lhs= rhs`):**
    - **Zero space before `=`, exactly one space after `=`** across `const`, `let`, `var`, destructuring, default parameters, property reassignments, and `module.exports=`:
    ```javascript
    const fs= require('node:fs')
    const { timingSafeEqual }= require('node:crypto')
    var count= 0
    function cjs_step(ctx, limit= 64) {
        var next= count + 1
        ctx.last= next
        return next <= limit
    }
    ```
3. **Zero Semicolons & Strict 4-Space Indentation:**
    - Never emit trailing semicolons (`semi: ['error', 'never']`).
    - Indent strictly with `4 spaces` (`indent: ['error', 4]`); never use tabs or 2-space indents.
    - Prefer formatted multiline ternaries aligned at `+4` spaces (`?` / `:`) for non-trivial conditionals.
4. **Tiered `require()` Headers (`// 1p` -> `// 2p` -> `// 3p`):**
    - Always use explicit `node:` specifiers in `// 1p` (`require('node:fs')`, `require('node:path')`, `require('node:crypto')`).
    - Group local repo modules under `// 2p` and statically vendored Free Software under `// 3p` (`src-cjs.dev/3p/<pkg>/`). Zero external `node_modules` in resident production core.
5. **Single Frozen `module.exports=` Table & Naming:**
    - File names: `libag_<snake>.cjs`, `libag_<PascalCase>.cjs`, or `libag_<name>.0.cjs`.
    - Functions: topic-prefixed `snake_case` (`<topic>_<action_snake_case>`), never `camelCase`.
    - Accessors: Go-style unified `fn(ctx, val)` (no separate `get_` / `set_`).
    - Exports: assign one explicit `module.exports= Object.freeze({ ... })` block at the bottom of the module (never mix `exports.x=` with `module.exports=`).
6. **Resident Security & Zero-GC Runtime:**
    - Dictionaries: `Object.create(null)` or `new Map()`, never `{}`.
    - Constant tables: `Object.freeze({...})`.
    - Safe option lookup: `Object.hasOwn(opts, 'key')` or `arg_get_opt(opts, 'key', def)`—never `opts.key || def`.
    - Hot loops & workers: flat `SharedArrayBuffer` + `Atomics` + `BigUint64Array` strides, plus 3-file `node:worker_threads` split (`_op.cjs`, `Client.cjs`, `Runtime.cjs`).

---

## 3. Canonical `.cjs` Module Template

```javascript
#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)
'use strict'

/**
 * canonical CJS module template (`libag_module_template.cjs`)
 * mirrors `src-mjs` (`lhs= rhs`, 0 semi, 4-space indent, Dual Surface API)
 * for synchronous Node.js CommonJS hosts (`require` / `module.exports`).
 */

// 1p
const { timingSafeEqual }= require('node:crypto')
const path= require('node:path')

// 2p
const { invariant }= require('../internal/libag_invariant.cjs')
const { arg_get_opt }= require('../arg/libag_arg.cjs')

// 3p
// (none - zero external npm dependencies in resident core)

const MODULE_TEMPLATE_FLAGS= Object.freeze({
    cold: 0x01,
    active: 0x02,
    dirty: 0x04,
    resident: 0x08
})

function template_init_registry(options= Object.create(null)) {
    var opts= options && typeof options === 'object'
        ? options
        : Object.create(null)
    var max_entries= arg_get_opt(opts, 'max_entries', 1024)
    var profile= arg_get_opt(opts, 'profile', '+bg')

    var ctx= Object.create(null)
    ctx.cache= Object.create(null)
    ctx.registry= new Map()
    ctx.state_flags= MODULE_TEMPLATE_FLAGS.cold
    ctx.max_entries= max_entries
    ctx.profile= profile
    return ctx
}

function template_state_flags(ctx, val) {
    invariant(ctx && typeof ctx === 'object', 'template_state_flags: valid ctx required')
    if (val !== undefined) {
        ctx.state_flags= val
        return val
    }
    return ctx.state_flags
}

function template_verify_token(expected_buf, provided_buf) {
    if (!Buffer.isBuffer(expected_buf) || !Buffer.isBuffer(provided_buf)) {
        return false
    }
    if (expected_buf.length !== provided_buf.length) {
        return false
    }
    return timingSafeEqual(expected_buf, provided_buf)
}

class libag_ModuleTemplate {
    #ctx

    constructor(options= Object.create(null)) {
        this.#ctx= template_init_registry(options)
    }

    state_flags(val) {
        return template_state_flags(this.#ctx, val)
    }
}

if (require.main === module) {
    var demo= new libag_ModuleTemplate()
    process.stdout.write(path.basename(__filename) + ' flags=' + demo.state_flags() + '\n')
}

module.exports= Object.freeze({
    MODULE_TEMPLATE_FLAGS,
    template_init_registry,
    template_state_flags,
    template_verify_token,
    libag_ModuleTemplate
})
```

---

## 4. ESLint Flat Config & Verification (`var/build/cjs/`)

Share the custom `local/no-space-before-assignment` rule from [`res/src-mjs/09-templates.md`](../../res/src-mjs/09-templates.md) across both `.mjs` and `.cjs`, setting `languageOptions.sourceType: 'commonjs'` for `**/*.cjs`:

```javascript
// eslint.config.mjs fragment (for repos using eslint)
export default [
    {
        files: ['**/*.cjs'],
        languageOptions: {
            sourceType: 'commonjs'
        },
        plugins: {
            local: {
                rules: {
                    'no-space-before-assignment': no_space_before_assignment_rule
                }
            }
        },
        rules: {
            'indent': ['error', 4],
            'semi': ['error', 'never'],
            'camelcase': 'off',
            'no-multi-spaces': 'error',
            'strict': ['error', 'global'],
            'local/no-space-before-assignment': 'error'
        }
    }
]
```

Run tests and repo audits directly without polluting source directories:
```text
node --test src-cjs.testing/
.\local\sh\agent-fastpass.cmd +audit
```
