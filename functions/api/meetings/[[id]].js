import { json, error, cleanUrl } from "../../../lib/http.js";
import { renamer } from "../../../lib/rename.js";

// GET /api/meetings            -> list (public)
// GET /api/meetings/:id        -> one report; transcript + personal feedback only for hosts
// PATCH /api/meetings/:id      -> host only: rename speakers, set the recording link
// DELETE /api/meetings/:id     -> host only (middleware enforces passcode)
export async function onRequestGet({ params, env, data }) {
  const id = params.id?.[0];

  if (!id) {
    const { results } = await env.DB.prepare(
      `SELECT id, date, topic, host, speakers, json_extract(report, '$.title') AS title,
              json_extract(report, '$.next_topics') AS next_topics
       FROM meetings ORDER BY date DESC, created_at DESC LIMIT 100`
    ).all();
    return json({
      isHost: data.isHost,
      meetings: results.map((r) => ({
        ...r,
        speakers: parse(r.speakers, []),
        next_topics: parse(r.next_topics, []),
      })),
    });
  }

  const row = await env.DB.prepare("SELECT * FROM meetings WHERE id = ?").bind(id).first();
  if (!row) return error("This meeting report does not exist.", 404);

  const out = {
    id: row.id,
    date: row.date,
    topic: row.topic,
    host: row.host,
    recording_url: row.recording_url || null,
    speakers: parse(row.speakers, []),
    report: parse(row.report, {}),
    talk: talkShare(parse(row.transcript, [])),
    isHost: data.isHost,
  };
  if (data.isHost) {
    out.agenda = row.agenda;
    out.feedback = parse(row.feedback, null);
    out.transcript = parse(row.transcript, []);
  }
  return json(out);
}

// Body: { names?: {"Speaker 0": "Julia", "Roy": "Roman"}, recording_url?: "https://..." }
export async function onRequestPatch({ params, env, request }) {
  const id = params.id?.[0];
  const body = await request.json().catch(() => null);
  if (!id || !body) return error("Missing meeting id or body.");
  const row = await env.DB.prepare("SELECT * FROM meetings WHERE id = ?").bind(id).first();
  if (!row) return error("This meeting report does not exist.", 404);

  const speakers = parse(row.speakers, []);
  const names = {};
  for (const [from, to] of Object.entries(body.names || {})) {
    const name = typeof to === "string" ? to.trim().slice(0, 60) : "";
    if (speakers.includes(from) && name && name !== from) names[from] = name;
  }
  const after = speakers.map((s) => names[s] || s);
  if (new Set(after).size !== after.length) return error("Two people would end up with the same name.");

  const rename = renamer(names);
  const recording = "recording_url" in body ? cleanUrl(body.recording_url) || null : row.recording_url;
  await env.DB.prepare(
    "UPDATE meetings SET speakers = ?, transcript = ?, report = ?, feedback = ?, host = ?, recording_url = ? WHERE id = ?"
  )
    .bind(
      JSON.stringify(after),
      JSON.stringify(rename(parse(row.transcript, []))),
      JSON.stringify(rename(parse(row.report, {}))),
      row.feedback ? JSON.stringify(rename(parse(row.feedback, null))) : null,
      row.host ? rename(row.host) : null,
      recording,
      id
    )
    .run();
  return json({ ok: true });
}

export async function onRequestDelete({ params, env }) {
  const id = params.id?.[0];
  if (!id) return error("Missing meeting id.");
  await env.DB.prepare("DELETE FROM meetings WHERE id = ?").bind(id).run();
  return json({ ok: true });
}

// Share of words per speaker, e.g. [{name: "Anna", pct: 42}], in speaking order.
function talkShare(turns) {
  const words = new Map();
  for (const t of turns) words.set(t.speaker, (words.get(t.speaker) || 0) + t.text.split(/\s+/).length);
  const total = [...words.values()].reduce((a, b) => a + b, 0) || 1;
  return [...words].map(([name, n]) => ({ name, pct: Math.round((n / total) * 100) }));
}

function parse(s, fallback) {
  try {
    return s ? JSON.parse(s) : fallback;
  } catch {
    return fallback;
  }
}
