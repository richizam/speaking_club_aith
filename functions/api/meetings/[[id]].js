import { json, error } from "../../../lib/http.js";

// GET /api/meetings            -> list (public)
// GET /api/meetings/:id        -> one report; transcript + personal feedback only for hosts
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
