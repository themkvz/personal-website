# AGENTS.md

This file guides agentic coding assistants working in this repo.
Keep changes minimal, match existing patterns, and prefer clarity.

## Project Snapshot
- App: Personal workbench site, React Router 8 framework mode (SSR)
- Runtime: Bun, TypeScript (strict), React 19
- Styling: Tailwind CSS 4, shadcn/ui patterns on Base UI, tokens in `DESIGN.md`
- Content: MDX files under `content/`, no database or CMS
- Lint/format: Bun built-ins, configured in `bunfig.toml` (2-space indent, double quotes)

## Commands

### Dev / Build
- `bun run dev`              Start dev server (http://localhost:5173)
- `bun run build`            Production build
- `bun start`                Run production server from build output
- `bun run doctor`           React Doctor diagnostics for codebase health

### Typecheck / Lint / Format
- `bun run typecheck`        React Router typegen + `bun check`
- `bun run lint`             `bun fmt --check` + `bun lint`
- `bun run lint:fix`         `bun lint --fix` + `bun fmt`
- `bun run format`           `bun fmt` only

### Content
- Add, edit, or delete a file under `content/{workbench,experience,tools,glossary}/` and rebuild — no other step is required.
- Frontmatter is validated by `valibot` (`src/content/schema.ts`); a malformed file fails the build.

### Tests
- Run Markdown negotiation and conversion tests: `bun test src/lib/markdown.server.test.ts`.
- Run Featurevisor evaluation and exposure tests: `bun test src/lib/featurevisor/featurevisor.test.ts`.
- Run Featurevisor CLI checks: `bun run flags:lint`, `bun run flags:test`, `bun run flags:build`.
- Include HTTP checks against a running server: `MARKDOWN_TEST_ORIGIN=http://localhost:5173 bun test src/lib/markdown.server.test.ts`.
- If you add tests, document a per-test command here.
- Example to add later: `bun run test -- <pattern>` (adjust to runner).

### Hooks
- Lefthook (`lefthook.yml`) runs `bun lint --fix` and `bun fmt` on staged files.

## Repo Conventions

### Imports
- Use `import type` for type-only imports.
- Prefer path alias `~/` for app code (configured in `tsconfig.json`).
- Group third-party imports first, then local imports.
- `bun fmt` organizes imports automatically; avoid manual reordering.
- Avoid default exports in shared utilities unless required by framework.

### Formatting
- 2-space indent, double quotes, trailing commas where `bun fmt` applies.
- Let `bun fmt` handle formatting; do not hand-style code blocks.
- Keep JSX and Tailwind class strings readable; wrap long lists.
- Keep files stable; avoid reformatting unrelated sections.

### Types
- TypeScript `strict: true` is on; no `any` unless justified.
- Use `valibot` schemas in `src/content/schema.ts` for content frontmatter, and in `src/env.server.ts`/`src/env.client.ts` for env vars.
- Prefer `v.InferOutput<typeof schema>` for content payload types.
- Prefer type-safe helpers over casting; avoid `as` unless needed.

### Naming
- Components: `PascalCase` (files use kebab-case, e.g. `artifact-card.tsx`).
- Hooks: `useX` naming.
- Functions: `camelCase`; constants in `UPPER_SNAKE` only when truly constant.
- Route modules live in `src/routes/` and use `export function loader`.
- Favor descriptive booleans (`isLoading`, `hasError`) over negations.

### React Router (Framework Mode)
- Use loaders for data; there are no actions since the site has no forms.
- Use `Route.ComponentProps` and `Route.LoaderArgs` for typing.
- `root.tsx` owns app layout, error boundary, and the theme-init script; per-route `meta` (via `src/lib/meta.ts`) owns metadata.
- Keep route modules focused; move shared UI to `src/components/`.

### Error Handling
- Fail early in loaders; throw `data(null, { status: 404 })` for a genuine miss.
- In dev, the root error boundary may show stack traces (`import.meta.env.DEV`).
- Avoid throwing raw errors to the client; sanitize messages.

### Content Layer
- Frontmatter schemas live in `src/content/schema.ts`; the derived index lives in `src/content/index.ts`.
- Workbench and glossary bodies render to HTML in `src/content/bodies.server.ts` and reach pages as loader data (`html`); never import MDX bodies into client code.
- Never read `content/` files directly in a component — pages import from `~/content` and pass data down.
- No component below `layout/` may import from `~/content` or React Router's data hooks.

### Styling
- Tailwind utility classes with `cn` from `src/lib/utils.ts`.
- Design tokens and type roles are documented in `DESIGN.md`; add a token there in the same commit it's added to `src/app.css`.
- Components in `src/components/ui/` follow shadcn/ui style patterns; edit them only to retheme.
- Avoid inline styles; keep CSS in `src/app.css` when necessary.
- Prefer composition over large class strings when readable.

### Files and Structure
- `src/routes/`             Route modules, loaders, and pages
- `src/components/ui/`      Vendored shadcn/Base UI primitives
- `src/components/atoms/`   Base design-system components
- `src/components/composites/` Multi-part components
- `src/components/layout/`  Site chrome and page scaffolding
- `src/components/identity/` Retained `IdentityCard`, `DecryptedText`
- `src/content/`            Content schemas and the derived index
- `content/`                MDX content files
- `src/lib/`                Utilities, analytics, meta helpers
- `src/lib/featurevisor/`   Compiled Featurevisor datafile, React provider, and experiment hooks
- `featurevisor/`           Declarative Featurevisor attributes, features, targets, and test specs

## Tooling Rules

### Bun lint and format
- Enforces double quotes and 2-space indent.
- Unused imports are warnings; remove unused code when touched.
- Run `bun run lint:fix` before committing when possible.

### TypeScript
- `verbatimModuleSyntax` is enabled; keep import/export syntax precise.
- `moduleResolution: bundler`; use ESM imports (`type: module`).
- Prefer `satisfies` for config objects when useful.

## Environment

### Server env vars (see `src/env.server.ts`)
- `NODE_ENV`, `OP_CLIENT_SECRET`, `VITE_OP_CLIENT_ID`, `VITE_OP_API_URL` (OpenPanel credentials) are required.
- `VITE_GLITCHTIP_DSN` (GlitchTip error tracking) is required at build time and run time. The CSP report endpoint is derived from it — do not add a second variable.
- Do not commit secrets; keep `.env` out of git.
- Use local `.env` or `.env.local` for development only.

## Agent Behavior (Local Rules)

### CLAUDE.md highlights
- For non-trivial work, plan before changes and verify results.
- Prefer minimal, elegant fixes; avoid hacky patches.
- Run relevant checks and show evidence when possible.
- Keep changes tightly scoped to the request.

## Cursor / Copilot Rules

- No Cursor rules found in `.cursor/rules/` or `.cursorrules`.
- No Copilot rules found in `.github/copilot-instructions.md`.

## Tips for Agents

- If you add tests, also update this file with per-test commands.
- Keep changes scoped; avoid reformatting untouched files.
- When adding a token, type role, or component, update `DESIGN.md` in the same commit.
- When adding new deps, update `package.json` scripts if needed.
