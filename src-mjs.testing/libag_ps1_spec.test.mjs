// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { test } from 'node:test'

// 2p
import {
    fastpass_audit_ps1_source,
    fastpass_init_ctx,
    fastpass_resolve_root,
    fastpass_validate_spec
} from '../local/tool/libag_agent_fastpass.mjs'

// 3p
// (none - zero external npm dependencies in Free Software core)

test('res/src-ps1/rules-fastpass.agent.txt validates with zero missing paths', async () => {
    var root_dir= fastpass_resolve_root()
    var ctx= fastpass_init_ctx({
        root_dir: root_dir,
        target_file: 'res/src-ps1/rules-fastpass.agent.txt'
    })
    var report= await fastpass_validate_spec(ctx)
    assert.equal(report.ok, true)
    assert.equal(report.has_shebang, true)
    assert.equal(report.missing_files.length, 0)
    assert.equal(report.jump_count >= 4, true)
})

test('hello-polyglot PowerShell demo passes audit and runs via pwsh', async () => {
    var root_dir= fastpass_resolve_root()
    var ps1_rel= 'res/demo/hello-polyglot/src-ps1.dev/libag_hello.ps1'
    var ps1_abs= path.resolve(root_dir, ps1_rel)
    var ps1_src= await fs.readFile(ps1_abs, 'utf8')

    var errs= fastpass_audit_ps1_source(ps1_rel, ps1_src)
    assert.deepEqual(errs, [])

    var out= execFileSync('pwsh', ['-NoProfile', '-File', ps1_abs], { encoding: 'utf8' }).trim()
    assert.equal(out, 'hello from lib-agent [src-ps1.dev]')

    var custom_out= execFileSync('pwsh', ['-NoProfile', '-File', ps1_abs, '-Channel', 'src-ps1.main'], { encoding: 'utf8' }).trim()
    assert.equal(custom_out, 'hello from lib-agent [src-ps1.main]')
})

test('fastpass_audit_ps1_source flags missing strict mode, error action, and Invoke-Expression', () => {
    var bad_src= [
        '# SPDX-License-Identifier: GPL-3.0-or-later',
        '# 1p',
        '# 2p',
        '# 3p',
        'Invoke-Expression "Write-Output 1"'
    ].join('\n')

    var errs= fastpass_audit_ps1_source('src-ps1.dev/libag_bad.ps1', bad_src)
    assert.equal(errs.some((e) => e.includes('Set-StrictMode')), true)
    assert.equal(errs.some((e) => e.includes('ErrorActionPreference')), true)
    assert.equal(errs.some((e) => e.includes('Invoke-Expression')), true)
})
