# Suggested *nix Shell (`sh` / `bash`) Style Guide: Google Conventions + Strict Modifiers (`doc/suggested/sh-style.md`)

#### status: suggested language rules (`src-sh`, `src-sh.dev`, `src-sh.main`, `src-sh.testing`)
#### fast-pass spec: [`res/src-sh/rules-fastpass.md`](../../res/src-sh/rules-fastpass.md) | [`res/src-sh/rules-fastpass.agent.txt`](../../res/src-sh/rules-fastpass.agent.txt)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)

---

## 1. Philosophy: Google Shell Style + `lib-agent` Anti-Mess Discipline

Shell scripts are deceptively easy to turn into a brittle, unreadable mess—especially around word splitting, exit codes, `sh` vs. `bash` dialects, and Windows CRLF line endings. Following the **Google Shell Style Guide** adapted for `lib-agent`:

1. **Strict Scope Ceiling (When to Use Shell vs. Not):**
    - Use `src-sh` **only** for small CLI wrappers, environment bootstrapping, and pipeline orchestration (<100–200 lines; hard ceiling `<400` lines per `!02.ETH`).
    - If a script needs associative arrays, JSON parsing, math, or >200 lines of control flow, **stop** and write it in **Python 3 (`src-py3`)**, **Go (`src-go`)**, or **MJS (`src-mjs`)**.
2. **Choose One Dialect Explicitly (`sh` vs. `bash`):**
    - **POSIX `sh` (`#!/usr/bin/env sh`):** Use for minimal, maximum-portability wrappers (like `local/sh/*.sh`). Zero bashisms allowed—no `[[ ... ]]`, no arrays, no `set -o pipefail`, no `<(...)` process substitution, no `${var,,}`.
    - **Bash (`#!/usr/bin/env bash`):** Use when you need arrays, `[[ ... ]]`, `local`, or `set -o pipefail`. Always use `#!/usr/bin/env bash` (not `/bin/bash`) so scripts work on NixOS, macOS Homebrew, BSD, and standard Linux.
3. **4-Space Indentation (`lib-agent` Parity):**
    - Google's internal guide uses 2-space indentation; `lib-agent` uses **4-space indentation** across all languages (zero tabs) with `shfmt -i 4 -ci`. (If contributing to an external Google-style repo, use `shfmt -i 2 -ci`.)

---

## 2. Shell Modifiers & Strict Mode (`-e`, `+e`, `-x`, `+x`, `-u`, `pipefail`, `+x` bit)

Misusing `set` flags is the #1 source of silent shell bugs:

1. **Mandatory Strict Preamble:**
    - **Bash:** `set -euo pipefail`
    - **POSIX `sh`:** `set -eu` (`pipefail` is not supported in older POSIX `sh` / `dash`).
    - `-e` (`errexit`): exit immediately on an unchecked non-zero command.
    - `-u` (`nounset`): treat unset variables as an error (catches typos like `"$TYPO_VAR"`). Use `"${VAR:-default}"` for intentional defaults.
    - `-o pipefail` (Bash): a pipeline fails if *any* command in it fails, not just the last one.
2. **Handling `set +e` / `set -e` Safely (Never Wrap Big Blocks in `set +e`):**
    - Do **not** toggle `set +e` ... `set -e` around multi-line blocks; it is easy to forget to re-enable `-e` on early returns.
    - Instead, handle expected non-zero exits inline:
        ```bash
        if grep -q -- "$pattern" "$file"; then
            printf 'matched\n'
        fi

        rc=0
        some_probe || rc=$?
        ```
    - **Pitfall:** Remember that inside `if ...; then`, `while ...; do`, `cmd || ...`, and `cmd && ...`, POSIX/Bash *already* disables `errexit` for the entire called function body! Never rely on `set -e` aborting inside a function called as a condition.
3. **Debugging With `set -x` / `set +x` (`xtrace`):**
    - `set -x` prints every expanded command to `STDERR`. **Never** leave `set -x` enabled in committed scripts, and **never** run `set -x` when secrets, tokens, or passwords are in variables.
    - For temporary local tracing:
        ```bash
        PS4='+ ${BASH_SOURCE[0]:-$0}:${LINENO}: '
        set -x
        # ... narrow block to trace ...
        set +x
        ```
