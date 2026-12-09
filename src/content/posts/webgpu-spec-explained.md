---
title: What WebGPU means for the web
date: 2026-12-02
summary: Browsers now give web pages real access to the GPU. Here's what changes for developers, and why compute shaders are the big deal.
tags: [graphics, web, gpu]
sources:
  - title: WebGPU specification (W3C)
    url: https://www.w3.org/TR/webgpu/
  - title: WebGPU on MDN
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
---

> **Sample post.** Replace this file with your own writing. It includes a long
> code line and a long URL to show they don't break the layout on phones.

For a decade, the web's only door to the GPU was WebGL, an API modelled on
OpenGL ES from 2007. WebGPU replaces it with something shaped like the modern
native APIs: Vulkan, Metal and Direct3D 12.

## Why it matters

The headline feature isn't prettier graphics. It's **compute shaders**: running
general-purpose code on the GPU from a web page. That opens the door to things
like in-browser machine learning and physics simulation without plugins.

## A taste of the API

Here's the shape of a compute dispatch, written in Rust with `wgpu`, which
mirrors the browser API closely:

```rust
let mut pass = encoder.begin_compute_pass(&wgpu::ComputePassDescriptor { label: Some("particles"), timestamp_writes: None });
pass.set_pipeline(&pipeline);
pass.set_bind_group(0, &bind_group, &[]);
pass.dispatch_workgroups((particle_count + 63) / 64, 1, 1);
```

## What I'm watching

Whether frameworks adopt it fast enough that ordinary web developers benefit,
not just graphics specialists. The full spec is at
https://www.w3.org/TR/webgpu/#compute-pass-encoder-dispatch-workgroups-indirect-and-a-deliberately-long-anchor
if you want to dig in.
