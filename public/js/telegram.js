// Turn meeting notes into a Telegram post.
// Telegram parses **bold** and __italic__ when the message is sent, so plain text works everywhere.
// Kept dependency-free so the v1 bot can import the same function.

export function toTelegram(m, { url, includeFeedback = false } = {}) {
  const r = m.report || {};
  const out = [];
  const line = (s = "") => out.push(s);

  line(`**${r.title || m.topic}**`);
  line(`Speaking Club, ${niceDate(m.date)}${m.host ? `. Host: ${m.host}` : ""}`);
  line();
  if (r.summary) { line(r.summary); line(); }

  if (r.vocabulary?.length) {
    line("📚 **New words**");
    r.vocabulary.forEach((v) => line(`• **${v.term}**: ${v.meaning}${v.example ? `\n   __${v.example}__` : ""}`));
    line();
  }

  if (r.phrases?.length) {
    line("💬 **Useful phrases**");
    r.phrases.forEach((p) => line(`• ${p.phrase} (${p.use})`));
    line();
  }

  if (r.materials?.length) {
    line("🍿 **To read or watch**");
    r.materials.forEach((x) => line(`• ${x.title}. ${x.why}`));
    line();
  }

  if (r.next_topics?.length) {
    line("🗳 **What should we talk about next?** Put a reaction on the one you like:");
    r.next_topics.forEach((t, i) => line(`${i + 1}. ${t.title}`));
    line();
  }

  if (includeFeedback && m.feedback?.speakers?.length) {
    line("✍️ **Personal tips**");
    m.feedback.speakers.forEach((s) => {
      const fix = s.corrections?.[0];
      line(`• **${s.name}**: ${s.tip}${fix ? `\n   "${fix.said}" → "${fix.better}"` : ""}`);
    });
    line();
  }

  if (r.fun_fact) { line(`Fun fact: ${r.fun_fact}`); line(); }
  if (m.recording_url) line(`Recording: ${m.recording_url}`);
  if (url) line(`All the notes: ${url}`);

  return out.join("\n").trim();
}

// One person's tips, to send as a DM.
export function feedbackMessage(s, m) {
  const out = [`Hi ${s.name}! Here are a few notes from Speaking Club (${m.topic}) 🙂`, ""];
  if (s.strengths?.length) {
    out.push("**What went well**");
    s.strengths.forEach((x) => out.push(`• ${x}`));
    out.push("");
  }
  if (s.corrections?.length) {
    out.push("**Could sound more natural**");
    s.corrections.forEach((c) => out.push(`• "${c.said}" → **"${c.better}"**. ${c.why}`));
    out.push("");
  }
  if (s.tip) out.push(`**Tip for next time:** ${s.tip}`);
  return out.join("\n").trim();
}

function niceDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}
