// Per-legislator counts for the link-preview cards (scripts/build-og.mjs).
// Mirrors buildRecord() in src/lib/logic.ts for the "All sessions" view, which is what the record page shows by default,
// so the numbers on a card match the record page. If you change the counting there, change it here too.
const frac = (x, y) => (y === null ? x + " of n/a" : x + " of " + y);

export function repStats(p, flags) {
  const role = (f) => f.sponsors.find((s) => s.id === p.id)?.role ?? null;
  const mine = flags.filter((f) => role(f) !== null);
  const prime = mine.filter((f) => role(f) === "prime");
  const p2026 = prime.filter((f) => f.session === "2026").length;
  const p2027 = prime.filter((f) => f.session === "2027").length;
  return {
    total: mine.length,
    primeN: prime.length,
    coN: mine.length - prime.length,
    p2026,
    p2027,
    xy2026: frac(p2026, p.y2026),
    xy2027: frac(p2027, p.y2027),
    hasProv: prime.some((f) => f.provisional),
    has2027: mine.some((f) => f.session === "2027"),
  };
}
