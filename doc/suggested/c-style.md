# Suggested C Style Guide: Google Hygiene + Linux Kernel Semantics + ISO C11 Safety (`doc/suggested/c-style.md`)

#### status: suggested language rules (`src-c`, `src-c.dev`, `src-c.main`, `src-c.testing`)
#### fast-pass spec: [`res/src-c/rules-fastpass.md`](../../res/src-c/rules-fastpass.md) | [`res/src-c/rules-fastpass.agent.txt`](../../res/src-c/rules-fastpass.agent.txt)
#### universal license: [`res/agent/current/01-license-freesoftware.md`](../../res/agent/current/01-license-freesoftware.md) (`GPLv3`)

---

## 1. Philosophy: Resolving "Google vs. Linux Kernel" for Forever-Code C

Google does **not** maintain a standalone C Style Guide—non-kernel C at Google inherits formatting and header rules from the Google C++ Style Guide, while kernel/firmware trees use raw Linux Kernel style (`checkpatch.pl`). Adopting either one blindly in `lib-agent` creates immediate friction:
- **Where Raw Linux Kernel Style Clashes:** Kernel style mandates 8-column hard `\t` tabs, 80-column wrapping, and GCC-only GNU C extensions (`({ ... })` statement expressions, `typeof`, `__attribute__((cleanup))`), breaking `lib-agent`'s universal 4-space zero-tab invariant, fracturing `.clang-format` parity with [`cpp-style.md`](cpp-style.md), and breaking native MSVC (`/std:c17`) builds on Windows.
- **Where Google C++ Habits Fall Short in Pure C:** C has no RAII destructors, no `namespace libag`, no `std::span`, and no `constexpr` functions in C11/C17. Writing C as if destructors exist leads directly to mid-function resource leaks.

Our C dialect synthesizes the strongest parts of three battle-tested traditions:
1. **Google / `lib-agent` Mechanical & Header Hygiene:** 4-space indentation (zero tabs), 100-column limit, self-contained headers with `#ifndef` + `extern "C"` guards, strict `1p` / `2p` / `3p` include tiers, and mandatory `libag_` symbol prefixing.
2. **Linux Kernel Control Flow & Data Architecture:** Single-exit cascading `goto err_*;` cleanup ladders, explicit `struct libag_*` types (never hiding pointers behind `typedef`), `const struct libag_*_ops` function-pointer tables in `.rodata`, shallow nesting (max 3 indent levels), `-Wvla` (zero Variable-Length Arrays), and `-fno-strict-aliasing`.
3. **Modern ISO C11/C17 & TigerStyle Bounds Discipline:** Explicit `(ptr, len)` slice structs instead of NUL-terminated string guesswork, caller-owned buffers or explicit `struct libag_arena *` allocators (matching [`zig-style.md`](zig-style.md)), `_Static_assert` ABI layout verification, and ASan + UBSan gating.

---

## 2. Hard Rules & Anti-LLM-Footgun Guardrails

1. **Strict Scope Boundary (When to Use `src-c` vs `src-zig` / `src-cpp` / `src-rs`):**
    - Use `src-c` ([`doc/TODO.md`](../TODO.md)) for **universal C ABI boundaries** (`CLAP` audio headers, Node `N-API`, `cgo`, `JNI`, P/Invoke, `extern "C"` shared headers), tiny freestanding/POSIX micro-libraries, and 30-year forever-code primitives with zero compiler-version churn.
    - Do **not** build sprawling string-heavy parsers or complex ownership graphs in raw C when `src-zig`, `src-rs`, or orthodox `src-cpp` eliminates manual lifetime bugs at compile time.
2. **Cascading `goto err_*;` Cleanup (The Kernel Rule):**
    - Any function that acquires one or more resources (file descriptors, mapped regions, arena marks, mutexes) must release them in **reverse acquisition order** at the bottom of the function via descriptive `err_*:` labels (`goto err_unmap;`, `goto err_close_fd;`).
    - Never duplicate cleanup blocks before mid-function `return` statements, and never jump *backwards* with `goto`.
