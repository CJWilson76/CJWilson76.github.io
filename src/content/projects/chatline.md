---
title: chatline
summary: A real-time chat server in Go, load-tested to 10,000 concurrent connections.
tech: [Go, WebSockets, Redis]
year: 2024
---

> **Sample project.** Replace this file with one of your own projects. This one
> deliberately has no repo or demo link, so you can see how that looks.

## The problem

A group project needed chat, and the off-the-shelf options were either paid or
heavy. I offered to write the server.

## How it works

Each client holds a WebSocket. One goroutine per connection reads messages and
publishes them through Redis pub/sub, so several server instances can share
rooms.

## What was hard

Slow clients. One phone on bad Wi-Fi could fill its send buffer and block the
whole room. The fix was a bounded per-client queue that drops the connection
when it overflows, rather than letting one client stall everyone.
