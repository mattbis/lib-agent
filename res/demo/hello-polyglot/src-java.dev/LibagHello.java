// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
import java.io.PrintStream;
import java.util.Objects;

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external dependencies)

public final class LibagHello {
    public record GreetingMessage(String channel) {
        public GreetingMessage {
            Objects.requireNonNull(channel, "channel");
        }

        public String formatLine() {
            return "hello from lib-agent [" + channel + "]";
        }
    }

    private LibagHello() {
    }

    public static void helloWriteGreeting(PrintStream out) {
        Objects.requireNonNull(out, "out");
        GreetingMessage msg = new GreetingMessage("src-java.dev");
        out.println(msg.formatLine());
    }

    public static void main(String[] args) {
        helloWriteGreeting(System.out);
    }
}
