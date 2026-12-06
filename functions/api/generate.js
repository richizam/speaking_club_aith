import { json, error, cleanUrl } from "../../lib/http.js";
import { chatJSON } from "../../lib/deepseek.js";
import { reportPrompt, feedbackPrompt } from "../../lib/prompts.js";

const MAX_CHARS = 150_000; // ~40k tokens, well inside DeepSeek's context

// POST { meta: {date, topic, host, agenda}, turns: [{speaker, text, start}] }
// `speaker` must already be the real name chosen on the speaker-naming step.
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body) return error("Expected a JSON body.");

  const meta = clean(body.meta || {});
  if (!meta.topic) return error("Add the meeting topic.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date || "")) return error("Add the meeting date.");

  const turns = (body.turns || [])
    .filter((t) => t && typeof t.text === "string" && t.text.trim())
    .map((t) => ({ speaker: String(t.speaker || "Unknown").slice(0, 60), text: t.text.trim(), start: t.start ?? null }));
  if (turns.length < 3) return error("The transcript is too short to analyse.");

  let transcript = turns.map((t) => `${t.speaker}: ${t.text}`).join("\n");
  if (transcript.length > MAX_CHARS) transcript = transcript.slice(0, MAX_CHARS) + "\n[transcript truncated]";

  const speakers = [...new Set(turns.map((t) => t.speaker))];

  const [report, feedback] = await Promise.all([
    chatJSON(env, reportPrompt({ meta, transcript })),
    chatJSON(env, feedbackPrompt({ meta, transcript, speakers })),
  ]);

  const id = makeId(meta.date);
  await env.DB.prepare(
    `INSERT INTO meetings (id, date, topic, host, agenda, speakers, transcript, report, feedback, recording_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(id, meta.date, meta.topic, meta.host || null, meta.agenda || null,
      JSON.stringify(speakers), JSON.stringify(turns), JSON.stringify(report), JSON.stringify(feedback),
      meta.recording_url || null)
    .run();

  return json({ id });
}

function clean(meta) {
  const s = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  return { date: s(meta.date, 10), topic: s(meta.topic, 140), host: s(meta.host, 60), agenda: s(meta.agenda, 2000),
    recording_url: cleanUrl(meta.recording_url) };
}


// Readable, unguessable id: 2026-12-05-k3f9q2
function makeId(date) {
  const rand = crypto.getRandomValues(new Uint8Array(4));
  const tail = [...rand].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 6);
  return `${date}-${tail}`;
}
