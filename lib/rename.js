// Rename speakers everywhere in a meeting (speaker list, transcript, report, feedback).
// All renames happen in one pass, so swapping two names works, and "Speaker 1"
// never matches inside "Speaker 11".
export function renamer(map) {
  const olds = Object.keys(map).filter((k) => map[k] && map[k] !== k).sort((a, b) => b.length - a.length);
  if (!olds.length) return (v) => v;
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${olds.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  const walk = (v) => {
    if (typeof v === "string") return v.replace(re, (m) => map[m]);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk;
}
