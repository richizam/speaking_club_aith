// Minimal DeepSeek chat client (OpenAI-compatible API) with JSON output.
//
// The model sometimes returns broken JSON (an unescaped quote, or an answer cut
// off at the token limit). Instead of failing the whole report, ask again: up to
// 3 attempts, with more output room and a lower temperature on each retry.
const ATTEMPTS = 3;

export async function chatJSON(env, messages, { maxTokens = 6000 } = {}) {
  if (!env.DEEPSEEK_API_KEY) throw new Error("DEEPSEEK_API_KEY is not configured.");

  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: env.DEEPSEEK_MODEL || "deepseek-chat",
        messages,
        response_format: { type: "json_object" },
        temperature: attempt === 1 ? 0.6 : 0.3,
        max_tokens: attempt === 1 ? maxTokens : 8000, // 8000 is deepseek-chat's output cap
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      lastError = new Error(`DeepSeek returned ${res.status}: ${detail.slice(0, 300)}`);
      // Retry server hiccups and rate limits; a bad request or bad key won't fix itself.
      if (res.status >= 500 || res.status === 429) continue;
      throw lastError;
    }

    const data = await res.json();
    const choice = data.choices?.[0];
    const parsed = parseJSON(choice?.message?.content || "");
    if (parsed) return parsed;

    lastError = new Error(
      choice?.finish_reason === "length"
        ? "DeepSeek's answer was cut off before it finished."
        : "DeepSeek returned broken JSON."
    );
    console.warn(`chatJSON attempt ${attempt}/${ATTEMPTS} failed: ${lastError.message}`);
  }
  throw new Error(`${lastError.message} Tried ${ATTEMPTS} times.`);
}

function parseJSON(text) {
  try {
    return JSON.parse(text);
  } catch {
    // Sometimes the JSON is wrapped in a code fence or extra text.
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]);
    } catch {
      return null;
    }
  }
}
