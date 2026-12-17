#requires -Version 5.1
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Position=0)][string]$Path,
    [Alias('AddCodexSandboxUsers')][switch]$AddCodexUsers,
    [switch]$AddCodexOffline,
    [switch]$AddCodexOnline,
    [switch]$AddCodexAll,
    [switch]$GrantOnly,
    [switch]$Diagnose,
    [switch]$TestAccess,
    [ValidateSet('Read','Modify')][string]$Access = 'Read',
    [string]$LogDir = 'I:\var\log\proc',
    [switch]$Help
)

$ErrorActionPreference = 'Stop'
if ($Help -or !$Path -or $Path -in '/?', '/h') {
    $usage = @'

Codex access utility
  Inspect or change Windows permissions on a local file or folder.

USAGE
  fix_codex_access.cmd <path> -Diagnose [-TestAccess]
  fix_codex_access.cmd <folder> -TestAccess
  fix_codex_access.cmd <path> [accounts] [options]
  fix_codex_access.cmd -Help

  A path alone takes ownership and grants the elevated user Full Control.
  Folder repairs include all descendants. Drive roots are refused.
  Use -GrantOnly with an account switch to preserve ownership.

CHECK ACCESS
  -Diagnose         Show the caller, group members, owner and permissions.
                    Highlight deny entries and unresolved security IDs.
  -TestAccess       Create, modify, rename and delete a temporary file.
                    Run this in the session that needs access.

  Checks run as the current user. Run repairs in a separate command.

ACCOUNTS
  -AddCodexUsers    Grant access to the CodexSandboxUsers group.
  -AddCodexOffline  Grant access to the CodexSandboxOffline account.
  -AddCodexOnline   Grant access to the CodexSandboxOnline account.
  -AddCodexAll      Include the group and both accounts.

OPTIONS
  -Access <level>   Read     Read and execute (default).
                    Modify   Also allow writing and deleting.
                    Grants add to existing rights. Select an account above.
  -GrantOnly        Skip ownership and Full Control changes for the caller.
                    Requires at least one account switch.
  -LogDir <folder>  Save repair logs here. Default is I:\var\log\proc.
  -WhatIf           Preview changes without elevation or a repair log.
  -Confirm          Prompt before applying changes.
  -Help, /?, /h     Show this help.

EXAMPLES
  Inspect permissions and test file operations in the current session
    I:\proc\ai\fix_codex_access.cmd "I:\projects\myne4" -Diagnose -TestAccess

  Preview a recursive ownership change
    I:\proc\ai\fix_codex_access.cmd "I:\projects\myne4" -WhatIf

  Grant all three identities Modify access and keep the owner (PowerShell)
    $fix = 'I:\proc\ai\fix_codex_access.cmd'
    & $fix "I:\projects\myne4" -AddCodexAll -GrantOnly -Access Modify

EXIT CODES
  0  Completed or skipped      1  Failed      2  Missing path argument

'@
    foreach ($line in $usage -split '\r?\n') {
        if ($line -match '^\S') { Write-Host $line -ForegroundColor Cyan }
        else { Write-Host $line }
    }
    if (!$Path -and !$Help) { exit 2 }
    exit 0
}

function Write-AccessLog([string]$Message) {
    $line = '[{0:yyyy-MM-dd HH:mm:ss}] {1}' -f (Get-Date), $Message
    $writer.WriteLine($line)
    Write-Host $line
}

function Invoke-AccessTool([string]$Name, [string[]]$Arguments) {
    Write-AccessLog "$Name $Arguments"
    # Windows PowerShell wraps redirected native stderr in ErrorRecord objects.
    $ErrorActionPreference = 'Continue'
    & "$env:SystemRoot\System32\$Name" @Arguments 2>&1 |
        ForEach-Object { Write-AccessLog "$_" }
    $code = $LASTEXITCODE
    if ($code -ne 0) { throw "$Name failed (exit $code). Changes may be partial." }
}

function Show-AccessReport {
    Write-Host "Target: $target"
    Write-Host "Caller: $($identity.Name) [$($identity.User)]"
    $group = Get-LocalGroup -Name CodexSandboxUsers -ErrorAction SilentlyContinue
    if ($group) {
        Write-Host "CodexSandboxUsers [$($group.SID)] enabled in caller token: $($principal.IsInRole($group.SID))"
        try {
            Get-LocalGroupMember -Group $group | ForEach-Object { Write-Host "Member: $($_.Name) [$($_.SID)]" }
        } catch { Write-Warning "Cannot enumerate members: $_" }
    } else { Write-Warning 'CodexSandboxUsers unavailable.' }
    $entry = Get-Item -LiteralPath $target -Force
    $acl = if ($PSVersionTable.PSEdition -eq 'Desktop') { $entry.GetAccessControl() }
           else { [IO.FileSystemAclExtensions]::GetAccessControl($entry) }
    $owner = $acl.GetOwner([Security.Principal.SecurityIdentifier])
    try { $owner = $owner.Translate([Security.Principal.NTAccount]) } catch { }
    Write-Host "Owner: $owner  Inheritance disabled: $($acl.AreAccessRulesProtected)"
    foreach ($rule in $acl.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier])) {
        $sid = $rule.IdentityReference
        try { $name = $sid.Translate([Security.Principal.NTAccount]).Value }
        catch { $name = 'Unresolved SID' }
        $source = if ($rule.IsInherited) { 'Inherited' } else { 'Explicit' }
        $color = if ($rule.AccessControlType -eq 'Deny') { 'Red' } elseif ($name -eq 'Unresolved SID') { 'Yellow' } else { 'Gray' }
        Write-Host "$source $($rule.AccessControlType) $name [$sid] $($rule.FileSystemRights) ($($rule.InheritanceFlags), $($rule.PropagationFlags))" -ForegroundColor $color
    }
}

