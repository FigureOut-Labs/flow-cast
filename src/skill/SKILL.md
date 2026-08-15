---
name: flow-cast
description: Use when a user wants to add, extend, or customize an animated request/data-flow diagram in this project.
---

# Flow-Cast

This project was scaffolded with `flow-cast` (detected stack: {{STACK}}). Generated
files live under `flow-cast`-prefixed paths and were produced from a template in
the `flow-cast` npm package's `src/templates/` directory.

## Adding another flow diagram

Run `npx flow-cast@latest install . --list` to see available templates, then
`npx flow-cast@latest install . --template=<id>`.

## Customizing an existing diagram

Edit the generated file directly — it is plain, readable React Flow + Framer
Motion (or SVG + GSAP) code, not a build artifact. See `reference.md` in this
directory for the node/step/branch schema if you want to hand-author a new
sequence instead of using a built-in template.
