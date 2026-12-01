// Turn a meeting report into a Telegram post.
// Telegram parses **bold** and __italic__ when the message is sent, so plain text works everywhere.
// Kept dependency-free so the v1 bot can import the same function.

export function toTelegram(m, { url, includeFeedback = false } = {}) {
  const r = m.report || {};
  const out = [];
  const line = (s = "") => out.push(s);

  line(`🗣 **${r.title || m.topic}**`);
  line(`Speaking Club · ${m.date}${m.host ? ` · host: ${m.host}` : ""}`);
  line();
  if (r.summary) { line(r.summary); line(); }

  if (r.highlights?.length) {
    line("**What we talked about**");
    r.highlights.forEach((h) => line(`• ${h}`));
    line();
  }

  if (r.vocabulary?.length) {
    line("📚 **Words worth keeping**");
    r.vocabulary.forEach((v) => line(`• **${v.term}** — ${v.meaning}${v.example ? `\n   __${v.example}__` : ""}`));
    line();
  }

  if (r.phrases?.length) {
    line("💬 **Useful phrases**");
    r.phrases.forEach((p) => line(`• ${p.phrase} — ${p.use}`));
    line();
  }

  if (r.materials?.length) {
    line("🎧 **To read, watch or listen**");
    r.materials.forEach((x) => line(`• ${x.title} (${x.kind}) — ${x.why}`));
    line();
  }

  if (r.next_topics?.length) {
    line("🗳 **Ideas for next time** — react with 👍 on your favourite");
    r.next_topics.forEach((t, i) => line(`${i + 1}. **${t.title}** — ${t.hook}`));
    line();
  }

  if (includeFeedback && m.feedback?.speakers?.length) {
    line("✍️ **Language notes**");
    m.feedback.speakers.forEach((s) => {
      const fixes = (s.corrections || []).slice(0, 2).map((c) => `"${c.said}" → "${c.better}"`).join("; ");
      line(`• **${s.name}**: ${s.tip}${fixes ? `\n   ${fixes}` : ""}`);
    });
    line();
  }

  if (r.fun_fact) { line(`💡 ${r.fun_fact}`); line(); }
  if (url) line(`Full report: ${url}`);

  return out.join("\n").trim();
}

// One person's feedback, to send privately.
export function feedbackMessage(s, m) {
  const out = [`Hi ${s.name}! Notes from Speaking Club (${m.topic}, ${m.date}) 🙂`, ""];
  if (s.strengths?.length) {
    out.push("**What went well**");
    s.strengths.forEach((x) => out.push(`• ${x}`));
    out.push("");
  }
  if (s.corrections?.length) {
    out.push("**Try saying it like this**");
    s.corrections.forEach((c) => out.push(`• "${c.said}" → **"${c.better}"** (${c.why})`));
    out.push("");
  }
  if (s.tip) out.push(`**Tip for next time:** ${s.tip}`);
  return out.join("\n").trim();
}
