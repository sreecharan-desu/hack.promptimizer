/**
 * Only same-site paths are allowed as a post-login destination. Paths like
 * "//evil.com", "/\evil.com" or "/\t/evil.com" resolve to another host, so
 * the value is checked by resolving it against a placeholder origin.
 */
export function safeNext(value: string | null | undefined) {
  if (!value || !value.startsWith("/")) return "/console";
  try {
    return new URL(value, "http://local.invalid").origin ===
      "http://local.invalid"
      ? value
      : "/console";
  } catch {
    return "/console";
  }
}
