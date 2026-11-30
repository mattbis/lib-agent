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

// 3p
// (none - zero external npm dependencies in Free Software core)

test('origin host detection recognizes TREE and SHRUB case-insensitively', () => {
    assert.equal(agent_init_is_origin_host('TREE'), true)
    assert.equal(agent_init_is_origin_host('Tree'), true)
    assert.equal(agent_init_is_origin_host('shrub.local'), true)
    assert.equal(agent_init_is_origin_host('SHRUB'), true)
    assert.equal(agent_init_is_origin_host('thirdparty-devbox'), false)
    assert.equal(agent_init_is_origin_host(''), false)
})

test('cross-shell path normalization handles Windows drives, Git Bash, WSL, and POSIX', () => {
    var win_drive= agent_init_normalize_input_path('x:/work/demo', 'win32', 'C:\\Users\\dev')
    assert.equal(win_drive, 'X:\\work\\demo')

    var git_bash= agent_init_normalize_input_path('/i/lib/usr/my-proj', 'win32', 'C:\\Users\\dev')
    assert.equal(git_bash, 'I:\\lib\\usr\\my-proj')

    var wsl_mount= agent_init_normalize_input_path('/mnt/d/repos/app', 'win32', 'C:\\Users\\dev')
    assert.equal(wsl_mount, 'D:\\repos\\app')

    var bare_drive= agent_init_normalize_input_path('c:', 'win32', 'C:\\Users\\dev')
    assert.equal(bare_drive, 'C:\\')

    assert.equal(agent_init_to_gitbash_path('I:/lib/usr/lib-agent'), '/i/lib/usr/lib-agent')
    assert.equal(agent_init_to_gitbash_path('/home/alice/lib-agent'), null)
})

test('stamping on TREE/SHRUB vs 3rd-party host writes expected reference blocks and preserves notes', async () => {
    var root_dir= fastpass_resolve_root()
    var scratch_base= path.join(root_dir, 'var', 'build', 'mjs', 'test-agent-init')
    await fs.rm(scratch_base, { recursive: true, force: true })

    var tree_proj= path.join(scratch_base, 'tree-app')
    var stamper_tree= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: tree_proj,
        hostname: 'Tree',
        mkdir: true
    })
    var res_tree= await stamper_tree.stamp()
    assert.equal(res_tree.ok, true)
    assert.equal(res_tree.is_origin_host, true)
    assert.equal(res_tree.effective_mode, AGENT_INIT_REF_MODES.local)
    assert.equal(res_tree.content.includes('/res/agent/current/rules-fastpass.agent.txt`'), true)
    assert.equal(res_tree.content.includes('https://github.com/mattbis/lib-agent/blob/main/AGENTS.md'), true)

    var out_file= path.join(tree_proj, 'AGENTS.md')
    var custom_note= '\n- Custom invariant: keep audio ring stride at 64 bytes.\n'
    await fs.appendFile(out_file, custom_note, 'utf8')

    stamper_tree.ref_mode(AGENT_INIT_REF_MODES.public)
    var stamper_public_refresh= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: tree_proj,
        hostname: 'SHRUB',
        ref_mode: AGENT_INIT_REF_MODES.public,
        force: true
    })
    var res_pub= await stamper_public_refresh.stamp()
    assert.equal(res_pub.effective_mode, AGENT_INIT_REF_MODES.public)
    assert.equal(res_pub.content.includes('Primary Local `lib-agent` Checkout'), false)
    assert.equal(res_pub.content.includes('Custom invariant: keep audio ring stride at 64 bytes.'), true)

    var external_proj= path.join(scratch_base, 'external-user-app')
    var stamper_ext= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: external_proj,
        hostname: 'alice-thinkpad',
        mkdir: true
    })
    var res_ext= await stamper_ext.stamp()
    assert.equal(res_ext.is_origin_host, false)
    assert.equal(res_ext.effective_mode, AGENT_INIT_REF_MODES.public)
    assert.equal(res_ext.content.includes('Primary Local `lib-agent` Checkout'), false)
    assert.equal(res_ext.content.includes('https://github.com/mattbis/lib-agent/blob/main/AGENTS.md'), true)

    var stamper_ext_local= new libag_AgentInit({
        lib_root: root_dir,
        target_dir: external_proj,
        hostname: 'alice-thinkpad',
        ref_mode: AGENT_INIT_REF_MODES.local,
        force: true
    })
    var res_ext_local= await stamper_ext_local.stamp()
    assert.equal(res_ext_local.effective_mode, AGENT_INIT_REF_MODES.local)
    assert.equal(res_ext_local.content.includes('explicit `+local` checkout'), true)
})
