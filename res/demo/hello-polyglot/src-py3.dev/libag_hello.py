#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

# 1p
from dataclasses import dataclass
import sys

# 2p
# (standalone hello-polyglot demo module)

# 3p
# (none - zero external pip packages)


@dataclass(frozen=True, slots=True)
class HelloRecord:
    channel: str = "src-py3.dev"

    def format_line(self) -> str:
        return f"hello from lib-agent [{self.channel}]"


def hello_format_greeting(channel: str = "src-py3.dev") -> str:
    return HelloRecord(channel=channel).format_line()


def main() -> int:
    sys.stdout.write(hello_format_greeting() + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
