/**
 * Normalizes human labels and slugs for chip display (SCREAMING_SNAKE).
 */
export function formatTagLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  return trimmed
    .toUpperCase()
    .replace(/[\s\-/]+/g, "_")
    .replace(/[^A-Z0-9_]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}