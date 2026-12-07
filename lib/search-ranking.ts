/**
 * Shared, deterministic ranking helpers for autocomplete suggestions.
 *
 * Priority (lower number = higher priority):
 *   0 — exact name match
 *   1 — name starts with the query
 *   2 — name contains the query elsewhere
 *   3 — synonym match (molecules only; lower than any direct name match)
 *
 * Ties are broken alphabetically by name (case-insensitive) for determinism.
 */

export type SearchMatchTier = 0 | 1 | 2 | 3;

export function nameMatchTier(name: string, query: string): SearchMatchTier {
  const n = name.trim().toLowerCase();
  const q = query.trim().toLowerCase();
  if (!q) return 2;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.includes(q)) return 2;
  return 3;
}

export function synonymMatchTier(
  name: string,
  synonyms: string | null | undefined,
  query: string,
): SearchMatchTier {
  const n = name.trim().toLowerCase();
  const q = query.trim().toLowerCase();
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.includes(q)) return 2;
  // synonym match is lower priority than any direct name match
  const syn = (synonyms || "").toLowerCase();
  if (syn.includes(q)) return 3;
  return 3;
}

export function compareByTierAndName(
  a: { tier: number; name: string },
  b: { tier: number; name: string },
): number {
  if (a.tier !== b.tier) return a.tier - b.tier;
  return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
}
