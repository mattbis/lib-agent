// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

/**
 * `.libagrc` configuration loader & cross-shell path normalizer (`libag_rc.mjs`)
 * resolves machine-local settings (`ref_mode`, `origin_hosts`, `lib_root`,
 * `repo_url`, `repo_branch`) without hardcoding private hostnames in git.
 */

// 1p
import * as fs_sync from 'node:fs'
import * as fs from 'node:fs/promises'
import * as os from 'node:os'
import * as path from 'node:path'
import process from 'node:process'

// 2p
import { fastpass_file_exists, fastpass_get_opt, fastpass_invariant } from './libag_agent_fastpass.mjs'

// 3p
// (none - zero external npm dependencies in Free Software core)

export const LIBAG_RC_MODES= Object.freeze({
    auto: 'auto',
    local: 'local',
    public: 'public'
})

export const LIBAG_RC_DEFAULTS= Object.freeze({
    ref_mode: LIBAG_RC_MODES.auto,
    repo_url: 'https://github.com/mattbis/lib-agent',
    repo_branch: 'main'
})

export function rc_default_drive_exists(drive_letter) {
    try {
        return fs_sync.existsSync(drive_letter.toUpperCase() + ':\\')
    } catch (_err) {
        return false
    }
}

export function rc_normalize_input_path(raw_path, options= Object.create(null)) {
    fastpass_invariant(typeof raw_path === 'string' && raw_path.trim().length > 0, 'rc_normalize_input_path: non-empty path required')
    var platform= fastpass_get_opt(options, 'platform', process.platform)
    var home_dir= fastpass_get_opt(options, 'home_dir', os.homedir())
    var msystem= fastpass_get_opt(options, 'msystem', process.env.MSYSTEM || '')
    var drive_exists_fn= fastpass_get_opt(options, 'drive_exists_fn', rc_default_drive_exists)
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
        var mount_match= /^\/(?:mnt|cygdrive)\/([a-zA-Z])(\/.*|$)/.exec(p)
        if (mount_match !== null) {
            return path.win32.normalize(mount_match[1].toUpperCase() + ':' + (mount_match[2] || '/').replace(/\//g, '\\'))
        }
        var slash_drive= /^\/([a-zA-Z])(\/.*|$)/.exec(p)
        if (slash_drive !== null) {
            var s_drive= slash_drive[1].toUpperCase()
            if (msystem.length > 0 || drive_exists_fn(s_drive)) {
                return path.win32.normalize(s_drive + ':' + (slash_drive[2] || '/').replace(/\//g, '\\'))
            }
        }
        if (/^[a-zA-Z]:[\\/]/.test(p)) {
            return path.win32.normalize(p[0].toUpperCase() + p.slice(1))
        }
        return path.resolve(p)
    }

    var win_on_posix= /^([a-zA-Z]):[\\/](.*)$/.exec(p)
    if (win_on_posix !== null) {
        return '/mnt/' + win_on_posix[1].toLowerCase() + '/' + win_on_posix[2].replace(/\\/g, '/')
    }
    return path.resolve(p)
}

export function rc_to_slash_path(abs_path) {
    var clean= abs_path.replace(/\\/g, '/')
    if (/^[a-zA-Z]:\//.test(clean)) {
        clean= clean[0].toUpperCase() + clean.slice(1)
    }
    if (clean.length > 1 && clean.endsWith('/') && !/^[A-Z]:\/$/.test(clean)) {
        clean= clean.slice(0, -1)
    }
    return clean
}

export function rc_to_gitbash_path(slash_path) {
    var m= /^([A-Za-z]):(?:\/(.*))?$/.exec(slash_path)
    if (m === null) {
        return null
    }
    var suffix= m[2] ? '/' + m[2] : ''
    return '/' + m[1].toLowerCase() + suffix
}

export function rc_normalize_host_token(hostname) {
    if (typeof hostname !== 'string') {
        return ''
    }
    var trimmed= hostname.trim()
    return trimmed.length === 0 ? '' : trimmed.split('.')[0].toUpperCase()
}

export function rc_is_origin_host(hostname, origin_hosts= []) {
    var short_name= rc_normalize_host_token(hostname)
    if (short_name.length === 0 || !Array.isArray(origin_hosts) || origin_hosts.length === 0) {
        return false
    }
    var idx= 0
    while (idx < origin_hosts.length) {
        if (rc_normalize_host_token(origin_hosts[idx]) === short_name) {
            return true
        }
        idx= idx + 1
    }
    return false
}

export function rc_resolve_mode_detail(cli_mode, rc_cfg, hostname) {
    var out= Object.create(null)
    var origin_hosts= rc_cfg && Array.isArray(rc_cfg.origin_hosts) ? rc_cfg.origin_hosts : []
    var rc_mode= rc_cfg && rc_cfg.ref_mode ? rc_cfg.ref_mode : LIBAG_RC_MODES.auto
    out.matched_origin= rc_is_origin_host(hostname, origin_hosts)

    if (cli_mode === LIBAG_RC_MODES.local) {
        out.effective_mode= LIBAG_RC_MODES.local
        out.reason= '+local flag'
        return out
    }
    if (cli_mode === LIBAG_RC_MODES.public) {
        out.effective_mode= LIBAG_RC_MODES.public
        out.reason= '+public flag'
        return out
    }
    if (rc_mode === LIBAG_RC_MODES.local) {
        out.effective_mode= LIBAG_RC_MODES.local
        out.reason= '.libagrc ref_mode=local'
        return out
    }
    if (rc_mode === LIBAG_RC_MODES.public) {
        out.effective_mode= LIBAG_RC_MODES.public
        out.reason= '.libagrc ref_mode=public'
        return out
    }
    if (out.matched_origin) {
        out.effective_mode= LIBAG_RC_MODES.local
        out.reason= '.libagrc origin_hosts match'
        return out
    }
    out.effective_mode= LIBAG_RC_MODES.public
    out.reason= 'upstream-canonical default'
    return out
}

export function rc_strip_quotes(raw_val) {
    var v= raw_val.trim()
    if (v.length >= 2) {
        var first= v[0]
        var last= v[v.length - 1]
        if ((first === '"' && last === '"') || (first === '\'' && last === '\'')) {
            return v.slice(1, -1).trim()
        }
    }
    var hash_idx= v.indexOf(' #')
    return hash_idx !== -1 ? v.slice(0, hash_idx).trim() : v
}

export function rc_create_empty() {
    var cfg= Object.create(null)
    cfg.ref_mode= LIBAG_RC_DEFAULTS.ref_mode
    cfg.origin_hosts= []
    cfg.lib_root= null
    cfg.repo_url= LIBAG_RC_DEFAULTS.repo_url
    cfg.repo_branch= LIBAG_RC_DEFAULTS.repo_branch
    cfg.loaded_files= []
    return cfg
}

export function rc_parse_text(source_text) {
    fastpass_invariant(typeof source_text === 'string', 'rc_parse_text: source_text must be string')
    var entries= Object.create(null)
    var lines= source_text.replace(/\r\n/g, '\n').split('\n')
    var idx= 0
    while (idx < lines.length) {
        var trimmed= lines[idx].trim()
        if (trimmed.length > 0 && !trimmed.startsWith('#') && !trimmed.startsWith(';')) {
            var eq_idx= trimmed.indexOf('=')
            if (eq_idx !== -1) {
                var key= trimmed.slice(0, eq_idx).trim().toLowerCase()
                var val= rc_strip_quotes(trimmed.slice(eq_idx + 1))
                if (key.length > 0) {
                    entries[key]= val
                }
            }
        }
        idx= idx + 1
    }
    return entries
}

export function rc_apply_entries(cfg, entries, source_file) {
    if (Object.hasOwn(entries, 'ref_mode') && entries.ref_mode.length > 0) {
        var m= entries.ref_mode.toLowerCase()
        if (m === 'auto' || m === 'local' || m === 'public') {
            cfg.ref_mode= m
        }
    }
    if (Object.hasOwn(entries, 'origin_hosts')) {
        cfg.origin_hosts= entries.origin_hosts
            .split(',')
            .map((h) => rc_normalize_host_token(h))
            .filter((h) => h.length > 0)
    }
    if (Object.hasOwn(entries, 'lib_root') && entries.lib_root.length > 0) {
        cfg.lib_root= entries.lib_root
    }
    if (Object.hasOwn(entries, 'repo_url') && entries.repo_url.length > 0) {
        cfg.repo_url= entries.repo_url.replace(/\/+$/, '')
    }
    if (Object.hasOwn(entries, 'repo_branch') && entries.repo_branch.length > 0) {
        cfg.repo_branch= entries.repo_branch
    }
    if (source_file) {
        cfg.loaded_files.push(source_file)
    }
    return cfg
}

export function rc_candidate_paths(options= Object.create(null)) {
    var home_dir= fastpass_get_opt(options, 'home_dir', os.homedir())
    var lib_root= fastpass_get_opt(options, 'lib_root', null)
    var env_rc= fastpass_get_opt(options, 'env_rc', process.env.LIBAGRC || null)
    var explicit_rc= fastpass_get_opt(options, 'rc_file', null)
    var ignore_ambient= fastpass_get_opt(options, 'no_rc', false)

    var paths= []
    if (!ignore_ambient) {
        if (home_dir) {
            paths.push(path.join(home_dir, '.libagrc'))
            paths.push(path.join(home_dir, 'libagrc'))
        }
        if (lib_root) {
            paths.push(path.join(lib_root, '.libagrc'))
            paths.push(path.join(lib_root, 'libagrc'))
        }
        if (env_rc && env_rc.trim().length > 0) {
            paths.push(rc_normalize_input_path(env_rc.trim()))
        }
    }
    if (explicit_rc && explicit_rc.trim().length > 0) {
        paths.push(rc_normalize_input_path(explicit_rc.trim()))
    }
    return paths
}

export async function rc_load_config(options= Object.create(null)) {
    var cfg= rc_create_empty()
    var candidates= rc_candidate_paths(options)
    var explicit_rc= fastpass_get_opt(options, 'rc_file', null)

    if (explicit_rc && explicit_rc.trim().length > 0) {
        var exp_abs= rc_normalize_input_path(explicit_rc.trim())
        fastpass_invariant(await fastpass_file_exists(exp_abs), 'explicit +rc file not found: ' + exp_abs)
    }

    var seen= Object.create(null)
    var idx= 0
    while (idx < candidates.length) {
        var cand= path.resolve(candidates[idx])
        if (!Object.hasOwn(seen, cand)) {
            seen[cand]= true
            if (await fastpass_file_exists(cand)) {
                cfg= rc_apply_entries(cfg, rc_parse_text(await fs.readFile(cand, 'utf8')), cand)
            }
        }
        idx= idx + 1
    }
    return cfg
}
