#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

/**
 * canonical `AGENTS.md` downstream project stamper (`libag_agent_init.mjs`)
 * stamps `res/template/AGENTS.md` into an arbitrary target repository:
 *   - on origin hosts (`TREE` or `SHRUB`, or with `+local`), binds the normalized
 *     local `lib-agent` checkout path (Windows drive, Git Bash, or POSIX) plus
 *     canonical GitHub fallback (`https://github.com/mattbis/lib-agent`)
 *   - on non-origin machines (or with `+public`), binds strictly the canonical
 *     upstream GitHub URL (`https://github.com/mattbis/lib-agent/blob/main/AGENTS.md`)
 */

// 1p
import * as fs from 'node:fs/promises'
import * as os from 'node:os'
import * as path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// 2p
import { fastpass_file_exists, fastpass_get_opt, fastpass_invariant, fastpass_resolve_root } from './libag_agent_fastpass.mjs'

// 3p
// (none - zero external npm dependencies in Free Software core)

export const AGENT_INIT_REF_MODES= Object.freeze({
    auto: 'auto',
    local: 'local',
    public: 'public'
})

export const AGENT_INIT_ORIGIN_HOSTS= Object.freeze([
    'TREE',
    'SHRUB'
])

export const AGENT_INIT_DEFAULTS= Object.freeze({
    template_rel: 'res/template/AGENTS.md',
    output_filename: 'AGENTS.md',
    repo_url: 'https://github.com/mattbis/lib-agent',
    repo_blob_base: 'https://github.com/mattbis/lib-agent/blob/main',
    repo_tree_base: 'https://github.com/mattbis/lib-agent/tree/main',
    notes_heading: '## 3. Project-Specific Notes'
})

export function agent_init_is_origin_host(hostname) {
    if (typeof hostname !== 'string') {
        return false
    }
    var trimmed= hostname.trim()
    if (trimmed.length === 0) {
        return false
    }
    var short_name= trimmed.split('.')[0].toUpperCase()
    return AGENT_INIT_ORIGIN_HOSTS.includes(short_name)
}

