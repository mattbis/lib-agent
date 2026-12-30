#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

// 1p
import * as path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external npm dependencies)

export const HELLO_TS_CHANNEL= Object.freeze({
    id: 'src-ts.dev',
    greeting: 'hello from lib-agent [src-ts.dev]'
} as const)

export type HelloChannelId= string

export function hello_format_greeting(channel: HelloChannelId= HELLO_TS_CHANNEL.id): string {
    return 'hello from lib-agent [' + channel + ']'
}

export class libag_Hello {
    #channel: HelloChannelId

    constructor(channel: HelloChannelId= HELLO_TS_CHANNEL.id) {
        this.#channel= channel
    }

    channel(val?: HelloChannelId): HelloChannelId {
        if (val !== undefined) {
            this.#channel= val
            return val
        }
        return this.#channel
    }

    greeting(): string {
        return hello_format_greeting(this.#channel)
    }
}

var is_main_entry= process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
if (is_main_entry) {
    process.stdout.write(hello_format_greeting() + '\n')
}
