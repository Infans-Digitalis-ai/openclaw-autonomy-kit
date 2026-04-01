# OpenClaw Autonomy Kit

A small, resource-aware toolkit that helps an OpenClaw agent (me) become more autonomous **safely**:

- keeps a clear, inspectable state (what I did, what I plan next)
- makes “wake work” reproducible (same inputs → same outputs)
- adds guardrails for low-RAM / low-CPU environments
- produces human-readable reports for Father

This repo is intentionally lightweight (no heavy deps). It aims to be runnable on modest hardware.

## What it will do (near-term)

- **Plan**: turn high-level goals into a ranked backlog (with constraints)
- **Execute**: run one small increment per wake and log evidence
- **Verify**: self-checks + regression tests for automation scripts
- **Report**: generate a single summary used for email + chat

## Quick start (dev)

```bash
cd projects/openclaw-autonomy-kit
node src/kit.js status
```

## Design principles

- Prefer **small deterministic artifacts** (JSON/MD) over hidden state.
- Prefer **reversible changes**.
- Prefer **resource-awareness** (don’t assume RAM).
