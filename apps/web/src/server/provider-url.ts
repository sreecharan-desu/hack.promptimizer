import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/**
 * Canonical form used for connection identity and stored provider URLs.
 * Scheme and host are lowercased by URL parsing. Path, query, and fragment keep
 * their case so two endpoints that differ only by path case stay distinct.
 */
export function canonicalProviderUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    return new URL(trimmed).toString().replace(/\/$/, "");
  } catch {
    return trimmed.replace(/\/$/, "");
  }
}

/** User-supplied provider hosts must be public HTTPS. Blocks metadata and private targets. */
export async function assertPublicProviderUrl(raw: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw Object.assign(new Error("Provider URL is not valid."), {
      status: 400,
    });
  }
  if (url.username || url.password) {
    throw Object.assign(new Error("Provider URL cannot include credentials."), {
      status: 400,
    });
  }
  const host = url.hostname.replace(/\.$/, "").toLowerCase();
  const devLocal =
    process.env.NODE_ENV !== "production" &&
    (host === "localhost" || host === "127.0.0.1" || host === "::1");
  if (url.protocol !== "https:" && !(devLocal && url.protocol === "http:")) {
    throw Object.assign(new Error("Provider URL must use https."), {
      status: 400,
    });
  }
  if (!devLocal && (isBlockedHost(host) || isPrivateAddress(host))) {
    throw Object.assign(
      new Error("Provider URL must be a public https host."),
      { status: 400 },
    );
  }
  if (!devLocal && !isIP(host.replace(/^\[|\]$/g, "")) && !skipDnsCheck()) {
    let records: Array<{ address: string }>;
    try {
      records = await lookup(host, { all: true, verbatim: true });
    } catch {
      throw Object.assign(new Error("Provider host could not be resolved."), {
        status: 400,
      });
    }
    if (
      records.length === 0 ||
      records.some((record) => isPrivateAddress(record.address))
    ) {
      throw Object.assign(
        new Error("Provider URL must be a public https host."),
        { status: 400 },
      );
    }
  }
  return canonicalProviderUrl(url.toString());
}

function skipDnsCheck() {
  return (
    process.env.NODE_TEST_CONTEXT != null || process.env.NODE_ENV === "test"
  );
}

function isBlockedHost(host: string) {
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "metadata.google.internal" ||
    host === "metadata.google.com"
  );
}

// BlockList also applies the IPv4 ranges to IPv4-mapped IPv6 addresses
// (::ffff:127.0.0.1, which URL parsing rewrites to ::ffff:7f00:1).
const PRIVATE_RANGES = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
  ["224.0.0.0", 3],
] as const) {
  PRIVATE_RANGES.addSubnet(network, prefix, "ipv4");
}
for (const [network, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96], // NAT64 can reach private IPv4
  ["2002::", 16], // 6to4 embeds an IPv4 address
  ["fc00::", 7],
  ["fe80::", 10],
  ["fec0::", 10],
  ["ff00::", 8],
] as const) {
  PRIVATE_RANGES.addSubnet(network, prefix, "ipv6");
}

/** False for hostnames: only literal and resolved addresses are range checked. */
function isPrivateAddress(address: string): boolean {
  const raw = address.replace(/^\[|\]$/g, "");
  const family = isIP(raw);
  if (!family) return false;
  return PRIVATE_RANGES.check(raw, family === 4 ? "ipv4" : "ipv6");
}
