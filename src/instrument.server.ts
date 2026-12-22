import * as Sentry from "@sentry/react-router";
import { env } from "~/env.server";
import {
  SENTRY_10_DEFAULTS,
  TRACES_SAMPLE_RATE,
  withoutSessions,
} from "~/lib/glitchtip/options";

// ponytail: Sentry.init runs when this module loads, after `server.ts` has
// started Bun. Bun has no `--import` hook, so Sentry's HTTP auto-instrumentation
// may miss spans from modules already resolved. Request isolation lives in
// server.ts. Upgrade path if span gaps show up: `bun --preload @sentry/bun/import`
// (adds @sentry/bun), reading process.env directly instead of the validated env module.
Sentry.init({
  ...SENTRY_10_DEFAULTS,
  dsn: env.VITE_GLITCHTIP_DSN,
  // The browser counterpart reads `import.meta.env.PROD`; this side has no such flag.
  enabled: env.NODE_ENV === "production",
  tracesSampleRate: TRACES_SAMPLE_RATE,
  // The per-process session comes from `ProcessSession`, the per-request one
  // from `httpIntegration`; passing an instance here replaces the default.
  integrations: withoutSessions(
    "ProcessSession",
    Sentry.httpIntegration({ sessions: false }),
  ),
});
