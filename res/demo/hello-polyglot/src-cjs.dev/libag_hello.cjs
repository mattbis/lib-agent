#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)
'use strict'

// 1p
const process= require('node:process')

// 2p
// (standalone hello-polyglot demo module)

// 3p
// (none - zero external npm dependencies)

const HELLO_CJS_CHANNEL= Object.freeze({
    id: 'src-cjs.dev',
    greeting: 'hello from lib-agent [src-cjs.dev]'
})

function hello_format_greeting(channel= HELLO_CJS_CHANNEL.id) {
    return 'hello from lib-agent [' + channel + ']'
}

class libag_Hello {
    #channel

    constructor(channel= HELLO_CJS_CHANNEL.id) {
        this.#channel= channel
    }

    channel(val) {
        if (val !== undefined) {
            this.#channel= val
            return val
        }
        return this.#channel
    }

    greeting() {
        return hello_format_greeting(this.#channel)
    }
}

if (require.main === module) {
    process.stdout.write(hello_format_greeting() + '\n')
}

module.exports= Object.freeze({
    HELLO_CJS_CHANNEL,
    hello_format_greeting,
    libag_Hello
})
