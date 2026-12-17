function normalizeToken(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/lahenga|lehanga/g, "lehenga")
    .replace(/sari\b/g, "saree")
    .replace(/\b(sarees|lehengas|suits|poshaks|wears)\b/g, (w) => w.slice(0, -1))
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchesDressSearch(dress, query) {
  const normQuery = normalizeToken(query);
  if (!normQuery) return true;

  const haystack = normalizeToken(
    [
      dress.name,
      dress.categoryLabel,
      dress.category,
      dress.fabric,
      dress.work,
      dress.occasion,
      dress.description,
      dress.color,
    ].join(" ")
  );

  if (haystack.includes(normQuery)) return true;

  const words = normQuery.split(" ").filter(Boolean);
  return words.every((w) => haystack.includes(w));
}
