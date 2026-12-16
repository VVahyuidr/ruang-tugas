export function safeNextPath(
  value: unknown,
  fallback = "/dashboard",
) {
  if (typeof value !== "string") {
    return fallback;
  }

  const candidate = value.trim();
  if (!candidate || candidate.length > 512 || !candidate.startsWith("/")) {
    return fallback;
  }

  try {
    const parsed = new URL(candidate, "https://ruangtugas.local");
    if (parsed.origin !== "https://ruangtugas.local") {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