3. **Explicit Bounds (`(ptr, len)` Slices) & Banned Libc Functions:**
    - Pass memory regions as explicit pointer + byte-length pairs or `struct libag_slice_u8 { const uint8_t *data; size_t len; }`. If `len == 0`, never dereference or pass a `NULL` pointer into `memcpy`/`memcmp` (which is Undefined Behavior in C11 even when `n == 0`!).
    - **Permanently Banned:** `strcpy`, `strcat`, `sprintf`, `vsprintf`, `gets`, `strtok`, `atoi`, `atol`, `atof`, `alloca`, and C99 Variable-Length Arrays (`int buf[n];` — enforced via `-Wvla`).
4. **No Pointer `typedef`s & No Unprefixed `*_t` Collisions:**
    - Write `struct libag_ring_ctx *ctx` explicitly so pointer indirection and `const` qualification (`const struct libag_ring_ctx *ctx`) are always visible at every call site.
    - POSIX reserves all unprefixed `*_t` identifiers in the global namespace. Keep `struct`/`enum` tags prefixed (`struct libag_ring_ctx`, `enum libag_status`); if an alias is needed for opaque FFI symmetry, always prefix it with `libag_`.
5. **Strict Zero-Arg `(void)` & Fixed-Width Integers:**
    - In ISO C11/C17, `int foo();` declares an **unchecked old-style prototype**, not a zero-argument function. Always write `int foo(void);` (`-Wstrict-prototypes` halts the build otherwise).
    - Never use bare `long` or `unsigned long` in binary frames, shared memory, or public structs (`long` is 32 bits on 64-bit Windows LLP64 vs 64 bits on 64-bit Linux LP64). Use `<stdint.h>` (`uint8_t`, `uint32_t`, `uint64_t`, `int64_t`) and `<stddef.h>` (`size_t`).
6. **Zero Hidden Heap Allocation:**
    - Library functions never call `malloc`/`calloc`/`realloc` behind the caller's back. Operate on caller-provided `struct libag_mut_slice_u8` buffers or accept an explicit `struct libag_arena *arena` parameter.

---

## 3. Canonical Header & Implementation Layout (`1p` / `2p` / `3p`)

### Header (`libag_ring.h`)

```c
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

#ifndef LIBAG_RING_H
#define LIBAG_RING_H

// 1p
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

// 2p
// #include "internal/libag_invariant.h"

// 3p
// (statically vendored GPLv3-compatible C headers under src-c.dev/3p/ only)

#ifdef __cplusplus
extern "C" {
#endif

#if defined(__STDC_VERSION__) && __STDC_VERSION__ >= 202311L
#define LIBAG_NODISCARD [[nodiscard]]
#elif defined(__GNUC__) || defined(__clang__)
#define LIBAG_NODISCARD __attribute__((warn_unused_result))
#elif defined(_MSC_VER)
#define LIBAG_NODISCARD _Check_return_
#else
#define LIBAG_NODISCARD
#endif

enum libag_status {
    LIBAG_OK              = 0,
    LIBAG_ERR_INVALID_ARG = 1,
    LIBAG_ERR_BUFFER_FULL = 2,
    LIBAG_ERR_CORRUPT     = 3,
};

enum {
    LIBAG_RING_CANARY_BYTE = 0xAAu,
    LIBAG_RING_HEADER_SIZE = 16u,
};

struct libag_slice_u8 {
    const uint8_t *data;
    size_t         len;
};

struct libag_mut_slice_u8 {
    uint8_t *data;
    size_t   len;
};

struct libag_ring_ctx {
    uint8_t *storage;
    uint32_t capacity;
    uint32_t head;
    uint32_t flags;
    uint32_t reserved;
};

_Static_assert(sizeof(uint32_t) == 4, "libag_ring: expected 32-bit uint32_t");

// Kernel-style immutable operations table (placed in .rodata via `static const`)
struct libag_ring_ops {
    enum libag_status (*on_frame)(void *user_data, struct libag_slice_u8 payload);
    void (*on_reset)(void *user_data);
};

// Explicit read/write state accessors (C has no overloading: suffix `_set` for mutation)
static inline uint32_t libag_ring_state_flags(const struct libag_ring_ctx *ctx) {
    return ctx->flags;
}

static inline uint32_t libag_ring_state_flags_set(struct libag_ring_ctx *ctx, uint32_t val) {
    ctx->flags = val;
    return val;
}

LIBAG_NODISCARD enum libag_status libag_ring_init(
    struct libag_ring_ctx *ctx,
    struct libag_mut_slice_u8 backing
);

LIBAG_NODISCARD enum libag_status libag_ring_push_frame(
    struct libag_ring_ctx *ctx,
    struct libag_slice_u8 payload
);

#ifdef __cplusplus
} // extern "C"
#endif

#endif // LIBAG_RING_H
```

