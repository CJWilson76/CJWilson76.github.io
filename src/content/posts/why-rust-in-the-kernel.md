---
title: Why Rust keeps showing up in operating system kernels
date: 2026-11-01
summary: Memory-safety bugs are most of the serious security issues in systems code. Rust in kernels is a bet on removing a whole class of them.
---

> **Sample post.** Replace this file with your own writing. This one has no tags
> or sources, so you can see how that looks.

Around two-thirds of serious security bugs in large C and C++ codebases are
memory-safety bugs: use-after-free, buffer overflows, data races. Rust's
compiler rejects most of those before the code ever runs.

## The trade-off

Kernels can't simply be rewritten. The realistic path is new drivers and
subsystems in Rust that sit beside existing C, and that boundary is where the
interesting engineering happens: who owns a pointer, and when is it safe to
free it?

## My take

The question isn't whether Rust is "better than C". It's whether a team can make
a category of bug impossible instead of merely rare. For code that runs on
billions of devices, that's a good bet.