function Test-FolderAccess {
    Write-Host "Testing $target as $($identity.Name)"
    $probe = Join-Path $target ('.codex-test-' + [guid]::NewGuid().ToString('N') + '.tmp')
    $owned = $false
    $step = 'create'
    try {
        $stream = [IO.File]::Open($probe, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
        $owned = $true
        $stream.Dispose()
        $step = 'modify'
        [IO.File]::AppendAllText($probe, 'test')
        $step = 'rename'
        [IO.File]::Move($probe, "$probe.renamed")
        $probe += '.renamed'
        $step = 'delete'
        [IO.File]::Delete($probe)
        $owned = $false
        Write-Host 'PASS  create, modify, rename, delete' -ForegroundColor Green
    } catch {
        throw "FAIL  $step on $probe - $_"
    } finally {
        if ($owned) {
            try { [IO.File]::Delete($probe) }
            catch { Write-Warning "Could not clean up $probe" }
        }
    }
}

$writer = $null
try {
    $selected = @(
        if ($AddCodexUsers -or $AddCodexAll) { 'Users' }
        if ($AddCodexOffline -or $AddCodexAll) { 'Offline' }
        if ($AddCodexOnline -or $AddCodexAll) { 'Online' }
    )
    if (!$selected.Count -and ($GrantOnly -or $PSBoundParameters.ContainsKey('Access'))) {
        throw 'Use -GrantOnly or -Access with at least one -AddCodex switch.'
    }
    $target = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Path)
    $LogDir = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($LogDir)
    if ($target -notmatch '^[A-Za-z]:\\' -or $target -match '[*?"]' -or $LogDir -match '["*?]') {
        throw 'Specify a literal local target path and a literal log directory.'
    }
    $target = [IO.Path]::GetFullPath($target).TrimEnd('\')
    if ($target.Length -le 2) { throw 'Refusing to change an entire drive.' }
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = [Security.Principal.WindowsPrincipal]::new($identity)
    if ($Diagnose -or $TestAccess) {
        if ($selected.Count) { throw 'Run diagnostics separately from permission changes.' }
        $reportError = $null
        if ($Diagnose) {
            try { Show-AccessReport }
            catch { $reportError = $_; Write-Warning "Diagnostic failed: $_" }
        }
        if ($TestAccess) {
            if (!(Test-Path -LiteralPath $target -PathType Container)) { throw 'TestAccess requires an existing directory.' }
            if ($PSCmdlet.ShouldProcess($target, 'Create, modify, rename and delete a temporary file')) { Test-FolderAccess }
        }
        if ($reportError) { exit 1 }
        exit 0
    }
    $description = if ($GrantOnly) { 'Keep ownership' } else { 'Take ownership and grant Full Control to the elevated user' }
    $rights = if ($Access -eq 'Modify') { 'M' } else { 'RX' }
    $accounts = @(
        foreach ($suffix in $selected) {
            if ($suffix -eq 'Users') { Get-LocalGroup -Name CodexSandboxUsers }
            else { Get-LocalUser -Name "CodexSandbox$suffix" }
        }
    )
    foreach ($account in $accounts) { $description += ", grant $($account.Name) $rights" }
    $description += ' (recursive for folders)'
    if (!$WhatIfPreference -and !$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        # Pass literal absolute paths across UAC, which changes the working directory.
        $options = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -Path "{1}" -LogDir "{2}"' -f $PSCommandPath, $target, ($LogDir.TrimEnd('\') + '\.')
        foreach ($suffix in $selected) { $options += " -AddCodex$suffix" }
        if ($selected.Count) { $options += " -Access $Access" }
        if ($GrantOnly) { $options += ' -GrantOnly' }
        if ($ConfirmPreference -eq 'Low') { $options += ' -Confirm' }
        $child = Start-Process -FilePath "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -ArgumentList $options -Verb RunAs -Wait -PassThru
        exit $child.ExitCode
    }

    $item = Get-Item -LiteralPath $target -Force
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw 'Specify the real target instead of a junction or symlink.'
    }
    $take = @('/F', $target)
    $flags = @('/L')
    $inherit = ''
    if ($item.PSIsContainer) {
        $take += '/R', '/D', 'Y', '/SKIPSL'
        $flags += '/T'
        $inherit = '(OI)(CI)'
    }
    if (!$PSCmdlet.ShouldProcess($target, $description)) { exit 0 }
    [IO.Directory]::CreateDirectory($LogDir) | Out-Null
    $log = Join-Path $LogDir ('take_ownership_{0:yyyyMMdd_HHmmss_fff}_{1}.log' -f (Get-Date), $PID)
    Write-Host "Log: $log"
    $writer = [IO.StreamWriter]::new($log, $false, [Text.Encoding]::UTF8)
    $writer.AutoFlush = $true
    Write-AccessLog "$description. User: $($identity.Name). Target: $target"
    $grants = @($target, '/grant')
    if (!$GrantOnly) {
        Invoke-AccessTool 'takeown.exe' $take
        $grants += "*$($identity.User.Value):$($inherit)F"
    }
    foreach ($account in $accounts) { $grants += "*$($account.SID.Value):$inherit$rights" }
    Invoke-AccessTool 'icacls.exe' ($grants + $flags)
    Write-AccessLog 'Completed successfully.'
} catch {
    if ($writer) { Write-AccessLog "ERROR: $_" }
    else { Write-Error $_ -ErrorAction Continue }
    exit 1
} finally {
    if ($writer) { $writer.Dispose() }
}
exit 0
