import type { Integration } from "@sentry/core";

/** Shared between client and server `Sentry.init` calls; must stay safe for the client bundle. */
export const TRACES_SAMPLE_RATE = 0.1;

const SENSITIVE_KEYS = {
  deny: ["forwarded", "-ip", "remote-", "via", "-user"],
};

/**
 * Sentry 11 collects user info and request bodies and streams spans by default.
 * These options keep the Sentry 10 behavior: restricted data, whole transactions.
 */
export const SENTRY_10_DEFAULTS = {
  traceLifecycle: "static" as const,
  dataCollection: {
    userInfo: false,
    cookies: SENSITIVE_KEYS,
    httpHeaders: { request: SENSITIVE_KEYS, response: SENSITIVE_KEYS },
    httpBodies: [],
    urlQueryParams: SENSITIVE_KEYS,
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    graphQL: { document: true, variables: false },
    frameContextLines: 7,
  },
};

/** GlitchTip has no sessions API, so session envelopes are discarded on both sides. */
export function withoutSessions(
  sessionIntegrationName: string,
  ...extra: Integration[]
) {
  return (defaults: Integration[]): Integration[] => [
    ...defaults.filter(
      (integration) => integration.name !== sessionIntegrationName,
    ),
    ...extra,
  ];
}
