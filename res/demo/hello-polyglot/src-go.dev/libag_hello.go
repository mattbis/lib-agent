// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) Matthew & Contributors — Free Software (GNU GPLv3)

package main

import (
	// 1p
	"context"
	"fmt"
	"io"
	"os"
	// 2p
	// (standalone hello-polyglot demo module)

	// 3p
	// (none - zero external modules)
)

const HelloGoGreeting = "hello from lib-agent [src-go.dev]"

func HelloWriteGreeting(ctx context.Context, w io.Writer) error {
	if err := ctx.Err(); err != nil {
		return fmt.Errorf("hello_write_greeting: %w", err)
	}
	if _, err := fmt.Fprintln(w, HelloGoGreeting); err != nil {
		return fmt.Errorf("hello_write_greeting: %w", err)
	}
	return nil
}

func main() {
	if err := HelloWriteGreeting(context.Background(), os.Stdout); err != nil {
		os.Exit(1)
	}
}