### Implementation with Kernel-Style Single-Exit Cleanup (`libag_ring.c`)

```c
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
#include <string.h>

// 2p
#include "libag_ring.h"

// 3p
// (none - zero external dependencies)

enum libag_status libag_ring_init(
    struct libag_ring_ctx *ctx,
    struct libag_mut_slice_u8 backing
) {
    if (ctx == NULL || backing.data == NULL || backing.len < LIBAG_RING_HEADER_SIZE) {
        return LIBAG_ERR_INVALID_ARG;
    }
    if (backing.len > UINT32_MAX) {
        return LIBAG_ERR_INVALID_ARG;
    }

    *ctx = (struct libag_ring_ctx){
        .storage  = backing.data,
        .capacity = (uint32_t)backing.len,
        .head     = 0u,
        .flags    = 0x01u,
        .reserved = 0u,
    };
    ctx->storage[0] = (uint8_t)LIBAG_RING_CANARY_BYTE;
    return LIBAG_OK;
}

enum libag_status libag_ring_push_frame(
    struct libag_ring_ctx *ctx,
    struct libag_slice_u8 payload
) {
    enum libag_status status = LIBAG_OK;
    uint32_t saved_head = 0u;

    if (ctx == NULL || ctx->storage == NULL) {
        return LIBAG_ERR_INVALID_ARG;
    }
    if (payload.len > 0u && payload.data == NULL) {
        return LIBAG_ERR_INVALID_ARG;
    }
    if (ctx->storage[0] != (uint8_t)LIBAG_RING_CANARY_BYTE) {
        return LIBAG_ERR_CORRUPT;
    }

    saved_head = ctx->head;
    if (payload.len > (size_t)(ctx->capacity - saved_head)) {
        status = LIBAG_ERR_BUFFER_FULL;
        goto err_restore_head;
    }

    if (payload.len > 0u) {
        memcpy(&ctx->storage[saved_head], payload.data, payload.len);
        ctx->head = saved_head + (uint32_t)payload.len;
    }
    return LIBAG_OK;

err_restore_head:
    ctx->head = saved_head;
    return status;
}
```

---

## 4. Build, Sanitizer & `.clang-format` Hygiene (`var/build/c`)

- **Out-of-Source Builds Only:**
    - Route all CMake/Ninja/compiler outputs and `compile_commands.json` strictly into `var/build/c/`:
      ```sh
      cmake -S src-c.dev -B var/build/c -DCMAKE_EXPORT_COMPILE_COMMANDS=ON && cmake --build var/build/c
      ```
    - For direct single-target builds without CMake:
      ```sh
      clang -std=c11 -O2 -Wall -Wextra -Werror -Wpedantic -Wstrict-prototypes -Wmissing-prototypes \
          -Wconversion -Wsign-conversion -Wvla -fno-common -fno-strict-aliasing \
          src-c.dev/libag_ring.c -c -o var/build/c/libag_ring.o
      ```
- **Mandatory Sanitizer Verification (`src-c.testing/`):**
    - Run behavioral and `0xAA` canary tests compiled with `-fsanitize=address,undefined -fno-omit-frame-pointer` (Clang/GCC) before promoting any module from `src-c.dev/` to `src-c.main/`.
- **Recommended `.clang-format` Baseline (Shared with `src-cpp`, C-Pointer Aligned):**
    ```yaml
    # SPDX-License-Identifier: GPL-3.0-or-later
    BasedOnStyle: Google
    IndentWidth: 4
    TabWidth: 4
    UseTab: Never
    ColumnLimit: 100
    PointerAlignment: Right # `uint8_t *data` (Kernel/C style: prevents `uint8_t* a, b` misreads)
    AllowShortFunctionsOnASingleLine: None
    SortIncludes: Never     # preserve explicit // 1p, // 2p, // 3p ordering
    ```
