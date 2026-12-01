// Parse a pasted transcript into turns: [{speaker, text, start}]
// Handles Zoom .vtt exports, Zoom/Telemost "Name: text" lines, and
// "[00:01:23] Name: text" or "Name 00:01:23" blocks. Falls back to one speaker.

const TIME = /(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[.,]\d+)?/;

export function parseTranscript(raw) {
  const text = raw.replace(/\r/g, "").replace(/^WEBVTT.*$/m, "").trim();
  const lines = text.split("\n").map((l) => l.trim());

  const turns = [];
  let pendingSpeaker = null;
  let pendingStart = null;

  for (const l of lines) {
    if (!l || /^\d+$/.test(l)) continue;                       // blank or VTT cue number
    if (/-->/.test(l)) { pendingStart = toSec(l); continue; }  // VTT timing line

    // "Name 00:01:23" on its own line (Telemost/Meet style heading)
    const head = l.match(/^(.{1,40}?)\s+\(?(\d{1,2}:\d{2}(?::\d{2})?)\)?$/);
    if (head && !/[.!?]$/.test(head[1])) { pendingSpeaker = head[1]; pendingStart = toSec(head[2]); continue; }

    // "[00:01:23] Name: text" or "Name: text"
    const m = l.match(/^(?:\[?\(?(\d{1,2}:\d{2}(?::\d{2})?)\)?\]?\s*)?([^:]{1,40}):\s+(.+)$/);
    if (m && !/^https?$/i.test(m[2])) {
      push(m[2].trim(), m[3], m[1] ? toSec(m[1]) : pendingStart);
      continue;
    }
    push(pendingSpeaker || "Speaker 1", l, pendingStart);
  }

  function push(speaker, t, start) {
    const last = turns[turns.length - 1];
    if (last && last.speaker === speaker) last.text += " " + t.trim();
    else turns.push({ speaker, text: t.trim(), start: start ?? null });
    pendingStart = null;
  }
  return turns;
}

function toSec(s) {
  const m = String(s).match(TIME);
  if (!m) return null;
  return m[3] !== undefined ? +m[1] * 3600 + +m[2] * 60 + +m[3] : +m[1] * 60 + +m[2];
}
