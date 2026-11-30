// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
using System;

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external NuGet packages)

namespace LibAgent.Demo;

public readonly record struct LibagGreeting(string Channel)
{
    public string FormatLine() => $"hello from lib-agent [{Channel}]";
}

public static class LibagHello
{
    public static int Main()
    {
        var greeting = new LibagGreeting("src-cs.dev");
        Console.Out.WriteLine(greeting.FormatLine());
        return 0;
    }
}
