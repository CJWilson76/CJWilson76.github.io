---
title: tinydb
summary: A small B-tree storage engine in C with a write-ahead log and crash recovery.
tech: [C, B-trees, fsync]
year: 2025
repo: https://github.com/username/tinydb
featured: true
---

> **Sample project.** Replace this file with one of your own projects.

## The problem

Databases felt like magic. I wanted to know what actually happens between
`INSERT` and the bytes landing on disk.

## How it works

Data lives in 4 KB pages arranged as a B-tree. Every change is first appended
to a write-ahead log and `fsync`ed, then applied to the tree. On start-up the
engine replays any log entries that never made it into the tree.

## What was hard

Page splits. When a full page splits, its parent may also split, all the way up
to the root, and a crash at any point must leave the file recoverable. I wrote a
test harness that kills the process at random points and checks the data
afterwards; it found four bugs.
