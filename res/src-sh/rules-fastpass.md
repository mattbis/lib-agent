# `lib-agent` (`src-sh`): *nix Shell (`sh` / `bash`) Coding Style, Rules & Fast-Pass Specification (`res/src-sh/rules-fastpass.md`)

#### status: canonical POSIX `sh` & Bash language fast-pass specification
#### fast-pass (AI agent `.agent.txt`): [`res/src-sh/rules-fastpass.agent.txt`](rules-fastpass.agent.txt)
#### universal license (`01-license-freesoftware`): [`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md) | [`../agent/current/01-license-freesoftware.agent.txt`](../agent/current/01-license-freesoftware.agent.txt)
#### universal ethos & topology: [`../agent/current/02-architecture-ethos.md`](../agent/current/02-architecture-ethos.md) | [`../agent/current/03-topology-var.md`](../agent/current/03-topology-var.md)
#### suggested deep guide: [`../../doc/suggested/sh-style.md`](../../doc/suggested/sh-style.md)
#### jump table: [`../../doc/agent-jump-table.md`](../../doc/agent-jump-table.md)

---

## 1. Domain & Channel Topology (`src-sh`)

- **Primary Domain:** Thin *nix CLI wrappers, build/release orchestration, and POSIX/Bash environment bootstrapping. **Strictly bounded:** if a script grows past ~100–200 lines (hard ceiling `<400` lines) or needs structured data/parsing, promote it to **Python 3 (`src-py3`)**, **Go (`src-go`)**, or **MJS (`src-mjs`)**.
- **Channels:** `src-sh/` (base), `src-sh.dev/` (active development), `src-sh.main/` (hardened production mainline), `src-sh.testing/` (behavioral verification suites).
- **Build & Artifact Output:** Route any generated build/test/scratch outputs to `var/build/sh/`, `var/dist/`, and `var/release/`—never scatter temp files across source folders.

---

## 2. Core Rules & Conventions (`src-sh`)

1. **Free Software (`GPLv3`), LF Line Endings & `+x` Permissions:**
    - Every `.sh` file begins with a shebang followed by `# SPDX-License-Identifier: GPL-3.0-or-later` ([`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md)).
    - **Strict LF (`\n`) only**—never CRLF (`\r\n`), which breaks Linux/macOS/WSL shebang execution.
    - Executable scripts must carry `+x` (`chmod +x`, or `git update-index --chmod=+x` on Windows).
2. **Explicit Dialect (`sh` vs. `bash`):**
    - Use `#!/usr/bin/env sh` for portable POSIX `sh` wrappers (zero bashisms: no `[[ ... ]]`, no arrays, no `set -o pipefail`, no `local` if targeting strict POSIX).
    - Use `#!/usr/bin/env bash` when Bash features (`[[ ... ]]`, arrays, `local`, `set -o pipefail`) are needed.
3. **Strict Mode & Shell Modifiers (`-e`, `+e`, `-x`, `+x`, `-u`, `pipefail`):**
    - **Bash:** `set -euo pipefail`. **POSIX `sh`:** `set -eu`.
    - Avoid toggling `set +e` / `set -e` across large blocks; instead capture expected non-zero exits explicitly with `if cmd; then ...` or `rc=0; cmd || rc=$?`.
    - Never leave `set -x` enabled in committed scripts (especially near tokens/secrets). When debugging locally, wrap narrowly with `set -x` ... `set +x`.
4. **Google Shell Style Hygiene & Safety:**
    - Always quote expansions (`"$var"`, `"${var}"`, `"$@"`); never use unquoted `$*`.
    - Use `$(...)` for command substitution (never backticks `` `...` ``).
    - Use `printf '%s\n' ...` instead of `echo`, route errors to `>&2`, pass `--` before positional paths (`rm -- "$f"`, `cd -- "$dir"`), and clean up temp dirs with `trap cleanup EXIT INT TERM`.
    - Group dependencies under `# 1p` (POSIX/coreutils), `# 2p` (`libag_*.sh` helpers), and `# 3p` (statically vendored Free Software under `src-sh.dev/3p/`).
    - 4-space indentation, `libag_<topic>.sh` filenames, `lower_snake_case` functions (`<topic>_<action>()`), `UPPER_SNAKE_CASE` `readonly` constants.
5. **Mandatory Tooling Gate:**
    - Verify every `.sh` file with `shellcheck` (`-s sh` or `-s bash`), `shfmt`, and `sh -n` / `bash -n`.
