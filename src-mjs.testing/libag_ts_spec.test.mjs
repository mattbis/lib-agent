// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
import assert from 'node:assert/strict'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

// 2p
import {
    fastpass_audit_ts_source,
    fastpass_init_ctx,
    fastpass_resolve_root,
    fastpass_validate_spec
} from '../local/tool/libag_agent_fastpass.mjs'

// 3p
// (none - zero external npm dependencies in Free Software core)

test('res/src-ts/rules-fastpass.agent.txt validates with zero missing paths', async () => {
    var root_dir= fastpass_resolve_root()
    var ctx= fastpass_init_ctx({
        root_dir: root_dir,
        target_file: 'res/src-ts/rules-fastpass.agent.txt'
    })
    var report= await fastpass_validate_spec(ctx)
    assert.equal(report.ok, true)
    assert.equal(report.has_shebang, true)
    assert.equal(report.missing_files.length, 0)
    assert.equal(report.jump_count >= 4, true)
})

test('hello-polyglot TypeScript demo passes audit and runs natively via Node', async () => {
    var root_dir= fastpass_resolve_root()
    var ts_rel= 'res/demo/hello-polyglot/src-ts.dev/libag_hello.ts'
    var ts_abs= path.resolve(root_dir, ts_rel)
    var ts_src= await fs.readFile(ts_abs, 'utf8')

    var errs= fastpass_audit_ts_source(ts_rel, ts_src)
    assert.deepEqual(errs, [])

    var mod= await import(pathToFileURL(ts_abs).href)
    assert.equal(Object.isFrozen(mod.HELLO_TS_CHANNEL), true)
    assert.equal(mod.HELLO_TS_CHANNEL.id, 'src-ts.dev')
    assert.equal(mod.hello_format_greeting(), 'hello from lib-agent [src-ts.dev]')

    var inst= new mod.libag_Hello()
    assert.equal(inst.channel(), 'src-ts.dev')
    assert.equal(inst.channel('src-ts.main'), 'src-ts.main')
    assert.equal(inst.greeting(), 'hello from lib-agent [src-ts.main]')
})

test('fastpass_audit_ts_source flags assignment spacing, semicolons, and explicit any', () => {
    var bad_src= [
        '// SPDX-License-Identifier: GPL-3.0-or-later',
        '// 1p',
        '// 2p',
        '// 3p',
        'type BadAlias = string;',
        'const val: any = 1;'
    ].join('\n')

    var errs= fastpass_audit_ts_source('src-ts.dev/libag_bad.ts', bad_src)
    assert.equal(errs.some((e) => e.includes('trailing semicolon')), true)
    assert.equal(errs.some((e) => e.includes('space before `=` in declaration')), true)
    assert.equal(errs.some((e) => e.includes('explicit `any` forbidden')), true)
})
