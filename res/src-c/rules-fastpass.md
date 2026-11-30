# `lib-agent` (`src-c`): C Coding Style, Rules & Fast-Pass Specification (`res/src-c/rules-fastpass.md`)

#### status: canonical C language fast-pass specification
#### fast-pass (AI agent `.agent.txt`): [`res/src-c/rules-fastpass.agent.txt`](rules-fastpass.agent.txt)
#### universal license (`01-license-freesoftware`): [`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md) | [`../agent/current/01-license-freesoftware.agent.txt`](../agent/current/01-license-freesoftware.agent.txt)
#### universal ethos & topology: [`../agent/current/02-architecture-ethos.md`](../agent/current/02-architecture-ethos.md) | [`../agent/current/03-topology-var.md`](../agent/current/03-topology-var.md)
#### suggested deep guide: [`../../doc/suggested/c-style.md`](../../doc/suggested/c-style.md)
#### jump table: [`../../doc/agent-jump-table.md`](../../doc/agent-jump-table.md)

---

## 1. Domain & Channel Topology (`src-c`)

- **Primary Domain (`doc/TODO.md`):** Stable C ABI headers and FFI shims (`N-API`, `CLAP` audio headers, `JNI`, `cgo`, P/Invoke, `extern "C"` bridges into `src-cpp`/`src-zig`/`src-rs`), minimal POSIX/Win32 system micro-libraries, and zero-churn ISO C11/C17 "forever-code" primitives engineered to compile untouched decades from now.
- **Channels:** `src-c/` (canonical ABI headers), `src-c.dev/` (active development), `src-c.main/` (hardened production mainline), `src-c.testing/` (behavioral, canary & ASan/UBSan verification suites).
- **Build & Artifact Output:** All CMake/Ninja/cc object files, static archives (`.a`/`.lib`), shared libraries, and `compile_commands.json` go strictly to `var/build/c/` (`cmake -B var/build/c`), distributions to `var/dist/`, and signed releases to `var/release/`.

---

## 2. Core Rules & Conventions (`src-c`)

1. **Free Software (`GPLv3`):**
    - Every `.c` and `.h` file begins with `// SPDX-License-Identifier: GPL-3.0-or-later` ([`../agent/current/01-license-freesoftware.md`](../agent/current/01-license-freesoftware.md)).
2. **Google Hygiene + Linux Kernel Semantics + ISO C11 Safety:**
    - **Portable ISO C11/C17 Baseline:** Compile cleanly under Clang, GCC, and MSVC (`/std:c17`) with `-Wall -Wextra -Werror -Wpedantic -Wstrict-prototypes -Wmissing-prototypes -Wconversion -Wsign-conversion -Wvla -fno-common -fno-strict-aliasing`. Always write `(void)` for zero-argument prototypes—never `int fn()`.
    - **Linux Kernel Cleanup & Struct Discipline:** Use single-exit cascading `goto err_*;` labels for multi-step resource cleanup (since C lacks RAII/`defer`), `const struct libag_<topic>_ops` function-pointer tables in `.rodata` for polymorphism, designated initializers (`.field = val`), and explicit `struct libag_<name>` types (never hide pointers behind `typedef`, and never define unprefixed `*_t` types reserved by POSIX).
    - **Explicit Bounds & Zero Hidden `malloc`:** Pass explicit `(ptr, len)` slice structs or caller-owned buffers / `struct libag_arena *`; forbid VLAs (`-Wvla`), `alloca()`, and unsafe libc string/number functions (`strcpy`, `strcat`, `sprintf`, `gets`, `strtok`, `atoi`).
    - **Fixed-Width Types & Layout Checks:** Use `<stdint.h>` (`uint8_t`, `uint32_t`, `int64_t`) and `<stddef.h>` (`size_t`, `ptrdiff_t`)—never bare `long` across wire/ABI boundaries (32-bit LLP64 Windows vs 64-bit LP64 Linux)—and verify ABI structs with `_Static_assert`.
3. **Include Grouping (`1p` / `2p` / `3p`):**
    - Every `.h` uses standard `#ifndef LIBAG_<TOPIC>_H` guards plus `#ifdef __cplusplus extern "C"` blocks. Every file groups `#include` directives under `// 1p` (`<stddef.h>`, `<stdint.h>`, `<stdbool.h>`, `<stdatomic.h>`), `// 2p` (`"libag_*.h"`), and `// 3p` (statically vendored GPLv3-compatible C sources under `src-c.dev/3p/`).
4. **Formatting & Naming:**
    - **4-space indentation, zero tabs** (`BasedOnStyle: Google`, `IndentWidth: 4`, `UseTab: Never`—intentionally overriding Linux Kernel's 8-char tab rule for parity with `src-cpp` and the rest of `lib-agent`).
    - Files prefixed with `libag_` (`libag_<topic>.h`, `libag_<topic>.c`). Exported functions use `libag_<topic>_<action>()`, file-local helpers are `static`, and macros/enum constants use `LIBAG_<TOPIC>_<NAME>`.
