# Contributing

This repo is the **OpenClaw Autonomy Kit**—a lightweight toolkit to help an OpenClaw agent become more autonomous **safely**.

## Principles

1) **Evidence over vibes**
- Every change should leave a trail: commits, tests, and/or artifacts.

2) **Reversible by default**
- Prefer additive flags and new files over destructive edits.
- If you change behavior, document rollback steps.

3) **Resource-aware**
- This must run on low-RAM machines.
- Avoid heavy dependencies.

4) **Consent for external actions**
- Any network/public action (publishing, posting, emailing beyond established flows) should be explicitly approved.

## Development

- Node only, ESM (`type: module`).
- Tests: `npm test`

## Adding commands

- Keep CLI commands small and deterministic.
- Prefer writing artifacts under `docs/` (and keep generated timestamped artifacts gitignored).

## Style

- Plain English, minimal cleverness.
- Fail fast with clear error messages and actionable next steps.
