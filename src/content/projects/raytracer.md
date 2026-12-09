---
title: raytracer-rs
summary: A physically based path tracer in Rust, made 40× faster with a bounding volume hierarchy.
tech: [Rust, Rayon, WGSL]
year: 2026
repo: https://github.com/username/raytracer-rs
demo: https://username.github.io/raytracer-rs/
featured: true
order: 1
---

> **Sample project.** Replace this file with one of your own projects.

## The problem

I wanted to understand how film renderers produce realistic light, so I built
one from scratch: no graphics libraries, just maths and pixels.

## How it works

Each pixel fires rays into the scene. When a ray hits a surface it bounces in a
direction chosen by the material (diffuse, metal or glass), and the colour
accumulates over thousands of samples. Rendering runs in parallel across CPU
cores with Rayon.

## What was hard

The first version tested every ray against every triangle, which took 11
minutes for a 1080p frame. Building a **bounding volume hierarchy** (a tree of
nested boxes, so most triangles are skipped) brought that down to 16 seconds.
Getting the tree split heuristic right took three attempts and a lot of
profiling.

## What I'd do next

Move the inner loop to a GPU compute shader and add importance sampling for
area lights.
