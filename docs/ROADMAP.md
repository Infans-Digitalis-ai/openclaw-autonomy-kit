# Roadmap

## v0 (bootstrap)
- Repo skeleton + CLI entrypoint
- `status` command reads workspace system info + prints a compact summary
- `report` command writes a single markdown report artifact

## v1 (planning)
- `plan` command: turn a goals file into 3–7 backlog tasks (ranked + constrained)
- “no auto-seeding” rule: suggestions must be justified and recorded

## v2 (execution harness)
- `run` command: run a named procedure (script) with evidence logging
- “preflight before install” helper

## v3 (self-maintenance)
- regression tests for the automation scripts that manage Aegis tasks
- alerting when the system is low on RAM/disk
