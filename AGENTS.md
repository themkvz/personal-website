# AGENTS.md

A personal workbench site: notes, decisions, investigations, a glossary, and small tools, authored as MDX in `content/` with no database or CMS.

## Verification

- There is no CI; the Docker build gates the deploy. Before pushing, run `bun run lint`, `bun run typecheck`, `bun test`, `bun run build`, and `bun run verify:bundle`.
- `bun test` skips the Markdown HTTP checks unless `MARKDOWN_TEST_ORIGIN` points to a running server, e.g. `http://localhost:5173`.

## Constraints

- Component imports go one way: `layout → composites → atoms → ui → lib`. Below `layout/`, don't import from `~/content` or use React Router data hooks; pages load data and pass it down.
- `src/components/ui/` is vendored shadcn; edit it only to retheme.
- Never import workbench or glossary MDX bodies into client code; slug loaders return them as HTML.
- When adding a token, type role, or component, update `DESIGN.md` in the same commit.
- `src/lib/featurevisor/datafile.json` is generated. Edit `featurevisor/`, then run `bun run flags:lint`, `bun run flags:test`, and `bun run flags:build`.
- The CSP report endpoint is derived from `VITE_GLITCHTIP_DSN`; don't add a second variable.

## Docs

- [DESIGN.md](DESIGN.md) — before UI work
- [lessons.md](tasks/lessons.md) — before writing UI copy; add a rule here after a user correction
- [deployment.md](docs/deployment.md) — env vars, Docker, self-hosting
- [diagnostics.md](docs/diagnostics.md) — before running React Doctor
- `content/docs/`: [experience.md](content/docs/experience.md), [glossary.md](content/docs/glossary.md), [tools.md](content/docs/tools.md) — before editing that collection
- [openspec/specs/](openspec/specs/) — behavior contracts per capability
