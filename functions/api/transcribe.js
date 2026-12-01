import { json, error } from "../../lib/http.js";

const MAX_BYTES = 100 * 1024 * 1024; // Cloudflare request body limit on the free plan

// POST raw audio (body) -> Deepgram -> speaker-separated turns.
export async function onRequestPost({ request, env }) {
  if (!env.DEEPGRAM_API_KEY) return error("DEEPGRAM_API_KEY is not configured.", 500);

  const size = Number(request.headers.get("content-length") || 0);
  if (size > MAX_BYTES) return error("The file is larger than 100 MB. Export audio only (m4a/mp3) and try again.", 413);

  const params = new URLSearchParams({
    model: env.DEEPGRAM_MODEL || "nova-3",
    language: "en",
    diarize: "true",
    smart_format: "true",
    punctuate: "true",
    utterances: "true",
    utt_split: "1.2",
  });

  const dg = await fetch(`https://api.deepgram.com/v1/listen?${params}`, {
    method: "POST",
    headers: {
      Authorization: `Token ${env.DEEPGRAM_API_KEY}`,
      "Content-Type": request.headers.get("content-type") || "application/octet-stream",
    },
    body: request.body,
  });

  if (!dg.ok) {
    const detail = await dg.text();
    return error(`Deepgram could not transcribe the file (${dg.status}). ${detail.slice(0, 300)}`, 502);
  }

  const result = await dg.json();
  const turns = mergeTurns(
    (result.results?.utterances || []).map((u) => ({
      speaker: `Speaker ${u.speaker ?? 0}`,
      start: Math.round(u.start),
      text: u.transcript.trim(),
    }))
  );

  if (!turns.length) return error("No speech was found in this file.", 422);
  return json({ turns, duration: Math.round(result.metadata?.duration || 0) });
}

// Join consecutive utterances from the same speaker into one turn.
function mergeTurns(list) {
  const out = [];
  for (const t of list) {
    if (!t.text) continue;
    const last = out[out.length - 1];
    if (last && last.speaker === t.speaker) last.text += " " + t.text;
    else out.push({ ...t });
  }
  return out;
}