export function agent_init_normalize_input_path(raw_path, platform= process.platform, home_dir= os.homedir()) {
    fastpass_invariant(typeof raw_path === 'string' && raw_path.trim().length > 0, 'agent_init_normalize_input_path: non-empty path required')
    var p= raw_path.trim()

    if (p === '~') {
        p= home_dir
    } else if (p.startsWith('~/') || p.startsWith('~\\')) {
        p= path.join(home_dir, p.slice(2))
    }

    if (platform === 'win32') {
        var bare_drive= /^([a-zA-Z]):$/.exec(p)
        if (bare_drive !== null) {
            return bare_drive[1].toUpperCase() + ':\\'
        }
        var msys_match= /^\/(?:mnt\/|cygdrive\/)?([a-zA-Z])(\/.*|$)/.exec(p)
        if (msys_match !== null) {
            var drive_letter= msys_match[1].toUpperCase()
            var rest_win= (msys_match[2] || '/').replace(/\//g, '\\')
            return path.win32.normalize(drive_letter + ':' + rest_win)
        }
        if (/^[a-zA-Z]:[\\/]/.test(p)) {
            return path.win32.normalize(p[0].toUpperCase() + p.slice(1))
        }
        return path.resolve(p)
    }

    var win_on_posix= /^([a-zA-Z]):[\\/](.*)$/.exec(p)
    if (win_on_posix !== null) {
        var drv_lower= win_on_posix[1].toLowerCase()
        var tail_posix= win_on_posix[2].replace(/\\/g, '/')
        return '/mnt/' + drv_lower + '/' + tail_posix
    }
    return path.resolve(p)
}

export function agent_init_to_slash_path(abs_path) {
    var clean= abs_path.replace(/\\/g, '/')
    if (/^[a-zA-Z]:\//.test(clean)) {
        clean= clean[0].toUpperCase() + clean.slice(1)
    }
    if (clean.length > 1 && clean.endsWith('/') && !/^[A-Z]:\/$/.test(clean)) {
        clean= clean.slice(0, -1)
    }
    return clean
}

export function agent_init_to_gitbash_path(slash_path) {
    var m= /^([A-Za-z]):(?:\/(.*))?$/.exec(slash_path)
    if (m === null) {
        return null
    }
    var suffix= m[2] ? '/' + m[2] : ''
    return '/' + m[1].toLowerCase() + suffix
}

export function agent_init_resolve_effective_mode(ref_mode, hostname) {
    if (ref_mode === AGENT_INIT_REF_MODES.local) {
        return AGENT_INIT_REF_MODES.local
    }
    if (ref_mode === AGENT_INIT_REF_MODES.public) {
        return AGENT_INIT_REF_MODES.public
    }
    return agent_init_is_origin_host(hostname)
        ? AGENT_INIT_REF_MODES.local
        : AGENT_INIT_REF_MODES.public
}

export function agent_init_build_reference_block(lib_root_abs, effective_mode, is_origin) {
    var blob= AGENT_INIT_DEFAULTS.repo_blob_base
    var tree= AGENT_INIT_DEFAULTS.repo_tree_base
    var repo= AGENT_INIT_DEFAULTS.repo_url

    if (effective_mode === AGENT_INIT_REF_MODES.local) {
        var slash_root= agent_init_to_slash_path(lib_root_abs)
        var bash_root= agent_init_to_gitbash_path(slash_root)
        var shell_hint= bash_root !== null
            ? ' (Git Bash / MSYS2: `' + bash_root + '`)'
            : ''
        var origin_note= is_origin
            ? 'origin host (`TREE` / `SHRUB`)'
            : 'explicit `+local` checkout'
        return [
            '- **Primary Local `lib-agent` Checkout (`--offline` preferred — ' + origin_note + '):** `' + slash_root + '`' + shell_hint,
            '    - Committed Root `AGENTS.md`: `' + slash_root + '/AGENTS.md`',
            '    - Universal AI Fast-Pass (`.agent.txt`): `' + slash_root + '/res/agent/current/rules-fastpass.agent.txt`',
            '    - Universal Human Index: `' + slash_root + '/res/agent/current/rules-fastpass.md`',
            '    - Master Multi-Language Jump Table: `' + slash_root + '/doc/agent-jump-table.md`',
            '    - Epistemic Critique & Pre-Action Gate: `' + slash_root + '/doc/prompts/self-critical-agent.md`',
            '    - Per-Language Fast-Pass Specs: `' + slash_root + '/res/src-<lang>/rules-fastpass.agent.txt`',
            '    - Fast-Pass CLI Bundler & Auditor: `' + slash_root + '/local/sh/agent-fastpass.cmd` (POSIX: `' + slash_root + '/local/sh/agent-fastpass.sh`)',
            '- **Canonical Upstream Repository (fallback off-machine / 3rd-party clones):** [`' + repo + '`](' + repo + ')',
            '    - Canonical Committed `AGENTS.md`: [`' + blob + '/AGENTS.md`](' + blob + '/AGENTS.md)',
            '    - Universal AI Fast-Pass (`.agent.txt`): [`' + blob + '/res/agent/current/rules-fastpass.agent.txt`](' + blob + '/res/agent/current/rules-fastpass.agent.txt)',
            '    - Master Jump Table: [`' + blob + '/doc/agent-jump-table.md`](' + blob + '/doc/agent-jump-table.md)'
        ].join('\n')
    }

    return [
        '- **Canonical Upstream `lib-agent` Repository:** [`' + repo + '`](' + repo + ')',
        '    - Canonical Committed `AGENTS.md`: [`' + blob + '/AGENTS.md`](' + blob + '/AGENTS.md)',
        '    - Universal AI Fast-Pass (`.agent.txt`): [`' + blob + '/res/agent/current/rules-fastpass.agent.txt`](' + blob + '/res/agent/current/rules-fastpass.agent.txt)',
        '    - Universal Human Index: [`' + blob + '/res/agent/current/rules-fastpass.md`](' + blob + '/res/agent/current/rules-fastpass.md)',
        '    - Master Multi-Language Jump Table: [`' + blob + '/doc/agent-jump-table.md`](' + blob + '/doc/agent-jump-table.md)',
        '    - Epistemic Critique & Pre-Action Gate: [`' + blob + '/doc/prompts/self-critical-agent.md`](' + blob + '/doc/prompts/self-critical-agent.md)',
        '    - Per-Language Fast-Pass Specs (`src-{mjs,go,rs,cpp,zig,java,py3,cs,kt,c}`): [`' + tree + '/res`](' + tree + '/res)',
        '- **Local Offline Checkout (optional):** If you have cloned `lib-agent` locally, run `./local/sh/agent-init.sh <project-dir> +local +force` (or `agent-init.cmd`) to bind your local path alongside the canonical GitHub URL.'
    ].join('\n')
}

export function agent_init_render_template(template_text, params) {
    fastpass_invariant(typeof template_text === 'string', 'agent_init_render_template: template_text must be string')
    var project_name= fastpass_get_opt(params, 'project_name', 'project')
    var source_mode= fastpass_get_opt(params, 'source_mode', 'upstream-canonical')
    var ref_block= fastpass_get_opt(params, 'reference_block', '')

    return template_text
        .replace(/\{\{PROJECT_NAME\}\}/g, project_name)
        .replace(/\{\{LIBAG_SOURCE_MODE\}\}/g, source_mode)
        .replace(/\{\{LIBAG_REFERENCE_BLOCK\}\}/g, ref_block)
}

export function agent_init_preserve_notes(rendered_text, existing_text) {
    if (typeof existing_text !== 'string' || existing_text.length === 0) {
        return rendered_text
    }
    var heading= AGENT_INIT_DEFAULTS.notes_heading
    var old_idx= existing_text.indexOf(heading)
    var new_idx= rendered_text.indexOf(heading)
    if (old_idx === -1 || new_idx === -1) {
        return rendered_text
    }
    var old_tail= existing_text.slice(old_idx + heading.length)
    return rendered_text.slice(0, new_idx + heading.length) + old_tail
}

export function agent_init_init_ctx(options= Object.create(null)) {
    var ctx= Object.create(null)
    ctx.lib_root= fastpass_get_opt(options, 'lib_root', fastpass_resolve_root())
    ctx.target_dir= fastpass_get_opt(options, 'target_dir', null)
    ctx.project_name= fastpass_get_opt(options, 'project_name', null)
    ctx.ref_mode= fastpass_get_opt(options, 'ref_mode', AGENT_INIT_REF_MODES.auto)
    ctx.hostname= fastpass_get_opt(options, 'hostname', os.hostname())
    ctx.force= fastpass_get_opt(options, 'force', false)
    ctx.mkdir= fastpass_get_opt(options, 'mkdir', false)
    ctx.dry_run= fastpass_get_opt(options, 'dry_run', false)
    ctx.reset_notes= fastpass_get_opt(options, 'reset_notes', false)
    ctx.json_out= fastpass_get_opt(options, 'json_out', false)
    ctx.help= fastpass_get_opt(options, 'help', false)
    return ctx
}

export function agent_init_ctx_ref_mode(ctx, val) {
    fastpass_invariant(ctx && typeof ctx === 'object', 'agent_init_ctx_ref_mode: valid ctx required')
    if (val !== undefined) {
        ctx.ref_mode= val
        return val
    }
    return ctx.ref_mode
}

export function agent_init_parse_argv(argv= []) {
    var opts= Object.create(null)
    opts.target_dir= null
    opts.project_name= null
    opts.lib_root= fastpass_resolve_root()
    opts.ref_mode= AGENT_INIT_REF_MODES.auto
    opts.hostname= os.hostname()
    opts.force= false
    opts.mkdir= false
    opts.dry_run= false
    opts.reset_notes= false
    opts.json_out= false
    opts.help= false

    var idx= 0
    while (idx < argv.length) {
        var arg= argv[idx]
        if (arg === '+help' || arg === '--help' || arg === '-h') {
            opts.help= true
        } else if (arg === '+local' || arg === '--local') {
            opts.ref_mode= AGENT_INIT_REF_MODES.local
        } else if (arg === '+public' || arg === '--public' || arg === '+github' || arg === '--github') {
            opts.ref_mode= AGENT_INIT_REF_MODES.public
        } else if (arg === '+force' || arg === '--force' || arg === '-f') {
            opts.force= true
        } else if (arg === '+mkdir' || arg === '--mkdir' || arg === '-p') {
            opts.mkdir= true
        } else if (arg === '+dry-run' || arg === '--dry-run' || arg === '+stdout') {
            opts.dry_run= true
        } else if (arg === '+reset-notes' || arg === '--reset-notes') {
            opts.reset_notes= true
        } else if (arg === '+json' || arg === '--json' || arg === '-j') {
            opts.json_out= true
        } else if (arg.startsWith('+name=') || arg.startsWith('--name=')) {
            opts.project_name= arg.slice(arg.indexOf('=') + 1).trim()
        } else if (arg.startsWith('+lib-root=') || arg.startsWith('--lib-root=')) {
            opts.lib_root= agent_init_normalize_input_path(arg.slice(arg.indexOf('=') + 1))
        } else if (arg.startsWith('+host=') || arg.startsWith('--host=')) {
            opts.hostname= arg.slice(arg.indexOf('=') + 1).trim()
        } else if (!arg.startsWith('-') && !arg.startsWith('+')) {
            if (opts.target_dir === null) {
                opts.target_dir= arg
            }
        }
        idx= idx + 1
    }
    return opts
}

export async function agent_init_ensure_target_dir(target_abs, allow_mkdir, dry_run) {
    if (dry_run) {
        return
    }
    if (allow_mkdir) {
        await fs.mkdir(target_abs, { recursive: true })
    }
    var dir_ok= false
    try {
        var st= await fs.stat(target_abs)
        dir_ok= st.isDirectory()
    } catch (_err) {
        dir_ok= false
    }
    fastpass_invariant(dir_ok, 'target directory does not exist (pass +mkdir to create): ' + target_abs)
}

export async function agent_init_stamp_project(ctx) {
    fastpass_invariant(ctx && typeof ctx === 'object', 'agent_init_stamp_project: valid ctx required')
    fastpass_invariant(ctx.target_dir !== null && String(ctx.target_dir).trim().length > 0, 'target project directory is required')

    var lib_root_abs= agent_init_normalize_input_path(String(ctx.lib_root))
    var target_abs= agent_init_normalize_input_path(String(ctx.target_dir))
    var tpl_abs= path.resolve(lib_root_abs, AGENT_INIT_DEFAULTS.template_rel)
    fastpass_invariant(await fastpass_file_exists(tpl_abs), 'template file missing: ' + tpl_abs)
    await agent_init_ensure_target_dir(target_abs, ctx.mkdir, ctx.dry_run)

    var out_abs= path.join(target_abs, AGENT_INIT_DEFAULTS.output_filename)
    var out_exists= await fastpass_file_exists(out_abs)
    fastpass_invariant(!(out_exists && !ctx.force && !ctx.dry_run), 'AGENTS.md already exists at ' + out_abs + ' (pass +force to update)')

    var is_origin= agent_init_is_origin_host(ctx.hostname)
    var effective_mode= agent_init_resolve_effective_mode(ctx.ref_mode, ctx.hostname)
    var source_label= effective_mode === AGENT_INIT_REF_MODES.local
        ? (is_origin ? 'local+upstream (origin host: TREE/SHRUB)' : 'local+upstream (+local checkout)')
        : 'upstream-canonical (https://github.com/mattbis/lib-agent)'

    var project_name= ctx.project_name && ctx.project_name.length > 0 ? ctx.project_name : (path.basename(target_abs) || 'project')
    var raw_tpl= await fs.readFile(tpl_abs, 'utf8')
    var rendered= agent_init_render_template(raw_tpl, {
        project_name: project_name,
        source_mode: source_label,
        reference_block: agent_init_build_reference_block(lib_root_abs, effective_mode, is_origin)
    })
    if (out_exists && !ctx.reset_notes) {
        rendered= agent_init_preserve_notes(rendered, await fs.readFile(out_abs, 'utf8'))
    }
    if (!ctx.dry_run) {
        await fs.writeFile(out_abs, rendered, 'utf8')
    }

    var res= Object.create(null)
    res.ok= true
    res.project_name= project_name
    res.hostname= ctx.hostname
    res.is_origin_host= is_origin
    res.effective_mode= effective_mode
    res.source_mode= source_label
    res.lib_root= agent_init_to_slash_path(lib_root_abs)
    res.target_dir= agent_init_to_slash_path(target_abs)
    res.output_file= agent_init_to_slash_path(out_abs)
    res.dry_run= ctx.dry_run
    res.content= rendered
    return res
}

export function agent_init_format_banner() {
    return [
        '#:: AGENT-INIT v1.0 :: LIB-AGENT (`libag_`) DOWNSTREAM `AGENTS.md` STAMPER [GPLv3 FREE SOFTWARE]',
        'usage: agent-init <target_dir> [+local | +public] [+name=<proj>] [+mkdir] [+force] [+dry-run] [+json]',
        '',
        'origin & reference behavior:',
        '    auto (default)  on TREE or SHRUB -> local `lib-agent` checkout path + canonical GitHub fallback',
        '                    on any other host -> canonical `https://github.com/mattbis/lib-agent/blob/main/AGENTS.md`',
        '    +local          force local checkout path + GitHub fallback on non-TREE/SHRUB machines',
        '    +public         force public canonical GitHub URL only (omit local drive paths)',
        '    +mkdir          create `<target_dir>` if it does not exist yet',
        '    +force          update an existing `AGENTS.md` (preserves `## 3. Project-Specific Notes`)',
        '    +reset-notes    discard existing `## 3. Project-Specific Notes` section when combined with `+force`',
        '    +dry-run        print rendered `AGENTS.md` to stdout without writing to disk'
    ].join('\n')
}

export async function agent_init_run_cli(raw_argv= process.argv.slice(2)) {
    var parsed= agent_init_parse_argv(raw_argv)
    var ctx= agent_init_init_ctx(parsed)

    if (ctx.help || ctx.target_dir === null) {
        process.stdout.write(agent_init_format_banner() + '\n')
        return ctx.help ? 0 : 1
    }

    try {
        var res= await agent_init_stamp_project(ctx)
        if (ctx.json_out) {
            process.stdout.write(JSON.stringify(res, null, 4) + '\n')
        } else if (ctx.dry_run) {
            process.stdout.write(res.content)
        } else {
            process.stdout.write('#:: LIBAG_AGENT_INIT :: STAMPED [' + res.output_file + ']\n')
            process.stdout.write(
                '@stamp{project:' + res.project_name +
                ', mode:' + res.effective_mode +
                ', origin_host:' + res.is_origin_host +
                ', lib_root:' + res.lib_root + '}\n'
            )
        }
        return 0
    } catch (err) {
        var msg= err instanceof Error ? err.message : String(err)
        if (ctx.json_out) {
            process.stdout.write(JSON.stringify({ ok: false, error: msg }, null, 4) + '\n')
        } else {
            process.stderr.write('!error :: ' + msg + '\n')
        }
        return 1
    }
}

export class libag_AgentInit {
    #ctx

    constructor(options= Object.create(null)) {
        this.#ctx= agent_init_init_ctx(options)
    }

    ref_mode(val) {
        return agent_init_ctx_ref_mode(this.#ctx, val)
    }

    async stamp() {
        return agent_init_stamp_project(this.#ctx)
    }
}

var is_main_entry= process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
if (is_main_entry) {
    agent_init_run_cli(process.argv.slice(2)).then((code) => {
        process.exitCode= code
    })
}
