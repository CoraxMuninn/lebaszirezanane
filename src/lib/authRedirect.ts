/**
 * Restrict post-login navigation to a local path. This prevents an untrusted
 * `callbackUrl` query parameter from becoming an open redirect.
 */
export function getSafeCallbackPath(
  callbackUrl: string | null | undefined,
  fallback = "/",
): string {
  if (!callbackUrl || !callbackUrl.startsWith("/") || callbackUrl.startsWith("//")) {
    return fallback;
  }

  return callbackUrl;
}

/** Create a consistently encoded login URL for server-side guards. */
export function getLoginUrl(callbackPath: string): string {
  return `/login?callbackUrl=${encodeURIComponent(getSafeCallbackPath(callbackPath))}`;
}
