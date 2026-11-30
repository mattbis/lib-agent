// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
const std = @import("std");

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external dependencies)

pub const HELLO_ZIG_GREETING: []const u8 = "hello from lib-agent [src-zig.dev]";

pub fn hello_format_greeting() []const u8 {
    return HELLO_ZIG_GREETING;
}

pub fn main() void {
    std.debug.print("{s}\n", .{hello_format_greeting()});
}
