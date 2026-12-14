export function getSafeNext(next: string | null, fallback = "/board") {
  if (!next) return fallback;
  const isInternalPath =
    next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\");
  return isInternalPath ? next : fallback;
}