4. **Executable Bit (`chmod +x`) & LF Line Endings:**
    - POSIX shebangs fail with `bad interpreter: No such file or directory` if a `.sh` file has CRLF (`\r\n`). Enforce LF (`\n`) via `.gitattributes` (`*.sh text eol=lf`).
    - On Windows/NTFS, mark executable scripts in Git via `git update-index --chmod=+x path/to/script.sh` (or `chmod +x` on *nix).

---

## 3. Google Shell Style Rules & Footgun Guardrails

1. **Always Quote Expansions:**
    - Quote every variable and command substitution: `"$var"`, `"${var}_suffix"`, `"$(cmd)"`, `"$@"`.
    - Never use unquoted `$*` (it breaks arguments containing spaces); always forward args with `"$@"`.
2. **Command Substitution & Output:**
    - Always use `$(...)` (nestable, readable), never backticks `` `...` ``.
    - Prefer `printf '%s\n' "$msg"` over `echo "$msg"` (`echo` has divergent `-n`/`-e`/backslash behavior across shells).
    - Send all error and status diagnostics to `STDERR` (`>&2`).
3. **Option Terminator (`--`) & Safe `cd`:**
    - Always pass `--` before positional file/directory arguments (`rm -- "$f"`, `mv -- "$a" "$b"`, `grep -- "$pat" "$file"`, `cd -- "$dir"`) so filenames starting with `-` are never parsed as flags.
    - Always guard `cd`: `CDPATH= cd -- "$dir" || exit 1`.
4. **Tests (`[[ ... ]]` vs `[ ... ]`):**
    - In Bash, prefer `[[ ... ]]` (no word splitting or pathname expansion, supports `&&`/`||` and `=~`).
    - In POSIX `sh`, use `[ ... ]` and quote every variable: `[ -n "${var:-}" ]`.
5. **Naming, `local`, `readonly`, and `main()`:**
    - Functions: `lower_snake_case` (`libag_<topic>_<action>` or `<topic>_<action>`); never use the `function` keyword in portable scripts (`my_fn() { ... }`).
    - Constants & exported env vars: `UPPER_SNAKE_CASE` with `readonly` (`readonly LIBAG_MODE="strict"`).
    - Local variables (Bash): declare `local var_name` separately from command substitution (`local out; out="$(cmd)"`), because `local out="$(cmd)"` masks the exit code of `cmd` under `set -e`!
    - Put top-level execution inside `main() { ... }` and invoke `main "$@"` on the last line.
6. **Temp Files & `var/build/sh/` Cleanup:**
    - Always create temporary directories with `mktemp -d` and clean them up via `trap cleanup EXIT INT TERM`. Route persistent build/test artifacts to `var/build/sh/`.

---

## 4. Canonical Bash Template (`1p` / `2p` / `3p`)

```bash
#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

set -euo pipefail

# 1p
# (POSIX/GNU coreutils: printf, mktemp, rm, dirname, pwd)

# 2p
# SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
# source "$SCRIPT_DIR/libag_common.sh"

# 3p
# (none - zero external dependencies)

readonly SH_DEFAULT_MODE="strict"

sh_err() {
    printf '[%s] ERROR: %s\n' "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" "$*" >&2
}

sh_run_step() {
    local target="$1"
    local work_dir
    work_dir="$(mktemp -d)"
    trap 'rm -rf -- "$work_dir"' RETURN

    if [[ -z "$target" ]]; then
        sh_err "target must not be empty"
        return 1
    fi
    printf 'ok (%s): %s\n' "$SH_DEFAULT_MODE" "$target"
}

main() {
    local target="${1:-default}"
    sh_run_step "$target"
}

main "$@"
```

---

## 5. Mandatory Tooling & VS Code Extensions

1. **CLI Verification Gate:**
    - **Static analysis:** `shellcheck -s sh <file>` (POSIX) or `shellcheck -s bash <file>` (Bash) — zero warnings allowed.
    - **Formatter:** `shfmt -i 4 -ci -d <file>` (check) / `shfmt -i 4 -ci -w <file>` (format).
    - **Syntax check:** `sh -n <file>` / `bash -n <file>`.
2. **VS Code Extensions:**
    - **ShellCheck** (`timonwong.shellcheck`) — inline lint diagnostics for quoting, bashisms, `set -e` traps, and unused vars.
    - **shell-format** (`foxundermoon.shell-format`) or **shfmt** (`mkhl.shfmt`) — format-on-save backed by `shfmt`.
