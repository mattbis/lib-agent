# Suggested PowerShell (`.ps1`) Style Guide: PowerShell Practice & `lib-agent` Discipline (`doc/suggested/ps1-style.md`)

#### status: suggested language rules (`src-ps1`, `src-ps1.dev`, `src-ps1.main`, `src-ps1.testing`)
#### fast-pass spec: [`res/src-ps1/rules-fastpass.md`](../../res/src-ps1/rules-fastpass.md) | [`res/src-ps1/rules-fastpass.agent.txt`](../../res/src-ps1/rules-fastpass.agent.txt)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)

---

## 1. Philosophy: Bounded Automation + Anti-Footgun Discipline

PowerShell is uniquely powerful on Windows and cross-platform (`pwsh` 7+) because it passes structured .NET objects rather than raw text streams. Left unchecked, however, PowerShell scripts rot into brittle "alias soup" with silent null-expansion bugs and unpinned PSGallery dependencies. Following the **PowerShell Practice and Style Guide** adapted for `lib-agent`:

1. **Strict Scope Ceiling (When to Use `.ps1` vs. Not):**
    - Use `src-ps1` **only** for bounded OS/build automation, Windows toolchain wrappers, and environment setup (<250 lines; hard ceiling `<400` lines per `!02.ETH`).
    - If a tool needs complex state machines, high-throughput parsing, or long-running daemons, **stop** and write it in **C# (`src-cs`)**, **Go (`src-go`)**, **Python 3 (`src-py3`)**, or **MJS (`src-mjs`)**.
2. **Explicit Runtime (`pwsh` 7+ vs. Windows PowerShell 5.1):**
    - Default to cross-platform **PowerShell 7+** (`#Requires -Version 7.0`).
    - Only target Windows PowerShell 5.1 (`#Requires -Version 5.1`) when integrating with legacy Windows-only COM/WMI/registry hosts that lack `pwsh`.
3. **4-Space Indentation (`lib-agent` Parity):**
    - Use **4-space indentation** everywhere (zero tabs), matching all other `lib-agent` language channels.

---

## 2. Strict Mode, Error Handling & Execution Safety

PowerShell's default permissive mode silently ignores unset variables and continues past non-terminating errors. Always lock it down:

1. **Mandatory Strict Preamble:**
    ```powershell
    #Requires -Version 7.0
    Set-StrictMode -Version Latest
    $ErrorActionPreference = 'Stop'
    ```
    - `Set-StrictMode -Version Latest` catches uninitialized variables, nonexistent object properties, and function-call syntax mistakes (`foo(a, b)` instead of `foo -A $a -B $b`).
    - `$ErrorActionPreference = 'Stop'` turns non-terminating cmdlet errors into terminating exceptions that `try { ... } catch { ... }` can catch.
2. **Native Executables (`$LASTEXITCODE`):**
    - `$ErrorActionPreference = 'Stop'` does **not** automatically throw when an external `.exe` exits non-zero! Always check `$LASTEXITCODE`:
      ```powershell
      & $toolExe --check $targetPath
      if ($LASTEXITCODE -ne 0) {
          throw "Tool failed with exit code $LASTEXITCODE"
      }
      ```
3. **Resource Cleanup (`try` / `finally`):**
    - Always clean up temporary directories or pushed locations in `finally`:
      ```powershell
      $workDir = Join-Path ([System.IO.Path]::GetTempPath()) ("libag_" + [System.Guid]::NewGuid().ToString('N'))
      New-Item -ItemType Directory -LiteralPath $workDir -Force | Out-Null
      try {
          # ... work inside $workDir ...
      } finally {
          if (Test-Path -LiteralPath $workDir) {
              Remove-Item -LiteralPath $workDir -Recurse -Force
          }
      }
      ```

---

## 3. PowerShell Hygiene & Footgun Guardrails

1. **Zero Aliases & Zero `Invoke-Expression`:**
    - Never use interactive shorthand aliases (`%`, `?`, `cd`, `ls`, `cat`, `echo`, `rm`, `mv`, `cp`, `curl`, `wget`) in scripts. Always spell out full cmdlet names (`ForEach-Object`, `Where-Object`, `Set-Location`, `Get-ChildItem`, `Get-Content`, `Remove-Item`, `Invoke-RestMethod`).
    - **Never** use `Invoke-Expression` (`iex`); it is an injection vector and defeats static analysis. Use `& $cmd @argsArray` (splatting) instead.
2. **Always Use `-LiteralPath` & `$PSScriptRoot`:**
    - `-Path` treats `[` and `]` as glob wildcards (common in build dirs and Windows paths). Always use `-LiteralPath` when passing concrete file/directory paths.
    - Never rely on the caller's current working directory; resolve sibling files via `Join-Path $PSScriptRoot 'libag_helper.ps1'`.
3. **Pipeline Output vs. Host Diagnostics:**
    - PowerShell functions return **every** uncaptured expression on the success stream! Capture unwanted return values with `$null = ...` or `| Out-Null`.
    - Emit structured return values with `Write-Output` (or implicit return), and send diagnostics to `Write-Warning`, `Write-Error`, or `[Console]::Error.WriteLine(...)`. Avoid `Write-Host` in reusable functions.
4. **CmdletBinding, Typed Params & Approved Verbs:**
    - Decorate functions with `[CmdletBinding()]` and typed `param(...)` blocks.
    - Use approved PowerShell verbs (`Get-`, `Set-`, `New-`, `Invoke-`, `Test-`, `Format-`) with `libag` noun prefixing (`Format-LibagGreeting`, `Invoke-LibagAudit`).
5. **Quoting & Array Safety:**
    - Use single quotes `'...'` for literal strings and double quotes `"..."` only when interpolating (`"hello $name"` or `"hello $($obj.Prop)"`).
    - Wrap uncertain single-item results in `@(...)` (`$items = @(Get-ChildItem -LiteralPath $dir)`) so `.Count` always works even when 0 or 1 item is returned.

---

## 4. Canonical PowerShell Template (`1p` / `2p` / `3p`)

```powershell
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

#Requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Target = 'default'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# 1p
# (PowerShell built-ins & .NET BCL: System.IO.Path, Join-Path, Write-Output)

# 2p
# . (Join-Path $PSScriptRoot 'libag_common.ps1')

# 3p
# (none - zero external PSGallery dependencies)

$script:PS1_DEFAULT_MODE = 'strict'

function Format-LibagStep {
    [CmdletBinding()]
    [OutputType([string])]
    param(
        [Parameter(Mandatory)]
        [ValidateNotNullOrEmpty()]
        [string]$Name
    )

    return "ok ($script:PS1_DEFAULT_MODE): $Name"
}

Write-Output (Format-LibagStep -Name $Target)
```

---

## 5. Mandatory Tooling & VS Code Extensions

1. **CLI Verification Gate:**
    - **Static analysis:** `Invoke-ScriptAnalyzer -Path <file.ps1> -Severity Warning,Error` (`PSScriptAnalyzer`) — zero warnings allowed.
    - **Syntax / AST check:**
      ```powershell
      pwsh -NoProfile -Command "$errs = $null; [void][System.Management.Automation.Language.Parser]::ParseFile('<file.ps1>', [ref]$null, [ref]$errs); if ($errs.Count -gt 0) { $errs | ForEach-Object { Write-Error $_.Message }; exit 1 }"
      ```
2. **VS Code Extensions:**
    - **PowerShell** (`ms-vscode.powershell`) — integrated language server, `PSScriptAnalyzer` diagnostics, and debugging.
