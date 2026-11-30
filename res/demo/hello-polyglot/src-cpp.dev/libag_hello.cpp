// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
#include <cstddef>
#include <cstdio>
#include <string_view>

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external dependencies)

namespace libag {

constexpr std::string_view HELLO_CPP_GREETING = "hello from lib-agent [src-cpp.dev]\n";

[[nodiscard]] bool hello_write_greeting(std::FILE *stream) noexcept {
    if (stream == nullptr) {
        return false;
    }
    const std::size_t n = std::fwrite(
        HELLO_CPP_GREETING.data(),
        1U,
        HELLO_CPP_GREETING.size(),
        stream
    );
    return n == HELLO_CPP_GREETING.size();
}

} // namespace libag

int main() {
    return libag::hello_write_greeting(stdout) ? 0 : 1;
}
