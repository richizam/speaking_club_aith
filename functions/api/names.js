import { json, error } from "../../lib/http.js";
import { chatJSON } from "../../lib/deepseek.js";
import { namesPrompt } from "../../lib/prompts.js";

const MAX_CHARS = 150_000;

// POST { turns: [{speaker, text}] } -> { names: {"Speaker 0": "Julia", ...}, evidence: {...} }
// Host only (middleware). Voices with no clear name are left out.
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  const turns = (body?.turns || []).filter((t) => t && typeof t.text === "string" && t.speaker);
  if (turns.length < 3) return error("The transcript is too short.");

  const labels = [...new Set(turns.map((t) => String(t.speaker)))];
  let transcript = turns.map((t) => `${t.speaker}: ${t.text}`).join("\n");
  if (transcript.length > MAX_CHARS) transcript = transcript.slice(0, MAX_CHARS);

  const out = await chatJSON(env, namesPrompt({ transcript, labels }), { maxTokens: 2000 });
  const names = {};
  const evidence = {};
  const taken = new Set();
  for (const n of out.names || []) {
    const name = typeof n?.name === "string" ? n.name.trim().slice(0, 40) : "";
    if (!labels.includes(n?.label) || !name || taken.has(name.toLowerCase())) continue;
    taken.add(name.toLowerCase());
    names[n.label] = name;
    if (n.evidence) evidence[n.label] = String(n.evidence).slice(0, 200);
  }
  return json({ names, evidence });
}
