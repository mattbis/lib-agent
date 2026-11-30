// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

package org.libagent.demo

// 1p
import kotlin.jvm.JvmInline
import kotlin.jvm.JvmStatic

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external dependencies)

@JvmInline
public value class LibagChannelId(public val value: String)

public object LibagHello {
    @JvmStatic
    public fun helloFormatGreeting(channel: LibagChannelId): String {
        return "hello from lib-agent [${channel.value}]"
    }

    @JvmStatic
    public fun main(args: Array<String>) {
        println(helloFormatGreeting(LibagChannelId("src-kt.dev")))
    }
}
