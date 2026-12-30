# `lib-agent` (`src-ps1`): PowerShell (`.ps1`) Coding Style, Rules & Fast-Pass Specification (`res/src-ps1/rules-fastpass.md`)

#### status: canonical PowerShell (`pwsh` 7+ / Windows PowerShell 5.1) language fast-pass specification
#### fast-pass (AI agent `.agent.txt`): [`res/src-ps1/rules-fastpass.agent.txt`](rules-fastpass.agent.txt)
#### universal license (`01-license-freesoftware`): [`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md) | [`../agent/current/01-license-freesoftware.agent.txt`](../agent/current/01-license-freesoftware.agent.txt)
#### universal ethos & topology: [`../agent/current/02-architecture-ethos.md`](../agent/current/02-architecture-ethos.md) | [`../agent/current/03-topology-var.md`](../agent/current/03-topology-var.md)
#### suggested deep guide: [`../../doc/suggested/ps1-style.md`](../../doc/suggested/ps1-style.md)
#### jump table: [`../../doc/agent-jump-table.md`](../../doc/agent-jump-table.md)

---

## 1. Domain & Channel Topology (`src-ps1`)

- **Primary Domain:** Bounded Windows and cross-platform PowerShell (`pwsh` 7+ / Windows PowerShell 5.1) automation, build/packaging glue, and OS integration wrappers. **Strictly bounded:** if a script grows past ~250 lines (hard ceiling `<400` lines) or needs heavy concurrency/parsing, promote it to **C# (`src-cs`)**, **Go (`src-go`)**, **Python 3 (`src-py3`)**, or **MJS (`src-mjs`)**.
- **Channels:** `src-ps1/` (base), `src-ps1.dev/` (active development), `src-ps1.main/` (hardened production mainline), `src-ps1.testing/` (behavioral verification & Pester suites).
- **Build & Artifact Output:** Route any generated build/test/scratch outputs to `var/build/ps1/`, `var/dist/`, and `var/release/`—never scatter temp files across source folders.

---

## 2. Core Rules & Conventions (`src-ps1`)

1. **Free Software (`GPLv3`) & Encoding:**
    - Every `.ps1` file begins with `# SPDX-License-Identifier: GPL-3.0-or-later` ([`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md)).
    - Use UTF-8 encoding (without BOM for `pwsh` 7+; UTF-8 with BOM only if Windows PowerShell 5.1 compatibility with non-ASCII literals is required).
2. **Strict Mode & Explicit Runtime Version:**
    - Declare `#Requires -Version 7.0` (or `#Requires -Version 5.1` if targeting Windows PowerShell 5.1).
    - Enable strict mode at the top of every script:
      ```powershell
      Set-StrictMode -Version Latest
      $ErrorActionPreference = 'Stop'
      ```
3. **Cmdlet Hygiene, Zero Aliases & Safe Paths:**
    - Use `[CmdletBinding()]` and explicitly typed `param(...)` blocks on entrypoints and functions.
    - Never use command aliases (`%`, `?`, `cd`, `ls`, `cat`, `echo`, `rm`, `mv`, `cp`, `curl`, `wget`) in committed scripts; always use full cmdlet names (`ForEach-Object`, `Where-Object`, `Set-Location`, `Get-ChildItem`, `Get-Content`, `Remove-Item`, `Invoke-RestMethod`).
    - Never use `Invoke-Expression` (`iex`).
    - Always pass `-LiteralPath` instead of `-Path` for arbitrary filesystem paths (prevents `[` / `]` wildcard bugs), and resolve sibling paths with `$PSScriptRoot` + `Join-Path`.
    - Separate pipeline data (`Write-Output`) from diagnostics (`Write-Error`, `Write-Warning`, `[Console]::Error.WriteLine(...)`); avoid `Write-Host` in library functions.
4. **Three-Tier Dependency Contract (`1p` / `2p` / `3p`) & Naming:**
    - Group imports/dot-sources under `# 1p` (.NET BCL / PowerShell built-ins), `# 2p` (`. (Join-Path $PSScriptRoot 'libag_*.ps1')`), and `# 3p` (statically vendored Free Software under `src-ps1.dev/3p/`). Never run `Install-Module` from PSGallery in automated scripts (`--offline`).
    - 4-space indentation (zero tabs), `libag_<topic>.ps1` filenames, approved PowerShell verbs (`<Verb>-Libag<Noun>`).
    - Clean up temporary directories in `try { ... } finally { ... }` blocks and route persistent outputs to `var/build/ps1/`.
5. **Mandatory Tooling Gate:**
    - Verify every `.ps1` file with `PSScriptAnalyzer` (`Invoke-ScriptAnalyzer`) and PowerShell AST parsing (`[System.Management.Automation.Language.Parser]::ParseFile(...)`).
