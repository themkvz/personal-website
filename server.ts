import { join } from "node:path";
import * as Sentry from "@sentry/react-router";
import { createRequestHandler, type ServerBuild } from "react-router";

const clientDir = join(import.meta.dir, "build/client");

// Loading the build runs env validation and Sentry.init, so it must finish before serving.
// The path is a variable so typecheck does not need build/server to exist.
const build: ServerBuild = await import(
  join(import.meta.dir, "build/server/index.js")
);
const handler = createRequestHandler(build, process.env.NODE_ENV);

// Closed allowlist: only files found at startup are served, so no path traversal.
const routes: Record<string, { GET: Response; HEAD: Response }> = {};
for await (const path of new Bun.Glob("**/*").scan({ cwd: clientDir })) {
  const file = Bun.file(join(clientDir, path));
  const response = new Response(await file.bytes(), {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": path.startsWith("assets/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=0",
    },
  });
  // Other methods fall through to React Router, which answers 405.
  routes[`/${path}`] = { GET: response, HEAD: response };
}
if (Object.keys(routes).length === 0)
  throw new Error(`no files in ${clientDir}`);

const server = Bun.serve({
  routes,
  fetch(request) {
    // A malformed Host header makes the request URL unparsable.
    if (!URL.canParse(request.url))
      return new Response("Bad Request", { status: 400 });

    const start = performance.now();
    const { pathname } = new URL(request.url);
    // One process serves all requests, so each gets its own Sentry scope and joins the caller's trace.
    return Sentry.withIsolationScope(async (scope) => {
      scope.setSDKProcessingMetadata({
        normalizedRequest: {
          method: request.method,
          url: request.url,
          headers: Object.fromEntries(request.headers),
        },
      });
      const response = await Sentry.continueTrace(
        {
          sentryTrace: request.headers.get("sentry-trace") ?? undefined,
          baggage: request.headers.get("baggage"),
        },
        () => handler(request),
      );
      const ms = (performance.now() - start).toFixed(1);
      // Logged inside the scope: Sentry records console output as breadcrumbs.
      console.log(
        `${request.method} ${pathname} ${response.status} - ${ms} ms`,
      );
      return response;
    });
  },
});

console.log(`Listening on ${server.url}`);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void server.stop().then(() => process.exit(0));
  });
}
