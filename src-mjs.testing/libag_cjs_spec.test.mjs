// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
import assert from 'node:assert/strict'
import * as fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import * as path from 'node:path'
import { test } from 'node:test'

// 2p
import {
    fastpass_audit_cjs_source,
    fastpass_init_ctx,
    fastpass_resolve_root,
    fastpass_validate_spec
} from '../local/tool/libag_agent_fastpass.mjs'

// 3p
// (none - zero external npm dependencies in Free Software core)

const require= createRequire(import.meta.url)

test('res/src-cjs/rules-fastpass.agent.txt validates with zero missing paths', async () => {
    var root_dir= fastpass_resolve_root()
    var ctx= fastpass_init_ctx({
        root_dir: root_dir,
        target_file: 'res/src-cjs/rules-fastpass.agent.txt'
    })
    var report= await fastpass_validate_spec(ctx)
    assert.equal(report.ok, true)
    assert.equal(report.has_shebang, true)
    assert.equal(report.missing_files.length, 0)
    assert.equal(report.jump_count >= 4, true)
})

test('hello-polyglot CJS demo passes audit and exposes frozen Dual Surface API', async () => {
    var root_dir= fastpass_resolve_root()
    var cjs_rel= 'res/demo/hello-polyglot/src-cjs.dev/libag_hello.cjs'
    var cjs_abs= path.resolve(root_dir, cjs_rel)
    var cjs_src= await fs.readFile(cjs_abs, 'utf8')

    var errs= fastpass_audit_cjs_source(cjs_rel, cjs_src)
    assert.deepEqual(errs, [])

    var mod= require(cjs_abs)
    assert.equal(Object.isFrozen(mod), true)
    assert.equal(mod.HELLO_CJS_CHANNEL.id, 'src-cjs.dev')
    assert.equal(mod.hello_format_greeting(), 'hello from lib-agent [src-cjs.dev]')

    var inst= new mod.libag_Hello()
    assert.equal(inst.channel(), 'src-cjs.dev')
    assert.equal(inst.channel('src-cjs.main'), 'src-cjs.main')
    assert.equal(inst.greeting(), 'hello from lib-agent [src-cjs.main]')
})

test('fastpass_audit_cjs_source flags missing use strict, assignment spacing, and semicolons', () => {
    var bad_src= [
        '// SPDX-License-Identifier: GPL-3.0-or-later',
        '// 1p',
        '// 2p',
        '// 3p',
        'const x = 1;',
        'module.exports = { x }'
    ].join('\n')

    var errs= fastpass_audit_cjs_source('src-cjs.dev/libag_bad.cjs', bad_src)
    assert.equal(errs.some((e) => e.includes("'use strict'")), true)
    assert.equal(errs.some((e) => e.includes('trailing semicolon')), true)
    assert.equal(errs.some((e) => e.includes('space before `=` in declaration')), true)
    assert.equal(errs.some((e) => e.includes('space before `=` in `module.exports=`')), true)
})
