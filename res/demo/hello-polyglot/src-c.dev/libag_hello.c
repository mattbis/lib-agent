// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external dependencies)

struct libag_hello_slice {
    const char *ptr;
    size_t len;
};

_Static_assert(sizeof(uint32_t) == 4U, "uint32_t must be 4 octets");

static struct libag_hello_slice libag_hello_greeting(void) {
    static const char msg[] = "hello from lib-agent [src-c.dev]\n";
    struct libag_hello_slice s = {
        .ptr = msg,
        .len = sizeof(msg) - 1U
    };
    return s;
}

int main(void) {
    struct libag_hello_slice out = libag_hello_greeting();
    size_t written = fwrite(out.ptr, 1U, out.len, stdout);
    if (written != out.len) {
        return 1;
    }
    return 0;
}
