# `hello-polyglot`: 10-Language `lib-agent` Reference Demo (`res/demo/hello-polyglot/`)

#### governed by: [`AGENTS.md`](AGENTS.md) (stamped from [`../../template/AGENTS.md`](../../template/AGENTS.md) via `agent-init`)
#### root jump table: [`../../../doc/agent-jump-table.md`](../../../doc/agent-jump-table.md)
#### license: GNU General Public License Version 3 ([`../../../LICENSE`](../../../LICENSE) — `GPL-3.0-or-later`)

This miniature reference project demonstrates the `lib-agent` channel layout (`src-<lang>.dev/`), the three-header contract (`SPDX-License-Identifier: GPL-3.0-or-later` + `1p` / `2p` / `3p` import tiers), strict `var/build/` artifact routing, and downstream [`AGENTS.md`](AGENTS.md) stamping across all **10 languages**.

---

## 1. Stamping `AGENTS.md` (Local vs. 3rd-Party Usage)

- **On `TREE` or `SHRUB` (origin machine — auto-detects local checkout + canonical GitHub fallback):**
    - Windows: `.\local\sh\agent-init.cmd res\demo\hello-polyglot +force`
    - Git Bash / POSIX: `./local/sh/agent-init.sh /i/lib/usr/lib-agent/res/demo/hello-polyglot +force`
- **On any 3rd-party machine (or forcing public-only canonical GitHub URLs):**
    - `./local/sh/agent-init.sh /path/to/your-project`
    - Force public mode from `TREE` / `SHRUB`: `.\local\sh\agent-init.cmd res\demo\hello-polyglot +public +force`
- **On a 3rd-party machine with a local `lib-agent` clone opting into offline local paths:**
    - `./local/sh/agent-init.sh /path/to/your-project +local`

---

## 2. Channel Matrix & `var/build/demo/` Commands (Run From Repo Root)

| Slot | Channel File | Build & Run Into `var/build/demo/<lang>` (Zero Source Splatter) |
| :--- | :--- | :--- |
| `10 / MJS` | [`src-mjs.dev/libag_hello.mjs`](src-mjs.dev/libag_hello.mjs) | `node res/demo/hello-polyglot/src-mjs.dev/libag_hello.mjs` |
| `11 / GO` | [`src-go.dev/libag_hello.go`](src-go.dev/libag_hello.go) | `go build -o var/build/demo/go/libag_hello.exe res/demo/hello-polyglot/src-go.dev/libag_hello.go` |
| `12 / RS` | [`src-rs.dev/libag_hello.rs`](src-rs.dev/libag_hello.rs) | `rustc --edition=2021 res/demo/hello-polyglot/src-rs.dev/libag_hello.rs --out-dir var/build/demo/rs` |
| `13 / CPP` | [`src-cpp.dev/libag_hello.cpp`](src-cpp.dev/libag_hello.cpp) | `g++ -std=c++20 -Wall -Wextra -Werror -fno-exceptions -fno-rtti res/demo/hello-polyglot/src-cpp.dev/libag_hello.cpp -o var/build/demo/cpp/libag_hello` |
| `14 / ZIG` | [`src-zig.dev/libag_hello.zig`](src-zig.dev/libag_hello.zig) | `zig build-exe res/demo/hello-polyglot/src-zig.dev/libag_hello.zig --cache-dir var/build/demo/zig/local-cache --global-cache-dir var/build/demo/zig/global-cache "-femit-bin=var/build/demo/zig/libag_hello.exe"` |
| `15 / JAVA` | [`src-java.dev/LibagHello.java`](src-java.dev/LibagHello.java) | `javac -d var/build/demo/java res/demo/hello-polyglot/src-java.dev/LibagHello.java && java -cp var/build/demo/java LibagHello` |
| `16 / PY3` | [`src-py3.dev/libag_hello.py`](src-py3.dev/libag_hello.py) | `PYTHONPYCACHEPREFIX=var/build/demo/py3 python res/demo/hello-polyglot/src-py3.dev/libag_hello.py` |
| `17 / CS` | [`src-cs.dev/LibagHello.cs`](src-cs.dev/LibagHello.cs) | `dotnet run --project res/demo/hello-polyglot/src-cs.dev/LibagHello.csproj` |
| `18 / KT` | [`src-kt.dev/LibagHello.kt`](src-kt.dev/LibagHello.kt) | `kotlinc res/demo/hello-polyglot/src-kt.dev/LibagHello.kt -include-runtime -d var/build/demo/kt/libag_hello.jar && java -jar var/build/demo/kt/libag_hello.jar` |
| `19 / C` | [`src-c.dev/libag_hello.c`](src-c.dev/libag_hello.c) | `gcc -std=c11 -Wall -Wextra -Werror -Wstrict-prototypes -Wvla res/demo/hello-polyglot/src-c.dev/libag_hello.c -o var/build/demo/c/libag_hello` |
