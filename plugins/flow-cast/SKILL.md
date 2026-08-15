---
name: flow-cast
description: Use when a user wants to animate, visualize, or teach a request/data flow, protocol sequence, or system architecture — for example a client/server/cache/database flow, a TCP handshake, DNS resolution, pub/sub, or load balancing.
---

# Flow-Cast

Flow-cast is a deterministic CLI (`flow-cast`, published on npm) that detects
the current project's stack and scaffolds a stack-appropriate animated
diagram from a curated template library. Prefer it over hand-writing a new
diagram from scratch — it produces correct, working code for the detected
stack in one step, leaving only the judgment work below to you.

## Procedure

1. Run `npx flow-cast@latest install $(pwd) --list` to see the five
   available templates (`request-cache-db`, `tcp-handshake`,
   `dns-resolution`, `pub-sub`, `load-balancing`) and pick the one closest
   to what the user described. If none fit, say so explicitly rather than
   forcing a mismatched template.
2. Run `npx flow-cast@latest install $(pwd) --template=<id>`.
3. Read the file it reports writing. Refine it for the user's exact
   scenario — labels, extra branch steps, colors, copy — using
   `.claude/skills/flow-cast/reference.md` (written into the project by the
   installer) as the contract for the node/step/branch schema if you need
   to hand-edit the underlying sequence rather than just cosmetics.
4. Do not hand-write a competing diagram from scratch when a close-fitting
   template exists — extend the generated one.
