// Each person gets a voice colour in the order they appear, so the same
// person has the same colour everywhere on a report page.
const TONES = ["yellow", "blue", "mint", "lilac", "pink", "orange"];

export function voiceMap(names) {
  const map = new Map();
  names.forEach((n, i) => map.set(n, TONES[i % TONES.length]));
  return (name) => map.get(name) || TONES[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
}

export function initials(name) {
  const unnamed = String(name).match(/^Speaker (\d+)$/);
  if (unnamed) return unnamed[1]; // "Speaker 11" -> "11", so unnamed voices don't all read "S1"
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

export function avatar(name, tone) {
  return `<span class="avatar tone-${tone}" aria-hidden="true">${initials(name).replace(/[<>&]/g, "")}</span>`;
}

// Word types -> colour (always shown with the type label too).
export const TYPE_TONE = { word: "blue", collocation: "mint", "phrasal verb": "lilac", idiom: "pink" };
