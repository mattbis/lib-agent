#!/usr/bin/env sh
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

set -eu

# 1p
# (POSIX sh builtins: printf)

# 2p
# (standalone hello-polyglot demo module)

# 3p
# (none - zero external dependencies)

HELLO_SH_CHANNEL="src-sh.dev"

hello_format_greeting() {
    printf 'hello from lib-agent [%s]\n' "${1:-$HELLO_SH_CHANNEL}"
}

hello_format_greeting "$HELLO_SH_CHANNEL"
