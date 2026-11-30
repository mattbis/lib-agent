// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
use std::io::{self, Write};
use std::process::ExitCode;

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external crates)

pub const HELLO_RS_GREETING: &[u8] = b"hello from lib-agent [src-rs.dev]\n";

pub fn hello_write_greeting<W: Write>(out: &mut W) -> io::Result<()> {
    out.write_all(HELLO_RS_GREETING)
}

fn main() -> ExitCode {
    let stdout = io::stdout();
    let mut handle = stdout.lock();
    match hello_write_greeting(&mut handle) {
        Ok(()) => ExitCode::SUCCESS,
        Err(_) => ExitCode::FAILURE,
    }
}
