// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
import assert from 'node:assert/strict'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { test } from 'node:test'

// 2p
import { fastpass_resolve_root } from '../local/tool/libag_agent_fastpass.mjs'
import {
    AGENT_INIT_REF_MODES,
    agent_init_is_origin_host,
    agent_init_normalize_input_path,
    agent_init_to_gitbash_path,
    libag_AgentInit
} from '../local/tool/libag_agent_init.mjs'
import { rc_parse_text } from '../local/tool/libag_rc.mjs'

// 3p
// (none - zero external npm dependencies in Free Software core)

test('.libagrc parser and origin_hosts matching handle comments, quotes, and domain suffixes', () => {
    var parsed= rc_parse_text([
        '# comment line',
        'ref_mode= auto # inline comment',
        'origin_hosts= "box-one, box-two"',
        'repo_url= https://github.com/example/lib-agent/'
    ].join('\n'))

    assert.equal(parsed.ref_mode, 'auto')
    assert.equal(parsed.origin_hosts, 'box-one, box-two')
    assert.equal(parsed.repo_url, 'https://github.com/example/lib-agent/')

    var hosts= ['BOX-ONE', 'BOX-TWO']
    assert.equal(agent_init_is_origin_host('box-one', hosts), true)
    assert.equal(agent_init_is_origin_host('Box-Two.local', hosts), true)
    assert.equal(agent_init_is_origin_host('other-laptop', hosts), false)
    assert.equal(agent_init_is_origin_host('box-one', []), false)
})

test('cross-shell path normalization distinguishes mounted Git Bash drives from unmounted root paths', () => {
    var mounted_fn= (drv) => drv === 'C' || drv === 'D'

    var win_drive= agent_init_normalize_input_path('x:/work/demo', {
        platform: 'win32',
        home_dir: 'C:\\Users\\dev',
        msystem: '',
        drive_exists_fn: mounted_fn
    })
    assert.equal(win_drive, 'X:\\work\\demo')

    var mounted_slash= agent_init_normalize_input_path('/d/repos/my-proj', {
        platform: 'win32',
        home_dir: 'C:\\Users\\dev',
        msystem: '',
        drive_exists_fn: mounted_fn
    })
    assert.equal(mounted_slash, 'D:\\repos\\my-proj')

    var unmounted_outside_msys= agent_init_normalize_input_path('/z/folder', {
        platform: 'win32',
        home_dir: 'C:\\Users\\dev',
        msystem: '',
        drive_exists_fn: mounted_fn
    })
    assert.equal(unmounted_outside_msys.startsWith('Z:'), false)

    var unmounted_inside_msys= agent_init_normalize_input_path('/z/folder', {
        platform: 'win32',
        home_dir: 'C:\\Users\\dev',
        msystem: 'MINGW64',
        drive_exists_fn: mounted_fn
    })
    assert.equal(unmounted_inside_msys, 'Z:\\folder')

    var wsl_mount= agent_init_normalize_input_path('/mnt/d/repos/app', {
        platform: 'win32',
        home_dir: 'C:\\Users\\dev',
        msystem: '',
        drive_exists_fn: mounted_fn
    })
    assert.equal(wsl_mount, 'D:\\repos\\app')

    assert.equal(agent_init_to_gitbash_path('D:/repos/lib-agent'), '/d/repos/lib-agent')
    assert.equal(agent_init_to_gitbash_path('/home/alice/lib-agent'), null)
})

test('stamping honors .libagrc precedence, +no-rc public default, and note preservation', async () => {
    var root_dir= fastpass_resolve_root()
    var scratch_base= path.join(root_dir, 'var', 'build', 'mjs', 'test-agent-init')
    await fs.rm(scratch_base, { recursive: true, force: true })
    await fs.mkdir(scratch_base, { recursive: true })

    var rc_path= path.join(scratch_base, 'custom.libagrc')
    await fs.writeFile(rc_path, [
        'ref_mode= auto',
        'origin_hosts= workstation-alpha, workstation-beta'
    ].join('\n') + '\n', 'utf8')

    var local_proj= path.join(scratch_base, 'alpha-app')
    var stamper_rc= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: local_proj,
        hostname: 'Workstation-Alpha.lan',
        rc_file: rc_path,
        no_rc: true,
        mkdir: true
    })
    var res_rc= await stamper_rc.stamp()
    assert.equal(res_rc.ok, true)
    assert.equal(res_rc.matched_origin, true)
    assert.equal(res_rc.effective_mode, AGENT_INIT_REF_MODES.local)
    assert.equal(res_rc.content.includes('/res/agent/current/rules-fastpass.agent.txt`'), true)

    var out_file= path.join(local_proj, 'AGENTS.md')
    var custom_note= '\n- Custom invariant: keep audio ring stride at 64 bytes.\n'
    await fs.appendFile(out_file, custom_note, 'utf8')

    stamper_rc.ref_mode(AGENT_INIT_REF_MODES.public)
    var stamper_pub= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: local_proj,
        rc_file: rc_path,
        no_rc: true,
        ref_mode: AGENT_INIT_REF_MODES.public,
        force: true
    })
    var res_pub= await stamper_pub.stamp()
    assert.equal(res_pub.effective_mode, AGENT_INIT_REF_MODES.public)
    assert.equal(res_pub.content.includes('Primary Local `lib-agent` Checkout'), false)
    assert.equal(res_pub.content.includes('Custom invariant: keep audio ring stride at 64 bytes.'), true)

    var clean_proj= path.join(scratch_base, 'unconfigured-3p-app')
    var stamper_default= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: clean_proj,
        hostname: 'any-random-host',
        no_rc: true,
        mkdir: true
    })
    var res_default= await stamper_default.stamp()
    assert.equal(res_default.effective_mode, AGENT_INIT_REF_MODES.public)
    assert.equal(res_default.content.includes('https://github.com/mattbis/lib-agent/blob/main/AGENTS.md'), true)
})
