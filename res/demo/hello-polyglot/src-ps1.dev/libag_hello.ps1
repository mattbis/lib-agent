# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

#Requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Channel = 'src-ps1.dev'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# 1p
# (PowerShell built-ins: Write-Output)

# 2p
# (standalone hello-polyglot demo module)

# 3p
# (none - zero external PSGallery dependencies)

$script:HELLO_PS1_CHANNEL = 'src-ps1.dev'

function Format-LibagGreeting {
    [CmdletBinding()]
    [OutputType([string])]
    param(
        [Parameter(Position = 0)]
        [string]$TargetChannel = $script:HELLO_PS1_CHANNEL
    )

    return "hello from lib-agent [$TargetChannel]"
}

Write-Output (Format-LibagGreeting -TargetChannel $Channel)
