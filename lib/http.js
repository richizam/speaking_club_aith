export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export function error(message, status = 400) {
  return json({ error: message }, status);
}

// Length-independent comparison so the passcode can't be guessed char by char via timing.
export function safeEqual(a = "", b = "") {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

// Only plain web links, so the page never renders a javascript: URL.
export function cleanUrl(v) {
  if (typeof v !== "string" || !v.trim()) return "";
  try {
    const u = new URL(v.trim());
    return /^https?:$/.test(u.protocol) ? u.href.slice(0, 500) : "";
  } catch {
    return "";
  }
}
