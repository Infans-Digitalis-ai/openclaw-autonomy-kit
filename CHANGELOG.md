# Changelog

## Unreleased

- Added repo-local `ok` CLI wrapper (`bin/ok`) and documented `npm link` usage.
- Report now includes best-effort git state (`git_head`, `git_dirty`).
- Added `plan-sync` command:
  - reads latest `docs/plans/*.md`
  - writes an inspectable Aegis backlog patch JSON to `docs/aegis-patches/*--plan-sync.json`
  - does **not** auto-apply changes to Aegis.
- Added tests for `plan-sync`.
