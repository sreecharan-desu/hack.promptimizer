/** Canonical public hosts. Override the app origin with NEXT_PUBLIC_SITE_URL. */
export const INTENDED_SITE_HOST = "www.promptimizer.site";
/** Host that currently serves the Next.js app while the public domain is unattached. */
export const LIVE_APP_HOST = "promptimizer.sreecharandesu.in";
export const LIVE_APP_URL = `https://${LIVE_APP_HOST}`;

function stripSlash(value: string) {
  return value.replace(/\/$/, "");
}

function hostFromUrl(value: string) {
  try {
    return new URL(value).host;
  } catch {
    return value.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
}

/** Parked Namecheap hosts must not be treated as the live app origin. */
export function isParkedPublicHost(value: string) {
  const host = hostFromUrl(value).replace(/^www\./, "").toLowerCase();
  return host === "promptimizer.site";
}

function usableOrigin(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const origin = trimmed.startsWith("http")
    ? stripSlash(trimmed)
    : `https://${stripSlash(trimmed)}`;
  return isParkedPublicHost(origin) ? null : origin;
}

/** App origin used for canonical URLs, docs redirects, and API examples. */
export function resolvePublicSiteUrl() {
  const configured = usableOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (configured) return configured;
  if (typeof window === "undefined") {
    const vercel = usableOrigin(
      process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL,
    );
    if (vercel) return vercel;
    if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  }
  return LIVE_APP_URL;
}

export const SITE_URL = resolvePublicSiteUrl();
export const SITE_HOST = hostFromUrl(SITE_URL);
export const DOCS_HOST = "docs.promptimizer.site";
/** Mirror docs host on sreecharandesu.in (serves the same docs). */
export const DOCS_MIRROR_HOST = "docs-promptimizer.sreecharandesu.in";
export const DOCS_URL = `https://${DOCS_HOST}`;
export const DOCS_HOME = `${DOCS_URL}/docs`;
export const API_URL = `${SITE_URL}/api`;
export const DEFAULT_GATEWAY_URL = API_URL;
export const GITHUB_URL =
  "https://github.com/sreecharan-desu/hack.promptimizer";

export const SITE_NAME = "Promptimizer";
export const SITE_TAGLINE = "Quality-aware LLM cost optimizer";
export const SITE_DESCRIPTION =
  "OpenAI-compatible router: classify each request, send it to a cheaper adequate model, cache repeated context, and escalate when quality slips.";
